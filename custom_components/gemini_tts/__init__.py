"""Gemini TTS custom integration with bundled Lovelace reader card."""

from __future__ import annotations

import logging
from http import HTTPStatus
from pathlib import Path
from typing import Any

from aiohttp import ClientError, ClientTimeout, web

from homeassistant.components.frontend import add_extra_js_url
from homeassistant.components.http import HomeAssistantView, StaticPathConfig
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant
from homeassistant.helpers.aiohttp_client import async_get_clientsession
from homeassistant.helpers.typing import ConfigType

from .const import (
    API_URL,
    CARD_FILENAME,
    CARD_MODULE_URL,
    CARD_STATIC_URL,
    CONF_API_KEY,
    CONF_DEFAULT_MODEL,
    CONF_DEFAULT_STYLE,
    CONF_DEFAULT_VOICE,
    DEFAULT_MODEL,
    DEFAULT_STYLE,
    DEFAULT_VOICE,
    DOMAIN,
    GEMINI_CONVERSATION_DOMAIN,
    MODELS,
    VOICES,
)

_LOGGER = logging.getLogger(__name__)

_MODELS_SET = set(MODELS)
_VOICES_SET = set(VOICES)


def get_google_ai_api_key(hass: HomeAssistant) -> str | None:
    """Return an API key from the built-in Google Generative AI integration, if configured."""
    for entry in hass.config_entries.async_entries(GEMINI_CONVERSATION_DOMAIN):
        if api_key := entry.data.get("api_key"):
            return str(api_key).strip() or None
    return None


def _get_active_entry(hass: HomeAssistant) -> ConfigEntry | None:
    entries = hass.config_entries.async_entries(DOMAIN)
    return entries[0] if entries else None


def _resolve_api_key(hass: HomeAssistant) -> str | None:
    """Resolve Gemini API key from this integration first, falling back to Google Generative AI."""
    if entry := _get_active_entry(hass):
        key = entry.options.get(CONF_API_KEY) or entry.data.get(CONF_API_KEY)
        if key and str(key).strip():
            return str(key).strip()
    return get_google_ai_api_key(hass)


def _get_defaults(hass: HomeAssistant) -> dict[str, str]:
    entry = _get_active_entry(hass)
    if not entry:
        return {
            "default_model": DEFAULT_MODEL,
            "default_voice": DEFAULT_VOICE,
            "default_style": DEFAULT_STYLE,
        }
    return {
        "default_model": str(
            entry.options.get(CONF_DEFAULT_MODEL)
            or entry.data.get(CONF_DEFAULT_MODEL)
            or DEFAULT_MODEL
        ),
        "default_voice": str(
            entry.options.get(CONF_DEFAULT_VOICE)
            or entry.data.get(CONF_DEFAULT_VOICE)
            or DEFAULT_VOICE
        ),
        "default_style": str(
            entry.options.get(CONF_DEFAULT_STYLE)
            or entry.data.get(CONF_DEFAULT_STYLE)
            or DEFAULT_STYLE
        ),
    }


class GeminiTtsConfigView(HomeAssistantView):
    """Expose non-sensitive integration defaults to the frontend Lovelace card."""

    requires_auth = True
    url = "/api/gemini_tts/config"
    name = "api:gemini_tts:config"

    async def get(self, request: web.Request) -> web.Response:
        """Return default model, voice, and style settings."""
        hass: HomeAssistant = request.app["hass"]
        return self.json(_get_defaults(hass))


class GeminiTtsSpeakView(HomeAssistantView):
    """Generate Gemini 3.8 speech audio for authenticated dashboard clients."""

    requires_auth = True
    url = "/api/gemini_tts/speak"
    name = "api:gemini_tts:speak"

    async def post(self, request: web.Request) -> web.Response:
        """Generate a speech audio response."""
        hass: HomeAssistant = request.app["hass"]
        try:
            data: dict[str, Any] = await request.json()
        except ValueError:
            return self.json_message("Invalid JSON body", HTTPStatus.BAD_REQUEST)

        defaults = _get_defaults(hass)
        message = str(data.get("message", "")).strip()
        model = str(data.get("model") or defaults["default_model"])
        voice = str(data.get("voice") or defaults["default_voice"])
        style = str(
            data.get("style") if data.get("style") is not None else defaults["default_style"]
        ).strip()

        if not message or len(message) > 2000:
            return self.json_message(
                "Message must contain between 1 and 2000 characters",
                HTTPStatus.BAD_REQUEST,
            )
        if model not in _MODELS_SET:
            return self.json_message("Unsupported model", HTTPStatus.BAD_REQUEST)
        if voice not in _VOICES_SET:
            return self.json_message("Unsupported voice", HTTPStatus.BAD_REQUEST)
        if len(style) > 400:
            return self.json_message("Style prompt is too long", HTTPStatus.BAD_REQUEST)

        api_key = _resolve_api_key(hass)
        if not api_key:
            return self.json_message(
                "Gemini API key is not configured (set one in Gemini TTS or Google Generative AI integration)",
                HTTPStatus.SERVICE_UNAVAILABLE,
            )

        text_content: dict[str, Any] = {
            "type": "text",
            "text": message,
        }
        if style:
            text_content["annotations"] = [
                {
                    "type": "speech_metadata",
                    "style": style,
                }
            ]

        payload = {
            "model": model,
            "input": [
                {
                    "type": "user_input",
                    "content": [text_content],
                }
            ],
            "response_format": {"type": "audio"},
            "generation_config": {
                "speech_config": [
                    {
                        "voice": voice,
                    }
                ]
            },
        }

        session = async_get_clientsession(hass)
        try:
            async with session.post(
                API_URL,
                headers={"x-goog-api-key": api_key},
                json=payload,
                timeout=ClientTimeout(total=120),
            ) as response:
                if response.status >= 400:
                    err_body = await response.text()
                    _LOGGER.error(
                        "Gemini TTS API returned HTTP %s: %s",
                        response.status,
                        err_body[:500],
                    )
                    return self.json_message(
                        f"Gemini API returned HTTP {response.status}",
                        HTTPStatus.BAD_GATEWAY,
                    )
                result = await response.json()
        except (ClientError, TimeoutError) as err:
            _LOGGER.error("Gemini TTS API request failed: %s", err)
            return self.json_message(
                f"Gemini API request failed: {err}",
                HTTPStatus.BAD_GATEWAY,
            )

        audio = next(
            (
                content
                for step in reversed(result.get("steps", []))
                if step.get("type") == "model_output"
                for content in step.get("content", [])
                if content.get("type") == "audio" and content.get("data")
            ),
            None,
        )
        if audio is None:
            return self.json_message(
                "Gemini returned no audio",
                HTTPStatus.BAD_GATEWAY,
            )

        return self.json(
            {
                "audio": audio["data"],
                "mime_type": audio.get("mime_type", "audio/wav"),
            }
        )


async def _async_register_resources(hass: HomeAssistant) -> None:
    """Register HTTP views and bundled Lovelace card static resource once."""
    domain_data = hass.data.setdefault(DOMAIN, {})
    if domain_data.get("registered"):
        return

    hass.http.register_view(GeminiTtsConfigView())
    hass.http.register_view(GeminiTtsSpeakView())

    card_path = Path(__file__).parent / "frontend" / CARD_FILENAME
    await hass.http.async_register_static_paths(
        [
            StaticPathConfig(
                CARD_STATIC_URL,
                str(card_path),
                cache_headers=False,
            )
        ]
    )
    add_extra_js_url(hass, CARD_MODULE_URL)
    domain_data["registered"] = True


async def async_setup(hass: HomeAssistant, config: ConfigType) -> bool:
    """Set up the Gemini TTS component (supports YAML or Config Entry)."""
    if DOMAIN in config:
        await _async_register_resources(hass)
    return True


async def async_setup_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    """Set up Gemini TTS from a config entry."""
    await _async_register_resources(hass)
    return True


async def async_unload_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    """Unload a Gemini TTS config entry."""
    return True

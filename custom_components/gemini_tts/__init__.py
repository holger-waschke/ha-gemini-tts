"""Gemini TTS custom integration with bundled Lovelace reader card."""

from __future__ import annotations

import asyncio
from collections import deque
import json
import logging
import time
from http import HTTPStatus
from pathlib import Path
from typing import Any

from aiohttp import ClientError, ClientTimeout, web

from homeassistant.components.frontend import add_extra_js_url
from homeassistant.components.http import HomeAssistantView, StaticPathConfig
from homeassistant.config_entries import ConfigEntry, ConfigEntryState
from homeassistant.core import HomeAssistant
from homeassistant.helpers.aiohttp_client import async_get_clientsession
from homeassistant.helpers.typing import ConfigType

from .const import (
    API_URL,
    CARD_FILENAME,
    CARD_MODULE_URL,
    CARD_STATIC_URL,
    CONF_ADMIN_ONLY,
    CONF_API_KEY,
    CONF_DEFAULT_MODEL,
    CONF_DEFAULT_STYLE,
    CONF_DEFAULT_VOICE,
    DEFAULT_ADMIN_ONLY,
    DEFAULT_MODEL,
    DEFAULT_STYLE,
    DEFAULT_VOICE,
    DOMAIN,
    GEMINI_CONVERSATION_DOMAIN,
    MAX_CONCURRENT_REQUESTS,
    MAX_MESSAGE_LENGTH,
    MAX_REQUEST_BODY_BYTES,
    MAX_STYLE_LENGTH,
    MAX_UPSTREAM_RESPONSE_BYTES,
    MODELS,
    RATE_LIMIT_MAX_REQUESTS,
    RATE_LIMIT_WINDOW_SECONDS,
    SEMAPHORE_ACQUIRE_TIMEOUT,
    VOICES,
)

_LOGGER = logging.getLogger(__name__)

_MODELS_SET = set(MODELS)
_VOICES_SET = set(VOICES)


def is_valid_api_key(api_key: str) -> bool:
    """Return True if an API key has no control or whitespace characters."""
    if not api_key:
        return True
    return all(ord(ch) > 32 and ord(ch) < 127 for ch in api_key)


def get_google_ai_api_key(hass: HomeAssistant) -> str | None:
    """Return an API key from the built-in Google Generative AI integration, if configured."""
    for entry in hass.config_entries.async_entries(GEMINI_CONVERSATION_DOMAIN):
        if entry.state is not ConfigEntryState.LOADED:
            continue
        raw = entry.data.get("api_key")
        if isinstance(raw, str):
            key = raw.strip()
            if key and is_valid_api_key(key):
                return key
    return None


def _get_domain_data(hass: HomeAssistant) -> dict[str, Any]:
    data = hass.data.setdefault(DOMAIN, {})
    data.setdefault("active_entries", set())
    data.setdefault("rate_limits", {})
    if "semaphore" not in data:
        data["semaphore"] = asyncio.Semaphore(MAX_CONCURRENT_REQUESTS)
    return data


def _get_active_entry(hass: HomeAssistant) -> ConfigEntry | None:
    active_ids: set[str] = _get_domain_data(hass)["active_entries"]
    for entry in hass.config_entries.async_entries(DOMAIN):
        if entry.entry_id in active_ids and entry.state is ConfigEntryState.LOADED:
            return entry
    return None


def _is_integration_active(hass: HomeAssistant) -> bool:
    return _get_active_entry(hass) is not None


def _resolve_api_key(hass: HomeAssistant) -> str | None:
    """Resolve Gemini API key from this integration first, falling back to Google Generative AI."""
    entry = _get_active_entry(hass)
    if entry is None:
        return None
    for source in (entry.options, entry.data):
        raw = source.get(CONF_API_KEY)
        if isinstance(raw, str):
            key = raw.strip()
            if key and is_valid_api_key(key):
                return key
    return get_google_ai_api_key(hass)


def _get_setting(entry: ConfigEntry | None, key: str, default: Any) -> Any:
    if entry is None:
        return default
    if key in entry.options:
        return entry.options[key]
    if key in entry.data:
        return entry.data[key]
    return default


def _get_defaults(hass: HomeAssistant) -> dict[str, str]:
    entry = _get_active_entry(hass)
    model = _get_setting(entry, CONF_DEFAULT_MODEL, DEFAULT_MODEL)
    voice = _get_setting(entry, CONF_DEFAULT_VOICE, DEFAULT_VOICE)
    style = _get_setting(entry, CONF_DEFAULT_STYLE, DEFAULT_STYLE)
    return {
        "default_model": model if isinstance(model, str) and model in _MODELS_SET else DEFAULT_MODEL,
        "default_voice": voice if isinstance(voice, str) and voice in _VOICES_SET else DEFAULT_VOICE,
        "default_style": style if isinstance(style, str) else DEFAULT_STYLE,
    }


def _is_admin_only(hass: HomeAssistant) -> bool:
    entry = _get_active_entry(hass)
    if entry is None:
        return True
    return bool(_get_setting(entry, CONF_ADMIN_ONLY, DEFAULT_ADMIN_ONLY))


def _check_rate_limit(hass: HomeAssistant, user_key: str) -> bool:
    """Enforce a per-user sliding-window rate limit."""
    now = time.monotonic()
    cutoff = now - RATE_LIMIT_WINDOW_SECONDS
    rate_limits: dict[str, deque[float]] = _get_domain_data(hass)["rate_limits"]

    if len(rate_limits) > 256:
        stale = [k for k, q in rate_limits.items() if not q or q[-1] < cutoff]
        for k in stale:
            del rate_limits[k]

    bucket = rate_limits.setdefault(user_key, deque())
    while bucket and bucket[0] < cutoff:
        bucket.popleft()
    if len(bucket) >= RATE_LIMIT_MAX_REQUESTS:
        return False
    bucket.append(now)
    return True


async def _read_bounded_stream(stream: Any, max_bytes: int) -> bytes | None:
    """Read an aiohttp StreamReader up to max_bytes, returning None if exceeded."""
    buf = bytearray()
    async for chunk in stream.iter_chunked(4096):
        buf.extend(chunk)
        if len(buf) > max_bytes:
            return None
    return bytes(buf)


class GeminiTtsConfigView(HomeAssistantView):
    """Expose non-sensitive integration defaults to the frontend Lovelace card."""

    requires_auth = True
    url = "/api/gemini_tts/config"
    name = "api:gemini_tts:config"

    async def get(self, request: web.Request) -> web.Response:
        """Return default model, voice, and style settings."""
        hass: HomeAssistant = request.app["hass"]
        if not _is_integration_active(hass):
            return self.json_message(
                "Gemini TTS integration is not loaded",
                HTTPStatus.SERVICE_UNAVAILABLE,
            )
        return self.json(_get_defaults(hass))


class GeminiTtsSpeakView(HomeAssistantView):
    """Generate Gemini 3.8 speech audio for authenticated dashboard clients."""

    requires_auth = True
    url = "/api/gemini_tts/speak"
    name = "api:gemini_tts:speak"

    async def post(self, request: web.Request) -> web.Response:
        """Generate a speech audio response."""
        hass: HomeAssistant = request.app["hass"]
        if not _is_integration_active(hass):
            return self.json_message(
                "Gemini TTS integration is not loaded",
                HTTPStatus.SERVICE_UNAVAILABLE,
            )

        hass_user = request.get("hass_user")
        if _is_admin_only(hass) and (hass_user is None or not hass_user.is_admin):
            return self.json_message(
                "Administrator access is required for Gemini TTS",
                HTTPStatus.FORBIDDEN,
            )

        user_key = hass_user.id if hass_user is not None else "anonymous"
        if not _check_rate_limit(hass, user_key):
            return self.json_message(
                "Too many TTS requests, please try again shortly",
                HTTPStatus.TOO_MANY_REQUESTS,
            )

        if request.content_length is not None and request.content_length > MAX_REQUEST_BODY_BYTES:
            return self.json_message(
                "Request body is too large",
                HTTPStatus.REQUEST_ENTITY_TOO_LARGE,
            )

        raw_body = await _read_bounded_stream(request.content, MAX_REQUEST_BODY_BYTES)
        if raw_body is None:
            return self.json_message(
                "Request body is too large",
                HTTPStatus.REQUEST_ENTITY_TOO_LARGE,
            )

        try:
            data = json.loads(raw_body.decode("utf-8"))
        except (UnicodeDecodeError, ValueError, RecursionError):
            return self.json_message("Invalid JSON body", HTTPStatus.BAD_REQUEST)

        if not isinstance(data, dict):
            return self.json_message("JSON body must be an object", HTTPStatus.BAD_REQUEST)

        defaults = _get_defaults(hass)
        raw_message = data.get("message")
        raw_model = (
            data.get("model")
            if "model" in data and data.get("model") is not None
            else defaults["default_model"]
        )
        raw_voice = (
            data.get("voice")
            if "voice" in data and data.get("voice") is not None
            else defaults["default_voice"]
        )
        raw_style = (
            data.get("style")
            if "style" in data and data.get("style") is not None
            else defaults["default_style"]
        )

        if not isinstance(raw_message, str):
            return self.json_message("Message must be a string", HTTPStatus.BAD_REQUEST)
        if not isinstance(raw_model, str):
            return self.json_message("Model must be a string", HTTPStatus.BAD_REQUEST)
        if not isinstance(raw_voice, str):
            return self.json_message("Voice must be a string", HTTPStatus.BAD_REQUEST)
        if not isinstance(raw_style, str):
            return self.json_message("Style must be a string", HTTPStatus.BAD_REQUEST)

        message = raw_message.strip()
        model = raw_model.strip()
        voice = raw_voice.strip()
        style = raw_style.strip()

        if not message or len(message) > MAX_MESSAGE_LENGTH:
            return self.json_message(
                f"Message must contain between 1 and {MAX_MESSAGE_LENGTH} characters",
                HTTPStatus.BAD_REQUEST,
            )
        if model not in _MODELS_SET:
            return self.json_message("Unsupported model", HTTPStatus.BAD_REQUEST)
        if voice not in _VOICES_SET:
            return self.json_message("Unsupported voice", HTTPStatus.BAD_REQUEST)
        if len(style) > MAX_STYLE_LENGTH:
            return self.json_message("Style prompt is too long", HTTPStatus.BAD_REQUEST)

        api_key = _resolve_api_key(hass)
        if not api_key:
            return self.json_message(
                "Gemini API key is not configured",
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

        semaphore: asyncio.Semaphore = _get_domain_data(hass)["semaphore"]
        try:
            await asyncio.wait_for(semaphore.acquire(), timeout=SEMAPHORE_ACQUIRE_TIMEOUT)
        except TimeoutError:
            return self.json_message(
                "TTS service is currently busy, please retry shortly",
                HTTPStatus.TOO_MANY_REQUESTS,
            )

        session = async_get_clientsession(hass)
        try:
            async with session.post(
                API_URL,
                headers={"x-goog-api-key": api_key},
                json=payload,
                allow_redirects=False,
                timeout=ClientTimeout(total=120),
            ) as response:
                if 300 <= response.status < 400:
                    _LOGGER.error("Gemini TTS API returned unexpected redirect HTTP %s", response.status)
                    return self.json_message(
                        "Gemini API returned an unexpected redirect",
                        HTTPStatus.BAD_GATEWAY,
                    )
                if response.status >= 400:
                    err_bytes = await response.content.read(1024)
                    err_snippet = err_bytes.decode("utf-8", errors="replace")[:500]
                    _LOGGER.error(
                        "Gemini TTS API returned HTTP %s: %r",
                        response.status,
                        err_snippet,
                    )
                    return self.json_message(
                        f"Gemini API returned HTTP {response.status}",
                        HTTPStatus.BAD_GATEWAY,
                    )

                resp_bytes = await _read_bounded_stream(
                    response.content, MAX_UPSTREAM_RESPONSE_BYTES
                )
                if resp_bytes is None:
                    _LOGGER.error("Gemini TTS API response exceeded size limit")
                    return self.json_message(
                        "Gemini API response exceeded maximum size",
                        HTTPStatus.BAD_GATEWAY,
                    )
                try:
                    result = json.loads(resp_bytes.decode("utf-8"))
                except (UnicodeDecodeError, ValueError, RecursionError):
                    _LOGGER.error("Gemini TTS API returned invalid JSON")
                    return self.json_message(
                        "Gemini API returned an invalid response",
                        HTTPStatus.BAD_GATEWAY,
                    )
        except (ClientError, TimeoutError) as err:
            _LOGGER.error("Gemini TTS API request failed: %s", err)
            return self.json_message(
                "Gemini API request failed",
                HTTPStatus.BAD_GATEWAY,
            )
        finally:
            semaphore.release()

        if not isinstance(result, dict):
            return self.json_message(
                "Gemini API returned an unexpected response",
                HTTPStatus.BAD_GATEWAY,
            )

        steps = result.get("steps")
        audio = None
        if isinstance(steps, list):
            for step in reversed(steps):
                if not isinstance(step, dict) or step.get("type") != "model_output":
                    continue
                contents = step.get("content")
                if not isinstance(contents, list):
                    continue
                for content in contents:
                    if (
                        isinstance(content, dict)
                        and content.get("type") == "audio"
                        and isinstance(content.get("data"), str)
                        and content["data"]
                    ):
                        audio = content
                        break
                if audio is not None:
                    break

        if audio is None:
            return self.json_message(
                "Gemini returned no audio",
                HTTPStatus.BAD_GATEWAY,
            )

        mime_type = audio.get("mime_type")
        if not isinstance(mime_type, str) or not mime_type.startswith("audio/"):
            mime_type = "audio/wav"

        return self.json(
            {
                "audio": audio["data"],
                "mime_type": mime_type,
            }
        )


async def _async_register_resources(hass: HomeAssistant) -> None:
    """Register HTTP views and bundled Lovelace card static resource once."""
    domain_data = _get_domain_data(hass)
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
    """Set up the Gemini TTS component (configured via UI Config Entry)."""
    return True


async def async_setup_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    """Set up Gemini TTS from a config entry."""
    _get_domain_data(hass)["active_entries"].add(entry.entry_id)
    await _async_register_resources(hass)
    return True


async def async_unload_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    """Unload a Gemini TTS config entry and revoke active status."""
    _get_domain_data(hass)["active_entries"].discard(entry.entry_id)
    return True

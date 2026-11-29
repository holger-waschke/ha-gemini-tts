"""Config flow and options flow for the Gemini TTS integration."""

from __future__ import annotations

from typing import Any

import voluptuous as vol

from homeassistant import config_entries
from homeassistant.core import callback
from homeassistant.data_entry_flow import FlowResult
from homeassistant.helpers import selector

from . import get_google_ai_api_key
from .const import (
    CONF_API_KEY,
    CONF_DEFAULT_MODEL,
    CONF_DEFAULT_STYLE,
    CONF_DEFAULT_VOICE,
    DEFAULT_MODEL,
    DEFAULT_STYLE,
    DEFAULT_VOICE,
    DOMAIN,
    MODELS,
    VOICES,
)


def _build_schema(
    *,
    has_google_ai_key: bool,
    api_key: str = "",
    default_model: str = DEFAULT_MODEL,
    default_voice: str = DEFAULT_VOICE,
    default_style: str = DEFAULT_STYLE,
) -> vol.Schema:
    api_key_field = (
        vol.Optional(CONF_API_KEY, default=api_key)
        if has_google_ai_key
        else vol.Required(CONF_API_KEY, default=api_key)
    )
    return vol.Schema(
        {
            api_key_field: selector.TextSelector(
                selector.TextSelectorConfig(type=selector.TextSelectorType.PASSWORD)
            ),
            vol.Required(CONF_DEFAULT_MODEL, default=default_model): selector.SelectSelector(
                selector.SelectSelectorConfig(
                    options=list(MODELS),
                    mode=selector.SelectSelectorMode.DROPDOWN,
                )
            ),
            vol.Required(CONF_DEFAULT_VOICE, default=default_voice): selector.SelectSelector(
                selector.SelectSelectorConfig(
                    options=list(VOICES),
                    mode=selector.SelectSelectorMode.DROPDOWN,
                )
            ),
            vol.Optional(CONF_DEFAULT_STYLE, default=default_style): selector.TextSelector(
                selector.TextSelectorConfig(type=selector.TextSelectorType.TEXT)
            ),
        }
    )


class GeminiTtsConfigFlow(config_entries.ConfigFlow, domain=DOMAIN):
    """Handle a config flow for Gemini TTS."""

    VERSION = 1

    async def async_step_user(
        self, user_input: dict[str, Any] | None = None
    ) -> FlowResult:
        """Handle the initial configuration step."""
        await self.async_set_unique_id(DOMAIN)
        self._abort_if_unique_id_configured()

        has_google_ai_key = get_google_ai_api_key(self.hass) is not None
        errors: dict[str, str] = {}

        if user_input is not None:
            api_key = str(user_input.get(CONF_API_KEY, "")).strip()
            if not api_key and not has_google_ai_key:
                errors[CONF_API_KEY] = "api_key_required"
            else:
                data = {
                    CONF_API_KEY: api_key,
                    CONF_DEFAULT_MODEL: user_input.get(CONF_DEFAULT_MODEL, DEFAULT_MODEL),
                    CONF_DEFAULT_VOICE: user_input.get(CONF_DEFAULT_VOICE, DEFAULT_VOICE),
                    CONF_DEFAULT_STYLE: str(
                        user_input.get(CONF_DEFAULT_STYLE, DEFAULT_STYLE)
                    ).strip(),
                }
                return self.async_create_entry(title="Gemini TTS", data=data)

        return self.async_show_form(
            step_id="user",
            data_schema=_build_schema(
                has_google_ai_key=has_google_ai_key,
                api_key=user_input.get(CONF_API_KEY, "") if user_input else "",
                default_model=(
                    user_input.get(CONF_DEFAULT_MODEL, DEFAULT_MODEL)
                    if user_input
                    else DEFAULT_MODEL
                ),
                default_voice=(
                    user_input.get(CONF_DEFAULT_VOICE, DEFAULT_VOICE)
                    if user_input
                    else DEFAULT_VOICE
                ),
                default_style=(
                    user_input.get(CONF_DEFAULT_STYLE, DEFAULT_STYLE)
                    if user_input
                    else DEFAULT_STYLE
                ),
            ),
            errors=errors,
            description_placeholders={
                "key_hint": (
                    "Leave blank to automatically reuse your Google Generative AI API key."
                    if has_google_ai_key
                    else "Enter your Google Gemini API key."
                )
            },
        )

    @staticmethod
    @callback
    def async_get_options_flow(
        config_entry: config_entries.ConfigEntry,
    ) -> GeminiTtsOptionsFlow:
        """Return the options flow handler."""
        return GeminiTtsOptionsFlow()


class GeminiTtsOptionsFlow(config_entries.OptionsFlow):
    """Handle options for Gemini TTS."""

    async def async_step_init(
        self, user_input: dict[str, Any] | None = None
    ) -> FlowResult:
        """Manage Gemini TTS options."""
        has_google_ai_key = get_google_ai_api_key(self.hass) is not None
        errors: dict[str, str] = {}

        if user_input is not None:
            api_key = str(user_input.get(CONF_API_KEY, "")).strip()
            if not api_key and not has_google_ai_key:
                errors[CONF_API_KEY] = "api_key_required"
            else:
                return self.async_create_entry(
                    title="",
                    data={
                        CONF_API_KEY: api_key,
                        CONF_DEFAULT_MODEL: user_input.get(CONF_DEFAULT_MODEL, DEFAULT_MODEL),
                        CONF_DEFAULT_VOICE: user_input.get(CONF_DEFAULT_VOICE, DEFAULT_VOICE),
                        CONF_DEFAULT_STYLE: str(
                            user_input.get(CONF_DEFAULT_STYLE, DEFAULT_STYLE)
                        ).strip(),
                    },
                )

        current_api_key = str(
            self.config_entry.options.get(
                CONF_API_KEY, self.config_entry.data.get(CONF_API_KEY, "")
            )
        )
        current_model = str(
            self.config_entry.options.get(
                CONF_DEFAULT_MODEL,
                self.config_entry.data.get(CONF_DEFAULT_MODEL, DEFAULT_MODEL),
            )
        )
        current_voice = str(
            self.config_entry.options.get(
                CONF_DEFAULT_VOICE,
                self.config_entry.data.get(CONF_DEFAULT_VOICE, DEFAULT_VOICE),
            )
        )
        current_style = str(
            self.config_entry.options.get(
                CONF_DEFAULT_STYLE,
                self.config_entry.data.get(CONF_DEFAULT_STYLE, DEFAULT_STYLE),
            )
        )

        return self.async_show_form(
            step_id="init",
            data_schema=_build_schema(
                has_google_ai_key=has_google_ai_key,
                api_key=current_api_key,
                default_model=current_model,
                default_voice=current_voice,
                default_style=current_style,
            ),
            errors=errors,
        )

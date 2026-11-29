"""Config flow and options flow for the Gemini TTS integration."""

from __future__ import annotations

from typing import Any

import voluptuous as vol

from homeassistant import config_entries
from homeassistant.core import callback
from homeassistant.data_entry_flow import FlowResult
from homeassistant.helpers import selector

from . import get_google_ai_api_key, is_valid_api_key
from .const import (
    CONF_ADMIN_ONLY,
    CONF_API_KEY,
    CONF_CLEAR_API_KEY,
    CONF_DEFAULT_MODEL,
    CONF_DEFAULT_STYLE,
    CONF_DEFAULT_VOICE,
    DEFAULT_ADMIN_ONLY,
    DEFAULT_MODEL,
    DEFAULT_STYLE,
    DEFAULT_VOICE,
    DOMAIN,
    MAX_STYLE_LENGTH,
    MODELS,
    VOICES,
)


def _build_user_schema(
    *,
    has_google_ai_key: bool,
    default_model: str = DEFAULT_MODEL,
    default_voice: str = DEFAULT_VOICE,
    default_style: str = DEFAULT_STYLE,
    admin_only: bool = DEFAULT_ADMIN_ONLY,
) -> vol.Schema:
    # Never echo secrets back as schema defaults.
    api_key_field = (
        vol.Optional(CONF_API_KEY, default="")
        if has_google_ai_key
        else vol.Required(CONF_API_KEY)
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
            vol.Optional(CONF_ADMIN_ONLY, default=admin_only): selector.BooleanSelector(),
        }
    )


def _build_options_schema(
    *,
    has_dedicated_key: bool,
    has_google_ai_key: bool,
    default_model: str = DEFAULT_MODEL,
    default_voice: str = DEFAULT_VOICE,
    default_style: str = DEFAULT_STYLE,
    admin_only: bool = DEFAULT_ADMIN_ONLY,
) -> vol.Schema:
    # Never pre-populate stored API keys in form defaults.
    fields: dict[Any, Any] = {
        vol.Optional(CONF_API_KEY, default=""): selector.TextSelector(
            selector.TextSelectorConfig(type=selector.TextSelectorType.PASSWORD)
        ),
    }
    if has_dedicated_key and has_google_ai_key:
        fields[vol.Optional(CONF_CLEAR_API_KEY, default=False)] = selector.BooleanSelector()

    fields.update(
        {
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
            vol.Optional(CONF_ADMIN_ONLY, default=admin_only): selector.BooleanSelector(),
        }
    )
    return vol.Schema(fields)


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
            default_style = str(user_input.get(CONF_DEFAULT_STYLE, DEFAULT_STYLE)).strip()

            if not api_key and not has_google_ai_key:
                errors[CONF_API_KEY] = "api_key_required"
            elif api_key and not is_valid_api_key(api_key):
                errors[CONF_API_KEY] = "invalid_api_key"
            elif len(default_style) > MAX_STYLE_LENGTH:
                errors[CONF_DEFAULT_STYLE] = "style_too_long"
            else:
                data: dict[str, Any] = {
                    CONF_DEFAULT_MODEL: user_input.get(CONF_DEFAULT_MODEL, DEFAULT_MODEL),
                    CONF_DEFAULT_VOICE: user_input.get(CONF_DEFAULT_VOICE, DEFAULT_VOICE),
                    CONF_DEFAULT_STYLE: default_style,
                    CONF_ADMIN_ONLY: bool(user_input.get(CONF_ADMIN_ONLY, DEFAULT_ADMIN_ONLY)),
                }
                if api_key:
                    data[CONF_API_KEY] = api_key
                return self.async_create_entry(title="Gemini TTS", data=data)

        return self.async_show_form(
            step_id="user",
            data_schema=_build_user_schema(
                has_google_ai_key=has_google_ai_key,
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
                    str(user_input.get(CONF_DEFAULT_STYLE, DEFAULT_STYLE))
                    if user_input
                    else DEFAULT_STYLE
                ),
                admin_only=(
                    bool(user_input.get(CONF_ADMIN_ONLY, DEFAULT_ADMIN_ONLY))
                    if user_input
                    else DEFAULT_ADMIN_ONLY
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
        existing_key = str(
            self.config_entry.options.get(CONF_API_KEY)
            or self.config_entry.data.get(CONF_API_KEY)
            or ""
        ).strip()
        has_dedicated_key = bool(existing_key)
        errors: dict[str, str] = {}

        if user_input is not None:
            new_api_key = str(user_input.get(CONF_API_KEY, "")).strip()
            clear_api_key = bool(user_input.get(CONF_CLEAR_API_KEY, False))
            default_style = str(user_input.get(CONF_DEFAULT_STYLE, DEFAULT_STYLE)).strip()

            if new_api_key and not is_valid_api_key(new_api_key):
                errors[CONF_API_KEY] = "invalid_api_key"
            elif clear_api_key and not new_api_key and not has_google_ai_key:
                errors[CONF_API_KEY] = "api_key_required"
            elif not existing_key and not new_api_key and not has_google_ai_key:
                errors[CONF_API_KEY] = "api_key_required"
            elif len(default_style) > MAX_STYLE_LENGTH:
                errors[CONF_DEFAULT_STYLE] = "style_too_long"
            else:
                new_data = dict(self.config_entry.data)
                if new_api_key:
                    new_data[CONF_API_KEY] = new_api_key
                elif clear_api_key:
                    new_data.pop(CONF_API_KEY, None)
                elif existing_key and CONF_API_KEY not in new_data:
                    # Migrate legacy key stored in entry.options into entry.data.
                    new_data[CONF_API_KEY] = existing_key

                # Store secret solely in entry.data (never duplicated in options).
                if new_data != dict(self.config_entry.data):
                    self.hass.config_entries.async_update_entry(
                        self.config_entry,
                        data=new_data,
                    )

                new_options = {
                    CONF_DEFAULT_MODEL: user_input.get(CONF_DEFAULT_MODEL, DEFAULT_MODEL),
                    CONF_DEFAULT_VOICE: user_input.get(CONF_DEFAULT_VOICE, DEFAULT_VOICE),
                    CONF_DEFAULT_STYLE: default_style,
                    CONF_ADMIN_ONLY: bool(user_input.get(CONF_ADMIN_ONLY, DEFAULT_ADMIN_ONLY)),
                }
                return self.async_create_entry(title="", data=new_options)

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
            self.config_entry.options[CONF_DEFAULT_STYLE]
            if CONF_DEFAULT_STYLE in self.config_entry.options
            else self.config_entry.data.get(CONF_DEFAULT_STYLE, DEFAULT_STYLE)
        )
        current_admin_only = bool(
            self.config_entry.options.get(
                CONF_ADMIN_ONLY,
                self.config_entry.data.get(CONF_ADMIN_ONLY, DEFAULT_ADMIN_ONLY),
            )
        )

        return self.async_show_form(
            step_id="init",
            data_schema=_build_options_schema(
                has_dedicated_key=has_dedicated_key,
                has_google_ai_key=has_google_ai_key,
                default_model=current_model,
                default_voice=current_voice,
                default_style=current_style,
                admin_only=current_admin_only,
            ),
            errors=errors,
        )

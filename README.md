# Gemini TTS for Home Assistant

[![HACS / Marketplace Custom Integration](https://img.shields.io/badge/Home%20Assistant-Marketplace%20%2F%20HACS-41BDF5.svg)](https://github.com/holger-waschke/ha-gemini-tts)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

A Home Assistant custom integration with a bundled Lovelace reader card (`custom:gemini-tts-card`) for reading articles and long texts aloud directly in your browser or the Home Assistant Companion App (including iOS WebKit) using **Google Gemini 3.8 TTS**.

![Gemini TTS Reader Card](docs/screenshot.png)

## Features

- **Gemini 3.8 Flash-Lite & Flash TTS** with all 30 built-in Gemini voices and customizable narration style prompts, plus optional fallback to any Home Assistant native `tts.*` entity.
- **Zero manual frontend setup**: The Lovelace card and its visual Card Editor are automatically served and registered by the integration.
- **Automatic API key reuse**: If you already configured the built-in **Google Generative AI** integration, Gemini TTS can reuse its API key automatically — or you can enter a dedicated Gemini API key in the UI Config Flow.
- **Long-text chunking & prefetching**: Automatically splits long articles on sentence boundaries and prefetches the next chunk in the background for seamless playback.
- **Pitch-preserving playback speed** (`0.75x` – `2.0x`): Live speed switching using Web Audio API WSOLA time-stretching (no chipmunk effect, remembers your speed in `localStorage`, works on iOS WebKit).
- **Scrubbable progress bar & ±5s skip controls**: Drag/tap anywhere in the chunk or skip 5 seconds back/forward across chunk boundaries, even while paused.
- **Subtle reading view with word sync**: Whisper-soft 3-word fading highlight synced via sentence-to-pause audio analysis; tap any word to jump directly to it, or toggle back to editing anytime.
- **Smart audio caching**: Re-clicking **Read aloud** without changing the text/settings replays instantly from memory or IndexedDB with zero extra Gemini API calls.
- **International UI**: Automatically follows your Home Assistant language (English & German built-in) and includes quick **Paste** and **Clear** helpers.

## Installation

### Home Assistant Marketplace / HACS (Recommended)

1. Open **Settings → Marketplace** (or **HACS**) in Home Assistant.
2. Open the menu (`⋮`) → **Custom repositories**.
3. Add `https://github.com/holger-waschke/ha-gemini-tts` with category **Integration**.
4. Search for **Gemini TTS** and click **Download**.
5. Restart Home Assistant.
6. Go to **Settings → Devices & services → Add integration → Gemini TTS**.
   - If you already use **Google Generative AI**, leave the API key blank to reuse your existing key.
   - Otherwise, enter your Google Gemini API key.

### Manual Installation

1. Copy `custom_components/gemini_tts` into your Home Assistant `/config/custom_components/gemini_tts` folder.
2. Restart Home Assistant.
3. Add the **Gemini TTS** integration via **Settings → Devices & services**.

## Adding the Card to Your Dashboard

1. Edit any dashboard and click **+ Add Card**.
2. Search for **Gemini TTS Reader** (`custom:gemini-tts-card`).
3. Configure options visually in the Card Editor, or use YAML:

```yaml
type: custom:gemini-tts-card
title: News Reader
language: auto # auto, en, or de
default_model: gemini-3.8-flash-lite-tts # gemini-3.8-flash-lite-tts | gemini-3.8-flash-tts | ha-native-tts
default_voice: Charon
style: Calm, clear news narration with natural pacing
native_tts_entity: tts.google_ai_tts # optional, used when HA native TTS is selected
tts_language: en-US # optional, auto-detected if omitted
prevent_refresh: false # optional: set true to keep dashboard active during long playback
```

## Card Options

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `title` | string | Localized default | Card header title |
| `language` | string | `auto` | UI language (`auto`, `en`, or `de`) |
| `default_model` | string | `gemini-3.8-flash-lite-tts` | Pre-selected TTS model |
| `default_voice` | string | `Charon` | Pre-selected Gemini voice |
| `style` | string | Integration default | Default narration style prompt sent to Gemini 3.8 TTS |
| `native_tts_entity` | string | `tts.google_ai_tts` | Home Assistant TTS entity used when *Home Assistant native TTS* is selected |
| `tts_language` | string | Auto from HA locale | BCP-47 language code passed to the native TTS entity |
| `persist_cache` | boolean | `true` | Persist hashed audio cache in IndexedDB for 60 minutes (set `false` on shared kiosks/tablets) |
| `prevent_refresh` | boolean | `false` | Opt-in: prevents Home Assistant from suspending/refreshing the dashboard tab while audio is playing |

## Development & Tests

```bash
node --check custom_components/gemini_tts/frontend/gemini-tts-card.js
node tests/test_card.mjs
python3 -m py_compile custom_components/gemini_tts/*.py
```

## License

MIT — see [LICENSE](LICENSE).

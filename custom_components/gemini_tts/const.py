"""Constants for the Gemini TTS integration."""

DOMAIN = "gemini_tts"
VERSION = "1.0.0"

GEMINI_CONVERSATION_DOMAIN = "google_generative_ai_conversation"
API_URL = "https://generativelanguage.googleapis.com/v1beta/interactions"

CONF_API_KEY = "api_key"
CONF_DEFAULT_MODEL = "default_model"
CONF_DEFAULT_VOICE = "default_voice"
CONF_DEFAULT_STYLE = "default_style"

DEFAULT_MODEL = "gemini-3.8-flash-lite-tts"
DEFAULT_VOICE = "Charon"
DEFAULT_STYLE = "Calm, clear narration with natural pacing"

FRONTEND_BASE_PATH = "/gemini_tts"
CARD_FILENAME = "gemini-tts-card.js"
CARD_STATIC_URL = f"{FRONTEND_BASE_PATH}/{CARD_FILENAME}"
CARD_MODULE_URL = f"{CARD_STATIC_URL}?v={VERSION}"

MODELS: tuple[str, ...] = (
    "gemini-3.8-flash-lite-tts",
    "gemini-3.8-flash-tts",
)

VOICES: tuple[str, ...] = (
    "Charon",
    "Gacrux",
    "Sulafat",
    "Kore",
    "Iapetus",
    "Rasalgethi",
    "Achernar",
    "Vindemiatrix",
    "Aoede",
    "Puck",
    "Zephyr",
    "Fenrir",
    "Leda",
    "Orus",
    "Callirrhoe",
    "Autonoe",
    "Enceladus",
    "Umbriel",
    "Algieba",
    "Despina",
    "Erinome",
    "Algenib",
    "Laomedeia",
    "Alnilam",
    "Schedar",
    "Pulcherrima",
    "Achird",
    "Zubenelgenubi",
    "Sadachbia",
    "Sadaltager",
)

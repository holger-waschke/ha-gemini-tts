"""Constants for the Gemini TTS integration."""

DOMAIN = "gemini_tts"
VERSION = "1.0.2"

GEMINI_CONVERSATION_DOMAIN = "google_generative_ai_conversation"
API_URL = "https://generativelanguage.googleapis.com/v1beta/interactions"

CONF_API_KEY = "api_key"
CONF_CLEAR_API_KEY = "clear_api_key"
CONF_DEFAULT_MODEL = "default_model"
CONF_DEFAULT_VOICE = "default_voice"
CONF_DEFAULT_STYLE = "default_style"
CONF_ADMIN_ONLY = "admin_only"

DEFAULT_MODEL = "gemini-3.8-flash-lite-tts"
DEFAULT_VOICE = "Charon"
DEFAULT_STYLE = "Calm, clear narration with natural pacing"
DEFAULT_ADMIN_ONLY = False

MAX_REQUEST_BODY_BYTES = 16384
MAX_UPSTREAM_RESPONSE_BYTES = 20 * 1024 * 1024
MAX_MESSAGE_LENGTH = 2000
MAX_STYLE_LENGTH = 400
MAX_CONCURRENT_REQUESTS = 3
SEMAPHORE_ACQUIRE_TIMEOUT = 2.0
RATE_LIMIT_MAX_REQUESTS = 30
RATE_LIMIT_WINDOW_SECONDS = 60.0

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

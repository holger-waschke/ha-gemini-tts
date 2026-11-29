const CARD_VERSION = "1.0.2";
const SPEED_STORAGE_KEY = "geminiTtsPlaybackSpeed";
const SPEED_OPTIONS = [0.75, 0.85, 1, 1.15, 1.25, 1.5, 1.75, 2];
const SKIP_SECONDS = 5;
const MAX_TEXT_LENGTH = 50000;
const MAX_CACHE_BYTES = 30 * 1024 * 1024;
const CACHE_TTL_MS = 60 * 60 * 1000;
const CACHE_DB_NAME = "gemini-tts-card-cache";
const CACHE_STORE_NAME = "audio";
const CACHE_META_KEY = "meta";
const DEFAULT_MODEL = "gemini-3.8-flash-lite-tts";
const DEFAULT_VOICE = "Charon";
const DEFAULT_STYLE = "Calm, clear narration with natural pacing";
const DEFAULT_NATIVE_ENTITY = "tts.google_ai_tts";

const MODELS = [
  { value: "gemini-3.8-flash-lite-tts", key: "model_flash_lite" },
  { value: "gemini-3.8-flash-tts", key: "model_flash" },
  { value: "ha-native-tts", key: "model_native" },
];

const VOICES = [
  ["Charon", "informative", "informativ"],
  ["Gacrux", "mature", "reif"],
  ["Sulafat", "warm", "warm"],
  ["Kore", "firm", "bestimmt"],
  ["Iapetus", "clear", "klar"],
  ["Rasalgethi", "informative", "informativ"],
  ["Achernar", "soft", "sanft"],
  ["Vindemiatrix", "gentle", "behutsam"],
  ["Aoede", "breezy", "luftig"],
  ["Puck", "upbeat", "lebhaft"],
  ["Zephyr", "bright", "hell"],
  ["Fenrir", "excitable", "angeregt"],
  ["Leda", "youthful", "jugendlich"],
  ["Orus", "firm", "bestimmt"],
  ["Callirrhoe", "easy-going", "gelassen"],
  ["Autonoe", "bright", "hell"],
  ["Enceladus", "breathy", "hauchig"],
  ["Umbriel", "easy-going", "gelassen"],
  ["Algieba", "smooth", "weich"],
  ["Despina", "smooth", "weich"],
  ["Erinome", "clear", "klar"],
  ["Algenib", "gravelly", "rau"],
  ["Laomedeia", "upbeat", "lebhaft"],
  ["Alnilam", "firm", "bestimmt"],
  ["Schedar", "even", "gleichmaessig"],
  ["Pulcherrima", "forward", "direkt"],
  ["Achird", "friendly", "freundlich"],
  ["Zubenelgenubi", "casual", "locker"],
  ["Sadachbia", "lively", "lebendig"],
  ["Sadaltager", "knowledgeable", "sachkundig"],
];

const I18N = {
  en: {
    default_title: "Gemini TTS Reader",
    model: "Model",
    voice: "Voice",
    speed: "Speed",
    style: "Narration style",
    style_placeholder: "e.g. Calm, clear news narration with natural pacing",
    style_toggle: "Style",
    model_flash_lite: "Gemini 3.8 Flash-Lite (faster)",
    model_flash: "Gemini 3.8 Flash (best quality)",
    model_native: "Home Assistant native TTS",
    text_placeholder: "Paste or type text to read aloud...",
    read: "Read aloud",
    pause: "Pause",
    resume: "Resume",
    pause_resume: "Pause / Resume",
    stop: "Stop",
    skip_back_title: "Skip back 5 seconds",
    skip_forward_title: "Skip forward 5 seconds",
    paste: "Paste",
    clear: "Clear",
    edit_text: "Edit text",
    reader_mode: "Reader view",
    reader_hint: "Tap any word to jump",
    edit_hint: "Edit mode",
    chars: (n) => `${n} ${n === 1 ? "char" : "chars"}`,
    enter_text_first: "Please enter or paste text first.",
    text_too_long: (max) => `Text is too long (maximum ${max} characters).`,
    invalid_audio_url: "Blocked unexpected audio URL from TTS engine.",
    clipboard_failed: "Clipboard access was blocked by the browser.",
    generating_chunk: (i, total) => `Generating chunk ${i} of ${total}...`,
    chunk_label: (i, total) => `Chunk ${i} / ${total}`,
    preparing_next: (i) => `Preparing chunk ${i}...`,
    cached: "Cached",
    paused: "Paused",
    stopped: "Stopped.",
    done: "Done.",
    failed: (detail) => `Playback failed: ${detail}`,
    audio_load_failed: (status) => `Could not load audio (HTTP ${status})`,
    audio_ctx_missing: "AudioContext is not available.",
    editor_title: "Card title",
    editor_language: "UI language",
    editor_lang_auto: "Auto (Home Assistant language)",
    editor_default_model: "Default model",
    editor_default_voice: "Default voice",
    editor_style: "Default narration style",
    editor_native_entity: "Native TTS entity (for HA native TTS option)",
    editor_tts_lang: "Native TTS language code (optional, e.g. en-US, de-DE)",
    editor_persist_cache: "Persist cached audio in browser (disable on shared kiosks)",
    editor_prevent_refresh: "Keep dashboard active during playback (experimental, session-wide)",
  },
  de: {
    default_title: "Text mit Gemini vorlesen",
    model: "Modell",
    voice: "Stimme",
    speed: "Geschwindigkeit",
    style: "Sprechstil",
    style_placeholder: "z.B. Ruhige, klare Nachrichtensprecher-Stimme",
    style_toggle: "Stil",
    model_flash_lite: "Gemini 3.8 Flash-Lite (schneller)",
    model_flash: "Gemini 3.8 Flash (beste Qualitaet)",
    model_native: "Home Assistant TTS (nativ)",
    text_placeholder: "Text hier einfuegen oder eingeben...",
    read: "Vorlesen",
    pause: "Pause",
    resume: "Weiter",
    pause_resume: "Pause / Weiter",
    stop: "Stop",
    skip_back_title: "5 Sekunden zurueck",
    skip_forward_title: "5 Sekunden vor",
    paste: "Einfuegen",
    clear: "Leeren",
    edit_text: "Bearbeiten",
    reader_mode: "Lesemodus",
    reader_hint: "Wort antippen zum Springen",
    edit_hint: "Bearbeitungsmodus",
    chars: (n) => `${n} Zeichen`,
    enter_text_first: "Bitte zuerst Text einfuegen.",
    text_too_long: (max) => `Text ist zu lang (maximal ${max} Zeichen).`,
    invalid_audio_url: "Unerwartete Audio-URL der TTS-Engine blockiert.",
    clipboard_failed: "Zugriff auf die Zwischenablage wurde vom Browser blockiert.",
    generating_chunk: (i, total) => `Gemini erzeugt Abschnitt ${i} von ${total}...`,
    chunk_label: (i, total) => `Abschnitt ${i} / ${total}`,
    preparing_next: (i) => `Abschnitt ${i} wird vorbereitet...`,
    cached: "Cache",
    paused: "Pausiert",
    stopped: "Gestoppt.",
    done: "Fertig.",
    failed: (detail) => `Vorlesen fehlgeschlagen: ${detail}`,
    audio_load_failed: (status) => `Audio konnte nicht geladen werden (HTTP ${status})`,
    audio_ctx_missing: "AudioContext ist nicht verfuegbar.",
    editor_title: "Kartentitel",
    editor_language: "Sprache der Oberflaeche",
    editor_lang_auto: "Automatisch (Home Assistant Sprache)",
    editor_default_model: "Standard-Modell",
    editor_default_voice: "Standard-Stimme",
    editor_style: "Standard-Sprechstil",
    editor_native_entity: "Native TTS-Entitaet (fuer HA-TTS Option)",
    editor_tts_lang: "Sprachcode fuer natives TTS (optional, z.B. de-DE, en-US)",
    editor_persist_cache: "Audio im Browser zwischenspeichern (auf geteilten Tablets deaktivieren)",
    editor_prevent_refresh: "Dashboard waehrend Wiedergabe aktiv halten (experimentell, sitzungsweit)",
  },
};

const ICONS = {
  play: `<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>`,
  pause: `<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg>`,
  stop: `<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M6 6h12v12H6z"/></svg>`,
  replay5: `<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M12 5V1L7 6l5 5V7c3.31 0 6 2.69 6 6s-2.69 6-6 6-6-2.69-6-6H4c0 4.42 3.58 8 8 8s8-3.58 8-8-3.58-8-8-8z"/></svg>`,
  forward5: `<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M12 5V1l5 5-5 5V7c-3.31 0-6 2.69-6 6s2.69 6 6 6 6-2.69 6-6h2c0 4.42-3.58 8-8 8s-8-3.58-8-8 3.58-8 8-8z"/></svg>`,
  paste: `<svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor" aria-hidden="true"><path d="M19 2h-4.18C14.4.84 13.3 0 12 0S9.6.84 9.18 2H5c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-7 0c.55 0 1 .45 1 1s-.45 1-1 1-1-.45-1-1 .45-1 1-1zm7 18H5V4h2v3h10V4h2v16z"/></svg>`,
  clear: `<svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor" aria-hidden="true"><path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/></svg>`,
  tune: `<svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor" aria-hidden="true"><path d="M3 17v2h6v-2H3zM3 5v2h10V5H3zm10 16v-2h8v-2h-8v-2h-2v6h2zM7 9v2H3v2h4v2h2V9H7zm14 4v-2H11v2h10zm-6-4h2V7h4V5h-4V3h-2v6z"/></svg>`,
};

function resolveUiLang(config, hass) {
  const explicit = (config?.language || "").toLowerCase();
  if (explicit === "de" || explicit.startsWith("de-")) return "de";
  if (explicit === "en" || explicit.startsWith("en-")) return "en";
  const haLang = (hass?.language || hass?.locale?.language || "en").toLowerCase();
  return haLang.startsWith("de") ? "de" : "en";
}

function resolveTtsLanguage(config, hass) {
  if (config?.tts_language) return String(config.tts_language);
  const haLang = String(hass?.language || hass?.locale?.language || "en");
  if (haLang.includes("-")) return haLang;
  const map = {
    de: "de-DE",
    en: "en-US",
    fr: "fr-FR",
    es: "es-ES",
    it: "it-IT",
    nl: "nl-NL",
    pl: "pl-PL",
    pt: "pt-PT",
  };
  const key = haLang.toLowerCase();
  return Object.hasOwn(map, key) ? map[key] : "en-US";
}

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function loadSavedSpeed() {
  try {
    const raw = window.localStorage.getItem(SPEED_STORAGE_KEY);
    const parsed = Number(raw);
    if (SPEED_OPTIONS.includes(parsed)) return parsed;
  } catch (_) {}
  return 1;
}

function saveSpeed(speed) {
  try {
    window.localStorage.setItem(SPEED_STORAGE_KEY, String(speed));
  } catch (_) {}
}

function formatSpeed(speed) {
  return Number.isInteger(speed) ? `${speed}.0x` : `${speed}x`;
}

function formatTime(seconds) {
  const clamped = Math.max(0, Math.floor(Number.isFinite(seconds) ? seconds : 0));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${mins}:${secs < 10 ? "0" : ""}${secs}`;
}

function makeCacheKey(model, voice, style, nativeEntity, ttsLang, text) {
  if (model === "ha-native-tts") {
    return [model, nativeEntity, ttsLang, voice, text].join("\u0000");
  }
  return [model, voice, style, text].join("\u0000");
}

function fallbackHashString(input) {
  // Non-plaintext deterministic 128-bit FNV-1a fallback when crypto.subtle is unavailable (e.g. plain HTTP).
  let h1 = 0x811c9dc5;
  let h2 = 0x811c9dc5 ^ 0x9e3779b9;
  let h3 = 0x811c9dc5 ^ 0x85ebca6b;
  let h4 = 0x811c9dc5 ^ 0xc2b2ae35;
  for (let i = 0; i < input.length; i += 1) {
    const c = input.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 0x01000193) >>> 0;
    h2 = Math.imul(h2 ^ ((c + i) & 0xffff), 0x01000193) >>> 0;
    h3 = Math.imul(h3 ^ ((c ^ (i * 31)) & 0xffff), 0x01000193) >>> 0;
    h4 = Math.imul(h4 ^ ((c + i * 17) & 0xffff), 0x01000193) >>> 0;
  }
  return (
    "fnv:" +
    [h1, h2, h3, h4].map((v) => v.toString(16).padStart(8, "0")).join("") +
    `:${input.length}`
  );
}

async function hashCacheKey(rawKey) {
  try {
    if (
      typeof crypto !== "undefined" &&
      crypto?.subtle &&
      typeof crypto.subtle.digest === "function" &&
      typeof TextEncoder === "function"
    ) {
      const encoded = new TextEncoder().encode(rawKey);
      const digest = await crypto.subtle.digest("SHA-256", encoded);
      const bytes = new Uint8Array(digest);
      let hex = "sha256:";
      for (let i = 0; i < bytes.length; i += 1) {
        hex += bytes[i].toString(16).padStart(2, "0");
      }
      return hex;
    }
  } catch (_) {}
  return fallbackHashString(rawKey);
}

function openCacheDb() {
  return new Promise((resolve) => {
    try {
      if (!window.indexedDB) {
        resolve(null);
        return;
      }
      const req = window.indexedDB.open(CACHE_DB_NAME, 2);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (db.objectStoreNames.contains(CACHE_STORE_NAME)) {
          db.deleteObjectStore(CACHE_STORE_NAME);
        }
        db.createObjectStore(CACHE_STORE_NAME);
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch (_) {
      resolve(null);
    }
  });
}

async function clearCacheDb() {
  const db = await openCacheDb();
  if (!db) return;
  await new Promise((resolve) => {
    try {
      const tx = db.transaction(CACHE_STORE_NAME, "readwrite");
      tx.objectStore(CACHE_STORE_NAME).clear();
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        resolve();
      };
      tx.onabort = () => {
        db.close();
        resolve();
      };
    } catch (_) {
      try {
        db.close();
      } catch (_) {}
      resolve();
    }
  });
}

async function pruneCacheDb(persistEnabled) {
  if (!persistEnabled) {
    await clearCacheDb();
    return;
  }
  const db = await openCacheDb();
  if (!db) return;
  const meta = await new Promise((resolve) => {
    try {
      const tx = db.transaction(CACHE_STORE_NAME, "readonly");
      const req = tx.objectStore(CACHE_STORE_NAME).get(CACHE_META_KEY);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => resolve(null);
    } catch (_) {
      resolve(null);
    }
  });
  db.close();
  if (
    meta &&
    (typeof meta.updatedAt !== "number" || Date.now() - meta.updatedAt > CACHE_TTL_MS)
  ) {
    await clearCacheDb();
  }
}

async function loadCacheFromDb(expectedHash) {
  const db = await openCacheDb();
  if (!db) return null;
  const meta = await new Promise((resolve) => {
    try {
      const tx = db.transaction(CACHE_STORE_NAME, "readonly");
      const req = tx.objectStore(CACHE_STORE_NAME).get(CACHE_META_KEY);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => resolve(null);
    } catch (_) {
      resolve(null);
    }
  });

  if (!meta || typeof meta !== "object" || !meta.hash) {
    db.close();
    return null;
  }

  const isExpired =
    typeof meta.updatedAt !== "number" || Date.now() - meta.updatedAt > CACHE_TTL_MS;
  if (isExpired) {
    db.close();
    await clearCacheDb();
    return null;
  }

  if (meta.hash !== expectedHash || !Array.isArray(meta.indices)) {
    db.close();
    return null;
  }

  const rawBuffers = new Map();
  let totalBytes = 0;
  for (const idx of meta.indices) {
    const chunkData = await new Promise((resolve) => {
      try {
        const tx = db.transaction(CACHE_STORE_NAME, "readonly");
        const req = tx.objectStore(CACHE_STORE_NAME).get(`chunk:${idx}`);
        req.onsuccess = () => resolve(req.result || null);
        req.onerror = () => resolve(null);
      } catch (_) {
        resolve(null);
      }
    });
    let arrBuf = null;
    if (chunkData instanceof ArrayBuffer) {
      arrBuf = chunkData;
    } else if (ArrayBuffer.isView(chunkData)) {
      arrBuf = chunkData.buffer.slice(
        chunkData.byteOffset,
        chunkData.byteOffset + chunkData.byteLength
      );
    }
    if (arrBuf && totalBytes + arrBuf.byteLength <= MAX_CACHE_BYTES) {
      rawBuffers.set(idx, arrBuf);
      totalBytes += arrBuf.byteLength;
    }
  }
  db.close();
  return rawBuffers.size > 0 ? { key: expectedHash, rawBuffers, totalBytes } : null;
}

async function saveChunkToDb(cacheHash, index, rawBuffer, allIndices, resetStore = false) {
  if (!cacheHash || !(rawBuffer instanceof ArrayBuffer) || rawBuffer.byteLength === 0) return;
  const db = await openCacheDb();
  if (!db) return;
  await new Promise((resolve) => {
    try {
      const tx = db.transaction(CACHE_STORE_NAME, "readwrite");
      const store = tx.objectStore(CACHE_STORE_NAME);
      if (resetStore) {
        store.clear();
      }
      store.put(rawBuffer.slice(0), `chunk:${index}`);
      store.put(
        {
          hash: cacheHash,
          indices: allIndices,
          updatedAt: Date.now(),
        },
        CACHE_META_KEY
      );
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        resolve();
      };
      tx.onabort = () => {
        db.close();
        resolve();
      };
    } catch (_) {
      try {
        db.close();
      } catch (_) {}
      resolve();
    }
  });
}

const CLOSING_PUNCT = new Set(['"', "'", "»", "«", "„", "“", "”", ")", "]"]);
const SENTENCE_END_PUNCT = new Set([".", "!", "?", "…"]);
const CLAUSE_END_PUNCT = new Set([",", ";", ":", "—", "–"]);

function stripTrailingClosers(str) {
  let end = str.length;
  while (end > 0 && CLOSING_PUNCT.has(str[end - 1])) {
    end -= 1;
  }
  return str.slice(0, end);
}

function isSentenceEndingWord(word) {
  const bare = stripTrailingClosers(word);
  if (!bare || !SENTENCE_END_PUNCT.has(bare[bare.length - 1])) return false;
  if (/^\d+\.$/.test(bare)) return false;
  if (
    /^(dr|prof|mr|mrs|ms|nr|no|ca|bzw|usw|etc|vs|inc|ltd|jr|sr|mio|mrd|st|str|tel|vgl|abs|art|ggf|inkl|zzgl|evtl|sog|bsp|e\.g|i\.e|z\.b|d\.h|u\.a|o\.a|i\.d\.r)\.$/i.test(
      bare
    )
  ) {
    return false;
  }
  return true;
}

function trimNonWordEdges(token) {
  const isLeadOk = (ch) => /[\p{L}\p{N}]/u.test(ch);
  const isTrailOk = (ch) => /[\p{L}\p{N}%€$£]/u.test(ch);
  let start = 0;
  let end = token.length;
  while (start < end && !isLeadOk(token[start])) start += 1;
  while (end > start && !isTrailOk(token[end - 1])) end -= 1;
  return token.slice(start, end);
}

function estimateWordWeight(token) {
  const cleaned = trimNonWordEdges(token);
  if (!cleaned) return 0.5;

  let syllables = 0;

  const digitGroups = cleaned.match(/\d+/g);
  if (digitGroups) {
    for (const digits of digitGroups) {
      syllables += Math.max(1.2, digits.length * 1.55);
    }
  }

  const symbols = cleaned.match(/[%€$£]/g);
  if (symbols) {
    syllables += symbols.length * 2.0;
  }

  const lettersOnly = cleaned.replace(/[^\p{L}]/gu, "");
  if (lettersOnly) {
    if (
      lettersOnly.length >= 2 &&
      lettersOnly.length <= 5 &&
      lettersOnly === lettersOnly.toUpperCase() &&
      lettersOnly !== lettersOnly.toLowerCase()
    ) {
      syllables += lettersOnly.length;
    } else {
      const vowelGroups = lettersOnly.match(/[aeiouyäöüáàâéèêíìîóòôúùû]+/gi);
      syllables += Math.max(1, vowelGroups ? vowelGroups.length : 1);
    }
  }

  let weight = Math.max(0.8, syllables) + lettersOnly.length * 0.06;
  const bare = stripTrailingClosers(token);
  const lastChar = bare ? bare[bare.length - 1] : "";
  if (SENTENCE_END_PUNCT.has(lastChar)) {
    weight += 0.75;
  } else if (CLAUSE_END_PUNCT.has(lastChar)) {
    weight += 0.35;
  } else if (lettersOnly.length > 3) {
    weight += 0.15;
  }
  return weight;
}

function buildChunkWordTimings(decoded, chunkWords) {
  if (!decoded || !chunkWords || !chunkWords.length) return [];

  const duration = decoded.duration;
  const sampleRate = decoded.sampleRate;
  const samples = decoded.getChannelData(0);
  const frameSec = 0.015;
  const frameSize = Math.max(1, Math.round(sampleRate * frameSec));
  const numFrames = Math.ceil(samples.length / frameSize);
  const rms = new Float32Array(numFrames);
  const sampleStep = Math.max(1, Math.floor(frameSize / 48));

  const nonZeroRms = [];
  for (let f = 0; f < numFrames; f += 1) {
    const start = f * frameSize;
    const end = Math.min(samples.length, start + frameSize);
    let sumSq = 0;
    let count = 0;
    for (let i = start; i < end; i += sampleStep) {
      const v = samples[i];
      sumSq += v * v;
      count += 1;
    }
    const r = count > 0 ? Math.sqrt(sumSq / count) : 0;
    rms[f] = r;
    if (r > 0.002) nonZeroRms.push(r);
  }

  let speechRmsRef = 0;
  if (nonZeroRms.length > 0) {
    nonZeroRms.sort((a, b) => a - b);
    speechRmsRef = nonZeroRms[Math.floor(nonZeroRms.length * 0.75)];
  }
  const thresh = Math.max(0.005, speechRmsRef * 0.18);

  const active = new Uint8Array(numFrames);
  for (let f = 0; f < numFrames; f += 1) {
    active[f] = rms[f] >= thresh ? 1 : 0;
  }
  for (let f = 1; f < numFrames - 1; f += 1) {
    if (active[f - 1] === 1 && active[f + 1] === 1) active[f] = 1;
    else if (active[f - 1] === 0 && active[f + 1] === 0) active[f] = 0;
  }

  let firstSpeech = 0;
  while (firstSpeech < numFrames && active[firstSpeech] === 0) firstSpeech += 1;
  let lastSpeech = numFrames - 1;
  while (lastSpeech > firstSpeech && active[lastSpeech] === 0) lastSpeech -= 1;

  const cumActive = new Float32Array(numFrames + 1);
  for (let f = 0; f < numFrames; f += 1) {
    cumActive[f + 1] = cumActive[f] + active[f];
  }
  const totalActive = cumActive[numFrames];

  const weights = chunkWords.map((w) => w.weight || estimateWordWeight(w.word));

  if (totalActive <= 3 || firstSpeech >= lastSpeech) {
    const totalW = weights.reduce((a, b) => a + b, 0) || 1;
    let cw = 0;
    return chunkWords.map((w, i) => {
      const s = (cw / totalW) * duration;
      cw += weights[i];
      const e = (cw / totalW) * duration;
      return {
        wordIndex: w.wordIndex,
        chunkIndex: w.chunkIndex,
        startTime: s,
        endTime: Math.max(s + 0.02, e),
      };
    });
  }

  const minPauseFrames = Math.max(4, Math.round(0.1 / frameSec));
  const pauses = [];
  let pStart = -1;
  for (let f = firstSpeech; f <= lastSpeech; f += 1) {
    if (active[f] === 0) {
      if (pStart < 0) pStart = f;
    } else if (pStart >= 0) {
      const pLen = f - pStart;
      if (pLen >= minPauseFrames) {
        pauses.push({
          startFrame: pStart,
          endFrame: f,
          startTime: pStart * frameSec,
          endTime: f * frameSec,
          duration: pLen * frameSec,
          activeFrac: cumActive[pStart] / totalActive,
        });
      }
      pStart = -1;
    }
  }

  const sentences = [];
  let sStart = 0;
  for (let i = 0; i < chunkWords.length; i += 1) {
    const isLast = i === chunkWords.length - 1;
    const isBoundary =
      isLast || chunkWords[i].hasNewlineAfter || isSentenceEndingWord(chunkWords[i].word);
    if (isBoundary) {
      let wSum = 0;
      for (let k = sStart; k <= i; k += 1) wSum += weights[k];
      sentences.push({ wordStart: sStart, wordEnd: i, weight: wSum });
      sStart = i + 1;
    }
  }

  const totalWeight = sentences.reduce((a, s) => a + s.weight, 0) || 1;
  const breakExpected = [0];
  let accW = 0;
  for (let s = 0; s < sentences.length; s += 1) {
    accW += sentences[s].weight;
    breakExpected.push(accW / totalWeight);
  }

  const allAnchors = [
    {
      startFrame: firstSpeech,
      endFrame: firstSpeech,
      startTime: firstSpeech * frameSec,
      endTime: firstSpeech * frameSec,
      duration: 0,
      activeFrac: 0,
    },
    ...pauses,
    {
      startFrame: lastSpeech + 1,
      endFrame: lastSpeech + 1,
      startTime: Math.min(duration, (lastSpeech + 1) * frameSec),
      endTime: Math.min(duration, (lastSpeech + 1) * frameSec),
      duration: 0,
      activeFrac: 1,
    },
  ];

  const S = sentences.length;
  const A = allAnchors.length;
  const matchedAnchors = new Array(S + 1).fill(-1);
  matchedAnchors[0] = 0;
  matchedAnchors[S] = A - 1;

  if (S > 1 && pauses.length > 0 && S * A <= 4000) {
    const INF = 1e9;
    const MAX_SENTENCE_SKIP = 6;
    const MAX_ANCHOR_STEP = 8;
    const dp = Array.from({ length: S + 1 }, () => new Float64Array(A).fill(INF));
    const prevK = Array.from({ length: S + 1 }, () => new Int32Array(A).fill(-1));
    const prevJ = Array.from({ length: S + 1 }, () => new Int32Array(A).fill(-1));
    dp[0][0] = 0;

    for (let k = 1; k <= S; k += 1) {
      const jMin = k === S ? A - 1 : 1;
      const jMax = k === S ? A - 1 : A - 2;
      const pkMin = k === S ? 0 : Math.max(0, k - MAX_SENTENCE_SKIP);
      for (let j = jMin; j <= jMax; j += 1) {
        const curA = allAnchors[j];
        const driftCost = k === S ? 0 : 1.4 * Math.abs(curA.activeFrac - breakExpected[k]);
        const pauseReward = k === S ? 0 : Math.min(0.65, curA.duration * 1.15);

        for (let pk = pkMin; pk < k; pk += 1) {
          const expectedSpan = breakExpected[k] - breakExpected[pk];
          const skipCost = 0.3 * (k - pk - 1);
          const pjMin = pk === 0 ? 0 : Math.max(1, j - MAX_ANCHOR_STEP);
          const pjMax = pk === 0 ? 0 : j - 1;
          for (let pj = pjMin; pj <= pjMax; pj += 1) {
            const base = dp[pk][pj];
            if (base >= INF * 0.5) continue;
            const actualSpan = curA.activeFrac - allAnchors[pj].activeFrac;
            if (actualSpan <= 0.002) continue;
            const ratio = actualSpan / Math.max(0.002, expectedSpan);
            if (ratio < 0.42 || ratio > 2.35) continue;
            const logR = Math.log(ratio);
            const rateCost = 2.4 * logR * logR;
            const cost = base + rateCost + driftCost + skipCost - pauseReward;
            if (cost < dp[k][j]) {
              dp[k][j] = cost;
              prevK[k][j] = pk;
              prevJ[k][j] = pj;
            }
          }
        }
      }
    }

    if (dp[S][A - 1] < INF * 0.5) {
      let ck = S;
      let cj = A - 1;
      while (ck > 0) {
        matchedAnchors[ck] = cj;
        const nk = prevK[ck][cj];
        const nj = prevJ[ck][cj];
        ck = nk;
        cj = nj;
      }
    }
  }

  const findSpanTime = (startFrame, endFrame, targetActiveInSpan, upper) => {
    const baseActive = cumActive[startFrame];
    const target = baseActive + targetActiveInSpan;
    let lo = startFrame;
    let hi = endFrame;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (upper ? cumActive[mid] <= target : cumActive[mid] < target) {
        lo = mid + 1;
      } else {
        hi = mid;
      }
    }
    const frameIdx = upper
      ? Math.max(startFrame, Math.min(endFrame, lo - 1))
      : Math.max(startFrame, Math.min(endFrame, lo));
    return Math.min(duration, Math.max(0, frameIdx * frameSec));
  };

  const timings = new Array(chunkWords.length);
  let kPrev = 0;
  for (let k = 1; k <= S; k += 1) {
    if (matchedAnchors[k] < 0) continue;
    const startAnchor = allAnchors[matchedAnchors[kPrev]];
    const endAnchor = allAnchors[matchedAnchors[k]];
    const spanStartFrame = startAnchor.endFrame;
    const spanEndFrame = Math.max(spanStartFrame + 1, endAnchor.startFrame);
    const spanActive = cumActive[spanEndFrame] - cumActive[spanStartFrame];
    const wStartIdx = sentences[kPrev].wordStart;
    const wEndIdx = sentences[k - 1].wordEnd;

    let spanWeight = 0;
    for (let i = wStartIdx; i <= wEndIdx; i += 1) spanWeight += weights[i];
    spanWeight = spanWeight || 1;

    let cumW = 0;
    for (let i = wStartIdx; i <= wEndIdx; i += 1) {
      const startFrac = cumW / spanWeight;
      cumW += weights[i];
      const endFrac = cumW / spanWeight;

      let startTime;
      let endTime;
      if (spanActive > 1) {
        startTime =
          i === wStartIdx
            ? startAnchor.endTime
            : findSpanTime(spanStartFrame, spanEndFrame, startFrac * spanActive, true);
        endTime =
          i === wEndIdx
            ? endAnchor.startTime
            : findSpanTime(spanStartFrame, spanEndFrame, endFrac * spanActive, false);
      } else {
        const spanDur = Math.max(0.05, endAnchor.startTime - startAnchor.endTime);
        startTime = startAnchor.endTime + startFrac * spanDur;
        endTime = startAnchor.endTime + endFrac * spanDur;
      }

      timings[i] = {
        wordIndex: chunkWords[i].wordIndex,
        chunkIndex: chunkWords[i].chunkIndex,
        startTime,
        endTime: Math.max(startTime + 0.02, endTime),
      };
    }

    kPrev = k;
  }

  return timings;
}

function findActiveTimingIndex(timings, posSec) {
  if (!timings || !timings.length) return -1;
  if (posSec <= timings[0].startTime) return 0;
  let lo = 0;
  let hi = timings.length - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (timings[mid].startTime <= posSec) {
      lo = mid + 1;
    } else {
      hi = mid - 1;
    }
  }
  return Math.max(0, Math.min(timings.length - 1, hi));
}

function stretchAudioBuffer(ctx, decoded, speed) {
  if (
    !decoded ||
    !Number.isFinite(speed) ||
    speed <= 0 ||
    Math.abs(speed - 1) < 0.001 ||
    decoded.numberOfChannels <= 0 ||
    decoded.length <= 0
  ) {
    return decoded;
  }

  const numChannels = decoded.numberOfChannels;
  const sampleRate = decoded.sampleRate;
  const inLen = decoded.length;
  const outLen = Math.max(1, Math.round(inLen / speed));
  const channels = [];
  for (let c = 0; c < numChannels; c += 1) {
    channels.push(decoded.getChannelData(c));
  }

  const outBuffer = ctx.createBuffer(numChannels, outLen, sampleRate);
  const halfWin = Math.max(128, Math.round(sampleRate * 0.024));
  const winLen = halfWin * 2;
  const tolerance = Math.max(64, Math.round(sampleRate * 0.012));

  if (inLen <= winLen || outLen <= winLen) {
    for (let c = 0; c < numChannels; c += 1) {
      const src = channels[c];
      const dst = outBuffer.getChannelData(c);
      for (let i = 0; i < outLen; i += 1) {
        const pos = i * speed;
        const idx = Math.floor(pos);
        const frac = pos - idx;
        const a = src[Math.min(idx, inLen - 1)];
        const b = src[Math.min(idx + 1, inLen - 1)];
        dst[i] = a + (b - a) * frac;
      }
    }
    return outBuffer;
  }

  const win = new Float32Array(winLen);
  for (let i = 0; i < winLen; i += 1) {
    win[i] = 0.5 * (1 - Math.cos((2 * Math.PI * i) / winLen));
  }

  const outputs = [];
  for (let c = 0; c < numChannels; c += 1) {
    outputs.push(outBuffer.getChannelData(c));
  }
  const ref = channels[0];

  const firstCopy = Math.min(halfWin, outLen, inLen);
  const tailEnd = Math.min(winLen, outLen, inLen);
  for (let c = 0; c < numChannels; c += 1) {
    const src = channels[c];
    const dst = outputs[c];
    for (let i = 0; i < firstCopy; i += 1) {
      dst[i] = src[i];
    }
    for (let i = halfWin; i < tailEnd; i += 1) {
      dst[i] = src[i] * win[i];
    }
  }

  const coarseLagStep = Math.max(1, Math.round(sampleRate / 4000));
  const coarseSampleStep = Math.max(1, Math.floor(halfWin / 64));
  const midLagStep = Math.max(1, Math.round(coarseLagStep / 3));
  const fineSampleStep = Math.max(1, Math.floor(halfWin / 96));
  const maxStart = inLen - winLen;
  let prevInPos = 0;

  const scoreCandidate = (natural, cand, step) => {
    let dot = 0;
    let energy = 1e-12;
    for (let i = 0; i < halfWin; i += step) {
      const a = ref[natural + i];
      const b = ref[cand + i];
      dot += a * b;
      energy += b * b;
    }
    return dot / Math.sqrt(energy);
  };

  for (let outPos = halfWin; outPos < outLen; outPos += halfWin) {
    const nominal = Math.min(maxStart, Math.max(0, Math.round(outPos * speed)));
    const natural = Math.min(inLen - halfWin, prevInPos + halfWin);
    const minSearch = Math.max(0, nominal - tolerance);
    const maxSearch = Math.min(maxStart, nominal + tolerance);

    let bestPos = nominal;
    let bestScore = -Infinity;

    for (let cand = minSearch; cand <= maxSearch; cand += coarseLagStep) {
      const score = scoreCandidate(natural, cand, coarseSampleStep);
      if (score > bestScore) {
        bestScore = score;
        bestPos = cand;
      }
    }

    if (midLagStep > 1) {
      const midMin = Math.max(minSearch, bestPos - coarseLagStep);
      const midMax = Math.min(maxSearch, bestPos + coarseLagStep);
      bestScore = -Infinity;
      for (let cand = midMin; cand <= midMax; cand += midLagStep) {
        const score = scoreCandidate(natural, cand, fineSampleStep);
        if (score > bestScore) {
          bestScore = score;
          bestPos = cand;
        }
      }
    }

    const fineMin = Math.max(minSearch, bestPos - midLagStep);
    const fineMax = Math.min(maxSearch, bestPos + midLagStep);
    bestScore = -Infinity;
    for (let cand = fineMin; cand <= fineMax; cand += 1) {
      const score = scoreCandidate(natural, cand, fineSampleStep);
      if (score > bestScore) {
        bestScore = score;
        bestPos = cand;
      }
    }

    const frameLimit = Math.min(winLen, outLen - outPos);
    for (let c = 0; c < numChannels; c += 1) {
      const src = channels[c];
      const dst = outputs[c];
      for (let i = 0; i < frameLimit; i += 1) {
        dst[outPos + i] += src[bestPos + i] * win[i];
      }
    }

    prevInPos = bestPos;
  }

  return outBuffer;
}

// Module-private state closure (intentionally not exposed on window).
const sharedState = {
  cardEl: null,
  styleEl: null,
  cardVersion: "",
  uiLang: "en",
  hass: null,
  config: null,
  serverDefaults: null,
  serverDefaultsRequested: false,
  cachePrunedOnLoad: false,
  refreshProtectionApplied: false,
  cancelled: false,
  runId: 0,
  playToken: 0,
  transitionToken: 0,
  abortController: undefined,
  audioCtx: undefined,
  audioSource: undefined,
  isPaused: false,
  playbackActive: false,
  isSeeking: false,
  playbackSpeed: loadSavedSpeed(),
  selectedModel: undefined,
  selectedVoice: undefined,
  selectedStyle: undefined,
  pingInterval: undefined,
  statusTimer: undefined,
  highlightRaf: undefined,
  chunks: [],
  chunkRanges: [],
  chunkWords: [],
  chunkTimings: new Map(),
  chunkPromises: [],
  chunkReady: [],
  chunkFromCache: [],
  decodedCache: new Map(),
  stretchedCache: null,
  audioCache: null,
  currentCacheKey: undefined,
  currentText: "",
  currentChunkIndex: -1,
  currentChunkDuration: 0,
  chunkOffsetOrig: 0,
  sourceStartedAtCtxTime: 0,
  sourceSpeed: 1,
  readerMode: false,
  styleDrawerOpen: false,
  activeWordIndex: -1,
  wordSpans: [],
  wordMetaList: [],
  audioUrls: [],
};

function startKeepAlivePing() {
  if (sharedState.pingInterval) return;
  sharedState.pingInterval = window.setInterval(() => {
    const conn = sharedState.hass?.connection;
    if (conn && conn.connected && typeof conn.ping === "function") {
      conn.ping().catch(() => {});
    }
  }, 30000);
}

function stopKeepAlivePing() {
  if (sharedState.pingInterval) {
    window.clearInterval(sharedState.pingInterval);
    sharedState.pingInterval = undefined;
  }
}

function preventDashboardRefresh(hass) {
  if (sharedState.refreshProtectionApplied) return;
  sharedState.refreshProtectionApplied = true;

  const haRoot = document.querySelector("home-assistant");
  if (haRoot) {
    if (hass && hass.suspendWhenHidden !== false) {
      haRoot.dispatchEvent(
        new CustomEvent("hass-suspend-when-hidden", {
          detail: { suspend: false },
          bubbles: true,
          composed: true,
        })
      );
    }
    if (!haRoot.__geminiTtsNoSuspendPatched) {
      haRoot._onHidden = () => {};
      haRoot.__geminiTtsNoSuspendPatched = true;
    }
    const mainEl = haRoot.shadowRoot?.querySelector("home-assistant-main");
    const resolverEl = mainEl?.shadowRoot?.querySelector("partial-panel-resolver");
    if (resolverEl && !resolverEl.__geminiTtsNoSuspendPatched) {
      resolverEl._onHidden = () => {};
      resolverEl.__geminiTtsNoSuspendPatched = true;
    }
  }

  customElements.whenDefined("hui-view").then(() => {
    const HuiView = customElements.get("hui-view");
    if (!HuiView?.prototype || HuiView.prototype.__geminiTtsNoRefreshPatched) return;
    const origSetConfig = HuiView.prototype._setConfig;
    if (typeof origSetConfig !== "function") return;
    HuiView.prototype._setConfig = function (config, isStrategy) {
      try {
        if (
          this._config &&
          this._layoutElement &&
          this._layoutElementType === config?.type &&
          JSON.stringify(config) === JSON.stringify(this._config)
        ) {
          return;
        }
      } catch (_) {}
      return origSetConfig.call(this, config, isStrategy);
    };
    HuiView.prototype.__geminiTtsNoRefreshPatched = true;
  });
}

class GeminiTtsCard extends HTMLElement {
  static getConfigElement() {
    return document.createElement("gemini-tts-card-editor");
  }

  static getStubConfig() {
    return {
      title: "Gemini TTS",
      default_model: DEFAULT_MODEL,
      default_voice: DEFAULT_VOICE,
    };
  }

  getCardSize() {
    return 6;
  }

  setConfig(config) {
    this.config = { ...(config || {}) };
    sharedState.config = this.config;
    const persistEnabled = this.config.persist_cache !== false;
    if (!persistEnabled || !sharedState.cachePrunedOnLoad) {
      sharedState.cachePrunedOnLoad = true;
      pruneCacheDb(persistEnabled).catch(() => {});
    }
    this.render();
  }

  set hass(hass) {
    this._hass = hass;
    sharedState.hass = hass;
    if (this.config?.prevent_refresh === true) {
      preventDashboardRefresh(hass);
    }
    const lang = resolveUiLang(this.config, hass);
    if (sharedState.cardEl && sharedState.uiLang !== lang && !sharedState.playbackActive) {
      this.render(true);
    }
    this.loadServerDefaultsOnce();
  }

  connectedCallback() {
    if (this.config || sharedState.config) {
      this.config = this.config || sharedState.config;
      this.render();
    }
    if (sharedState.hass && this.config?.prevent_refresh === true) {
      preventDashboardRefresh(sharedState.hass);
    }
  }

  disconnectedCallback() {
    // Keep playback alive if Lovelace detaches/remounts the card.
  }

  t() {
    const lang = resolveUiLang(this.config || sharedState.config, this._hass || sharedState.hass);
    return I18N[lang] || I18N.en;
  }

  async loadServerDefaultsOnce() {
    if (sharedState.serverDefaultsRequested) return;
    const hass = this._hass || sharedState.hass;
    if (!hass || typeof hass.callApi !== "function") return;
    sharedState.serverDefaultsRequested = true;
    try {
      const defaults = await hass.callApi("GET", "gemini_tts/config");
      if (defaults && typeof defaults === "object") {
        sharedState.serverDefaults = defaults;
        this.applyConfigDefaults(false);
      }
    } catch (_) {
      // Optional endpoint; card works even without server defaults.
    }
  }

  applyConfigDefaults(force = false) {
    const cardEl = sharedState.cardEl;
    if (!cardEl) return;
    const cfg = this.config || sharedState.config || {};
    const srv = sharedState.serverDefaults || {};

    const modelSel = cardEl.querySelector(".model");
    const voiceSel = cardEl.querySelector(".voice");
    const styleInput = cardEl.querySelector(".style-input");

    if (modelSel && (force || !modelSel.dataset.userModified)) {
      const desiredModel = cfg.default_model || srv.default_model || DEFAULT_MODEL;
      if ([...modelSel.options].some((o) => o.value === desiredModel)) {
        modelSel.value = desiredModel;
      }
    }
    if (voiceSel && (force || !voiceSel.dataset.userModified)) {
      const desiredVoice = cfg.default_voice || srv.default_voice || DEFAULT_VOICE;
      if ([...voiceSel.options].some((o) => o.value === desiredVoice)) {
        voiceSel.value = desiredVoice;
      }
    }
    if (styleInput && (force || !styleInput.dataset.userModified)) {
      const desiredStyle =
        cfg.style !== undefined ? cfg.style : srv.default_style || DEFAULT_STYLE;
      styleInput.value = desiredStyle;
    }
  }

  ensureAudioContext() {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!sharedState.audioCtx && AudioCtx) {
      sharedState.audioCtx = new AudioCtx();
    }
    if (sharedState.audioCtx && sharedState.audioCtx.state === "suspended") {
      sharedState.audioCtx.resume().catch(() => {});
    }
    return sharedState.audioCtx;
  }

  stopCurrentSource() {
    sharedState.playToken = (sharedState.playToken || 0) + 1;
    if (sharedState.audioSource) {
      try {
        sharedState.audioSource.onended = null;
        sharedState.audioSource.stop();
      } catch (_) {}
      sharedState.audioSource = undefined;
    }
    this.stopStatusTimer();
    this.stopHighlightLoop();
  }

  stopStatusTimer() {
    if (sharedState.statusTimer) {
      window.clearInterval(sharedState.statusTimer);
      sharedState.statusTimer = undefined;
    }
  }

  startStatusTimer() {
    this.stopStatusTimer();
    sharedState.statusTimer = window.setInterval(() => {
      this.updatePlaybackStatus();
    }, 250);
  }

  stopHighlightLoop() {
    if (sharedState.highlightRaf) {
      if (typeof window.cancelAnimationFrame === "function") {
        window.cancelAnimationFrame(sharedState.highlightRaf);
      } else {
        window.clearTimeout(sharedState.highlightRaf);
      }
      sharedState.highlightRaf = undefined;
    }
  }

  startHighlightLoop() {
    this.stopHighlightLoop();
    const tick = () => {
      if (!sharedState.playbackActive || sharedState.isPaused || !sharedState.audioSource) {
        sharedState.highlightRaf = undefined;
        return;
      }
      this.updateWordHighlight();
      if (typeof window.requestAnimationFrame === "function") {
        sharedState.highlightRaf = window.requestAnimationFrame(tick);
      } else {
        sharedState.highlightRaf = window.setTimeout(tick, 50);
      }
    };
    tick();
  }

  setStatusText(text) {
    const status = sharedState.cardEl?.querySelector(".status");
    if (status) {
      status.textContent = text;
    }
  }

  updateCharCount() {
    const cardEl = sharedState.cardEl;
    if (!cardEl) return;
    const textarea = cardEl.querySelector("textarea");
    const counter = cardEl.querySelector(".char-count");
    if (textarea && counter) {
      counter.textContent = this.t().chars(textarea.value.trim().length);
    }
  }

  setReaderMode(enabled) {
    sharedState.readerMode = Boolean(enabled);
    const cardEl = sharedState.cardEl;
    if (!cardEl) return;
    const t = this.t();

    const textarea = cardEl.querySelector("textarea");
    const readerView = cardEl.querySelector(".reader-view");
    const charCount = cardEl.querySelector(".char-count");
    const editActions = cardEl.querySelector(".edit-actions");
    const readerActions = cardEl.querySelector(".reader-actions");
    const toggleBtn = cardEl.querySelector(".toggle-mode");
    const hint = cardEl.querySelector(".toolbar-hint");

    if (textarea) textarea.hidden = sharedState.readerMode;
    if (readerView) readerView.hidden = !sharedState.readerMode;
    if (charCount) charCount.hidden = sharedState.readerMode;
    if (editActions) editActions.hidden = sharedState.readerMode;
    if (readerActions) readerActions.hidden = !sharedState.playbackActive;
    if (toggleBtn) {
      toggleBtn.hidden = !sharedState.playbackActive;
      toggleBtn.textContent = sharedState.readerMode ? t.edit_text : t.reader_mode;
    }
    if (hint) {
      hint.textContent = sharedState.readerMode ? t.reader_hint : t.edit_hint;
    }
  }

  buildReaderView(text, chunkRanges) {
    const cardEl = sharedState.cardEl;
    const readerView = cardEl?.querySelector(".reader-view");
    sharedState.chunkWords = chunkRanges.map(() => []);
    sharedState.wordSpans = [];
    sharedState.wordMetaList = [];
    sharedState.activeWordIndex = -1;

    if (!readerView) return;
    readerView.textContent = "";

    const fragment = document.createDocumentFragment
      ? document.createDocumentFragment()
      : readerView;

    let cursor = 0;
    let globalWordIndex = 0;

    for (let chunkIndex = 0; chunkIndex < chunkRanges.length; chunkIndex += 1) {
      const range = chunkRanges[chunkIndex];
      if (range.start > cursor) {
        fragment.appendChild(document.createTextNode(text.slice(cursor, range.start)));
      }

      const chunkText = range.text;
      const wordRegex = /\S+/g;
      let lastIdx = 0;
      let match;

      while ((match = wordRegex.exec(chunkText)) !== null) {
        if (match.index > lastIdx) {
          const between = chunkText.slice(lastIdx, match.index);
          if (sharedState.chunkWords[chunkIndex].length > 0 && /\n/.test(between)) {
            sharedState.chunkWords[chunkIndex][
              sharedState.chunkWords[chunkIndex].length - 1
            ].hasNewlineAfter = true;
          }
          fragment.appendChild(document.createTextNode(between));
        }

        const wordText = match[0];
        const wordIndex = globalWordIndex;
        globalWordIndex += 1;

        const span = document.createElement("span");
        span.className = "tts-word";
        span.textContent = wordText;
        span.dataset.chunkIndex = String(chunkIndex);
        span.dataset.wordIndex = String(wordIndex);
        span.dataset.localIndex = String(sharedState.chunkWords[chunkIndex].length);

        const wordMeta = {
          word: wordText,
          wordIndex,
          chunkIndex,
          weight: estimateWordWeight(wordText),
          hasNewlineAfter: false,
          endsSentence: isSentenceEndingWord(wordText),
        };
        sharedState.chunkWords[chunkIndex].push(wordMeta);
        sharedState.wordSpans.push(span);
        sharedState.wordMetaList.push(wordMeta);
        fragment.appendChild(span);

        lastIdx = match.index + wordText.length;
      }

      if (lastIdx < chunkText.length) {
        fragment.appendChild(document.createTextNode(chunkText.slice(lastIdx)));
      }
      cursor = range.end;
    }

    if (cursor < text.length) {
      fragment.appendChild(document.createTextNode(text.slice(cursor)));
    }

    if (fragment !== readerView) {
      readerView.appendChild(fragment);
    }
  }

  updateWordHighlight() {
    if (!sharedState.playbackActive || sharedState.currentChunkIndex < 0) return;

    const timings = sharedState.chunkTimings.get(sharedState.currentChunkIndex);
    if (!timings || !timings.length) return;

    let pos = this.getCurrentOrigPosition();
    if (sharedState.audioSource && !sharedState.isPaused && sharedState.audioCtx) {
      const ctx = sharedState.audioCtx;
      const hwLatency =
        (typeof ctx.outputLatency === "number" ? ctx.outputLatency : 0) +
        (typeof ctx.baseLatency === "number" ? ctx.baseLatency : 0);
      const visualDelay = Math.min(0.28, Math.max(0, hwLatency)) + 0.07;
      pos = Math.max(0, pos - visualDelay * (sharedState.sourceSpeed || 1));
    }

    const localIdx = findActiveTimingIndex(timings, pos);
    if (localIdx < 0) return;

    const targetWordIndex = timings[localIdx].wordIndex;
    if (targetWordIndex === sharedState.activeWordIndex) return;

    const prevIndex = sharedState.activeWordIndex;
    sharedState.activeWordIndex = targetWordIndex;

    const spans = sharedState.wordSpans;
    const metas = sharedState.wordMetaList;
    if (!spans.length) return;

    if (prevIndex >= 0) {
      for (
        let idx = Math.max(0, prevIndex - 1);
        idx <= Math.min(spans.length - 1, prevIndex + 1);
        idx += 1
      ) {
        spans[idx].classList.remove("active", "active-prev", "active-next");
      }
    }

    const prevMeta = targetWordIndex > 0 ? metas[targetWordIndex - 1] : null;
    const curMeta = metas[targetWordIndex] || null;
    const hasPrevInSentence = Boolean(
      targetWordIndex > 0 && prevMeta && !prevMeta.endsSentence && !prevMeta.hasNewlineAfter
    );
    const hasNextInSentence = Boolean(
      targetWordIndex + 1 < spans.length &&
        curMeta &&
        !curMeta.endsSentence &&
        !curMeta.hasNewlineAfter
    );
    const spokenCutoff = hasPrevInSentence ? targetWordIndex - 1 : targetWordIndex;

    if (prevIndex < 0 || Math.abs(targetWordIndex - prevIndex) > 2) {
      for (let i = 0; i < spans.length; i += 1) {
        spans[i].classList.toggle("spoken", i < spokenCutoff);
      }
    } else {
      const rangeStart = Math.max(0, Math.min(prevIndex, targetWordIndex) - 2);
      const rangeEnd = Math.min(spans.length - 1, Math.max(prevIndex, targetWordIndex) + 2);
      for (let i = rangeStart; i <= rangeEnd; i += 1) {
        spans[i].classList.toggle("spoken", i < spokenCutoff);
      }
    }

    if (hasPrevInSentence) {
      spans[targetWordIndex - 1].classList.remove("spoken");
      spans[targetWordIndex - 1].classList.add("active-prev");
    }

    const activeSpan = spans[targetWordIndex];
    if (activeSpan) {
      activeSpan.classList.remove("spoken");
      activeSpan.classList.add("active");
    }

    if (hasNextInSentence) {
      spans[targetWordIndex + 1].classList.remove("spoken");
      spans[targetWordIndex + 1].classList.add("active-next");
    }

    if (activeSpan) {
      const readerView = sharedState.cardEl?.querySelector(".reader-view");
      if (sharedState.readerMode && readerView && typeof activeSpan.offsetTop === "number") {
        const top = activeSpan.offsetTop;
        const bottom = top + (activeSpan.offsetHeight || 20);
        const viewTop = readerView.scrollTop || 0;
        const viewHeight = readerView.clientHeight || 0;
        if (viewHeight > 0 && (top < viewTop + 16 || bottom > viewTop + viewHeight - 16)) {
          const targetTop = Math.max(0, top - viewHeight * 0.35);
          if (typeof readerView.scrollTo === "function") {
            readerView.scrollTo({ top: targetTop, behavior: "smooth" });
          } else {
            readerView.scrollTop = targetTop;
          }
        }
      }
    }
  }

  async seekToPositionInCurrentChunk(targetSec) {
    if (
      !sharedState.playbackActive ||
      sharedState.cancelled ||
      sharedState.currentChunkIndex < 0 ||
      sharedState.currentChunkDuration <= 0
    ) {
      return;
    }

    const runId = sharedState.runId;
    const wasPaused = sharedState.isPaused;
    if (!wasPaused) {
      this.ensureAudioContext();
    }

    const clamped = Math.max(0, Math.min(targetSec, Math.max(0, sharedState.currentChunkDuration - 0.05)));
    sharedState.chunkOffsetOrig = clamped;
    this.updateWordHighlight();
    if (wasPaused) {
      this.updatePlaybackStatus();
    } else {
      try {
        await this.startSourceFromCurrentPosition(runId);
      } catch (error) {
        this.handlePlaybackError(error, runId);
      }
    }
  }

  async seekToWord(chunkIndex, localIndex) {
    if (
      !sharedState.playbackActive ||
      sharedState.cancelled ||
      chunkIndex < 0 ||
      chunkIndex >= sharedState.chunks.length
    ) {
      return;
    }

    const runId = sharedState.runId;
    const wasPaused = sharedState.isPaused;
    if (!wasPaused) {
      this.ensureAudioContext();
    }

    const existingTimings = sharedState.chunkTimings.get(chunkIndex);
    if (existingTimings && existingTimings[localIndex]) {
      const targetTime = existingTimings[localIndex].startTime;
      if (chunkIndex === sharedState.currentChunkIndex && sharedState.currentChunkDuration > 0) {
        await this.seekToPositionInCurrentChunk(targetTime);
        return;
      }
      await this.startChunk(chunkIndex, targetTime, runId, !wasPaused);
      return;
    }

    const myTransition = ++sharedState.transitionToken;
    this.stopCurrentSource();
    sharedState.currentChunkIndex = chunkIndex;
    sharedState.currentChunkDuration = 0;
    this.updateControlStates();
    if (!sharedState.chunkReady[chunkIndex]) {
      this.setStatusText(this.t().generating_chunk(chunkIndex + 1, sharedState.chunks.length));
    }

    try {
      const decoded = await this.getDecodedChunk(chunkIndex, runId);
      if (
        !decoded ||
        sharedState.cancelled ||
        runId !== sharedState.runId ||
        myTransition !== sharedState.transitionToken
      ) {
        return;
      }
      const timings = sharedState.chunkTimings.get(chunkIndex);
      const targetTime = timings && timings[localIndex] ? timings[localIndex].startTime : 0;
      await this.startChunk(chunkIndex, targetTime, runId, !wasPaused);
    } catch (error) {
      if (myTransition === sharedState.transitionToken) {
        this.handlePlaybackError(error, runId);
      }
    }
  }

  updateControlStates() {
    const cardEl = sharedState.cardEl;
    if (!cardEl) return;
    const t = this.t();

    const hasLoadedAudio =
      sharedState.playbackActive &&
      sharedState.currentChunkIndex >= 0 &&
      sharedState.currentChunkDuration > 0;

    const pauseBtn = cardEl.querySelector(".pause");
    const pauseLabel = cardEl.querySelector(".pause-label");
    const pauseIcon = cardEl.querySelector(".pause-icon");
    const skipBackBtn = cardEl.querySelector(".skip-back");
    const skipForwardBtn = cardEl.querySelector(".skip-forward");
    const stopBtn = cardEl.querySelector(".stop");
    const progressWrap = cardEl.querySelector(".progress-wrap");
    const readerActions = cardEl.querySelector(".reader-actions");
    const toggleBtn = cardEl.querySelector(".toggle-mode");

    if (pauseBtn) pauseBtn.disabled = !hasLoadedAudio;
    if (pauseLabel) {
      pauseLabel.textContent = !hasLoadedAudio
        ? t.pause
        : sharedState.isPaused
          ? t.resume
          : t.pause;
    }
    if (pauseIcon) {
      pauseIcon.innerHTML = hasLoadedAudio && sharedState.isPaused ? ICONS.play : ICONS.pause;
    }
    if (skipBackBtn) skipBackBtn.disabled = !hasLoadedAudio;
    if (skipForwardBtn) skipForwardBtn.disabled = !hasLoadedAudio;
    if (stopBtn) stopBtn.disabled = !sharedState.playbackActive;
    if (progressWrap) progressWrap.hidden = !hasLoadedAudio;
    if (readerActions) readerActions.hidden = !sharedState.playbackActive;
    if (toggleBtn) toggleBtn.hidden = !sharedState.playbackActive;

    const speedValue = cardEl.querySelector(".speed-value");
    if (speedValue) {
      speedValue.textContent = formatSpeed(sharedState.playbackSpeed);
    }
    for (const btn of cardEl.querySelectorAll(".speed-btn")) {
      const btnSpeed = Number(btn.dataset.speed);
      const isActive = Math.abs(btnSpeed - sharedState.playbackSpeed) < 0.001;
      btn.classList.toggle("active", isActive);
      btn.setAttribute("aria-pressed", isActive ? "true" : "false");
    }
  }

  getCurrentOrigPosition() {
    if (sharedState.audioSource && !sharedState.isPaused && sharedState.audioCtx) {
      const elapsedWall = Math.max(
        0,
        sharedState.audioCtx.currentTime - sharedState.sourceStartedAtCtxTime
      );
      const pos = sharedState.chunkOffsetOrig + elapsedWall * sharedState.sourceSpeed;
      return Math.min(pos, sharedState.currentChunkDuration || pos);
    }
    return Math.min(
      Math.max(0, sharedState.chunkOffsetOrig || 0),
      sharedState.currentChunkDuration || Math.max(0, sharedState.chunkOffsetOrig || 0)
    );
  }

  updatePlaybackStatus() {
    if (!sharedState.playbackActive || sharedState.currentChunkIndex < 0) return;
    if (sharedState.currentChunkDuration <= 0) return;

    const cardEl = sharedState.cardEl;
    if (!cardEl) return;
    const t = this.t();

    const index = sharedState.currentChunkIndex;
    const total = sharedState.chunks.length;
    const pos = this.getCurrentOrigPosition();
    const dur = sharedState.currentChunkDuration;

    const timeCur = cardEl.querySelector(".time-current");
    const timeDur = cardEl.querySelector(".time-duration");
    const slider = cardEl.querySelector(".seek-slider");
    const chunkBadge = cardEl.querySelector(".chunk-badge");
    const cacheBadge = cardEl.querySelector(".cache-badge");
    const prefetchBadge = cardEl.querySelector(".prefetch-badge");

    if (!sharedState.isSeeking) {
      if (timeCur) timeCur.textContent = formatTime(pos);
      if (slider) {
        const ratio = dur > 0 ? Math.max(0, Math.min(1, pos / dur)) : 0;
        slider.value = String(Math.round(ratio * 1000));
      }
    }
    if (timeDur) timeDur.textContent = formatTime(dur);
    if (chunkBadge) {
      chunkBadge.textContent = t.chunk_label(index + 1, total);
    }
    if (cacheBadge) {
      cacheBadge.hidden = !sharedState.chunkFromCache[index];
      cacheBadge.textContent = t.cached;
    }

    const nextIndex = index + 1;
    const isPrefetching =
      !sharedState.isPaused && nextIndex < total && !sharedState.chunkReady[nextIndex];
    if (prefetchBadge) {
      prefetchBadge.hidden = !isPrefetching;
      prefetchBadge.textContent = isPrefetching ? t.preparing_next(nextIndex + 1) : "";
    }

    const speedLabel = formatSpeed(sharedState.playbackSpeed);
    const parts = [];
    if (sharedState.isPaused) parts.push(t.paused);
    parts.push(t.chunk_label(index + 1, total));
    parts.push(`${formatTime(pos)} / ${formatTime(dur)}`);
    parts.push(speedLabel);
    if (sharedState.chunkFromCache[index]) parts.push(t.cached);
    this.setStatusText(parts.join(" · "));
  }

  stop() {
    sharedState.cancelled = true;
    sharedState.runId = (sharedState.runId || 0) + 1;
    sharedState.transitionToken = (sharedState.transitionToken || 0) + 1;
    if (sharedState.abortController) {
      sharedState.abortController.abort();
      sharedState.abortController = undefined;
    }
    this.stopCurrentSource();
    stopKeepAlivePing();
    sharedState.isPaused = false;
    sharedState.playbackActive = false;
    sharedState.isSeeking = false;
    sharedState.selectedModel = undefined;
    sharedState.selectedVoice = undefined;
    sharedState.selectedStyle = undefined;
    sharedState.currentCacheKey = undefined;
    sharedState.chunks = [];
    sharedState.chunkRanges = [];
    sharedState.chunkWords = [];
    sharedState.chunkTimings.clear();
    sharedState.chunkPromises = [];
    sharedState.chunkReady = [];
    sharedState.chunkFromCache = [];
    sharedState.decodedCache.clear();
    sharedState.stretchedCache = null;
    sharedState.currentChunkIndex = -1;
    sharedState.currentChunkDuration = 0;
    sharedState.chunkOffsetOrig = 0;
    sharedState.sourceStartedAtCtxTime = 0;
    sharedState.activeWordIndex = -1;
    sharedState.wordSpans = [];
    sharedState.wordMetaList = [];
    this.revokeAudioUrls();
    this.setReaderMode(false);
    this.updateControlStates();
  }

  finishPlayback(runId) {
    if (runId !== sharedState.runId) return;
    this.stopCurrentSource();
    stopKeepAlivePing();
    sharedState.isPaused = false;
    sharedState.playbackActive = false;
    sharedState.isSeeking = false;
    sharedState.abortController = undefined;
    sharedState.selectedModel = undefined;
    sharedState.selectedVoice = undefined;
    sharedState.selectedStyle = undefined;
    sharedState.currentCacheKey = undefined;
    sharedState.chunks = [];
    sharedState.chunkRanges = [];
    sharedState.chunkWords = [];
    sharedState.chunkTimings.clear();
    sharedState.chunkPromises = [];
    sharedState.chunkReady = [];
    sharedState.chunkFromCache = [];
    sharedState.decodedCache.clear();
    sharedState.stretchedCache = null;
    sharedState.currentChunkIndex = -1;
    sharedState.currentChunkDuration = 0;
    sharedState.chunkOffsetOrig = 0;
    sharedState.activeWordIndex = -1;
    sharedState.wordSpans = [];
    sharedState.wordMetaList = [];
    this.revokeAudioUrls();
    this.setReaderMode(false);
    this.updateControlStates();
    this.setStatusText(this.t().done);
  }

  handlePlaybackError(error, runId) {
    if (error?.name === "AbortError" || runId !== sharedState.runId || sharedState.cancelled) {
      return;
    }
    this.stopCurrentSource();
    stopKeepAlivePing();
    sharedState.isPaused = false;
    sharedState.playbackActive = false;
    sharedState.isSeeking = false;
    sharedState.abortController = undefined;
    sharedState.selectedModel = undefined;
    sharedState.selectedVoice = undefined;
    sharedState.selectedStyle = undefined;
    sharedState.currentCacheKey = undefined;
    sharedState.decodedCache.clear();
    sharedState.stretchedCache = null;
    sharedState.currentChunkIndex = -1;
    sharedState.currentChunkDuration = 0;
    sharedState.activeWordIndex = -1;
    this.revokeAudioUrls();
    this.setReaderMode(false);
    this.updateControlStates();
    let detail = error?.body?.message || error?.message;
    if (!detail) {
      if (typeof error === "string") {
        detail = error;
      } else {
        try {
          detail = JSON.stringify(error);
        } catch (_) {
          detail = "Unknown error";
        }
      }
    }
    this.setStatusText(this.t().failed(detail));
  }

  revokeAudioUrls() {
    for (const url of sharedState.audioUrls || []) URL.revokeObjectURL(url);
    sharedState.audioUrls = [];
  }

  splitTextWithRanges(text, maxLength = 1800) {
    const regex = /[^.!?]+[.!?]+|[^.!?]+$/g;
    const rawSegments = [];
    let match;
    while ((match = regex.exec(text)) !== null) {
      const raw = match[0];
      const leadLen = raw.length - raw.trimStart().length;
      const trailLen = raw.length - raw.trimEnd().length;
      const start = match.index + leadLen;
      const end = match.index + raw.length - trailLen;
      if (end > start) {
        rawSegments.push({ start, end, text: text.slice(start, end) });
      }
    }

    if (!rawSegments.length && text.trim()) {
      const start = text.search(/\S/);
      const end = text.trimEnd().length;
      rawSegments.push({ start, end, text: text.slice(start, end) });
    }

    const ranges = [];
    let curStart = -1;
    let curEnd = -1;

    const pushCurrent = () => {
      if (curStart >= 0 && curEnd > curStart) {
        ranges.push({
          start: curStart,
          end: curEnd,
          text: text.slice(curStart, curEnd),
        });
      }
      curStart = -1;
      curEnd = -1;
    };

    for (const seg of rawSegments) {
      if (seg.text.length > maxLength) {
        pushCurrent();
        let pos = seg.start;
        while (seg.end - pos > maxLength) {
          let cut = text.lastIndexOf(" ", pos + maxLength);
          if (cut <= pos) cut = pos + maxLength;
          let partStart = pos;
          while (partStart < cut && /\s/.test(text[partStart])) partStart += 1;
          let partEnd = cut;
          while (partEnd > partStart && /\s/.test(text[partEnd - 1])) partEnd -= 1;
          if (partEnd > partStart) {
            ranges.push({
              start: partStart,
              end: partEnd,
              text: text.slice(partStart, partEnd),
            });
          }
          pos = cut;
          while (pos < seg.end && /\s/.test(text[pos])) pos += 1;
        }
        if (pos < seg.end) {
          curStart = pos;
          curEnd = seg.end;
        }
        continue;
      }

      if (curStart < 0) {
        curStart = seg.start;
        curEnd = seg.end;
      } else if (seg.end - curStart > maxLength) {
        pushCurrent();
        curStart = seg.start;
        curEnd = seg.end;
      } else {
        curEnd = seg.end;
      }
    }

    pushCurrent();
    return ranges;
  }

  splitText(text, maxLength = 1800) {
    return this.splitTextWithRanges(text, maxLength).map((r) => r.text);
  }

  async renderChunk(text, runId) {
    const model = sharedState.selectedModel;
    const voice = sharedState.selectedVoice;
    const style = sharedState.selectedStyle;
    const hass = sharedState.hass || this._hass;
    const cfg = this.config || sharedState.config || {};
    let audioBlob;

    if (model === "ha-native-tts") {
      const engineId = cfg.native_tts_entity || DEFAULT_NATIVE_ENTITY;
      const ttsLang = resolveTtsLanguage(cfg, hass);
      const result = await hass.callApi("POST", "tts_get_url", {
        engine_id: engineId,
        message: text,
        cache: false,
        language: ttsLang,
        options: {
          voice: voice.toLowerCase(),
        },
      });

      if (sharedState.cancelled || runId !== sharedState.runId) return undefined;

      if (typeof result?.path !== "string" || !result.path) {
        throw new Error(this.t().invalid_audio_url);
      }
      const origin =
        typeof window !== "undefined" && window.location?.origin
          ? window.location.origin
          : "http://localhost";
      let parsedUrl;
      try {
        parsedUrl = new URL(result.path, origin);
      } catch (_) {
        throw new Error(this.t().invalid_audio_url);
      }
      if (
        parsedUrl.origin !== origin ||
        !/^\/api\/tts_proxy\/[A-Za-z0-9._-]+$/.test(parsedUrl.pathname)
      ) {
        throw new Error(this.t().invalid_audio_url);
      }

      const response = await fetch(parsedUrl.pathname, {
        credentials: "same-origin",
        redirect: "error",
        signal: sharedState.abortController?.signal,
      });
      if (!response.ok) {
        throw new Error(this.t().audio_load_failed(response.status));
      }
      audioBlob = await response.blob();
    } else {
      const bodyObj = {
        message: text,
        model,
        voice,
        style,
      };
      let result;
      if (typeof hass.fetchWithAuth === "function") {
        const response = await hass.fetchWithAuth("/api/gemini_tts/speak", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(bodyObj),
          signal: sharedState.abortController?.signal,
        });
        const respData = await response.json().catch(() => ({}));
        if (!response.ok) {
          throw new Error(respData?.message || `HTTP ${response.status}`);
        }
        result = respData;
      } else {
        result = await hass.callApi("POST", "gemini_tts/speak", bodyObj);
      }
      if (sharedState.cancelled || runId !== sharedState.runId) return undefined;
      const binary = atob(result.audio);
      const bytes = new Uint8Array(binary.length);
      for (let index = 0; index < binary.length; index += 1) {
        bytes[index] = binary.charCodeAt(index);
      }
      audioBlob = new Blob([bytes], {
        type: result.mime_type || "audio/wav",
      });
    }

    if (sharedState.cancelled || runId !== sharedState.runId) return undefined;

    return await audioBlob.arrayBuffer();
  }

  storeChunkInAudioCache(cacheKey, index, rawBuffer) {
    if (!cacheKey || !(rawBuffer instanceof ArrayBuffer) || rawBuffer.byteLength === 0) return;
    let isNewKey = false;
    if (!sharedState.audioCache || sharedState.audioCache.key !== cacheKey) {
      sharedState.audioCache = {
        key: cacheKey,
        rawBuffers: new Map(),
        totalBytes: 0,
      };
      isNewKey = true;
    }
    const existing = sharedState.audioCache.rawBuffers.get(index);
    const prevBytes = existing ? existing.byteLength : 0;
    const nextTotal = (sharedState.audioCache.totalBytes || 0) - prevBytes + rawBuffer.byteLength;
    if (nextTotal > MAX_CACHE_BYTES) {
      return;
    }
    sharedState.audioCache.rawBuffers.set(index, rawBuffer);
    sharedState.audioCache.totalBytes = nextTotal;

    const cfg = this.config || sharedState.config || {};
    if (cfg.persist_cache !== false) {
      const indices = [...sharedState.audioCache.rawBuffers.keys()].sort((a, b) => a - b);
      saveChunkToDb(cacheKey, index, rawBuffer, indices, isNewKey).catch(() => {});
    }
  }

  getChunkRaw(index, runId) {
    if (index < 0 || index >= sharedState.chunks.length) {
      return Promise.resolve(undefined);
    }
    if (!sharedState.chunkPromises[index]) {
      const cacheKey = sharedState.currentCacheKey;
      const cachedRaw =
        sharedState.audioCache && sharedState.audioCache.key === cacheKey
          ? sharedState.audioCache.rawBuffers.get(index)
          : undefined;

      if (cachedRaw) {
        sharedState.chunkReady[index] = true;
        sharedState.chunkFromCache[index] = true;
        sharedState.chunkPromises[index] = Promise.resolve(cachedRaw);
        return sharedState.chunkPromises[index];
      }

      const promise = this.renderChunk(sharedState.chunks[index], runId).then((buf) => {
        if (runId === sharedState.runId && !sharedState.cancelled && buf) {
          sharedState.chunkReady[index] = true;
          sharedState.chunkFromCache[index] = false;
          this.storeChunkInAudioCache(cacheKey, index, buf);
          this.updatePlaybackStatus();
        }
        return buf;
      });
      sharedState.chunkPromises[index] = promise;
    }
    return sharedState.chunkPromises[index];
  }

  async getDecodedChunk(index, runId) {
    if (sharedState.decodedCache.has(index)) {
      const existing = sharedState.decodedCache.get(index);
      if (!sharedState.chunkTimings.has(index) && sharedState.chunkWords[index]) {
        sharedState.chunkTimings.set(
          index,
          buildChunkWordTimings(existing, sharedState.chunkWords[index])
        );
      }
      return existing;
    }
    const rawBuffer = await this.getChunkRaw(index, runId);
    if (!rawBuffer || sharedState.cancelled || runId !== sharedState.runId) {
      return undefined;
    }
    const ctx = sharedState.audioCtx;
    if (!ctx) {
      throw new Error(this.t().audio_ctx_missing);
    }
    const decoded = await ctx.decodeAudioData(rawBuffer.slice(0));
    if (sharedState.cancelled || runId !== sharedState.runId) {
      return undefined;
    }

    if (sharedState.chunkWords[index]) {
      sharedState.chunkTimings.set(
        index,
        buildChunkWordTimings(decoded, sharedState.chunkWords[index])
      );
    }

    if (sharedState.decodedCache.size >= 3) {
      for (const key of sharedState.decodedCache.keys()) {
        if (key !== sharedState.currentChunkIndex && key !== index) {
          sharedState.decodedCache.delete(key);
          if (sharedState.decodedCache.size < 3) break;
        }
      }
    }
    sharedState.decodedCache.set(index, decoded);
    return decoded;
  }

  getPlayableBuffer(index, decoded, speed) {
    if (Math.abs(speed - 1) < 0.001) {
      return decoded;
    }
    const cached = sharedState.stretchedCache;
    if (cached && cached.chunkIndex === index && Math.abs(cached.speed - speed) < 0.001) {
      return cached.buffer;
    }
    const stretched = stretchAudioBuffer(sharedState.audioCtx, decoded, speed);
    sharedState.stretchedCache = {
      chunkIndex: index,
      speed,
      buffer: stretched,
    };
    return stretched;
  }

  async startSourceFromCurrentPosition(runId) {
    if (sharedState.cancelled || runId !== sharedState.runId || !sharedState.playbackActive) {
      return;
    }
    const index = sharedState.currentChunkIndex;
    const ctx = sharedState.audioCtx;
    if (!ctx || index < 0) return;

    this.stopCurrentSource();
    const playToken = sharedState.playToken;
    const transitionToken = sharedState.transitionToken;

    const decoded = await this.getDecodedChunk(index, runId);
    if (
      !decoded ||
      sharedState.cancelled ||
      runId !== sharedState.runId ||
      playToken !== sharedState.playToken ||
      transitionToken !== sharedState.transitionToken ||
      sharedState.isPaused
    ) {
      return;
    }

    if (ctx.state === "suspended") {
      await ctx.resume();
    }
    if (
      sharedState.cancelled ||
      runId !== sharedState.runId ||
      playToken !== sharedState.playToken ||
      transitionToken !== sharedState.transitionToken ||
      sharedState.isPaused
    ) {
      return;
    }

    const speed = sharedState.playbackSpeed;
    const playable = this.getPlayableBuffer(index, decoded, speed);
    const maxOffsetOrig = Math.max(0, decoded.duration - 0.05);
    const offsetOrig = Math.max(0, Math.min(sharedState.chunkOffsetOrig, maxOffsetOrig));
    const bufferOffset = Math.max(
      0,
      Math.min(offsetOrig / speed, Math.max(0, playable.duration - 0.02))
    );

    const source = ctx.createBufferSource();
    source.buffer = playable;
    source.connect(ctx.destination);

    sharedState.audioSource = source;
    sharedState.chunkOffsetOrig = offsetOrig;
    sharedState.sourceStartedAtCtxTime = ctx.currentTime;
    sharedState.sourceSpeed = speed;
    sharedState.isPaused = false;

    source.onended = () => {
      if (
        sharedState.cancelled ||
        runId !== sharedState.runId ||
        playToken !== sharedState.playToken
      ) {
        return;
      }
      sharedState.audioSource = undefined;
      this.stopStatusTimer();
      this.stopHighlightLoop();

      const nextIndex = index + 1;
      if (nextIndex < sharedState.chunks.length) {
        this.startChunk(nextIndex, 0, runId, true);
      } else {
        this.finishPlayback(runId);
      }
    };

    source.start(0, bufferOffset);
    this.updateControlStates();
    this.updatePlaybackStatus();
    this.startStatusTimer();
    this.startHighlightLoop();
  }

  async startChunk(index, offsetOrig, runId, autoPlay = true) {
    if (sharedState.cancelled || runId !== sharedState.runId || !sharedState.playbackActive) {
      return;
    }

    const myTransition = ++sharedState.transitionToken;
    this.stopCurrentSource();
    sharedState.currentChunkIndex = index;
    sharedState.currentChunkDuration = 0;
    sharedState.chunkOffsetOrig = Math.max(0, offsetOrig);
    sharedState.isPaused = !autoPlay;
    this.updateControlStates();

    const total = sharedState.chunks.length;
    const hasInMemoryChunk = Boolean(
      sharedState.chunkReady[index] ||
        (sharedState.audioCache &&
          sharedState.audioCache.key === sharedState.currentCacheKey &&
          sharedState.audioCache.rawBuffers.has(index))
    );
    if (!hasInMemoryChunk) {
      this.setStatusText(this.t().generating_chunk(index + 1, total));
    }

    if (index + 1 < total) {
      this.getChunkRaw(index + 1, runId).catch(() => {});
    }

    try {
      const decoded = await this.getDecodedChunk(index, runId);
      if (
        !decoded ||
        sharedState.cancelled ||
        runId !== sharedState.runId ||
        myTransition !== sharedState.transitionToken
      ) {
        return;
      }

      sharedState.currentChunkDuration = decoded.duration;
      const clampedOffset = Math.max(
        0,
        Math.min(offsetOrig, Math.max(0, decoded.duration - 0.05))
      );
      sharedState.chunkOffsetOrig = clampedOffset;

      if (autoPlay && !sharedState.isPaused) {
        await this.startSourceFromCurrentPosition(runId);
      } else {
        this.updateControlStates();
        this.updatePlaybackStatus();
        this.updateWordHighlight();
      }
    } catch (error) {
      if (myTransition === sharedState.transitionToken) {
        this.handlePlaybackError(error, runId);
      }
    }
  }

  async startReadFlow() {
    const cardEl = sharedState.cardEl;
    if (!cardEl) return;
    const textarea = cardEl.querySelector("textarea");
    const rawText = textarea ? textarea.value : "";
    const trimmed = rawText.trim();
    if (!trimmed) {
      this.setStatusText(this.t().enter_text_first);
      return;
    }
    if (trimmed.length > MAX_TEXT_LENGTH) {
      this.setStatusText(this.t().text_too_long(MAX_TEXT_LENGTH));
      return;
    }

    const cfg = this.config || sharedState.config || {};
    const hass = this._hass || sharedState.hass;
    const model = cardEl.querySelector(".model").value;
    const voice = cardEl.querySelector(".voice").value;
    const style = (cardEl.querySelector(".style-input")?.value ?? DEFAULT_STYLE).trim();
    const nativeEntity = cfg.native_tts_entity || DEFAULT_NATIVE_ENTITY;
    const ttsLang = resolveTtsLanguage(cfg, hass);
    const rawCacheKey = makeCacheKey(model, voice, style, nativeEntity, ttsLang, trimmed);

    this.stop();
    sharedState.cancelled = false;
    sharedState.playbackActive = true;

    // Unlock Web Audio API synchronously inside the click gesture for iOS WebKit / Companion App.
    this.ensureAudioContext();
    if (cfg.prevent_refresh === true) {
      startKeepAlivePing();
    }

    sharedState.selectedModel = model;
    sharedState.selectedVoice = voice;
    sharedState.selectedStyle = style;
    sharedState.currentText = rawText;
    sharedState.abortController = new AbortController();
    sharedState.audioUrls = [];
    const runId = sharedState.runId;

    const ranges = this.splitTextWithRanges(rawText);
    if (!ranges.length) {
      this.stop();
      return;
    }

    sharedState.chunkRanges = ranges;
    sharedState.chunks = ranges.map((r) => r.text);
    sharedState.chunkPromises = new Array(ranges.length);
    sharedState.chunkReady = new Array(ranges.length).fill(false);
    sharedState.chunkFromCache = new Array(ranges.length).fill(false);

    this.buildReaderView(rawText, ranges);
    this.setReaderMode(true);
    this.updateControlStates();

    const cacheHash = await hashCacheKey(rawCacheKey);
    if (sharedState.cancelled || runId !== sharedState.runId) {
      return;
    }
    sharedState.currentCacheKey = cacheHash;

    if (
      cfg.persist_cache !== false &&
      (!sharedState.audioCache || sharedState.audioCache.key !== cacheHash)
    ) {
      const persisted = await loadCacheFromDb(cacheHash);
      if (sharedState.cancelled || runId !== sharedState.runId) {
        return;
      }
      if (persisted && persisted.rawBuffers.size > 0) {
        sharedState.audioCache = persisted;
      }
    }

    await this.startChunk(0, 0, runId, true);
  }

  async skipBy(deltaSeconds) {
    if (
      !sharedState.playbackActive ||
      sharedState.cancelled ||
      sharedState.currentChunkIndex < 0 ||
      sharedState.currentChunkDuration <= 0
    ) {
      return;
    }

    const runId = sharedState.runId;
    const wasPaused = sharedState.isPaused;
    if (!wasPaused) {
      this.ensureAudioContext();
    }

    const currentPos = this.getCurrentOrigPosition();
    const targetPos = currentPos + deltaSeconds;
    const currentDuration = sharedState.currentChunkDuration;
    const currentIndex = sharedState.currentChunkIndex;

    if (targetPos >= 0 && targetPos < currentDuration - 0.05) {
      await this.seekToPositionInCurrentChunk(targetPos);
      return;
    }

    if (targetPos < 0) {
      if (currentIndex === 0) {
        await this.seekToPositionInCurrentChunk(0);
        return;
      }

      const myTransition = ++sharedState.transitionToken;
      this.stopCurrentSource();
      try {
        let targetIndex = currentIndex - 1;
        let remainingBack = -targetPos;
        let targetOffset = 0;

        while (targetIndex >= 0) {
          const prevDecoded = await this.getDecodedChunk(targetIndex, runId);
          if (
            !prevDecoded ||
            sharedState.cancelled ||
            runId !== sharedState.runId ||
            myTransition !== sharedState.transitionToken
          ) {
            return;
          }
          if (remainingBack <= prevDecoded.duration || targetIndex === 0) {
            targetOffset = Math.max(0, prevDecoded.duration - remainingBack);
            break;
          }
          remainingBack -= prevDecoded.duration;
          targetIndex -= 1;
        }

        await this.startChunk(targetIndex, targetOffset, runId, !wasPaused);
      } catch (error) {
        if (myTransition === sharedState.transitionToken) {
          this.handlePlaybackError(error, runId);
        }
      }
      return;
    }

    const overflow = Math.max(0, targetPos - currentDuration);
    if (currentIndex + 1 < sharedState.chunks.length) {
      await this.startChunk(currentIndex + 1, overflow, runId, !wasPaused);
    } else if (wasPaused) {
      sharedState.chunkOffsetOrig = Math.max(0, currentDuration - 0.1);
      this.updatePlaybackStatus();
      this.updateWordHighlight();
    } else {
      this.finishPlayback(runId);
    }
  }

  async setPlaybackSpeed(newSpeed) {
    if (!SPEED_OPTIONS.includes(newSpeed)) return;
    if (Math.abs(sharedState.playbackSpeed - newSpeed) < 0.001) return;

    const wasPlaying = Boolean(
      sharedState.playbackActive &&
        !sharedState.isPaused &&
        sharedState.audioSource &&
        sharedState.currentChunkDuration > 0
    );

    if (wasPlaying) {
      this.ensureAudioContext();
      sharedState.chunkOffsetOrig = this.getCurrentOrigPosition();
    }

    sharedState.playbackSpeed = newSpeed;
    saveSpeed(newSpeed);
    this.updateControlStates();

    if (wasPlaying) {
      try {
        await this.startSourceFromCurrentPosition(sharedState.runId);
      } catch (error) {
        this.handlePlaybackError(error, sharedState.runId);
      }
    } else if (sharedState.playbackActive && sharedState.currentChunkDuration > 0) {
      this.updatePlaybackStatus();
    }
  }

  async togglePause() {
    if (
      !sharedState.playbackActive ||
      sharedState.cancelled ||
      sharedState.currentChunkIndex < 0 ||
      sharedState.currentChunkDuration <= 0
    ) {
      return;
    }

    if (sharedState.isPaused) {
      this.ensureAudioContext();
      sharedState.isPaused = false;
      this.updateControlStates();
      try {
        await this.startSourceFromCurrentPosition(sharedState.runId);
      } catch (error) {
        this.handlePlaybackError(error, sharedState.runId);
      }
    } else {
      sharedState.chunkOffsetOrig = this.getCurrentOrigPosition();
      sharedState.isPaused = true;
      this.stopCurrentSource();
      this.updateControlStates();
      this.updatePlaybackStatus();
      this.updateWordHighlight();
    }
  }

  render(forceRebuild = false) {
    const lang = resolveUiLang(this.config || sharedState.config, this._hass || sharedState.hass);
    const t = I18N[lang] || I18N.en;
    const title = this.config?.title || t.default_title;

    if (
      !forceRebuild &&
      sharedState.cardEl &&
      sharedState.styleEl &&
      sharedState.cardVersion === CARD_VERSION &&
      sharedState.uiLang === lang
    ) {
      sharedState.cardEl.setAttribute("header", title);
      if (sharedState.cardEl.parentElement !== this) {
        this.innerHTML = "";
        this.append(sharedState.cardEl, sharedState.styleEl);
      }
      this.applyConfigDefaults(false);
      this.updateControlStates();
      return;
    }

    const prevText = sharedState.cardEl?.querySelector("textarea")?.value || "";
    const prevModel = sharedState.cardEl?.querySelector(".model")?.value || "";
    const prevVoice = sharedState.cardEl?.querySelector(".voice")?.value || "";
    const prevStyle = sharedState.cardEl?.querySelector(".style-input")?.value;

    const modelOptionsHtml = MODELS.map(
      (m) => `<option value="${m.value}">${escapeHtml(t[m.key])}</option>`
    ).join("");

    const voiceOptionsHtml = VOICES.map(([name, descEn, descDe]) => {
      const desc = lang === "de" ? descDe : descEn;
      return `<option value="${name}">${name} - ${escapeHtml(desc)}</option>`;
    }).join("");

    const speedButtonsHtml = SPEED_OPTIONS.map(
      (speed) =>
        `<button type="button" class="speed-btn" data-speed="${speed}">${formatSpeed(speed)}</button>`
    ).join("");

    this.innerHTML = `
      <ha-card header="${escapeHtml(title)}">
        <div class="content">
          <div class="selectors-row">
            <label class="field">
              <span class="field-label">${escapeHtml(t.model)}</span>
              <select class="model">${modelOptionsHtml}</select>
            </label>
            <label class="field">
              <span class="field-label">${escapeHtml(t.voice)}</span>
              <select class="voice">${voiceOptionsHtml}</select>
            </label>
          </div>

          <div class="style-drawer" ${sharedState.styleDrawerOpen ? "" : "hidden"}>
            <label class="field">
              <span class="field-label">${escapeHtml(t.style)}</span>
              <input type="text" class="style-input" placeholder="${escapeHtml(t.style_placeholder)}" />
            </label>
          </div>

          <div class="text-toolbar">
            <div class="toolbar-left">
              <span class="char-count">${escapeHtml(t.chars(prevText.trim().length))}</span>
              <span class="reader-actions" hidden>
                <span class="toolbar-hint">${escapeHtml(t.reader_hint)}</span>
              </span>
            </div>
            <div class="toolbar-right">
              <span class="edit-actions">
                <button type="button" class="icon-chip paste-btn" title="${escapeHtml(t.paste)}">${ICONS.paste}<span>${escapeHtml(t.paste)}</span></button>
                <button type="button" class="icon-chip clear-btn" title="${escapeHtml(t.clear)}">${ICONS.clear}<span>${escapeHtml(t.clear)}</span></button>
              </span>
              <button type="button" class="icon-chip style-toggle-btn" title="${escapeHtml(t.style)}">${ICONS.tune}<span>${escapeHtml(t.style_toggle)}</span></button>
              <button type="button" class="icon-chip toggle-mode reader-toggle" hidden>${escapeHtml(t.edit_text)}</button>
            </div>
          </div>

          <textarea placeholder="${escapeHtml(t.text_placeholder)}"></textarea>
          <div class="reader-view" hidden></div>

          <div class="progress-wrap" hidden>
            <div class="progress-meta">
              <span class="meta-pill chunk-badge"></span>
              <span class="meta-pill cache-badge" hidden></span>
              <span class="meta-pill prefetch-badge" hidden></span>
            </div>
            <div class="progress-row">
              <span class="time-label time-current">0:00</span>
              <input type="range" class="seek-slider" min="0" max="1000" value="0" aria-label="Seek" />
              <span class="time-label time-duration">0:00</span>
            </div>
          </div>

          <div class="controls">
            <button type="button" class="btn primary read">${ICONS.play}<span>${escapeHtml(t.read)}</span></button>
            <button type="button" class="btn secondary skip-back" title="${escapeHtml(t.skip_back_title)}" disabled>${ICONS.replay5}<span>-5s</span></button>
            <button type="button" class="btn secondary pause" disabled><span class="pause-icon">${ICONS.pause}</span><span class="pause-label">${escapeHtml(t.pause)}</span></button>
            <button type="button" class="btn secondary skip-forward" title="${escapeHtml(t.skip_forward_title)}" disabled><span>+5s</span>${ICONS.forward5}</button>
            <button type="button" class="btn danger stop" disabled>${ICONS.stop}<span>${escapeHtml(t.stop)}</span></button>
          </div>

          <div class="speed-row">
            <div class="speed-header">
              <span class="field-label">${escapeHtml(t.speed)}</span>
              <span class="speed-value">${escapeHtml(formatSpeed(sharedState.playbackSpeed))}</span>
            </div>
            <div class="speed-options" role="group" aria-label="${escapeHtml(t.speed)}">
              ${speedButtonsHtml}
            </div>
          </div>

          <div class="status"></div>
        </div>
      </ha-card>
      <style>
        .content { padding: 0 16px 16px; }
        .selectors-row {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 10px;
          margin-bottom: 10px;
        }
        @media (max-width: 420px) {
          .selectors-row { grid-template-columns: 1fr; }
        }
        .field { display: block; margin: 0; }
        .field-label {
          display: block;
          font-size: 0.85em;
          font-weight: 500;
          color: var(--secondary-text-color);
          margin-bottom: 4px;
        }
        select, .style-input {
          box-sizing: border-box;
          width: 100%;
          padding: 9px 10px;
          color: var(--primary-text-color);
          background: var(--card-background-color);
          border: 1px solid var(--divider-color);
          border-radius: 10px;
          font: inherit;
          font-size: 0.94em;
        }
        .style-drawer { margin-bottom: 10px; }
        .style-drawer[hidden] { display: none; }
        .text-toolbar {
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 6px;
          margin-bottom: 6px;
        }
        .toolbar-left, .toolbar-right, .edit-actions {
          display: inline-flex;
          align-items: center;
          gap: 6px;
        }
        .char-count[hidden], .edit-actions[hidden], .reader-actions[hidden], .reader-toggle[hidden] { display: none; }
        .char-count, .toolbar-hint {
          font-size: 0.82em;
          color: var(--secondary-text-color);
          font-variant-numeric: tabular-nums;
        }
        .icon-chip {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          padding: 4px 9px;
          font-size: 0.82em;
          font-family: inherit;
          color: var(--primary-text-color);
          background: var(--secondary-background-color, rgba(127, 127, 127, 0.12));
          border: 1px solid var(--divider-color);
          border-radius: 8px;
          cursor: pointer;
        }
        .icon-chip.active {
          border-color: var(--primary-color);
          color: var(--primary-color);
        }
        textarea {
          box-sizing: border-box;
          width: 100%;
          min-height: 190px;
          padding: 12px;
          resize: vertical;
          color: var(--primary-text-color);
          background: var(--card-background-color);
          border: 1px solid var(--divider-color);
          border-radius: 10px;
          font: inherit;
          line-height: 1.5;
        }
        textarea[hidden] { display: none; }
        .reader-view {
          position: relative;
          box-sizing: border-box;
          width: 100%;
          min-height: 190px;
          max-height: 360px;
          overflow-y: auto;
          padding: 12px;
          color: var(--primary-text-color);
          background: var(--card-background-color);
          border: 1px solid var(--divider-color);
          border-radius: 10px;
          font: inherit;
          line-height: 1.6;
          white-space: pre-wrap;
          word-wrap: break-word;
        }
        .reader-view[hidden] { display: none; }
        .tts-word {
          border-radius: 5px;
          padding: 1px 3px;
          margin: -1px -3px;
          cursor: pointer;
          transition: background-color 0.45s ease, opacity 0.45s ease;
        }
        .tts-word:hover {
          background: rgba(127, 127, 127, 0.12);
        }
        .tts-word.spoken {
          opacity: 0.82;
        }
        .tts-word.active-prev {
          color: var(--primary-text-color);
          background: rgba(var(--rgb-primary-color, 3, 169, 244), 0.08);
          background: color-mix(in srgb, var(--primary-color) 8%, transparent);
        }
        .tts-word.active {
          color: var(--primary-text-color);
          background: rgba(var(--rgb-primary-color, 3, 169, 244), 0.16);
          background: color-mix(in srgb, var(--primary-color) 16%, transparent);
        }
        .tts-word.active-next {
          color: var(--primary-text-color);
          background: rgba(var(--rgb-primary-color, 3, 169, 244), 0.06);
          background: color-mix(in srgb, var(--primary-color) 6%, transparent);
        }
        .progress-wrap {
          margin-top: 10px;
          padding: 10px 12px;
          border-radius: 10px;
          background: var(--secondary-background-color, rgba(127, 127, 127, 0.08));
          border: 1px solid var(--divider-color);
        }
        .progress-wrap[hidden] { display: none; }
        .progress-meta {
          display: flex;
          flex-wrap: wrap;
          gap: 6px;
          margin-bottom: 6px;
        }
        .meta-pill {
          font-size: 0.78em;
          padding: 2px 8px;
          border-radius: 999px;
          background: var(--card-background-color);
          border: 1px solid var(--divider-color);
          color: var(--secondary-text-color);
          font-variant-numeric: tabular-nums;
        }
        .meta-pill[hidden] { display: none; }
        .cache-badge {
          color: var(--primary-color);
          border-color: rgba(var(--rgb-primary-color, 3, 169, 244), 0.4);
        }
        .progress-row {
          display: flex;
          align-items: center;
          gap: 10px;
        }
        .time-label {
          font-size: 0.84em;
          color: var(--secondary-text-color);
          font-variant-numeric: tabular-nums;
          min-width: 36px;
        }
        .time-duration { text-align: right; }
        .seek-slider {
          flex: 1;
          margin: 0;
          accent-color: var(--primary-color);
          cursor: pointer;
        }
        .controls {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          margin-top: 12px;
        }
        .btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          padding: 9px 14px;
          border: 0;
          border-radius: 10px;
          cursor: pointer;
          font: inherit;
          font-weight: 500;
          font-variant-numeric: tabular-nums;
        }
        .btn.primary {
          color: var(--text-primary-color);
          background: var(--primary-color);
        }
        .btn.secondary {
          color: var(--primary-text-color);
          background: var(--secondary-background-color, rgba(127, 127, 127, 0.12));
          border: 1px solid var(--divider-color);
        }
        .btn.danger {
          color: var(--text-primary-color);
          background: var(--error-color);
        }
        .btn:disabled {
          opacity: 0.42;
          cursor: not-allowed;
        }
        .pause-icon { display: inline-flex; align-items: center; }
        .speed-row { margin-top: 12px; }
        .speed-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 4px;
        }
        .speed-value {
          font-size: 0.85em;
          font-variant-numeric: tabular-nums;
          color: var(--secondary-text-color);
        }
        .speed-options {
          display: flex;
          flex-wrap: wrap;
          gap: 6px;
        }
        .speed-btn {
          padding: 5px 9px;
          font-size: 0.86em;
          font-family: inherit;
          font-variant-numeric: tabular-nums;
          color: var(--primary-text-color);
          background: var(--secondary-background-color, rgba(127, 127, 127, 0.12));
          border: 1px solid var(--divider-color);
          border-radius: 8px;
          cursor: pointer;
        }
        .speed-btn.active {
          color: var(--text-primary-color);
          background: var(--primary-color);
          border-color: var(--primary-color);
        }
        .status {
          min-height: 18px;
          margin-top: 10px;
          font-size: 0.88em;
          color: var(--secondary-text-color);
          font-variant-numeric: tabular-nums;
        }
      </style>
    `;

    sharedState.cardEl = this.querySelector("ha-card");
    sharedState.styleEl = this.querySelector("style");
    sharedState.cardVersion = CARD_VERSION;
    sharedState.uiLang = lang;

    const cardEl = sharedState.cardEl;
    const textarea = cardEl.querySelector("textarea");
    const modelSel = cardEl.querySelector(".model");
    const voiceSel = cardEl.querySelector(".voice");
    const styleInput = cardEl.querySelector(".style-input");
    const styleDrawer = cardEl.querySelector(".style-drawer");
    const styleToggleBtn = cardEl.querySelector(".style-toggle-btn");
    const slider = cardEl.querySelector(".seek-slider");
    const timeCur = cardEl.querySelector(".time-current");

    if (prevText) textarea.value = prevText;
    this.applyConfigDefaults(true);
    if (prevModel && [...modelSel.options].some((o) => o.value === prevModel)) {
      modelSel.value = prevModel;
    }
    if (prevVoice && [...voiceSel.options].some((o) => o.value === prevVoice)) {
      voiceSel.value = prevVoice;
    }
    if (prevStyle !== undefined) {
      styleInput.value = prevStyle;
    }

    modelSel.addEventListener("change", () => {
      modelSel.dataset.userModified = "1";
    });
    voiceSel.addEventListener("change", () => {
      voiceSel.dataset.userModified = "1";
    });
    styleInput.addEventListener("input", () => {
      styleInput.dataset.userModified = "1";
    });

    textarea.addEventListener("input", () => {
      this.updateCharCount();
    });

    styleToggleBtn.addEventListener("click", () => {
      sharedState.styleDrawerOpen = !sharedState.styleDrawerOpen;
      styleDrawer.hidden = !sharedState.styleDrawerOpen;
      styleToggleBtn.classList.toggle("active", sharedState.styleDrawerOpen);
    });

    cardEl.querySelector(".paste-btn").addEventListener("click", async () => {
      try {
        if (!navigator.clipboard || typeof navigator.clipboard.readText !== "function") {
          throw new Error("no clipboard");
        }
        const clipText = await navigator.clipboard.readText();
        if (clipText) {
          textarea.value = clipText;
          this.updateCharCount();
        }
      } catch (_) {
        this.setStatusText(this.t().clipboard_failed);
      }
    });

    cardEl.querySelector(".clear-btn").addEventListener("click", () => {
      this.stop();
      textarea.value = "";
      const rv = cardEl.querySelector(".reader-view");
      if (rv) rv.textContent = "";
      sharedState.currentText = "";
      sharedState.audioCache = null;
      clearCacheDb().catch(() => {});
      this.setStatusText("");
      this.updateCharCount();
    });

    cardEl.querySelector(".read").addEventListener("click", () => {
      this.startReadFlow();
    });

    cardEl.querySelector(".toggle-mode").addEventListener("click", () => {
      this.setReaderMode(!sharedState.readerMode);
    });

    cardEl.querySelector(".reader-view").addEventListener("click", (event) => {
      const target = event.target?.closest ? event.target.closest(".tts-word") : event.target;
      if (!target || !target.dataset || target.dataset.chunkIndex === undefined) return;
      const chunkIndex = Number(target.dataset.chunkIndex);
      const localIndex = Number(target.dataset.localIndex);
      if (Number.isInteger(chunkIndex) && Number.isInteger(localIndex)) {
        this.seekToWord(chunkIndex, localIndex);
      }
    });

    slider.addEventListener("input", () => {
      sharedState.isSeeking = true;
      const dur = sharedState.currentChunkDuration || 0;
      const previewSec = (Number(slider.value) / 1000) * dur;
      if (timeCur) timeCur.textContent = formatTime(previewSec);
    });

    slider.addEventListener("change", () => {
      sharedState.isSeeking = false;
      const dur = sharedState.currentChunkDuration || 0;
      const targetSec = (Number(slider.value) / 1000) * dur;
      this.seekToPositionInCurrentChunk(targetSec);
    });

    cardEl.querySelector(".skip-back").addEventListener("click", () => {
      this.skipBy(-SKIP_SECONDS);
    });

    cardEl.querySelector(".skip-forward").addEventListener("click", () => {
      this.skipBy(SKIP_SECONDS);
    });

    cardEl.querySelector(".pause").addEventListener("click", () => {
      this.togglePause();
    });

    cardEl.querySelector(".stop").addEventListener("click", () => {
      this.stop();
      this.setStatusText(this.t().stopped);
    });

    for (const btn of cardEl.querySelectorAll(".speed-btn")) {
      btn.addEventListener("click", () => {
        const speed = Number(btn.dataset.speed);
        this.setPlaybackSpeed(speed);
      });
    }

    this.updateCharCount();
    this.updateControlStates();
  }
}

class GeminiTtsCardEditor extends HTMLElement {
  setConfig(config) {
    this._config = { ...(config || {}) };
    this.render();
  }

  set hass(hass) {
    this._hass = hass;
    if (!this._rendered) this.render();
  }

  _emitChange(updates) {
    const next = { ...(this._config || {}), ...updates };
    for (const key of Object.keys(next)) {
      if (next[key] === "" || next[key] === undefined) {
        delete next[key];
      }
    }
    this._config = next;
    this.dispatchEvent(
      new CustomEvent("config-changed", {
        detail: { config: next },
        bubbles: true,
        composed: true,
      })
    );
  }

  render() {
    const cfg = this._config || {};
    const lang = resolveUiLang(cfg, this._hass);
    const t = I18N[lang] || I18N.en;
    this._rendered = true;

    const modelOptionsHtml = MODELS.map(
      (m) =>
        `<option value="${m.value}" ${
          (cfg.default_model || DEFAULT_MODEL) === m.value ? "selected" : ""
        }>${escapeHtml(t[m.key])}</option>`
    ).join("");

    const voiceOptionsHtml = VOICES.map(([name, descEn, descDe]) => {
      const desc = lang === "de" ? descDe : descEn;
      const sel = (cfg.default_voice || DEFAULT_VOICE) === name ? "selected" : "";
      return `<option value="${name}" ${sel}>${name} - ${escapeHtml(desc)}</option>`;
    }).join("");

    this.innerHTML = `
      <div class="editor-grid">
        <label>
          <span>${escapeHtml(t.editor_title)}</span>
          <input type="text" data-key="title" value="${escapeHtml(cfg.title || "")}" placeholder="${escapeHtml(t.default_title)}" />
        </label>
        <label>
          <span>${escapeHtml(t.editor_language)}</span>
          <select data-key="language">
            <option value="" ${!cfg.language ? "selected" : ""}>${escapeHtml(t.editor_lang_auto)}</option>
            <option value="en" ${cfg.language === "en" ? "selected" : ""}>English</option>
            <option value="de" ${cfg.language === "de" ? "selected" : ""}>Deutsch</option>
          </select>
        </label>
        <label>
          <span>${escapeHtml(t.editor_default_model)}</span>
          <select data-key="default_model">${modelOptionsHtml}</select>
        </label>
        <label>
          <span>${escapeHtml(t.editor_default_voice)}</span>
          <select data-key="default_voice">${voiceOptionsHtml}</select>
        </label>
        <label>
          <span>${escapeHtml(t.editor_style)}</span>
          <input type="text" data-key="style" value="${escapeHtml(cfg.style || "")}" placeholder="${escapeHtml(DEFAULT_STYLE)}" />
        </label>
        <label>
          <span>${escapeHtml(t.editor_native_entity)}</span>
          <input type="text" data-key="native_tts_entity" value="${escapeHtml(cfg.native_tts_entity || "")}" placeholder="${DEFAULT_NATIVE_ENTITY}" />
        </label>
        <label>
          <span>${escapeHtml(t.editor_tts_lang)}</span>
          <input type="text" data-key="tts_language" value="${escapeHtml(cfg.tts_language || "")}" placeholder="en-US / de-DE" />
        </label>
        <label class="checkbox-row">
          <input type="checkbox" data-key="persist_cache" ${cfg.persist_cache !== false ? "checked" : ""} />
          <span>${escapeHtml(t.editor_persist_cache)}</span>
        </label>
        <label class="checkbox-row">
          <input type="checkbox" data-key="prevent_refresh" ${cfg.prevent_refresh ? "checked" : ""} />
          <span>${escapeHtml(t.editor_prevent_refresh)}</span>
        </label>
      </div>
      <style>
        .editor-grid {
          display: flex;
          flex-direction: column;
          gap: 12px;
          padding: 4px 0;
        }
        .editor-grid label {
          display: flex;
          flex-direction: column;
          gap: 4px;
          font-size: 0.92em;
        }
        .editor-grid input[type="text"],
        .editor-grid select {
          box-sizing: border-box;
          width: 100%;
          padding: 8px 10px;
          border: 1px solid var(--divider-color);
          border-radius: 8px;
          background: var(--card-background-color);
          color: var(--primary-text-color);
          font: inherit;
        }
        .editor-grid label.checkbox-row {
          flex-direction: row;
          align-items: center;
          gap: 8px;
        }
      </style>
    `;

    for (const el of this.querySelectorAll("[data-key]")) {
      const key = el.dataset.key;
      const evt = el.tagName === "SELECT" || el.type === "checkbox" ? "change" : "change";
      el.addEventListener(evt, () => {
        const value = el.type === "checkbox" ? Boolean(el.checked) : el.value.trim();
        this._emitChange({ [key]: value });
      });
    }
  }
}

if (!customElements.get("gemini-tts-card")) {
  customElements.define("gemini-tts-card", GeminiTtsCard);
}
if (!customElements.get("gemini-tts-card-editor")) {
  customElements.define("gemini-tts-card-editor", GeminiTtsCardEditor);
}

window.customCards = window.customCards || [];
if (!window.customCards.some((c) => c.type === "gemini-tts-card")) {
  window.customCards.push({
    type: "gemini-tts-card",
    name: "Gemini TTS Reader",
    description:
      "Read long articles aloud in the browser using Gemini TTS with pitch-preserving speed, seek controls, word highlighting, and audio caching.",
    preview: true,
    documentationURL: "https://github.com/holger-waschke/ha-gemini-tts",
  });
}

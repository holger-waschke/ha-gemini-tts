import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const cardPath = path.resolve(
  __dirname,
  "../custom_components/gemini_tts/frontend/gemini-tts-card.js"
);
const code = fs.readFileSync(cardPath, "utf8");

class MockClassList {
  constructor(initial = []) {
    this.set = new Set(initial);
  }
  add(...clss) {
    for (const c of clss) if (c) this.set.add(c);
  }
  remove(...clss) {
    for (const c of clss) this.set.delete(c);
  }
  toggle(cls, force) {
    if (force === undefined) {
      if (this.set.has(cls)) this.set.delete(cls);
      else this.set.add(cls);
    } else if (force) {
      this.set.add(cls);
    } else {
      this.set.delete(cls);
    }
  }
  contains(cls) {
    return this.set.has(cls);
  }
}

class MockElement {
  constructor(tag, classes = [], dataset = {}) {
    this.tagName = tag.toUpperCase();
    this.classList = new MockClassList(classes);
    this.dataset = { ...dataset };
    this.attributes = {};
    this.listeners = {};
    this.children = [];
    this.options = [];
    this.parentElement = null;
    this.disabled = false;
    this.hidden = false;
    this.checked = false;
    this.type = "";
    this.value = "";
    this.textContent = "";
    this._innerHTML = "";
    this.offsetTop = 0;
    this.offsetHeight = 20;
    this.scrollTop = 0;
    this.clientHeight = 220;
  }
  set innerHTML(v) {
    this._innerHTML = v;
  }
  get innerHTML() {
    return this._innerHTML;
  }
  set className(val) {
    this.classList = new MockClassList(String(val).split(/\s+/).filter(Boolean));
  }
  get className() {
    return [...this.classList.set].join(" ");
  }
  setAttribute(k, v) {
    this.attributes[k] = String(v);
  }
  getAttribute(k) {
    return this.attributes[k];
  }
  addEventListener(type, fn) {
    (this.listeners[type] ||= []).push(fn);
  }
  dispatchEvent(ev) {
    for (const fn of this.listeners[ev.type] || []) fn(ev);
    return true;
  }
  emit(type, target = this) {
    for (const fn of this.listeners[type] || []) fn({ type, target });
  }
  click(eventTarget = this) {
    if (this.disabled) return;
    this.emit("click", eventTarget);
  }
  appendChild(el) {
    if (el && el.isFragment) {
      for (const ch of el.children) this.appendChild(ch);
      return el;
    }
    if (el && typeof el === "object") {
      el.parentElement = this;
      this.children.push(el);
    }
    return el;
  }
  append(...els) {
    for (const el of els) this.appendChild(el);
  }
  closest(sel) {
    let cur = this;
    while (cur) {
      if (sel.startsWith(".") && cur.classList?.contains(sel.slice(1))) return cur;
      cur = cur.parentElement;
    }
    return null;
  }
  querySelector(sel) {
    return this.querySelectorAll(sel)[0] || null;
  }
  querySelectorAll(sel) {
    const out = [];
    const walk = (node) => {
      for (const child of node.children || []) {
        if (sel.startsWith("[") && sel.endsWith("]")) {
          const attr = sel.slice(1, -1);
          if (attr === "data-key" && child.dataset?.key !== undefined) out.push(child);
        } else if (sel.startsWith(".")) {
          if (child.classList?.contains(sel.slice(1))) out.push(child);
        } else if (child.tagName === sel.toUpperCase()) {
          out.push(child);
        }
        walk(child);
      }
    };
    walk(this);
    return out;
  }
}

class MockAudioBuffer {
  constructor(numChannels, length, sampleRate) {
    this.numberOfChannels = numChannels;
    this.length = length;
    this.sampleRate = sampleRate;
    this.duration = length / sampleRate;
    this._channels = Array.from({ length: numChannels }, () => new Float32Array(length));
  }
  getChannelData(c) {
    return this._channels[c];
  }
}

class MockAudioContext {
  constructor() {
    this.state = "running";
    this.currentTime = 0;
    this.sampleRate = 24000;
    this.baseLatency = 0;
    this.outputLatency = 0;
    this.destination = {};
    this.startedSources = [];
  }
  async resume() {
    this.state = "running";
  }
  createBuffer(numChannels, length, sampleRate) {
    return new MockAudioBuffer(numChannels, length, sampleRate);
  }
  async decodeAudioData(arrayBuffer) {
    const view = new Float32Array(arrayBuffer);
    const mode = view[0];
    const durationSec = view[1];
    const len = Math.round(durationSec * this.sampleRate);
    const buf = new MockAudioBuffer(1, len, this.sampleRate);
    const data = buf.getChannelData(0);
    if (mode === 2) {
      const fillTone = (startSec, endSec) => {
        const s = Math.round(startSec * this.sampleRate);
        const e = Math.min(len, Math.round(endSec * this.sampleRate));
        for (let i = s; i < e; i += 1) {
          data[i] = Math.sin((2 * Math.PI * 180 * i) / this.sampleRate) * 0.5;
        }
      };
      fillTone(0.5, 2.5);
      fillTone(3.5, 5.5);
    } else {
      for (let i = 0; i < len; i += 1) {
        data[i] = Math.sin((2 * Math.PI * 180 * i) / this.sampleRate) * 0.5;
      }
    }
    return buf;
  }
  createBufferSource() {
    const ctx = this;
    return {
      buffer: null,
      onended: null,
      startedOffset: null,
      stopped: false,
      connect() {},
      start(_when, offset = 0) {
        this.startedOffset = offset;
        ctx.startedSources.push(this);
      },
      stop() {
        this.stopped = true;
      },
    };
  }
}

function createMockIndexedDB(backingMap) {
  return {
    open() {
      const req = { result: null, onupgradeneeded: null, onsuccess: null, onerror: null };
      queueMicrotask(() => {
        const db = {
          objectStoreNames: { contains: () => true },
          createObjectStore: () => {},
          close: () => {},
          transaction: () => {
            const tx = { oncomplete: null, onerror: null, onabort: null };
            tx.objectStore = () => ({
              get: (k) => {
                const greq = { result: undefined, onsuccess: null, onerror: null };
                queueMicrotask(() => {
                  greq.result = backingMap.get(k);
                  greq.onsuccess?.();
                });
                return greq;
              },
              put: (v, k) => {
                backingMap.set(k, v);
                queueMicrotask(() => tx.oncomplete?.());
              },
            });
            return tx;
          },
        };
        req.result = db;
        req.onsuccess?.();
      });
      return req;
    },
  };
}

function populateCardDom(host, html) {
  host.children = [];
  if (html.includes("editor-grid")) {
    const grid = new MockElement("div", ["editor-grid"]);
    for (const m of html.matchAll(/data-key="([^"]+)"/g)) {
      const key = m[1];
      const el = new MockElement(key === "language" || key.startsWith("default_") ? "select" : "input", [], { key });
      if (key === "prevent_refresh") el.type = "checkbox";
      grid.appendChild(el);
    }
    host.append(grid);
    return;
  }

  const cardEl = new MockElement("ha-card");
  const headerMatch = html.match(/header="([^"]*)"/);
  if (headerMatch) cardEl.setAttribute("header", headerMatch[1]);
  const styleEl = new MockElement("style");

  const modelSel = new MockElement("select", ["model"]);
  for (const val of ["gemini-3.8-flash-lite-tts", "gemini-3.8-flash-tts", "ha-native-tts"]) {
    modelSel.options.push({ value: val });
  }
  modelSel.value = "gemini-3.8-flash-lite-tts";

  const voiceSel = new MockElement("select", ["voice"]);
  for (const val of ["Charon", "Gacrux", "Sulafat", "Kore"]) {
    voiceSel.options.push({ value: val });
  }
  voiceSel.value = "Charon";

  const styleDrawer = new MockElement("div", ["style-drawer"]);
  styleDrawer.hidden = true;
  const styleInput = new MockElement("input", ["style-input"]);
  styleDrawer.appendChild(styleInput);

  const charCount = new MockElement("span", ["char-count"]);
  const editActions = new MockElement("span", ["edit-actions"]);
  const pasteBtn = new MockElement("button", ["paste-btn"]);
  const clearBtn = new MockElement("button", ["clear-btn"]);
  editActions.append(pasteBtn, clearBtn);

  const readerActions = new MockElement("span", ["reader-actions"]);
  readerActions.hidden = true;
  const toolbarHint = new MockElement("span", ["toolbar-hint"]);
  readerActions.append(toolbarHint);

  const styleToggleBtn = new MockElement("button", ["style-toggle-btn"]);
  const toggleMode = new MockElement("button", ["toggle-mode", "reader-toggle"]);
  toggleMode.hidden = true;

  const textarea = new MockElement("textarea");
  const readerView = new MockElement("div", ["reader-view"]);
  readerView.hidden = true;

  const progressWrap = new MockElement("div", ["progress-wrap"]);
  progressWrap.hidden = true;
  const chunkBadge = new MockElement("span", ["chunk-badge"]);
  const cacheBadge = new MockElement("span", ["cache-badge"]);
  cacheBadge.hidden = true;
  const prefetchBadge = new MockElement("span", ["prefetch-badge"]);
  prefetchBadge.hidden = true;
  const timeCur = new MockElement("span", ["time-current"]);
  const slider = new MockElement("input", ["seek-slider"]);
  slider.value = "0";
  const timeDur = new MockElement("span", ["time-duration"]);
  progressWrap.append(chunkBadge, cacheBadge, prefetchBadge, timeCur, slider, timeDur);

  const readBtn = new MockElement("button", ["read"]);
  const skipBackBtn = new MockElement("button", ["skip-back"]);
  skipBackBtn.disabled = true;
  const pauseBtn = new MockElement("button", ["pause"]);
  pauseBtn.disabled = true;
  const pauseIcon = new MockElement("span", ["pause-icon"]);
  const pauseLabel = new MockElement("span", ["pause-label"]);
  pauseBtn.append(pauseIcon, pauseLabel);
  const skipForwardBtn = new MockElement("button", ["skip-forward"]);
  skipForwardBtn.disabled = true;
  const stopBtn = new MockElement("button", ["stop"]);
  stopBtn.disabled = true;
  const speedValue = new MockElement("span", ["speed-value"]);
  const statusEl = new MockElement("div", ["status"]);

  cardEl.append(
    modelSel,
    voiceSel,
    styleDrawer,
    charCount,
    editActions,
    readerActions,
    styleToggleBtn,
    toggleMode,
    textarea,
    readerView,
    progressWrap,
    readBtn,
    skipBackBtn,
    pauseBtn,
    skipForwardBtn,
    stopBtn,
    speedValue,
    statusEl
  );
  for (const m of html.matchAll(/data-speed="([^"]+)"/g)) {
    cardEl.append(new MockElement("button", ["speed-btn"], { speed: m[1] }));
  }
  host.append(cardEl, styleEl);
}

class MockHTMLElement extends MockElement {
  constructor() {
    super("gemini-tts-card");
  }
  set innerHTML(html) {
    this._innerHTML = html;
    if (!html) this.children = [];
    else populateCardDom(this, html);
  }
  get innerHTML() {
    return this._innerHTML;
  }
}

const idbBacking = new Map();

function createInstance(apiHandler, { haLang = "en", clipboardText = "Clipped article." } = {}) {
  const storageMap = new Map();
  const definedElements = new Map();
  const sandboxWindow = {
    localStorage: {
      getItem: (k) => (storageMap.has(k) ? storageMap.get(k) : null),
      setItem: (k, v) => storageMap.set(k, String(v)),
    },
    indexedDB: createMockIndexedDB(idbBacking),
    AudioContext: MockAudioContext,
    setInterval: () => 1,
    clearInterval: () => {},
    setTimeout,
    clearTimeout,
    requestAnimationFrame: () => 0,
    cancelAnimationFrame: () => {},
    customCards: [],
  };

  const sandbox = {
    window: sandboxWindow,
    navigator: {
      clipboard: {
        readText: async () => clipboardText,
      },
    },
    document: {
      querySelector: () => null,
      createElement: (tag) => {
        const cls = definedElements.get(tag);
        return cls ? new cls() : new MockElement(tag);
      },
      createTextNode: (t) => ({ nodeType: 3, textContent: t }),
      createDocumentFragment: () => ({
        isFragment: true,
        children: [],
        appendChild(el) {
          this.children.push(el);
          return el;
        },
      }),
    },
    HTMLElement: MockHTMLElement,
    CustomEvent: class CustomEvent {
      constructor(type, init = {}) {
        this.type = type;
        this.detail = init.detail;
      }
    },
    AbortController,
    ArrayBuffer,
    Blob,
    URL: { revokeObjectURL: () => {} },
    atob: (b64) => Buffer.from(b64, "base64").toString("binary"),
    customElements: {
      get: (name) => definedElements.get(name),
      define: (name, cls) => definedElements.set(name, cls),
      whenDefined: () => Promise.resolve(),
    },
    console,
    Float32Array,
    Float64Array,
    Int32Array,
    Uint8Array,
    Map,
    Math,
    Number,
    Array,
    Object,
    JSON,
    Promise,
    Error,
    Date,
  };

  vm.runInNewContext(code, sandbox, { filename: "gemini-tts-card.js" });
  const CardClass = definedElements.get("gemini-tts-card");
  const EditorClass = definedElements.get("gemini-tts-card-editor");
  const card = new CardClass();
  card.hass = { language: haLang, callApi: apiHandler };
  return { card, CardClass, EditorClass, window: sandboxWindow, state: sandboxWindow.__geminiTtsSharedState };
}

const flush = () => new Promise((r) => setTimeout(r, 25));

let speakCalls = 0;
const { card, CardClass, window: win, state } = createInstance(
  async (method, endpoint, body) => {
    if (method === "GET" && endpoint === "gemini_tts/config") {
      return {
        default_model: "gemini-3.8-flash-lite-tts",
        default_voice: "Charon",
        default_style: "Calm, clear narration with natural pacing",
      };
    }
    assert.equal(endpoint, "gemini_tts/speak");
    speakCalls += 1;
    const payload = body.message.includes("morning.")
      ? new Float32Array([2, 6.0])
      : new Float32Array([1, 20.0]);
    return {
      audio: Buffer.from(payload.buffer).toString("base64"),
      mime_type: "audio/wav",
    };
  },
  { haLang: "en" }
);

// 1. Registration + Card Picker metadata + Config Editor
assert.ok(win.customCards.some((c) => c.type === "gemini-tts-card"));
const stub = CardClass.getStubConfig();
assert.equal(stub.default_model, "gemini-3.8-flash-lite-tts");
const editor = CardClass.getConfigElement();
let emittedConfig = null;
editor.addEventListener("config-changed", (e) => {
  emittedConfig = e.detail.config;
});
editor.setConfig({ title: "My Reader" });
const titleField = editor.querySelectorAll("[data-key]").find((el) => el.dataset.key === "title");
titleField.value = "Updated Reader";
titleField.emit("change");
assert.equal(emittedConfig.title, "Updated Reader");

// 2. Render English card + Paste / Clear / Style drawer
card.setConfig({ title: "News Reader" });
await flush();
const cardEl = state.cardEl;
const textarea = cardEl.querySelector("textarea");
const readerView = cardEl.querySelector(".reader-view");
const readBtn = cardEl.querySelector(".read");
const pauseBtn = cardEl.querySelector(".pause");
const stopBtn = cardEl.querySelector(".stop");
const skipBackBtn = cardEl.querySelector(".skip-back");
const skipForwardBtn = cardEl.querySelector(".skip-forward");
const slider = cardEl.querySelector(".seek-slider");
const pasteBtn = cardEl.querySelector(".paste-btn");
const clearBtn = cardEl.querySelector(".clear-btn");
const styleToggle = cardEl.querySelector(".style-toggle-btn");
const styleDrawer = cardEl.querySelector(".style-drawer");
const charCount = cardEl.querySelector(".char-count");
const statusEl = cardEl.querySelector(".status");

pasteBtn.click();
await flush();
assert.equal(textarea.value, "Clipped article.");
assert.equal(charCount.textContent, "16 chars");

clearBtn.click();
assert.equal(textarea.value, "");
assert.equal(charCount.textContent, "0 chars");

styleToggle.click();
assert.equal(styleDrawer.hidden, false);

// 3. Sentence-to-Pause alignment + subtle 3-word window + click-to-seek + scrub slider
textarea.value = "Good morning. Hello today.";
readBtn.click();
await flush();

assert.equal(speakCalls, 1);
assert.equal(textarea.hidden, true);
assert.equal(readerView.hidden, false);
assert.equal(cardEl.querySelector(".progress-wrap").hidden, false);

const timings = state.chunkTimings.get(0);
assert.equal(timings.length, 4);
assert.ok(timings[2].startTime >= 3.4 && timings[2].startTime <= 3.6);

state.audioCtx.currentTime = 3.0;
card.updateWordHighlight();
assert.equal(state.activeWordIndex, 1);
assert.equal(state.wordSpans[0].classList.contains("active-prev"), true);
assert.equal(state.wordSpans[1].classList.contains("active"), true);
assert.equal(state.wordSpans[2].classList.contains("active-next"), false);

state.audioCtx.currentTime = 3.7;
card.updateWordHighlight();
assert.equal(state.activeWordIndex, 2);
assert.equal(state.wordSpans[2].classList.contains("active"), true);
assert.equal(state.wordSpans[3].classList.contains("active-next"), true);

// Scrub slider to 50% of 6.0s = 3.0s
slider.value = "500";
slider.emit("input");
assert.equal(cardEl.querySelector(".time-current").textContent, "0:03");
slider.emit("change");
await flush();
assert.ok(Math.abs(state.chunkOffsetOrig - 3.0) < 0.05);

// 4. Live speed change + audio cache replay across reload
await card.setPlaybackSpeed(1.5);
assert.equal(state.playbackSpeed, 1.5);

state.audioCtx.startedSources.at(-1).onended();
await flush();
assert.equal(statusEl.textContent, "Done.");

// Replay unchanged text -> 0 new API calls!
readBtn.click();
await flush();
assert.equal(speakCalls, 1, "In-memory cache should avoid duplicate API calls");
assert.equal(state.chunkFromCache[0], true);
assert.equal(cardEl.querySelector(".cache-badge").hidden, false);

// Simulated reload (fresh instance, IndexedDB hit) + German UI check
const deInst = createInstance(
  async () => {
    throw new Error("Should replay from IndexedDB cache without calling API");
  },
  { haLang: "de" }
);
deInst.card.setConfig({ title: "Nachrichten vorlesen", default_model: "gemini-3.8-flash-lite-tts" });
await flush();
assert.equal(deInst.state.uiLang, "de");
deInst.state.cardEl.querySelector("textarea").value = "Good morning. Hello today.";
deInst.state.cardEl.querySelector(".read").click();
await flush();
assert.equal(deInst.state.chunkFromCache[0], true);
assert.equal(deInst.state.playbackActive, true);

// 5. Multi-chunk + cross-chunk skip -5s / +5s + pause
stopBtn.click();
textarea.value = `${"A".repeat(1500)}. ${"B".repeat(500)} SECOND.`;
readBtn.click();
await flush();
assert.equal(state.chunks.length, 2);
assert.equal(speakCalls, 3); // 1 from earlier + 2 chunks (chunk 1 + prefetched chunk 2)

state.audioCtx.currentTime = state.sourceStartedAtCtxTime + 17 / 1.5;
skipForwardBtn.click();
await flush();
assert.equal(state.currentChunkIndex, 1);

skipBackBtn.click();
await flush();
assert.equal(state.currentChunkIndex, 0);

pauseBtn.click();
await flush();
assert.equal(state.isPaused, true);
assert.equal(cardEl.querySelector(".pause-label").textContent, "Resume");

console.log("ALL GEMINI TTS CARD & EDITOR TESTS PASSED!");

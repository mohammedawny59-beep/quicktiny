// DOM/behavior regression for PR #165 invalid-state defects (Preview QA):
// pale/invisible warning, green success tick left on invalid state, and
// share/copy/download/print staying enabled (and shareable) while invalid.
// Executes the real AR + EN calculator bundles in a minimal fake DOM and
// drives valid -> invalid -> valid transitions for UAE EOS + net salary.
const fs = require("fs"), path = require("path"), assert = require("assert"), vm = require("vm");
const ROOT = path.join(__dirname, "..");
let n = 0; const ok = (c, m) => { assert(c, m); n++; };

/* ---------- minimal DOM ---------- */
const VOID = new Set(["link", "meta", "img", "br", "input", "hr", "source"]);
class TextNode {
  constructor(t) { this.nodeType = 3; this.textContent = t; this.parentNode = null; }
  remove() { if (this.parentNode) this.parentNode._detach(this); }
  cloneNode() { return new TextNode(this.textContent); }
}
function parseAttrs(s) {
  const attrs = {}; const re = /([^\s=/>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g; let m;
  while ((m = re.exec(s))) attrs[m[1].toLowerCase()] = m[2] ?? m[3] ?? m[4] ?? "";
  return attrs;
}
function parseHTML(html, doc) {
  const frag = new Element("#fragment", doc); const stack = [frag];
  const re = /<(\/?)([a-zA-Z][\w-]*)((?:\s+[^<>]*?)?)(\/?)>|([^<]+)/g; let m;
  while ((m = re.exec(html))) {
    if (m[5] !== undefined) { if (m[5]) stack[stack.length - 1].appendChild(new TextNode(m[5])); continue; }
    const tag = m[2].toLowerCase();
    if (m[1] === "/") { for (let i = stack.length - 1; i > 0; i--) if (stack[i].tagName === tag.toUpperCase()) { stack.length = i; break; } continue; }
    const el = new Element(tag, doc);
    for (const [k, v] of Object.entries(parseAttrs(m[3] || ""))) el.setAttribute(k, v);
    stack[stack.length - 1].appendChild(el);
    if (!VOID.has(tag) && m[4] !== "/") stack.push(el);
  }
  return frag.childNodes.slice();
}
function matchSimple(el, sel) {
  if (!el || el.nodeType !== 1) return false;
  sel = sel.trim(); if (!sel) return false;
  const not = sel.match(/:not\(([^)]+)\)/);
  if (not) { if (matchSimple(el, not[1])) return false; sel = sel.replace(not[0], ""); if (!sel) return true; }
  const id = sel.match(/#([\w-]+)/);
  if (id && el.id !== id[1]) return false;
  const tag = sel.match(/^[a-zA-Z][\w-]*/);
  if (tag && el.tagName !== tag[0].toUpperCase()) return false;
  for (const c of sel.matchAll(/\.([\w-]+)/g)) if (!el.classList.contains(c[1])) return false;
  for (const a of sel.matchAll(/\[([\w-]+)(?:([\^~*]?=)"([^"]*)")?\]/g)) {
    const v = el.getAttribute(a[1]); if (v === null) return false;
    if (a[2] === "=" && v !== a[3]) return false;
    if (a[2] === "*=" && !v.includes(a[3])) return false;
    if (a[2] === "^=" && !v.startsWith(a[3])) return false;
    if (a[2] === "~=" && !v.split(/\s+/).includes(a[3])) return false;
  }
  return true;
}
function descendants(el, out = []) {
  for (const c of el.childNodes || []) if (c.nodeType === 1) { out.push(c); descendants(c, out); }
  return out;
}
function queryAll(root, selector) {
  const out = [];
  for (const group of selector.split(",")) {
    const g = group.trim(); if (!g) continue;
    const parts = g.split(/\s+/); let current = [root];
    for (const part of parts) {
      const next = [];
      for (const base of current) for (const el of descendants(base)) if (matchSimple(el, part) && !next.includes(el)) next.push(el);
      current = next;
    }
    for (const el of current) if (!out.includes(el)) out.push(el);
  }
  return out;
}
const camel = (s) => s.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
class Element {
  constructor(tag, doc) {
    this.nodeType = 1; this.tagName = tag.toUpperCase(); this.ownerDocument = doc;
    this.childNodes = []; this.parentNode = null; this.attributes = {};
    this._listeners = {}; this.offsetHeight = 80; this.offsetWidth = 100;
    this.value = ""; this.hidden = false; this.disabled = false; this.checked = false;
    const style = { setProperty(k, v) { this[k] = v; } };
    Object.defineProperty(style, "cssText", { set(v) { this._cssText = v; }, get() { return this._cssText || ""; } });
    this.style = style;
    const self = this;
    this.classList = {
      contains: (c) => (self.getAttribute("class") || "").split(/\s+/).includes(c),
      add: (...cs) => { const s = new Set((self.getAttribute("class") || "").split(/\s+/).filter(Boolean)); cs.forEach((c) => s.add(c)); self.setAttribute("class", [...s].join(" ")); },
      remove: (...cs) => { const s = new Set((self.getAttribute("class") || "").split(/\s+/).filter(Boolean)); cs.forEach((c) => s.delete(c)); self.setAttribute("class", [...s].join(" ")); },
      toggle: (c, force) => { const has = self.classList.contains(c); const want = force === undefined ? !has : !!force; want ? self.classList.add(c) : self.classList.remove(c); return want; },
    };
    this.dataset = new Proxy({}, {
      get: (_, k) => { const v = self.getAttribute("data-" + String(k).replace(/[A-Z]/g, (c) => "-" + c.toLowerCase())); return v === null ? undefined : v; },
      set: (_, k, v) => { self.setAttribute("data-" + String(k).replace(/[A-Z]/g, (c) => "-" + c.toLowerCase()), v); return true; },
      deleteProperty: (_, k) => { self.removeAttribute("data-" + String(k).replace(/[A-Z]/g, (c) => "-" + c.toLowerCase())); return true; },
    });
  }
  get children() { return this.childNodes.filter((c) => c.nodeType === 1); }
  get firstChild() { return this.childNodes[0] || null; }
  get className() { return this.getAttribute("class") || ""; } set className(v) { this.setAttribute("class", v); }
  get id() { return this.getAttribute("id") || ""; } set id(v) { this.setAttribute("id", v); }
  get href() { const v = this.getAttribute("href"); return v === null ? "" : new URL(v, this.ownerDocument.origin).href; }
  set href(v) { this.setAttribute("href", v); }
  get src() { const v = this.getAttribute("src"); return v === null ? "" : new URL(v, this.ownerDocument.origin).href; }
  set src(v) { this.setAttribute("src", v); }
  get type() { return this.getAttribute("type") || ""; } set type(v) { this.setAttribute("type", v); }
  get name() { return this.getAttribute("name") || ""; } set name(v) { this.setAttribute("name", v); }
  get min() { return this.getAttribute("min") || ""; } set min(v) { this.setAttribute("min", v); }
  get max() { return this.getAttribute("max") || ""; } set max(v) { this.setAttribute("max", v); }
  get content() { return this.getAttribute("content") || ""; } set content(v) { this.setAttribute("content", v); }
  get textContent() { return this.childNodes.map((c) => c.textContent).join(""); }
  set textContent(v) { this.childNodes.slice().forEach((c) => this._detach(c)); if (v) this.appendChild(new TextNode(String(v))); }
  set innerHTML(html) { this.childNodes.slice().forEach((c) => this._detach(c)); parseHTML(String(html), this.ownerDocument).forEach((node) => this.appendChild(node)); }
  get innerHTML() { return this.childNodes.map((c) => c.nodeType === 3 ? c.textContent : `<${c.tagName.toLowerCase()}>${c.innerHTML}</${c.tagName.toLowerCase()}>`).join(""); }
  _detach(node) { const i = this.childNodes.indexOf(node); if (i >= 0) this.childNodes.splice(i, 1); node.parentNode = null; }
  appendChild(node) { if (node.parentNode) node.parentNode._detach(node); node.parentNode = this; this.childNodes.push(node); return node; }
  append(...nodes) { nodes.forEach((nd) => this.appendChild(typeof nd === "string" ? new TextNode(nd) : nd)); }
  prepend(node) { return this.insertBefore(node, this.firstChild); }
  insertBefore(node, ref) { if (!ref) return this.appendChild(node); if (node.parentNode) node.parentNode._detach(node); node.parentNode = this; this.childNodes.splice(this.childNodes.indexOf(ref), 0, node); return node; }
  before(node) { if (this.parentNode) this.parentNode.insertBefore(node, this); }
  after(node) { const p = this.parentNode; if (!p) return; const sib = p.childNodes[p.childNodes.indexOf(this) + 1]; sib ? p.insertBefore(node, sib) : p.appendChild(node); }
  remove() { if (this.parentNode) this.parentNode._detach(this); }
  setAttribute(k, v) {
    k = String(k).toLowerCase(); this.attributes[k] = String(v);
    if (k === "value") this.value = String(v);
    if (k === "hidden") this.hidden = true;
    if (k === "disabled") this.disabled = true;
  }
  getAttribute(k) { const v = this.attributes[String(k).toLowerCase()]; return v === undefined ? null : v; }
  hasAttribute(k) { return this.getAttribute(k) !== null; }
  removeAttribute(k) { k = String(k).toLowerCase(); delete this.attributes[k]; if (k === "hidden") this.hidden = false; if (k === "disabled") this.disabled = false; }
  querySelectorAll(sel) { return queryAll(this, sel); }
  querySelector(sel) { return queryAll(this, sel)[0] || null; }
  matches(sel) { return sel.split(",").some((s) => matchSimple(this, s)); }
  closest(sel) { let el = this; while (el && el.nodeType === 1) { if (el.matches(sel)) return el; el = el.parentNode; } return null; }
  addEventListener(type, fn) { (this._listeners[type] ||= []).push(fn); }
  dispatch(type) {
    const ev = { type, target: this, preventDefault() {}, stopPropagation() {}, stopImmediatePropagation() {} };
    let el = this;
    while (el && el.nodeType === 1) { (el._listeners[type] || []).slice().forEach((fn) => fn(ev)); el = el.parentNode; }
    (this.ownerDocument._listeners[type] || []).slice().forEach((fn) => fn(ev));
    return ev;
  }
  click() { return this.dispatch("click"); }
  focus() {}
  getContext() { return { fillRect() {}, beginPath() {}, arc() {}, fill() {}, fillText() {}, roundRect() {}, measureText: (t) => ({ width: String(t).length * 10 }) }; }
  toBlob(cb) { cb({}); }
}
class Document {
  constructor(origin) {
    this.origin = origin; this._listeners = {}; this.title = "QuickTiny tool"; this.activeElement = null;
    this.documentElement = new Element("html", this);
    this.head = new Element("head", this); this.body = new Element("body", this);
    this.documentElement.appendChild(this.head); this.documentElement.appendChild(this.body);
  }
  createElement(tag) { return new Element(tag, this); }
  createTextNode(t) { return new TextNode(t); }
  getElementById(id) { return descendants(this.documentElement).find((el) => el.id === id) || null; }
  querySelectorAll(sel) { return queryAll(this.documentElement, sel); }
  querySelector(sel) { return this.querySelectorAll(sel)[0] || null; }
  addEventListener(type, fn) { (this._listeners[type] ||= []).push(fn); }
  dispatchEvent(ev) { (this._listeners[ev.type] || []).slice().forEach((fn) => fn(ev)); return true; }
}

/* ---------- fixture: one calculator page per bundle/tool ---------- */
const FIELDS = {
  "uae-end-of-service": [["basic", "8000", "0", ""], ["years", "6", "0", ""]],
  "net-salary": [["gross", "10000", "0", ""], ["allowances", "2500", "0", ""], ["deductionRate", "0", "0", "100"], ["fixedDeductions", "0", "0", ""]],
};
function runTool(bundleFile, lang, tool) {
  const origin = "https://quicktinyv2.vercel.app";
  const pathname = (lang === "ar" ? "/ar/tools/" : "/tools/") + tool;
  const doc = new Document(origin);
  doc.documentElement.setAttribute("lang", lang);
  const alt = doc.createElement("link");
  alt.setAttribute("rel", "alternate"); alt.setAttribute("hreflang", lang === "ar" ? "en" : "ar");
  alt.setAttribute("href", origin + (lang === "ar" ? "/tools/" : "/ar/tools/") + tool);
  doc.head.appendChild(alt);
  const meta = doc.createElement("meta"); meta.setAttribute("name", "theme-color"); doc.head.appendChild(meta);
  const header = doc.createElement("header");
  header.innerHTML = `<a class="brand" href="${lang === "ar" ? "/ar/tools" : "/tools"}">Quick<span>Tiny</span></a>`;
  doc.body.appendChild(header);
  const main = doc.createElement("main");
  const inputs = FIELDS[tool].map(([name, value, min, max]) =>
    `<label for="${name}">${name}</label><input id="${name}" name="${name}" type="number" step="any" min="${min}"${max ? ` max="${max}"` : ""} value="${value}" required>`).join("");
  main.innerHTML = `<section class="hero"><h1>${tool}</h1></section>` +
    `<div class="layout"><section class="card"><form data-calculator="${tool}" data-currency="AED">${inputs}<p class="hint">live</p></form></section>` +
    `<aside class="card result" aria-live="polite"><h2>Result</h2><div class="rows" data-result-rows></div></aside></div>` +
    `<nav class="related"><a href="${lang === "ar" ? "/ar/tools" : "/tools"}">all</a></nav>`;
  doc.body.appendChild(main);

  const calls = { clipboard: [], share: [], open: [], print: 0 };
  const store = new Map(); const timers = [];
  class FormData {
    constructor(form) { this._entries = form.querySelectorAll("input[name]").map((f) => [f.name, f.value]); }
    forEach(fn) { this._entries.forEach(([k, v]) => fn(v, k)); }
  }
  class CustomEvent { constructor(type, opts) { this.type = type; this.detail = opts && opts.detail; } }
  const sandbox = {
    console, URL, URLSearchParams, Intl, document: doc, FormData, CustomEvent,
    location: { pathname, origin, href: origin + pathname, protocol: "https:", search: "" },
    navigator: {
      userAgent: "node-test",
      clipboard: { writeText: async (t) => { calls.clipboard.push(String(t)); } },
      share: async (d) => { calls.share.push(d); },
    },
    localStorage: { getItem: (k) => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k) },
    matchMedia: () => ({ matches: false }),
    MutationObserver: class { observe() {} disconnect() {} },
    IntersectionObserver: class { observe() {} disconnect() {} },
    setTimeout: (fn) => { timers.push(fn); return timers.length; },
    clearTimeout: () => {},
    addEventListener: () => {},
    open: (u) => { calls.open.push(String(u)); },
    print: () => { calls.print++; },
    scrollTo: () => {}, scrollY: 0,
  };
  sandbox.window = sandbox; sandbox.globalThis = sandbox;
  vm.createContext(sandbox);
  const src = fs.readFileSync(path.join(ROOT, bundleFile), "utf8");
  vm.runInContext(src, sandbox, { filename: bundleFile });
  (doc._listeners["DOMContentLoaded"] || []).slice().forEach((fn) => fn());
  const flush = () => { let guard = 0; while (timers.length && guard++ < 50) timers.shift()(); };
  flush();
  const form = doc.querySelector("[data-calculator]");
  const setField = (name, value) => {
    const f = form.querySelector(`input[name="${name}"]`);
    f.value = value; f.dispatch("input"); flush();
    return f;
  };
  return { doc, form, calls, flush, setField, result: doc.querySelector(".result"), output: doc.querySelector("[data-result-rows]") };
}
const shareButtons = (doc) => doc.querySelectorAll(".qt-share-row .qt-share-btn");
const byChannel = (doc, ch) => doc.querySelector(`[data-channel="${ch}"]`);
const tickIn = (el) => !!el && /[✅✓]/.test(el.textContent);

async function scenario(bundleFile, lang, tool, invalidEdits, label) {
  const { doc, form, calls, setField, result, output } = runTool(bundleFile, lang, tool);
  const tag = `${label} ${tool}`;
  // valid baseline: rows shown, share enabled
  ok(form.dataset.qtState === "ok", tag + ": valid baseline state ok");
  ok(output.querySelectorAll(".row").length > 0, tag + ": valid baseline result rows");
  const btns = shareButtons(doc);
  ok(btns.length >= 6, tag + ": share/copy/download/print buttons present (" + btns.length + ")");
  ok(btns.every((b) => !b.disabled), tag + ": valid baseline share buttons enabled");
  // earn a success tick via copy, so stale-tick clearing is observable
  byChannel(doc, "copy").click(); await new Promise((r)=>setImmediate(r));
  const status = doc.querySelector(".qt-share-status");
  ok(tickIn(status), tag + ": copy success tick shown while valid");
  const clipboardAfterValid = calls.clipboard.length, openAfterValid = calls.open.length, shareAfterValid = calls.share.length;

  for (const [field, value, why] of invalidEdits) {
    setField(field, value);
    ok(form.dataset.qtState === "invalid", `${tag}: ${why} -> state invalid`);
    ok(form.dataset.qtSaveable === "0", `${tag}: ${why} -> not saveable/shareable`);
    const alert = output.querySelector(".qt-alert-error");
    ok(alert && alert.getAttribute("role") === "alert" && alert.textContent.trim().length > 10,
      `${tag}: ${why} -> visible role=alert warning with text in result`);
    const formAlert = form.querySelector(".qt-alert");
    ok(formAlert && !formAlert.hidden && formAlert.textContent.trim().length > 10,
      `${tag}: ${why} -> form warning visible with text`);
    ok(output.querySelectorAll(".row").length === 0, `${tag}: ${why} -> no result rows`);
    ok(form.querySelector(`input[name="${field}"]`).getAttribute("aria-invalid") === "true",
      `${tag}: ${why} -> aria-invalid on field`);
    ok(!tickIn(result), `${tag}: ${why} -> no success tick anywhere in result card`);
    ok(shareButtons(doc).every((b) => b.disabled), `${tag}: ${why} -> all share-row buttons disabled`);
    const stickyBtn = doc.querySelector(".qt-sticky-result button");
    ok(!stickyBtn || stickyBtn.disabled, `${tag}: ${why} -> sticky share disabled`);
    const saveA = doc.querySelector("[data-qt-save-a]");
    ok(!saveA || saveA.disabled, `${tag}: ${why} -> what-if save disabled`);
    // handler guards: even a programmatic click must not share/copy/print
    for (const ch of ["whatsapp", "native", "copy", "copy-result", "png-card", "print"]) {
      const b = byChannel(doc, ch); if (b) b.click();
    }
    if (stickyBtn) stickyBtn.click();
    await new Promise((r)=>setImmediate(r));
    ok(calls.clipboard.length === clipboardAfterValid, `${tag}: ${why} -> copy handlers guarded, nothing copied`);
    ok(calls.open.length === openAfterValid, `${tag}: ${why} -> whatsapp handler guarded, nothing opened`);
    ok(calls.share.length === shareAfterValid, `${tag}: ${why} -> native/sticky share guarded`);
    ok(calls.print === 0, `${tag}: ${why} -> print handler guarded`);
    ok(!tickIn(result), `${tag}: ${why} -> still no success tick after guarded clicks`);
  }
  // invalid -> valid: re-enable only after successful recalculation
  for (const [name, value] of FIELDS[tool]) setField(name, value);
  ok(form.dataset.qtState === "ok", tag + ": restored valid state ok");
  ok(output.querySelectorAll(".row").length > 0, tag + ": restored valid result rows");
  ok(shareButtons(doc).every((b) => !b.disabled), tag + ": restored valid share buttons re-enabled");
  ok(!form.querySelector(".qt-alert") || form.querySelector(".qt-alert").hidden, tag + ": restored valid warning hidden");
  byChannel(doc, "copy").click(); await new Promise((r)=>setImmediate(r));
  ok(calls.clipboard.length === clipboardAfterValid + 1, tag + ": copy works again after valid recalculation");
}

(async () => {
  // warning contrast: injected style must beat `.result *{color:#F7F7F2}`
  // (pale-pink panel, near-white text) in both bundles.
  for (const f of ["ar/tools/assets/calculators.js", "tools/assets/calculators-en.js"]) {
    const src = fs.readFileSync(path.join(ROOT, f), "utf8");
    ok(/\.qt-alert-error[^{]*\{[^}]*color:#FFFFFF!important/.test(src), f + ": alert error text forced white");
    ok(/\.qt-alert-error[^{]*\{[^}]*background:#7F1D1D!important/.test(src), f + ": alert error dark-red background forced");
    ok(!src.includes("background:#FFF1F2"), f + ": pale-pink alert background gone");
  }
  await scenario("ar/tools/assets/calculators.js", "ar", "uae-end-of-service",
    [["basic", "", "empty salary"], ["basic", "-100", "negative salary"]], "AR");
  await scenario("tools/assets/calculators-en.js", "en", "uae-end-of-service",
    [["basic", "", "empty salary"], ["basic", "-100", "negative salary"]], "EN");
  await scenario("ar/tools/assets/calculators.js", "ar", "net-salary",
    [["gross", "", "empty salary"], ["deductionRate", "150", "150% deduction"]], "AR");
  await scenario("tools/assets/calculators-en.js", "en", "net-salary",
    [["gross", "", "empty salary"], ["deductionRate", "150", "150% deduction"]], "EN");
  console.log("uae-invalid-state DOM: " + n + " passed");
})().catch((e) => { console.error(e && e.stack || e); process.exit(1); });

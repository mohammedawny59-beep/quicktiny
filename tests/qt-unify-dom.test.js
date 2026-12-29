// Real DOM regression for assets/qt-unify.js: executes the whole script in a
// minimal fake DOM (no dependencies; CI has no package.json) and asserts
// behavior, not source strings. Regression: the sidebar (qtGlass) IIFE used
// `langHref`, which was only defined inside the first IIFE, so it threw a
// ReferenceError and the sidebar / theme toggle never rendered.
const fs = require("fs"), path = require("path"), assert = require("assert"), vm = require("vm");
const ROOT = path.join(__dirname, "..");
const SRC = fs.readFileSync(path.join(ROOT, "assets/qt-unify.js"), "utf8");
let n = 0; const ok = (c, m) => { assert(c, m); n++; };

/* ---------- minimal DOM ---------- */
const VOID = new Set(["link", "meta", "img", "br", "input", "hr", "source"]);
class TextNode {
  constructor(text) { this.nodeType = 3; this.textContent = text; this.parentNode = null; }
  remove() { if (this.parentNode) this.parentNode._detach(this); }
  replaceWith(node) { const p = this.parentNode; if (p) { p.insertBefore(node, this); this.remove(); } }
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
  const tag = sel.match(/^[a-zA-Z][\w-]*/);
  if (tag && el.tagName !== tag[0].toUpperCase()) return false;
  for (const c of sel.matchAll(/\.([\w-]+)/g)) if (!el.classList.contains(c[1])) return false;
  for (const a of sel.matchAll(/\[([\w-]+)(?:([~*]?=)"([^"]*)")?\]/g)) {
    const v = el.getAttribute(a[1]); if (v === null) return false;
    if (a[2] === "=" && v !== a[3]) return false;
    if (a[2] === "*=" && !v.includes(a[3])) return false;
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
    let current;
    if (g.startsWith(":scope")) {
      const rest = g.replace(/^:scope\s*>\s*/, "");
      current = (root.children || []).filter((el) => matchSimple(el, rest));
    } else {
      const parts = g.split(/\s+/); current = [root];
      for (const part of parts) {
        const next = [];
        for (const base of current) for (const el of descendants(base)) if (matchSimple(el, part) && !next.includes(el)) next.push(el);
        current = next;
      }
    }
    for (const el of current) if (!out.includes(el)) out.push(el);
  }
  return out;
}
class Element {
  constructor(tag, doc) {
    this.nodeType = 1; this.tagName = tag.toUpperCase(); this.ownerDocument = doc;
    this.childNodes = []; this.parentNode = null; this.attributes = {}; this.dataset = {};
    this._listeners = {}; this.offsetHeight = 80;
    const style = { paddingBottom: "", setProperty(k, v) { this[k] = v; } };
    Object.defineProperty(style, "cssText", { set(v) { this._cssText = v; }, get() { return this._cssText || ""; } });
    this.style = style;
    const self = this;
    this.classList = {
      contains: (c) => (self.getAttribute("class") || "").split(/\s+/).includes(c),
      add: (...cs) => { const s = new Set((self.getAttribute("class") || "").split(/\s+/).filter(Boolean)); cs.forEach((c) => s.add(c)); self.setAttribute("class", [...s].join(" ")); },
      remove: (...cs) => { const s = new Set((self.getAttribute("class") || "").split(/\s+/).filter(Boolean)); cs.forEach((c) => s.delete(c)); self.setAttribute("class", [...s].join(" ")); },
      toggle: (c, force) => { const has = self.classList.contains(c); const want = force === undefined ? !has : !!force; want ? self.classList.add(c) : self.classList.remove(c); return want; },
    };
  }
  get children() { return this.childNodes.filter((c) => c.nodeType === 1); }
  get firstChild() { return this.childNodes[0] || null; }
  get firstElementChild() { return this.children[0] || null; }
  get lastElementChild() { const c = this.children; return c[c.length - 1] || null; }
  get className() { return this.getAttribute("class") || ""; }
  set className(v) { this.setAttribute("class", v); }
  get id() { return this.getAttribute("id") || ""; } set id(v) { this.setAttribute("id", v); }
  get lang() { return this.getAttribute("lang") || ""; } set lang(v) { this.setAttribute("lang", v); }
  get href() { const v = this.getAttribute("href"); return v === null ? "" : new URL(v, this.ownerDocument.origin).href; }
  set href(v) { this.setAttribute("href", v); }
  get src() { const v = this.getAttribute("src"); return v === null ? "" : new URL(v, this.ownerDocument.origin).href; }
  set src(v) { this.setAttribute("src", v); }
  get rel() { return this.getAttribute("rel") || ""; } set rel(v) { this.setAttribute("rel", v); }
  get type() { return this.getAttribute("type") || ""; } set type(v) { this.setAttribute("type", v); }
  get name() { return this.getAttribute("name") || ""; } set name(v) { this.setAttribute("name", v); }
  get content() { return this.getAttribute("content") || ""; } set content(v) { this.setAttribute("content", v); }
  get textContent() { return this.childNodes.map((c) => c.textContent).join(""); }
  set textContent(v) { this.childNodes.slice().forEach((c) => this._detach(c)); if (v) this.appendChild(new TextNode(String(v))); }
  set innerHTML(html) { this.childNodes.slice().forEach((c) => this._detach(c)); parseHTML(String(html), this.ownerDocument).forEach((node) => this.appendChild(node)); }
  get innerHTML() { return this.childNodes.map((c) => c.nodeType === 3 ? c.textContent : `<${c.tagName.toLowerCase()}>${c.innerHTML}</${c.tagName.toLowerCase()}>`).join(""); }
  _detach(node) { const i = this.childNodes.indexOf(node); if (i >= 0) this.childNodes.splice(i, 1); node.parentNode = null; }
  appendChild(node) { if (node.parentNode) node.parentNode._detach(node); node.parentNode = this; this.childNodes.push(node); return node; }
  insertBefore(node, ref) { if (!ref) return this.appendChild(node); if (node.parentNode) node.parentNode._detach(node); node.parentNode = this; this.childNodes.splice(this.childNodes.indexOf(ref), 0, node); return node; }
  insertAdjacentElement(pos, node) {
    if (pos === "beforeend") return this.appendChild(node);
    if (pos === "afterbegin") return this.insertBefore(node, this.firstChild);
    const p = this.parentNode; if (!p) return node;
    if (pos === "beforebegin") return p.insertBefore(node, this);
    if (pos === "afterend") { const sib = p.childNodes[p.childNodes.indexOf(this) + 1]; return sib ? p.insertBefore(node, sib) : p.appendChild(node); }
    return node;
  }
  remove() { if (this.parentNode) this.parentNode._detach(this); }
  replaceWith(node) { const p = this.parentNode; if (p) { p.insertBefore(node, this); this.remove(); } }
  cloneNode(deep) {
    const copy = new Element(this.tagName.toLowerCase(), this.ownerDocument);
    for (const [k, v] of Object.entries(this.attributes)) copy.setAttribute(k, v);
    if (deep) this.childNodes.forEach((c) => copy.appendChild(c.cloneNode(true)));
    return copy;
  }
  setAttribute(k, v) { this.attributes[String(k).toLowerCase()] = String(v); }
  getAttribute(k) { const v = this.attributes[String(k).toLowerCase()]; return v === undefined ? null : v; }
  hasAttribute(k) { return this.getAttribute(k) !== null; }
  removeAttribute(k) { delete this.attributes[String(k).toLowerCase()]; }
  querySelectorAll(sel) { return queryAll(this, sel); }
  querySelector(sel) { return queryAll(this, sel)[0] || null; }
  matches(sel) { return sel.split(",").some((s) => matchSimple(this, s)); }
  closest(sel) { let el = this; while (el && el.nodeType === 1) { if (el.matches(sel)) return el; el = el.parentNode; } return null; }
  addEventListener(type, fn) { (this._listeners[type] ||= []).push(fn); }
  click() {
    const ev = { type: "click", target: this, preventDefault() {} };
    let el = this;
    while (el && el.nodeType === 1) { (el._listeners.click || []).forEach((fn) => fn(ev)); el = el.parentNode; }
    if (this.onclick) this.onclick(ev);
    (this.ownerDocument._listeners.click || []).forEach((fn) => fn(ev));
  }
}
class Document {
  constructor(origin) {
    this.origin = origin; this._listeners = {}; this.title = "QuickTiny tool";
    this.documentElement = new Element("html", this);
    this.head = new Element("head", this); this.body = new Element("body", this);
    this.documentElement.appendChild(this.head); this.documentElement.appendChild(this.body);
  }
  createElement(tag) { return new Element(tag, this); }
  createTextNode(t) { return new TextNode(t); }
  querySelectorAll(sel) { return queryAll(this.documentElement, sel); }
  querySelector(sel) { return this.querySelectorAll(sel)[0] || null; }
  addEventListener(type, fn) { (this._listeners[type] ||= []).push(fn); }
}

/* ---------- fixture: real alternate routes from the affected pages ---------- */
function alternateHref(page, hreflang) {
  const html = fs.readFileSync(path.join(ROOT, page), "utf8");
  const m = html.match(new RegExp(`<link rel="alternate" hreflang="${hreflang}" href="([^"]+)"`));
  assert(m, page + " has hreflang=" + hreflang + " alternate");
  return m[1];
}
function runPage({ lang, pathname, alternate, presetCookie }) {
  const origin = "https://quicktinyv2.vercel.app";
  const doc = new Document(origin);
  doc.documentElement.setAttribute("lang", lang);
  if (alternate) {
    const link = doc.createElement("link");
    link.setAttribute("rel", "alternate");
    link.setAttribute("hreflang", lang === "ar" ? "en" : "ar");
    link.setAttribute("href", alternate);
    doc.head.appendChild(link);
  }
  const meta = doc.createElement("meta"); meta.setAttribute("name", "theme-color"); doc.head.appendChild(meta);
  const header = doc.createElement("header");
  header.innerHTML = `<a class="brand" href="${lang === "ar" ? "/ar/tools" : "/tools"}">Quick<span>Tiny</span></a>`;
  doc.body.appendChild(header);
  const main = doc.createElement("main"); main.innerHTML = "<h1>Tool</h1>"; doc.body.appendChild(main);
  const footer = doc.createElement("footer"); footer.innerHTML = '<div class="wrap">QuickTiny</div>'; doc.body.appendChild(footer);

  const store = new Map(presetCookie ? [["qt-cookie-ok", presetCookie]] : []);
  const timers = [];
  const sandbox = {
    console, URL, document: doc,
    location: { pathname, origin, href: origin + pathname, protocol: "https:" },
    localStorage: { getItem: (k) => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k) },
    matchMedia: () => ({ matches: false }),
    setTimeout: (fn) => { timers.push(fn); return timers.length; },
    addEventListener: () => {}, scrollY: 0, scrollTo: () => {},
  };
  sandbox.window = sandbox; sandbox.globalThis = sandbox;
  vm.createContext(sandbox);
  let error = null;
  try { vm.runInContext(SRC, sandbox, { filename: "assets/qt-unify.js" }); } catch (e) { error = e; }
  return { doc, store, error, flushTimers: () => { while (timers.length) timers.shift()(); } };
}
const pathnameOf = (a) => new URL(a.href).pathname;

/* ---------- EN -> AR: equivalent route preserved, sidebar + cookie work ---------- */
{
  const alt = alternateHref("tools/uae-end-of-service.html", "ar");
  const { doc, store, error, flushTimers } = runPage({ lang: "en", pathname: "/tools/uae-end-of-service", alternate: alt });
  ok(!error, "EN page: qt-unify executes without throwing" + (error ? " (" + error.name + ": " + error.message + ")" : ""));
  const side = doc.querySelector(".qt-sidebar");
  ok(side, "EN page: sidebar rendered (glass IIFE completed)");
  const links = side ? side.querySelectorAll(".qt-side-link") : [];
  const langLink = links[links.length - 1];
  ok(langLink && pathnameOf(langLink) === "/ar/tools/uae-end-of-service", "EN->AR sidebar link preserves equivalent route");
  ok(langLink && langLink.getAttribute("hreflang") === "ar" && langLink.getAttribute("lang") === "ar", "EN->AR sidebar link hreflang/lang=ar");
  const active = links.filter((a) => a.getAttribute("aria-current") === "page");
  ok(active.length === 1 && pathnameOf(active[0]) === "/tools", "EN sidebar: exactly one active link (All Tools)");
  ok(doc.querySelectorAll("footer a").some((a) => pathnameOf(a) === "/ar/tools/uae-end-of-service"), "EN footer language link preserves equivalent route");
  // cookie init + interaction (necessary only)
  const banner = doc.querySelector(".qt-cookie");
  ok(banner, "EN page: cookie banner initialized");
  ok(doc.body.style.paddingBottom === "112px", "cookie banner reserves body padding");
  const buttons = banner ? banner.querySelectorAll("button") : [];
  const necessary = buttons.find((b) => b.textContent === "Necessary only");
  ok(!!necessary, "cookie banner offers Necessary only");
  if (necessary) necessary.click();
  ok(store.get("qt-cookie-ok") === "necessary", "Necessary only stores qt-cookie-ok=necessary");
  ok(!doc.querySelector(".qt-cookie"), "cookie banner removed after choice");
  ok(doc.body.style.paddingBottom === "", "body padding restored after cookie choice");
  // theme toggle interaction (rendered by the same IIFE that threw)
  const toggle = doc.querySelector(".qt-sidebar .qt-mode-toggle");
  ok(!!toggle, "EN sidebar: theme toggle rendered");
  if (toggle) { toggle.click(); flushTimers(); }
  ok(doc.documentElement.getAttribute("data-theme") === "dark" && store.get("qt-theme") === "dark", "theme toggle switches to dark and persists");
}

/* ---------- AR -> EN: equivalent route preserved, accept cookie ---------- */
{
  const alt = alternateHref("ar/tools/net-salary.html", "en");
  const { doc, store, error } = runPage({ lang: "ar", pathname: "/ar/tools/net-salary", alternate: alt });
  ok(!error, "AR page: qt-unify executes without throwing" + (error ? " (" + error.name + ": " + error.message + ")" : ""));
  const side = doc.querySelector(".qt-sidebar");
  ok(side, "AR page: sidebar rendered (glass IIFE completed)");
  const links = side ? side.querySelectorAll(".qt-side-link") : [];
  const langLink = links[links.length - 1];
  ok(langLink && pathnameOf(langLink) === "/tools/net-salary", "AR->EN sidebar link preserves equivalent route");
  ok(langLink && langLink.getAttribute("hreflang") === "en" && langLink.getAttribute("lang") === "en", "AR->EN sidebar link hreflang/lang=en");
  const active = links.filter((a) => a.getAttribute("aria-current") === "page");
  ok(active.length === 1 && pathnameOf(active[0]) === "/ar/tools", "AR sidebar: exactly one active link (all tools, best prefix match)");
  ok(doc.querySelectorAll("footer a").some((a) => pathnameOf(a) === "/tools/net-salary"), "AR footer language link preserves equivalent route");
  const banner = doc.querySelector(".qt-cookie");
  ok(banner, "AR page: cookie banner initialized");
  const accept = banner ? banner.querySelectorAll("button").find((b) => b.textContent === "موافق") : null;
  ok(!!accept, "AR cookie banner offers accept");
  if (accept) accept.click();
  ok(store.get("qt-cookie-ok") === "1", "AR accept stores qt-cookie-ok=1");
  ok(!doc.querySelector(".qt-cookie"), "AR cookie banner removed after accept");
}

/* ---------- preset consent: no banner; missing alternate: home fallback ---------- */
{
  const { doc, error } = runPage({ lang: "en", pathname: "/tools/net-salary", alternate: alternateHref("tools/net-salary.html", "ar"), presetCookie: "necessary" });
  ok(!error && !doc.querySelector(".qt-cookie"), "preset qt-cookie-ok: no cookie banner, no throw");
  const links = doc.querySelectorAll(".qt-sidebar .qt-side-link");
  ok(links.length && pathnameOf(links[links.length - 1]) === "/ar/tools/net-salary", "EN net-salary -> AR equivalent route");
}
{
  const { doc, error } = runPage({ lang: "ar", pathname: "/ar/tools/uae-end-of-service", alternate: null });
  ok(!error, "AR page without alternate: no throw");
  const links = doc.querySelectorAll(".qt-sidebar .qt-side-link");
  ok(links.length && pathnameOf(links[links.length - 1]) === "/", "AR without alternate: sidebar EN link falls back to /");
  const active = links.filter((a) => a.getAttribute("aria-current") === "page");
  ok(active.length === 1 && pathnameOf(active[0]) === "/ar/tools", "AR fallback page: exactly one active sidebar link");
}

/* ---------- cache-busting: affected pages/bundles/SW cannot serve stale JS ---------- */
{
  const V = "invalidfix20261228";
  const read = (f) => fs.readFileSync(path.join(ROOT, f), "utf8");
  for (const f of ["ar/tools/uae-end-of-service.html", "ar/tools/net-salary.html"])
    ok(read(f).includes(`src="/ar/tools/assets/calculators.js?v=${V}"`), f + ": versioned AR calculator bundle");
  for (const f of ["tools/uae-end-of-service.html", "tools/net-salary.html"]) {
    ok(read(f).includes(`src="/tools/assets/calculators-en.js?v=${V}"`), f + ": versioned EN calculator bundle");
    ok(read(f).includes(`src="/assets/qt-unify.js?v=${V}"`), f + ": versioned qt-unify");
  }
  ok(read("ar/end-of-service-calculator.html").includes(`src="/ar-calcs.js?v=langfix20261228"`), "legacy EOS page: versioned ar-calcs (unchanged by invalid-state fix)");
  const arBundle = read("ar/tools/assets/calculators.js");
  ok(arBundle.includes(`/assets/qt-unify.js?v=${V}`), "AR bundle injects versioned qt-unify");
  ok(arBundle.includes(`/ar/tools/sw.js?v=${V}`), "AR bundle registers versioned service worker");
  const sw = read("ar/tools/sw.js");
  ok(!sw.includes('"qt-tools-v1"') && sw.includes(`qt-tools-v2-${V}`), "service worker cache bumped off qt-tools-v1");
  ok(sw.includes(`/ar/tools/assets/calculators.js?v=${V}`), "service worker precaches versioned AR bundle");
}

console.log("qt-unify DOM: " + n + " passed");

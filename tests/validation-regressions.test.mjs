// DOM-level regressions for production validation issues (2026-12-30):
// EN timestamp ISO input, EN/DE invalid-field tick, Base64 empty input.
//
// The green tick is not in the page HTML: assets/qt-ux.js wraps text inputs
// in span.qt-field-wrap, appends span.qt-field-tick ("✓"), and toggles
// wrap.qt-valid (CSS: .qt-field-wrap.qt-valid .qt-field-tick {opacity:1})
// for any text of length >= 2. These tests model that real structure and
// assert the actual indicator state (wrap.qt-valid + tick presence), the
// edit-before-Convert path, and valid-after-error restoration.
import fs from "node:fs";
import path from "node:path";
import assert from "node:assert";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
let n = 0;
const ok = (cond, msg) => { assert(cond, msg); n++; };

function classList() {
  const set = new Set();
  return {
    add: (...c) => c.forEach((x) => set.add(x)),
    remove: (...c) => c.forEach((x) => set.delete(x)),
    toggle: (c, force) => { if (force === undefined ? !set.has(c) : force) set.add(c); else set.delete(c); },
    contains: (c) => set.has(c),
  };
}

function element(value = "") {
  const el = {
    value,
    checked: false,
    textContent: "",
    innerHTML: "",
    className: "result",
    attrs: {},
    classList: classList(),
    listeners: {},
    children: [],
    setAttribute(name, val) { this.attrs[name] = val; },
    addEventListener(type, fn) { (this.listeners[type] ||= []).push(fn); },
    dispatch(type) { (this.listeners[type] || []).forEach((fn) => fn({ target: this })); },
    appendChild(child) { this.children.push(child); child.parentNode = this; return child; },
    querySelector(sel) {
      const cls = sel.replace(/^\./, "");
      return this.children.find((c) => (c.className || "").split(/\s+/).includes(cls)) || null;
    },
    closest(sel) {
      let node = this.parentNode;
      const cls = sel.replace(/^\./, "");
      while (node) {
        if (node.classList && node.classList.contains(cls)) return node;
        node = node.parentNode;
      }
      return null;
    },
  };
  return el;
}

// Model qt-ux.js: wrap the input, append the tick, generic length>=2 check.
function wrapWithTick(input) {
  const wrap = element();
  wrap.classList.add("qt-field-wrap");
  wrap.appendChild(input);
  const tick = element();
  tick.className = "qt-field-tick";
  tick.textContent = "✓";
  wrap.appendChild(tick);
  input.addEventListener("input", () => {
    wrap.classList.toggle("qt-valid", (input.value || "").trim().length >= 2);
  });
  return { wrap, tick };
}

function loadTool(file, marker, elements) {
  const html = fs.readFileSync(path.join(ROOT, file), "utf8");
  const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
  const script = scripts.find((s) => s.includes(marker));
  assert(script, file + " tool script not found");
  const timers = [];
  const context = {
    console,
    TextEncoder,
    TextDecoder,
    // Queue timers instead of running them inline. In the browser, every
    // synchronous input listener finishes before a setTimeout callback runs;
    // tests flush this queue explicitly to verify that exact ordering.
    setTimeout: (fn) => { timers.push(fn); return timers.length; },
    __pendingTimers: () => timers.length,
    __flushTimers: () => { while (timers.length) timers.shift()(); },
    btoa: (s) => Buffer.from(s, "binary").toString("base64"),
    atob: (s) => Buffer.from(s, "base64").toString("binary"),
    document: {
      querySelector: (sel) => elements[sel],
      addEventListener: () => {},
      createElement: () => element(),
    },
  };
  vm.createContext(context);
  vm.runInContext(script, context);
  return context;
}

const tickShown = (wrap) => wrap.classList.contains("qt-valid") && !!wrap.querySelector(".qt-field-tick");

// 1+2 EN: valid -> edit to ISO/abc before Convert -> error, tick hidden,
// no stale result; valid again restores the tick without reload.
{
  const input = element("1735689600");
  const { wrap } = wrapWithTick(input);
  const out = element();
  const ctx = loadTool("timestamp-converter.html", "function qtTsToDate", {
    "#tsInput": input, "#dateInput": element(), "#tsout": out,
  });
  ctx.qtTsToDate();
  ok(out.className === "result success" && out.innerHTML.includes("2025"), "EN valid timestamp succeeds");
  ok(input.attrs["aria-invalid"] === "false", "EN valid timestamp clears aria-invalid");
  ok(tickShown(wrap), "EN valid timestamp shows green tick");

  // Edit to ISO before clicking Convert: generic qt-ux handler re-adds
  // qt-valid (length>=2); page handler must override it and clear stale.
  input.value = "2025-01-01T00:00:00Z";
  input.dispatch("input");
  ok(wrap.classList.contains("qt-valid"), "EN generic qt-ux listener initially marks ISO input valid");
  ok(out.className === "result success", "EN stale result remains until queued page timer runs");
  ok(ctx.__pendingTimers() === 1, "EN page validation timer is queued, not run inline");
  ctx.__flushTimers();
  ok(out.className === "result error", "EN ISO edit is an error before Convert");
  ok(/valid Unix timestamp/.test(out.textContent), "EN ISO edit shows clear validation error");
  ok(!/Local \(|UTC:/.test(out.textContent), "EN ISO edit leaves no stale previous result");
  ok(input.attrs["aria-invalid"] === "true", "EN ISO edit marks field invalid");
  ok(!wrap.classList.contains("qt-valid"), "EN ISO edit hides green tick (qt-valid removed)");
  ok(!!wrap.querySelector(".qt-field-tick"), "EN tick element is retained, not deleted");

  ctx.qtTsToDate();
  ok(out.className === "result error" && !tickShown(wrap), "EN ISO Convert keeps error and hidden tick");

  // Valid after error: tick must reappear without reload.
  input.value = "1735689600";
  input.dispatch("input");
  ok(wrap.classList.contains("qt-valid"), "EN generic qt-ux listener marks restored valid input valid");
  ctx.__flushTimers();
  ok(tickShown(wrap), "EN valid edit after error restores green tick");
  ok(input.attrs["aria-invalid"] === "false", "EN valid edit after error clears aria-invalid");
  ok(out.className === "result" && !/Local \(|UTC:/.test(out.textContent), "EN valid edit clears stale result until Convert");
  ctx.qtTsToDate();
  ok(out.className === "result success" && tickShown(wrap), "EN valid Convert after error succeeds with tick");

  input.value = "abc";
  input.dispatch("input");
  ok(wrap.classList.contains("qt-valid"), "EN generic qt-ux listener initially marks abc valid");
  ctx.__flushTimers();
  ok(out.className === "result error" && !wrap.classList.contains("qt-valid"), "EN abc edit errors and hides tick after timer flush");
  ok(input.attrs["aria-invalid"] === "true", "EN abc edit marks aria-invalid after timer flush");
  input.value = "";
  input.dispatch("input");
  ctx.__flushTimers();
  ok(out.className === "result" && out.textContent === "" && !tickShown(wrap), "EN cleared edit clears result and tick");
}

// 2 DE: same indicator lifecycle with German error.
{
  const input = element("1735689600");
  const { wrap } = wrapWithTick(input);
  const out = element();
  const ctx = loadTool("de/timestamp-converter.html", "function qtTsToDate", {
    "#tsInput": input, "#dateInput": element(), "#tsout": out,
  });
  ctx.qtTsToDate();
  ok(out.className === "result success" && tickShown(wrap), "DE valid timestamp succeeds with tick");
  input.value = "abc";
  input.dispatch("input");
  ok(wrap.classList.contains("qt-valid"), "DE generic qt-ux listener initially marks abc valid");
  ok(out.className === "result success", "DE stale result remains until queued page timer runs");
  ok(ctx.__pendingTimers() === 1, "DE page validation timer is queued, not run inline");
  ctx.__flushTimers();
  ok(out.className === "result error", "DE abc edit is an error before Convert");
  ok(/gültigen Unix-Zeitstempel/.test(out.textContent), "DE abc edit shows German validation error");
  ok(!/Lokal:|Berlin/.test(out.textContent), "DE abc edit leaves no stale previous result");
  ok(input.attrs["aria-invalid"] === "true", "DE abc edit marks field invalid");
  ok(!wrap.classList.contains("qt-valid"), "DE abc edit hides green tick (qt-valid removed)");
  ok(!!wrap.querySelector(".qt-field-tick"), "DE tick element is retained, not deleted");
  input.value = "1735689600";
  input.dispatch("input");
  ok(wrap.classList.contains("qt-valid"), "DE generic qt-ux listener marks restored valid input valid");
  ctx.__flushTimers();
  ok(tickShown(wrap) && input.attrs["aria-invalid"] === "false", "DE valid edit after error restores tick and clears aria-invalid");
  ok(out.className === "result" && !/Lokal:|Berlin/.test(out.textContent), "DE valid edit clears stale result until Convert");
  ctx.qtTsToDate();
  ok(out.className === "result success" && input.attrs["aria-invalid"] === "false", "DE valid timestamp still succeeds");
  ok(tickShown(wrap), "DE valid Convert after error restores green tick");

  // Same asynchronous ordering for an ISO value in DE.
  input.value = "2025-01-01T00:00:00Z";
  input.dispatch("input");
  ok(wrap.classList.contains("qt-valid"), "DE generic qt-ux listener initially marks ISO input valid");
  ctx.__flushTimers();
  ok(out.className === "result error" && !wrap.classList.contains("qt-valid"), "DE ISO edit errors and hides tick after timer flush");
  ok(input.attrs["aria-invalid"] === "true" && !/Lokal:|Berlin/.test(out.textContent), "DE ISO edit marks invalid and clears stale result");
}

// 3 Base64: empty encode/decode warn instead of succeeding; valid still works.
{
  const input = element("");
  const out = element();
  const ctx = loadTool("base64-encode-decode.html", "function qtB64", {
    "#b64": input, "#b64out": out, "#b64UrlSafe": element(),
  });
  ctx.qtB64("encode");
  ok(out.className === "result error", "Base64 empty encode is an error, not success");
  ok(/enter some text/i.test(out.textContent), "Base64 empty encode shows clear warning");
  ctx.qtB64("decode");
  ok(out.className === "result error" && /enter some text/i.test(out.textContent), "Base64 empty decode shows clear warning");
  input.value = "hello";
  ctx.qtB64("encode");
  ok(input.value === "aGVsbG8=" && out.className === "result success", "Base64 valid encode still succeeds");
}

console.log("validation-regressions:", n, "assertions passed");

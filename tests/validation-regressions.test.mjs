// DOM-level regressions for production validation issues (2026-12-30):
// EN timestamp ISO input, EN/DE invalid-field tick, Base64 empty input.
import fs from "node:fs";
import path from "node:path";
import assert from "node:assert";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
let n = 0;
const ok = (cond, msg) => { assert(cond, msg); n++; };

function element(value = "") {
  const tick = { removed: false, remove() { this.removed = true; } };
  return {
    value,
    checked: false,
    textContent: "",
    innerHTML: "",
    className: "result",
    attrs: {},
    tick,
    parentNode: { querySelectorAll: () => [tick] },
    setAttribute(name, val) { this.attrs[name] = val; },
  };
}

function loadTool(file, marker, elements) {
  const html = fs.readFileSync(path.join(ROOT, file), "utf8");
  const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
  const script = scripts.find((s) => s.includes(marker));
  assert(script, file + " tool script not found");
  const context = {
    console,
    TextEncoder,
    TextDecoder,
    btoa: (s) => Buffer.from(s, "binary").toString("base64"),
    atob: (s) => Buffer.from(s, "base64").toString("binary"),
    document: {
      querySelector: (sel) => elements[sel],
      addEventListener: () => {},
    },
  };
  vm.createContext(context);
  vm.runInContext(script, context);
  return context;
}

// 1+2 EN: valid result, then ISO input must replace it with a clear error,
// mark the field invalid, and remove any green tick.
{
  const input = element("1735689600");
  const out = element();
  const ctx = loadTool("timestamp-converter.html", "function qtTsToDate", {
    "#tsInput": input, "#dateInput": element(), "#tsout": out,
  });
  ctx.qtTsToDate();
  ok(out.className === "result success" && out.innerHTML.includes("2025"), "EN valid timestamp succeeds");
  ok(input.attrs["aria-invalid"] === "false", "EN valid timestamp clears aria-invalid");
  input.value = "2025-01-01T00:00:00Z";
  ctx.qtTsToDate();
  ok(out.className === "result error", "EN ISO input is an error, not success");
  ok(/valid Unix timestamp/.test(out.textContent), "EN ISO input shows clear validation error");
  ok(!out.textContent.includes("1735689600") || /example/.test(out.textContent), "EN ISO error is not the stale result");
  ok(!/Local \(|UTC:/.test(out.textContent), "EN ISO input leaves no stale previous result");
  ok(input.attrs["aria-invalid"] === "true", "EN ISO input marks field invalid");
  ok(input.tick.removed, "EN invalid input removes green tick");
  input.value = "abc";
  input.tick.removed = false;
  ctx.qtTsToDate();
  ok(out.className === "result error" && input.tick.removed, "EN abc error removes green tick");
}

// 2 DE: invalid input marks field invalid and removes any green tick.
{
  const input = element("abc");
  const out = element();
  const ctx = loadTool("de/timestamp-converter.html", "function qtTsToDate", {
    "#tsInput": input, "#dateInput": element(), "#tsout": out,
  });
  ctx.qtTsToDate();
  ok(out.className === "result error", "DE invalid input is an error");
  ok(/gültigen Unix-Zeitstempel/.test(out.textContent), "DE invalid input shows German validation error");
  ok(input.attrs["aria-invalid"] === "true", "DE invalid input marks field invalid");
  ok(input.tick.removed, "DE invalid input removes green tick");
  input.value = "1735689600";
  ctx.qtTsToDate();
  ok(out.className === "result success" && input.attrs["aria-invalid"] === "false", "DE valid timestamp still succeeds");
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

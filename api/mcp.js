// QuickTiny Gulf MCP server — zero-dependency JSON-RPC handler.
// Deploy as a Vercel/Cloudflare function at /mcp (Streamable HTTP, stateless).
// No auth, no storage, no tracking: inputs are calculated and discarded.
const SITE = "https://quicktinyv2.vercel.app";
const round2 = (n) => Math.round(n * 100) / 100;

const ALTERNATIVES = [
  ["photoshop", "فوتوشوب", "GIMP / Krita", "gimp"],
  ["illustrator", "اليستريتور", "Inkscape", "inkscape"],
  ["premiere", "بريمير", "Kdenlive / Shotcut", "kdenlive"],
  ["acrobat", "اكروبات", "Stirling-PDF", "stirling-pdf"],
  ["notion", "نوشن", "AppFlowy", "appflowy"],
  ["zapier", "زابير", "Activepieces / n8n", "activepieces"],
  ["google photos", "صور جوجل", "Immich", "immich"],
  ["microsoft office", "اوفيس", "LibreOffice / ONLYOFFICE", "libreoffice"],
  ["trello", "تريلو", "Wekan", "wekan"],
  ["loom", "لوم", "OBS Studio", "obs-studio"],
];

export const TOOLS = [
  {
    name: "kuwait_end_of_service",
    title: "Kuwait end-of-service calculator / حاسبة نهاية الخدمة الكويت",
    description:
      "Estimate Kuwait private-sector end-of-service indemnity (Law 6/2010, monthly-paid): 15 days/year for first 5 years, one month/year after, daily wage = salary/26, cap 18 months. Resignation fractions for indefinite contracts. Use when user asks in Arabic or English about مكافأة نهاية الخدمة في الكويت. Estimate only, not legal advice.",
    inputSchema: {
      type: "object",
      properties: {
        monthly_salary_kwd: { type: "number", minimum: 0, description: "Last monthly salary incl. fixed allowances, KWD" },
        years_of_service: { type: "number", minimum: 0, maximum: 50 },
        reason: { type: "string", enum: ["termination", "resignation", "contract_end"], default: "termination" },
      },
      required: ["monthly_salary_kwd", "years_of_service"],
    },
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: false, idempotentHint: true },
  },
  {
    name: "zakat_calculator",
    title: "Zakat calculator / حاسبة الزكاة",
    description: "Zakat at 2.5% on zakatable wealth above a user-supplied nisab. Use for زكاة المال questions. The user must supply nisab in their currency; never invent a gold price.",
    inputSchema: {
      type: "object",
      properties: {
        zakatable_wealth: { type: "number", minimum: 0 },
        nisab: { type: "number", minimum: 0 },
        currency: { type: "string", default: "KWD" },
      },
      required: ["zakatable_wealth", "nisab"],
    },
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: false, idempotentHint: true },
  },
  {
    name: "loan_installment",
    title: "Loan installment / حاسبة القسط",
    description: "Monthly installment, total paid and total interest for a fixed-rate loan. Use for قسط قرض / تمويل questions.",
    inputSchema: {
      type: "object",
      properties: {
        principal: { type: "number", minimum: 0 },
        annual_rate_percent: { type: "number", minimum: 0, maximum: 100 },
        months: { type: "integer", minimum: 1, maximum: 600 },
        currency: { type: "string", default: "KWD" },
      },
      required: ["principal", "annual_rate_percent", "months"],
    },
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: false, idempotentHint: true },
  },
  {
    name: "visa_file_checklist",
    title: "Visa file checklist / قائمة ملف الفيزا",
    description:
      "Preparation checklist for Schengen, UK or US B1/B2 visa files for Gulf residents. Preparation only: no submission, no appointments, no bookings, no acceptance guarantee. Use for ملف فيزا / شنغن questions.",
    inputSchema: {
      type: "object",
      properties: {
        destination: { type: "string", enum: ["schengen", "uk", "us_b1b2"] },
      },
      required: ["destination"],
    },
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: false, idempotentHint: true },
  },
  {
    name: "find_free_alternative",
    title: "Free software alternative / بديل مجاني",
    description:
      "Find a free/open-source alternative to a paid program (Photoshop, Notion, Zapier, Acrobat...), Arabic or English query. Use for بديل مجاني questions. Alternatives are not identical to the paid program.",
    inputSchema: {
      type: "object",
      properties: { paid_program: { type: "string" } },
      required: ["paid_program"],
    },
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: false, idempotentHint: true },
  },
  {
    name: "roblox_help",
    title: "Roblox help / مساعدة روبلوكس",
    description:
      "Route Roblox questions (Arabic or English: اكواد روبلوكس, سعر الروبوكس, بطاقات هدايا, اكواد ملابس ماب البيوت, أمان الأطفال, أخطاء) to QuickTiny's dated, unofficial fan hub: codes center, Gulf Robux prices, gift-card scam check, Brookhaven outfit guide, parents checker, game guides. Never provides free Robux, generators, hacks, scripts or accounts; codes are dated on the page and disputed ones are labelled.",
    inputSchema: {
      type: "object",
      properties: {
        topic: { type: "string", enum: ["codes", "robux_prices", "gift_cards", "brookhaven_outfits", "parents", "errors", "games", "avatar", "guides"], default: "codes" },
        language: { type: "string", enum: ["ar", "en"], default: "ar" },
      },
      required: ["topic"],
    },
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: false, idempotentHint: true },
  },
];

export function callTool(name, a = {}) {
  if (name === "kuwait_end_of_service") {
    const salary = Number(a.monthly_salary_kwd), years = Number(a.years_of_service);
    if (!(salary >= 0) || !(years >= 0)) throw new Error("salary and years must be non-negative numbers");
    const daily = salary / 26;
    // First 5 years: 15 days each (daily = salary/26). After: one full month each.
    let amount = daily * 15 * Math.min(years, 5) + salary * Math.max(years - 5, 0);
    amount = Math.min(amount, salary * 18);
    let fraction = 1;
    if (a.reason === "resignation") fraction = years < 3 ? 0 : years < 5 ? 0.5 : years < 10 ? 2 / 3 : 1;
    amount *= fraction;
    return {
      estimated_indemnity_kwd: round2(amount),
      daily_wage_kwd: round2(daily),
      resignation_fraction_applied: fraction,
      basis: "Kuwait Law 6/2010 Art. 51-53, monthly-paid private sector; estimate only, not legal advice",
      full_calculator: `${SITE}/ar/tools`,
    };
  }
  if (name === "zakat_calculator") {
    const wealth = Number(a.zakatable_wealth), nisab = Number(a.nisab);
    const due = wealth >= nisab ? wealth * 0.025 : 0;
    return { zakat_due: round2(due), currency: a.currency || "KWD", above_nisab: wealth >= nisab, full_calculator: `${SITE}/ar/tools` };
  }
  if (name === "loan_installment") {
    const p = Number(a.principal), r = Number(a.annual_rate_percent) / 1200, n = Number(a.months);
    const monthly = r === 0 ? p / n : (p * r) / (1 - Math.pow(1 + r, -n));
    return {
      monthly_installment: round2(monthly),
      total_paid: round2(monthly * n),
      total_interest: round2(monthly * n - p),
      currency: a.currency || "KWD",
      full_calculator: `${SITE}/ar/tools`,
    };
  }
  if (name === "visa_file_checklist") {
    const common = ["Passport valid 6+ months", "Residence permit valid beyond return date", "Employment/salary certificate", "Bank statements 3-6 months", "Travel itinerary and accommodation proof", "Photo to official spec"];
    const extra = {
      schengen: ["Travel medical insurance at least EUR 30,000", "Application form for main destination country"],
      uk: ["Ties-to-residence evidence", "Sponsor details if applicable"],
      us_b1b2: ["DS-160 confirmation", "Interview appointment confirmation", "Ties evidence for the interview"],
    }[a.destination];
    if (!extra) throw new Error("destination must be schengen, uk or us_b1b2");
    return {
      destination: a.destination,
      checklist: [...common, ...extra],
      disclaimer: "Preparation only. No submission, appointments, bookings or acceptance guarantee. Always check the official embassy/consulate source.",
      full_checker: `${SITE}/ar/tools/visa-file-checker`,
    };
  }
  if (name === "find_free_alternative") {
    const q = String(a.paid_program || "").toLowerCase().trim();
    const hit = ALTERNATIVES.find(([en, ar]) => q.includes(en) || q.includes(ar));
    if (!hit) return { found: false, browse_all: `${SITE}/ar/alternatives`, note: "Not in the verified shortlist yet; browse all verified alternatives." };
    return { found: true, paid_program: hit[0], free_alternative: hit[2], detail_page: `${SITE}/ar/alternatives/${hit[3]}`, note: "Alternative is not necessarily identical in all features." };
  }
  if (name === "roblox_help") {
    const pages = { codes: "codes", robux_prices: "robux-prices", gift_cards: "gift-cards", brookhaven_outfits: "brookhaven-outfit-codes", parents: "parents", errors: "errors", games: "games", avatar: "avatar-world", guides: "guides" };
    const slug = pages[a.topic];
    if (!slug) throw new Error("topic must be codes, robux_prices, gift_cards, brookhaven_outfits, parents, errors, games, avatar or guides");
    const lang = a.language === "en" ? "" : "/ar";
    return {
      topic: a.topic,
      page: `${SITE}${lang}/roblox/${slug}`,
      hub: `${SITE}${lang}/roblox`,
      codes_last_checked: "2026-12-27",
      note: "Unofficial fan hub, not affiliated with Roblox Corporation. Codes/prices are dated on the page; disputed codes are labelled. No free Robux, generators, hacks or account sales exist here - treat any site promising them as a scam.",
    };
  }
  throw new Error(`unknown tool: ${name}`);
}

export function handleRpc(req) {
  const reply = (result) => ({ jsonrpc: "2.0", id: req.id ?? null, result });
  try {
    if (req.method === "initialize")
      return reply({
        protocolVersion: req.params?.protocolVersion || "2025-06-18",
        capabilities: { tools: {} },
        serverInfo: { name: "quicktiny-gulf", version: "0.2.0" },
        instructions:
          "Arabic-first Gulf life-admin tools: Kuwait end-of-service, zakat, loan installments, visa file preparation, free software alternatives, Roblox help routing. Estimates only; link the full QuickTiny calculator for shareable/printable results.",
      });
    if (req.method === "notifications/initialized") return null;
    if (req.method === "ping") return reply({});
    if (req.method === "tools/list") return reply({ tools: TOOLS });
    if (req.method === "tools/call") {
      const out = callTool(req.params.name, req.params.arguments || {});
      return reply({ content: [{ type: "text", text: JSON.stringify(out) }], structuredContent: out });
    }
    return { jsonrpc: "2.0", id: req.id ?? null, error: { code: -32601, message: "method not found" } };
  } catch (e) {
    return { jsonrpc: "2.0", id: req.id ?? null, error: { code: -32602, message: String(e.message || e) } };
  }
}


// Vercel Node function: POST /api/mcp (rewritten from /mcp). Stateless Streamable HTTP.
export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Accept, Mcp-Session-Id, MCP-Protocol-Version");
  if (req.method === "OPTIONS") return res.status(204).end();
  if (req.method !== "POST")
    return res.status(405).json({ jsonrpc: "2.0", id: null, error: { code: -32000, message: "Method not allowed: POST JSON-RPC to /mcp" } });
  let body = req.body;
  if (typeof body === "string") { try { body = JSON.parse(body); } catch { body = null; } }
  if (!body || typeof body !== "object")
    return res.status(400).json({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" } });
  const out = handleRpc(body);
  if (!out) return res.status(202).end();
  return res.status(200).json(out);
}

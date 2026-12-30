// QuickTiny Gulf MCP server — zero-dependency JSON-RPC handler.
// Deploy as a Vercel/Cloudflare function at /mcp (Streamable HTTP, stateless).
// No auth, no storage, no tracking: inputs are calculated and discarded.
const SITE = "https://quicktinyv2.vercel.app";
const round2 = (n) => Math.round(n * 100) / 100;
const num = (v, name, min, max) => {
  const n = Number(v);
  if (!Number.isFinite(n) || n < min || n > max) throw new Error(`${name} must be a number between ${min} and ${max}`);
  return n;
};
const offerCheck = (estimate, offer, currency) =>
  offer === undefined || offer === null
    ? {}
    : (() => {
        const o = num(offer, "employer_offer", 0, 1e9);
        return {
          employer_offer: round2(o),
          employer_offer_difference: round2(estimate - o),
          employer_offer_currency: currency,
          employer_offer_note:
            "Positive difference = estimate exceeds the offer; check wage basis, service dates, reason for leaving and unpaid components before treating it as missing money. Estimate only, not legal advice.",
        };
      })();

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
      "Estimate Kuwait private-sector end-of-service indemnity (Law 6/2010 Art. 51-53, 55, 62 and 67, monthly-paid): 15 days/year for first 5 years, one month/year after, cap 18 months. Daily wage = salary/26 assumes 26 actual working days in the month (6-day week): Art. 67 divides by actual working days excluding paid weekly rest and does not fix 26 as a statutory number, so a different working pattern changes the divisor; a divisor-30 comparison is also shown. Resignation fractions assume an indefinite contract; termination assumes a full-entitlement case. Exclusions and other cases in the assumptions are not modelled. Optional employer_offer returns the difference vs the estimate. Use for مكافأة نهاية الخدمة في الكويت. Estimate only, not legal advice.",
    inputSchema: {
      type: "object",
      properties: {
        monthly_salary_kwd: { type: "number", minimum: 0, description: "Last monthly salary incl. fixed allowances, KWD" },
        years_of_service: { type: "number", minimum: 0, maximum: 50 },
        reason: { type: "string", enum: ["termination", "resignation", "contract_end"], default: "termination", description: "Resignation fractions assume an indefinite (open-ended) contract (Art. 53); termination assumes a full-entitlement case, exclusions not modelled" },
        employer_offer_kwd: { type: "number", minimum: 0, description: "Optional employer offer in KWD to compare against the estimate" },
      },
      required: ["monthly_salary_kwd", "years_of_service"],
    },
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: false, idempotentHint: true },
  },
  {
    name: "saudi_end_of_service",
    title: "Saudi end-of-service calculator / حاسبة نهاية الخدمة السعودية",
    description:
      "Estimate Saudi end-of-service award (Labor Law Art. 84: half a month's last actual wage per year for the first 5 years, one month per year after, pro-rata). Resignation (Art. 85): nothing under 2 years, one third at 2-5 years inclusive (exactly 5 years is still one third), two thirds over 5 and under 10, full at 10+. Use reason=article81_exception for Art. 81 cases where the worker leaves for a cause listed in that article and retains full entitlement, and reason=article87_exception for Art. 87 full-award cases (force majeure; female worker ending contract within 6 months of marriage or 3 months of childbirth); both give the full award with no resignation fraction. Resignation means a worker-initiated ending that is not an Art. 81 or Art. 87 case. Art. 7 scope exclusions and cases under Art. 54, 80, 86, 88 and 96 are not modelled. Optional employer_offer_sar returns the difference. Use for مكافأة نهاية الخدمة في السعودية. Estimate only, not legal advice.",
    inputSchema: {
      type: "object",
      properties: {
        monthly_wage_sar: { type: "number", minimum: 0, description: "Last actual monthly wage in SAR" },
        years_of_service: { type: "number", minimum: 0, maximum: 50, description: "Continuous years of service, fractions allowed" },
        reason: { type: "string", enum: ["termination", "resignation", "contract_end", "article81_exception", "article87_exception"], description: "article81_exception and article87_exception are full-entitlement cases; resignation excludes both", default: "termination" },
        employer_offer_sar: { type: "number", minimum: 0, description: "Optional employer offer in SAR to compare against the estimate" },
      },
      required: ["monthly_wage_sar", "years_of_service"],
    },
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: false, idempotentHint: true },
  },
  {
    name: "uae_end_of_service",
    title: "UAE end-of-service gratuity / حاسبة نهاية الخدمة الإمارات",
    description:
      "Estimate UAE private-sector end-of-service gratuity for an eligible foreign full-time employee (Federal Decree-Law 33/2021 Art. 51): nothing under 1 year of continuous service, 21 days of last basic salary per year for the first 5 years, 30 days per year after, pro-rata after year 1. Basic salary only, allowances excluded. Daily wage = basic/30: Art. 51 states days of basic wage and Art. 67 counts a month as 30 days. The cap is applied as 24x monthly basic salary, but that is unresolved against Art. 51(6), which caps gratuity at two years' wage; if wage there is broader than basic salary, 24x basic may understate the cap. No resignation reduction under the current law. Art. 3 scope exclusions, Art. 52, Art. 51(7)-(8) adjustments, piece-rate wages, nationals' pension, government/domestic-worker/DIFC/ADGM regimes, unpaid absence and ILOE unemployment-insurance eligibility/payments are separate and not modelled or deducted. Optional employer_offer_aed returns the difference. Use for مكافأة نهاية الخدمة في الإمارات. Estimate only, not legal advice.",
    inputSchema: {
      type: "object",
      properties: {
        monthly_basic_salary_aed: { type: "number", minimum: 0, description: "Last monthly basic salary in AED, excluding allowances" },
        years_of_service: { type: "number", minimum: 0, maximum: 50, description: "Continuous years of service, fractions allowed" },
        employer_offer_aed: { type: "number", minimum: 0, description: "Optional employer offer in AED to compare against the estimate" },
      },
      required: ["monthly_basic_salary_aed", "years_of_service"],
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
    const salary = num(a.monthly_salary_kwd, "monthly_salary_kwd", 0, 1e9);
    const years = num(a.years_of_service, "years_of_service", 0, 50);
    const reason = a.reason || "termination";
    if (!["termination", "resignation", "contract_end"].includes(reason)) throw new Error("reason must be termination, resignation or contract_end");
    const calc = (divisor) => {
      let amount = (salary / divisor) * 15 * Math.min(years, 5) + salary * Math.max(years - 5, 0);
      amount = Math.min(amount, salary * 18);
      let fraction = 1;
      if (reason === "resignation") fraction = years < 3 ? 0 : years < 5 ? 0.5 : years < 10 ? 2 / 3 : 1;
      return { amount: amount * fraction, fraction };
    };
    const main = calc(26), alt = calc(30);
    return {
      estimated_indemnity_kwd: round2(main.amount),
      daily_wage_kwd: round2(salary / 26),
      daily_wage_divisor: 26,
      divisor_note: "Divisor 26 assumes 26 actual working days in the month (6-day week). Article 67 of Law 6/2010 divides salary by actual working days excluding paid weekly rest; 26 is that assumption applied, not a number fixed in the statutory text, so a different working pattern changes the divisor. Divisor 30 is shown only as a payroll-convention comparison, not as the Article 67 method.",
      estimate_divisor_30_kwd: round2(alt.amount),
      resignation_fraction_applied: main.fraction,
      assumptions: ["Monthly-paid private-sector worker only; daily/weekly-paid and piece-rate cases are not modelled", "Last wage as supplied, assumed to be the Art. 55/62 wage incl. fixed allowances; variable commission treatment is not decided here", "26 actual working days assumed (6-day week) under Art. 67, excluding paid weekly rest", "Resignation fractions assume an indefinite contract (Art. 53); fixed-term resignation is not modelled", "Termination assumes a full-entitlement case; forfeiture/exclusion cases, unpaid absence and service breaks are not modelled", "Cap of 18 months' wage applied before any resignation fraction", "Gross estimate only; deductions/debts and their lawfulness are not decided here"],
      basis: "Kuwait Law 6/2010 Art. 51-53, 55, 62 and 67, monthly-paid private sector; estimate only, not legal advice",
      ...offerCheck(main.amount, a.employer_offer_kwd, "KWD"),
      full_calculator: `${SITE}/ar/tools/kuwait-end-of-service`,
    };
  }
  if (name === "saudi_end_of_service") {
    const wage = num(a.monthly_wage_sar, "monthly_wage_sar", 0, 1e9);
    const years = num(a.years_of_service, "years_of_service", 0, 50);
    const reason = a.reason || "termination";
    if (!["termination", "resignation", "contract_end", "article81_exception", "article87_exception"].includes(reason)) throw new Error("reason must be termination, resignation, contract_end, article81_exception or article87_exception");
    const full = wage * 0.5 * Math.min(years, 5) + wage * Math.max(years - 5, 0);
    let fraction = 1;
    if (reason === "resignation") fraction = years < 2 ? 0 : years <= 5 ? 1 / 3 : years < 10 ? 2 / 3 : 1;
    const amount = full * fraction;
    return {
      estimated_award_sar: round2(amount),
      full_award_before_resignation_fraction_sar: round2(full),
      fraction_applied: fraction,
      assumptions: ["Worker assumed within the scope of the Labor Law; Art. 7 scope exclusions are not modelled", "Last actual wage as supplied (Art. 84)", "Part years pro-rata", "Exactly 5 years on resignation is one third; two thirds start only above 5 years (Art. 85)", "Resignation means a worker-initiated ending that is not an Art. 81 or Art. 87 case; select article81_exception or article87_exception explicitly for those full-entitlement cases", "Cases under Art. 54, 80, 86, 88 and 96, probation and other exclusions are not modelled and are assumed not to apply"],
      basis: "Saudi Labor Law Art. 81, 84, 85 and 87, with Art. 7, 54, 80, 86, 88 and 96 exclusions not modelled; estimate only, not legal advice",
      ...offerCheck(amount, a.employer_offer_sar, "SAR"),
      full_calculator: `${SITE}/ar/tools/saudi-end-of-service`,
    };
  }
  if (name === "uae_end_of_service") {
    const basic = num(a.monthly_basic_salary_aed, "monthly_basic_salary_aed", 0, 1e9);
    const years = num(a.years_of_service, "years_of_service", 0, 50);
    const eligible = years >= 1;
    const days = eligible ? 21 * Math.min(years, 5) + 30 * Math.max(years - 5, 0) : 0;
    const daily = basic / 30;
    const amount = Math.min(days * daily, basic * 24);
    return {
      estimated_gratuity_aed: round2(amount),
      eligible_under_one_year_rule: eligible,
      days_of_basic_salary: round2(days),
      daily_basic_wage_aed: round2(daily),
      daily_wage_divisor: 30,
      divisor_note: "Daily wage = monthly basic salary/30: Art. 51 states the gratuity in days of basic wage and Art. 67 counts a month as 30 days.",
      cap_note: "Cap applied as 24x monthly basic salary. Unresolved: Art. 51(6) caps gratuity at two years' wage, and whether wage there means basic salary only or a broader wage is not settled here; if broader, 24x basic may understate the cap.",
      cap_applied: days * daily > basic * 24,
      assumptions: ["Eligible foreign full-time private-sector employee with 1+ year continuous service (Art. 51); Art. 3 scope exclusions are not modelled", "Last basic salary only; allowances excluded; piece-rate wages are not modelled", "Cap applied as 24x monthly basic salary, unresolved against the two years' wage cap in Art. 51(6) (see cap_note)", "No resignation reduction under current Art. 51", "Art. 52 and Art. 51(7)-(8) adjustments/deductions are not modelled", "Nationals' pension, government/domestic/DIFC/ADGM regimes and unpaid absence are not modelled", "ILOE unemployment insurance is separate: eligibility/payments are unsettled here, not modelled and not deducted from gratuity"],
      basis: "UAE Federal Decree-Law 33/2021 Art. 51 and 67, with Art. 3, 52 and 51(7)-(8) exclusions not modelled; estimate only, not legal advice",
      ...offerCheck(amount, a.employer_offer_aed, "AED"),
      full_calculator: `${SITE}/ar/tools/uae-end-of-service`,
    };
  }
  if (name === "zakat_calculator") {
    const wealth = num(a.zakatable_wealth, "zakatable_wealth", 0, 1e12), nisab = num(a.nisab, "nisab", 0, 1e12);
    if (!(nisab > 0)) throw new Error("nisab must be greater than 0 and supplied by the user");
    const due = wealth >= nisab ? wealth * 0.025 : 0;
    return { zakat_due: round2(due), currency: a.currency || "KWD", above_nisab: wealth >= nisab, full_calculator: `${SITE}/ar/tools` };
  }
  if (name === "loan_installment") {
    const p = num(a.principal, "principal", 0, 1e12);
    const r = num(a.annual_rate_percent, "annual_rate_percent", 0, 100) / 1200;
    const n = num(a.months, "months", 1, 600);
    if (!Number.isInteger(n)) throw new Error("months must be an integer between 1 and 600");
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
    const common = ["Passport meeting the destination validity rule (check the official source; rules differ by destination)", "Residence permit valid beyond return date", "Employment/salary certificate", "Bank statements 3-6 months", "Travel itinerary and accommodation proof", "Photo to official spec"];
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
    if (!q) throw new Error("paid_program must be a non-empty string");
    const hit = ALTERNATIVES.find(([en, ar]) => q.includes(en) || q.includes(ar));
    if (!hit) return { found: false, browse_all: `${SITE}/ar/alternatives`, note: "Not in the verified shortlist yet; browse all verified alternatives." };
    return { found: true, paid_program: hit[0], free_alternative: hit[2], detail_page: `${SITE}/ar/alternatives/${hit[3]}`, note: "Alternative is not necessarily identical in all features." };
  }
  if (name === "roblox_help") {
    const pages = { codes: "codes", robux_prices: "robux-prices", gift_cards: "gift-cards", brookhaven_outfits: "brookhaven-outfit-codes", parents: "parents", errors: "errors", games: "games", avatar: "avatar-world", guides: "guides" };
    const slug = pages[a.topic];
    if (!slug) throw new Error("topic must be codes, robux_prices, gift_cards, brookhaven_outfits, parents, errors, games, avatar or guides");
    if (a.language !== undefined && !["ar", "en"].includes(a.language)) throw new Error("language must be ar or en");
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
        serverInfo: { name: "quicktiny-gulf", version: "0.3.0" },
        instructions:
          "Arabic-first Gulf life-admin tools: Kuwait, Saudi and UAE end-of-service estimates with article citations, stated assumptions and uncertainty labels, plus zakat, loan installments, visa file preparation, free software alternatives and Roblox help routing. Estimates only, not legal advice; link the full QuickTiny calculator for shareable/printable results.",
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

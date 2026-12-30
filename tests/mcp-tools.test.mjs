// MCP tools: formulas, legal-boundary cases, uncertainty labels, validation.
import assert from "node:assert/strict";
import { TOOLS, callTool, handleRpc } from "../api/mcp.js";

let n = 0;
const eq = (a, b, m) => { assert.equal(a, b, m); n++; };
const ok = (v, m) => { assert.ok(v, m); n++; };
const throws = (fn, m) => { assert.throws(fn, undefined, m); n++; };

eq(TOOLS.length, 8, "8 advertised tools");
eq(handleRpc({ jsonrpc: "2.0", id: 1, method: "initialize", params: {} }).result.serverInfo.version, "0.3.0");

// Kuwait Art.51-53: 600 KWD, 7y termination = 600/26*15*5 + 1200
let r = callTool("kuwait_end_of_service", { monthly_salary_kwd: 600, years_of_service: 7, reason: "termination", employer_offer_kwd: 2500 });
eq(r.estimated_indemnity_kwd, 2930.77); eq(r.estimate_divisor_30_kwd, 2700);
eq(r.employer_offer_difference, 430.77); ok(r.divisor_note.includes("not a divisor stated in the statutory text"));
eq(callTool("kuwait_end_of_service", { monthly_salary_kwd: 600, years_of_service: 2, reason: "resignation" }).estimated_indemnity_kwd, 0);
eq(callTool("kuwait_end_of_service", { monthly_salary_kwd: 600, years_of_service: 4, reason: "resignation" }).resignation_fraction_applied, 0.5);
eq(callTool("kuwait_end_of_service", { monthly_salary_kwd: 600, years_of_service: 7, reason: "resignation" }).estimated_indemnity_kwd, 1953.85);
eq(callTool("kuwait_end_of_service", { monthly_salary_kwd: 1000, years_of_service: 30 }).estimated_indemnity_kwd, 18000, "18-month cap");
throws(() => callTool("kuwait_end_of_service", { monthly_salary_kwd: 600, years_of_service: 51 }), "schema max enforced");
throws(() => callTool("kuwait_end_of_service", { monthly_salary_kwd: 600, years_of_service: 5, reason: "fired" }), "reason enum enforced");

// Saudi Art.84/85/87: 6000 SAR
r = callTool("saudi_end_of_service", { monthly_wage_sar: 6000, years_of_service: 7, reason: "termination" });
eq(r.estimated_award_sar, 27000); // 5*3000 + 2*6000
eq(callTool("saudi_end_of_service", { monthly_wage_sar: 6000, years_of_service: 5, reason: "resignation" }).estimated_award_sar, 5000, "exactly 5y = one third of 15000");
eq(callTool("saudi_end_of_service", { monthly_wage_sar: 6000, years_of_service: 5.0833, reason: "resignation" }).fraction_applied, 2 / 3, "over 5y = two thirds");
eq(callTool("saudi_end_of_service", { monthly_wage_sar: 6000, years_of_service: 1.5, reason: "resignation" }).estimated_award_sar, 0);
eq(callTool("saudi_end_of_service", { monthly_wage_sar: 6000, years_of_service: 1.5, reason: "article87_exception" }).fraction_applied, 1);
eq(callTool("saudi_end_of_service", { monthly_wage_sar: 6000, years_of_service: 10, reason: "resignation" }).fraction_applied, 1);

// UAE Art.51: 10000 AED basic
r = callTool("uae_end_of_service", { monthly_basic_salary_aed: 10000, years_of_service: 7, employer_offer_aed: 40000 });
eq(r.days_of_basic_salary, 165); eq(r.estimated_gratuity_aed, 55000); eq(r.employer_offer_difference, 15000);
ok(r.divisor_note.includes("inference")); ok(r.assumptions.join(" ").includes("ILOE"));
eq(callTool("uae_end_of_service", { monthly_basic_salary_aed: 10000, years_of_service: 0.9 }).estimated_gratuity_aed, 0, "under 1 year");
eq(callTool("uae_end_of_service", { monthly_basic_salary_aed: 10000, years_of_service: 40 }).estimated_gratuity_aed, 240000, "2-year cap");

// Other tools + validation
eq(callTool("zakat_calculator", { zakatable_wealth: 10000, nisab: 5000 }).zakat_due, 250);
throws(() => callTool("zakat_calculator", { zakatable_wealth: 10000, nisab: 0 }));
eq(callTool("loan_installment", { principal: 10000, annual_rate_percent: 5, months: 60 }).monthly_installment, 188.71);
throws(() => callTool("loan_installment", { principal: 10000, annual_rate_percent: 5, months: 0 }));
ok(callTool("visa_file_checklist", { destination: "schengen" }).checklist[0].includes("destination validity rule"));
throws(() => callTool("find_free_alternative", { paid_program: " " }));
throws(() => callTool("roblox_help", { topic: "codes", language: "fr" }));
eq(callTool("roblox_help", { topic: "parents", language: "en" }).page, "https://quicktinyv2.vercel.app/roblox/parents");

console.log(`mcp-tools: ${n} assertions passed`);

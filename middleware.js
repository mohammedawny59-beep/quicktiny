// QuickTiny Google-focus (2026-12-27): reversible noindex for non-core HTML routes.
// Core allowlist = sitemap.xml URLs (96). Pages/functions stay live; remove this
// file (or add a path here + to sitemap.xml) to re-promote a page. robots.txt
// intentionally allows crawling so Google can see the noindex header.
const CORE_PATHS = new Set([
  "/",
  "/about-quicktiny",
  "/ar",
  "/ar/about-quicktiny",
  "/ar/age-calculator",
  "/ar/alternatives",
  "/ar/categories/finance-debt",
  "/ar/categories/roblox",
  "/ar/categories/work-salary",
  "/ar/compress-image",
  "/ar/cv-builder",
  "/ar/github-simple",
  "/ar/gpa-calculator",
  "/ar/guides/gold-zakat-calculation",
  "/ar/guides/saudi-end-of-service-calculation",
  "/ar/guides/simplified-tax-invoice-qr",
  "/ar/guides/vat-15-calculation",
  "/ar/heic-to-jpg",
  "/ar/hijri-converter",
  "/ar/image-to-text",
  "/ar/jpg-to-pdf",
  "/ar/merge-pdf",
  "/ar/percentage-calculator",
  "/ar/prayer-times",
  "/ar/privacy",
  "/ar/qibla-direction",
  "/ar/qr-code-generator",
  "/ar/ramadan-countdown",
  "/ar/ramadan-imsakiya",
  "/ar/roblox",
  "/ar/roblox/brookhaven-outfit-codes",
  "/ar/roblox/codes",
  "/ar/roblox/game-finder",
  "/ar/roblox/games",
  "/ar/roblox/gift-cards",
  "/ar/roblox/guides",
  "/ar/roblox/guides/99-nights-in-the-forest",
  "/ar/roblox/guides/blox-fruits",
  "/ar/roblox/guides/brookhaven",
  "/ar/roblox/guides/grow-a-garden",
  "/ar/roblox/guides/murder-mystery-2",
  "/ar/roblox/guides/rivals",
  "/ar/roblox/guides/steal-a-brainrot",
  "/ar/roblox/parents",
  "/ar/roblox/robux-prices",
  "/ar/support",
  "/ar/tafqeet",
  "/ar/tax-invoice-generator",
  "/ar/terms",
  "/ar/tools",
  "/ar/tools/ad-pack-studio",
  "/ar/tools/annual-leave-accrual",
  "/ar/tools/annual-leave-payout",
  "/ar/tools/bahrain-end-of-service",
  "/ar/tools/car-finance",
  "/ar/tools/debt-burden-ratio",
  "/ar/tools/employee-total-cost",
  "/ar/tools/gold-value",
  "/ar/tools/guides/end-of-service-kuwait-guide",
  "/ar/tools/guides/end-of-service-saudi-guide",
  "/ar/tools/guides/end-of-service-uae-guide",
  "/ar/tools/kuwait-end-of-service",
  "/ar/tools/kuwait-overtime",
  "/ar/tools/loan-installment",
  "/ar/tools/mortgage",
  "/ar/tools/net-salary",
  "/ar/tools/notice-period-last-day",
  "/ar/tools/oman-end-of-service",
  "/ar/tools/probation-end-date",
  "/ar/tools/qatar-end-of-service",
  "/ar/tools/rent-affordability",
  "/ar/tools/salary-converter",
  "/ar/tools/saudi-end-of-service",
  "/ar/tools/saudi-gosi-net-salary",
  "/ar/tools/saudi-overtime",
  "/ar/tools/sick-leave-pay",
  "/ar/tools/uae-end-of-service",
  "/ar/tools/uae-overtime",
  "/ar/tools/vat-gulf",
  "/ar/tools/visa-file-checker",
  "/ar/tools/zakat-gold",
  "/ar/tools/zakat-money",
  "/ar/whatsapp-qr-code",
  "/ar/word-counter",
  "/ar/zakat-al-fitr-calculator",
  "/ar/zatca-qr-reader",
  "/privacy",
  "/roblox",
  "/roblox/brookhaven-outfit-codes",
  "/roblox/codes",
  "/roblox/robux-prices",
  "/support",
  "/terms",
  "/tools/kuwait-end-of-service",
  "/tools/saudi-end-of-service",
  "/tools/uae-end-of-service"
]);

function normalize(pathname) {
  let p = pathname;
  try { p = decodeURIComponent(p); } catch (e) { /* keep raw path */ }
  if (p.length > 1 && p.endsWith('/')) p = p.slice(0, -1);
  if (p.endsWith('/index')) p = p.slice(0, -'/index'.length) || '/';
  if (p.endsWith('.html')) p = p.slice(0, -'.html'.length) || '/';
  return p;
}

export default function middleware(request) {
  const { pathname } = new URL(request.url);
  const headers = { 'x-middleware-next': '1' };
  const isAsset = /\.[a-z0-9]+$/i.test(pathname) && !pathname.endsWith('.html');
  const isApi = pathname === '/api' || pathname.startsWith('/api/') || pathname === '/mcp' || pathname.startsWith('/_vercel/');
  if (!isAsset && !isApi && !CORE_PATHS.has(normalize(pathname))) {
    headers['X-Robots-Tag'] = 'noindex, follow';
  }
  return new Response(null, { headers });
}

export const config = {
  // HTML routes only: skip api, Vercel internals, asset folders and any
  // file-like path with an extension other than .html (sitemap.xml,
  // robots.txt, favicon, css/js/images/fonts, IndexNow key files, ...).
  matcher: ['/((?!api/|_vercel/|assets/|fonts/|.*\\.(?!html$)[a-z0-9]+$).*)'],
};

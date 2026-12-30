/*
 * QuickTiny — Kuwait EOS offer check + resignation timing (live-page panel).
 *
 * Scope: monthly-paid private-sector estimate already shown on the Kuwait
 * end-of-service pages. This panel does not decide entitlement. It compares
 * an employer offer with the page estimate on a like-for-like basis and shows
 * what the resignation estimate would look like at the next Article 53
 * threshold (3 / 5 / 10 years) and after 12 more months, assuming the wage
 * and divisor do not change.
 *
 * Legal uncertainty kept visible in the UI:
 * - Divisor 26 is a reported administrative interpretation, not explicit
 *   statutory text (Article 67 does not print 26).
 * - The full-entitlement basis assumes the ending legally grants full
 *   gratuity; not every termination does.
 * - Leave, notice, debts, deductions and better contractual rights are
 *   separate items and are not added or subtracted here.
 *
 * The pure functions are exported for tests and for reuse when the V1
 * single-engine calculator (PR #157) lands; the DOM part only wires the
 * current live inputs (#salary, #years, #divisor, #reason).
 */
(function (global) {
  "use strict";

  var THRESHOLDS = [3, 5, 10];

  function isFiniteNumber(v) {
    return typeof v === "number" && isFinite(v);
  }

  function resignationFraction(years) {
    if (years < 3) return 0;
    if (years < 5) return 0.5;
    if (years < 10) return 2 / 3;
    return 1;
  }

  // Returns null for inputs that must not produce a number: empty/invalid
  // wage, service or divisor never silently become 0 or 26 here.
  function estimate(salary, years, divisor) {
    if (!isFiniteNumber(salary) || salary <= 0) return null;
    if (!isFiniteNumber(years) || years < 0 || years > 80) return null;
    if (!isFiniteNumber(divisor) || divisor <= 0 || divisor > 31) return null;
    var tier1 = (salary / divisor) * 15 * Math.min(years, 5);
    var tier2 = salary * Math.max(years - 5, 0);
    var full = Math.min(tier1 + tier2, salary * 18);
    var fraction = resignationFraction(years);
    return {
      salary: salary,
      years: years,
      divisor: divisor,
      full: full,
      fraction: fraction,
      resign: full * fraction,
      capped: full >= salary * 18 - 1e-9,
    };
  }

  function compareOffer(offer, basisEstimate) {
    if (!isFiniteNumber(offer) || offer < 0) return null;
    if (!isFiniteNumber(basisEstimate) || basisEstimate < 0) return null;
    var diff = offer - basisEstimate;
    return {
      offer: offer,
      basisEstimate: basisEstimate,
      diff: diff,
      pct: basisEstimate > 0 ? (diff / basisEstimate) * 100 : null,
      status: Math.abs(diff) < 0.005 ? "equal" : diff > 0 ? "higher" : "lower",
    };
  }

  // What waiting changes, on the resignation basis, wage/divisor unchanged.
  function timing(salary, years, divisor) {
    var now = estimate(salary, years, divisor);
    if (!now) return null;
    var next = null;
    for (var i = 0; i < THRESHOLDS.length; i++) {
      if (years < THRESHOLDS[i]) {
        var at = estimate(salary, THRESHOLDS[i], divisor);
        var waitYears = THRESHOLDS[i] - years;
        next = {
          thresholdYears: THRESHOLDS[i],
          waitYears: waitYears,
          // Precise wait: 0.01 year is about 4 days, not "about 1 month".
          // monthsApprox is rounded (never forced up to 1); the UI label
          // uses days/weeks for short waits via waitText().
          daysApprox: Math.round(waitYears * 365.25),
          weeksApprox: Math.round((waitYears * 365.25) / 7),
          monthsApprox: Math.round(waitYears * 12),
          estimate: at,
          deltaResign: at.resign - now.resign,
        };
        break;
      }
    }
    var plusYear = estimate(salary, years + 1, divisor);
    return {
      now: now,
      nextThreshold: next,
      plusYear: plusYear
        ? { estimate: plusYear, deltaResign: plusYear.resign - now.resign }
        : null,
    };
  }

  function strings(isAr) {
    return isAr
    ? {
        title: "تحقق من عرض جهة العمل وتوقيت الاستقالة",
        intro:
          "أدخل المبلغ الذي عرضته جهة العمل لمقارنته بتقدير هذه الصفحة، واطّلع على ما يتغير إذا انتظرت حتى العتبة التالية. تقدير أولي غير ملزم وليس استشارة قانونية.",
        offer: "مبلغ عرض جهة العمل (د.ك) — اختياري",
        offerPh: "مثال: 3000",
        basis: "قارن العرض مع",
        basisResign: "تقدير الاستقالة (عقد غير محدد المدة)",
        basisFull: "تقدير الاستحقاق الكامل",
        basisNote:
          "الافتراضي في العربية والإنجليزية هو تقدير الاستقالة، لأن هذه اللوحة عن توقيت الاستقالة ولأن الاستحقاق الكامل افتراض لا يصح أن يكون الافتراضي الصامت؛ بدّله يدويًا إذا كان سبب الانتهاء يمنح المكافأة كاملة.",
        invalid:
          "أدخل أجرًا ومدة خدمة ومقسومًا صالحة في الحاسبة أعلاه أولًا؛ لن يظهر رقم هنا من مدخلات ناقصة.",
        enterOffer: "أدخل مبلغ العرض لترى الفرق عن التقدير، أو راجع توقيت العتبات بالأسفل.",
        invalidOffer: "مبلغ العرض غير صالح؛ أدخل مبلغًا صفرًا أو أكثر.",
        higher: "عرض جهة العمل أعلى من هذا التقدير بمقدار",
        lower: "عرض جهة العمل أقل من هذا التقدير بمقدار",
        equal: "عرض جهة العمل يساوي هذا التقدير تقريبًا",
        estimateIs: "التقدير المقارن به",
        notVerdict:
          "هذا وحده لا يعني أن العرض صحيح أو ناقص قانونيًا؛ قد يشمل العرض أو يستبعد بنودًا منفصلة مثل الإجازة غير المستغلة أو فترة الإشعار أو الديون والخصومات. قارن بنودًا متماثلة واطلب كشفًا مفصلًا قبل التوقيع.",
        timingTitle: "ماذا يتغير إذا انتظرت؟ (على أساس الاستقالة)",
        now: "الآن",
        atThreshold: "عند عتبة",
        yearsWord: "سنوات",
        about: "بعد نحو",
        month: "شهر",
        months: "شهرًا",
        plusYear: "بعد 12 شهرًا إضافية",
        fraction: "نسبة الاستقالة",
        change: "التغير عن الآن",
        noThreshold:
          "تجاوزت عتبة 10 سنوات، فلا توجد نسبة استقالة أعلى؛ الانتظار قد يزيد المبلغ بالتراكم فقط حتى حد أجر 18 شهرًا.",
        capped: "وصل التقدير إلى حد أجر 18 شهرًا، فالانتظار وحده لا يرفع هذا التقدير ما لم يتغير الأجر أو الحقوق.",
        timingNote:
          "بافتراض بقاء الأجر والمقسوم كما هما. العتبة تُقاس بتاريخ الخدمة الفعلي لا بالكسر العشري وحده، وفترة الإشعار وبنود التسوية منفصلة؛ تحقق من تاريخ بدء الخدمة قبل تأجيل قرارك.",
        askTitle: "اطلب من جهة العمل كشفًا يوضح:",
        ask: [
          "مكونات الأجر المستخدمة (الأساسي والبدلات والمزايا المنتظمة)",
          "مقسوم الأجر اليومي المستخدم وسبب اختياره",
          "تاريخا بدء الخدمة وانتهائها المحسوبان",
          "هل يشمل المبلغ الإجازة والإشعار؟ وما الديون أو الخصومات منفصلة؟",
        ],
        copy: "نسخ ملخص التحقق",
        copied: "تم النسخ ✓",
        disclaimer:
          "تقدير أولي غير ملزم وليس استشارة قانونية. المقسوم 26 تفسير منقول لا نص صريح في المادة 67، وخيار الاستحقاق الكامل يفترض أن سبب الانتهاء يمنح المكافأة كاملة. راجع عقدك وجهة العمل أو الهيئة العامة للقوى العاملة قبل الاستقالة أو قبول التسوية.",
        frac0: "لا مكافأة (0%)",
        fracHalf: "النصف (50%)",
        fracTwoThirds: "الثلثان (نحو 67%)",
        fracFull: "كاملة (100%)",
        service: "الخدمة",
        yearUnit: "سنة",
      }
    : {
        title: "Check the employer offer and resignation timing",
        intro:
          "Enter the amount your employer offered to compare it with this page's estimate, and see what changes if you wait for the next threshold. Non-binding preliminary estimate, not legal advice.",
        offer: "Employer offer amount (KWD) — optional",
        offerPh: "e.g. 3000",
        basis: "Compare the offer with",
        basisResign: "Resignation estimate (indefinite-term contract)",
        basisFull: "Full-entitlement estimate",
        basisNote:
          "The default in both Arabic and English is the resignation estimate, because this panel is about resignation timing and full entitlement is an assumption that must not be the silent default; switch it manually if the ending legally grants full gratuity.",
        invalid:
          "Enter a valid wage, service length and divisor in the calculator above first; no figure is shown here from incomplete inputs.",
        enterOffer: "Enter the offer amount to see the difference from the estimate, or review the timing below.",
        invalidOffer: "The offer amount is not valid; enter zero or more.",
        higher: "The employer offer is higher than this estimate by",
        lower: "The employer offer is lower than this estimate by",
        equal: "The employer offer is about equal to this estimate",
        estimateIs: "Estimate compared against",
        notVerdict:
          "This alone does not mean the offer is legally right or short; it may include or exclude separate items such as unused leave, notice pay, debts or deductions. Compare like with like and ask for an itemised breakdown before signing.",
        timingTitle: "What changes if you wait? (resignation basis)",
        now: "Now",
        atThreshold: "At the",
        yearsWord: "year threshold",
        about: "in about",
        month: "month",
        months: "months",
        plusYear: "After 12 more months",
        fraction: "Resignation fraction",
        change: "Change vs now",
        noThreshold:
          "You are past the 10-year threshold, so there is no higher resignation fraction; waiting can only add accrual up to the 18-month cap.",
        capped: "The estimate has reached the 18-month cap, so waiting alone does not raise it unless wage or rights change.",
        timingNote:
          "Assumes wage and divisor stay the same. Thresholds are measured by actual service dates, not the decimal fraction alone, and notice and settlement items are separate; verify your start date before delaying a decision.",
        askTitle: "Ask the employer for a breakdown showing:",
        ask: [
          "The wage components used (basic, allowances, regular benefits)",
          "The daily-wage divisor used and why",
          "The service start and end dates used",
          "Whether leave and notice are included, and any debts or deductions separately",
        ],
        copy: "Copy check summary",
        copied: "Copied ✓",
        disclaimer:
          "Non-binding preliminary estimate, not legal advice. Divisor 26 is a reported interpretation, not explicit text in Article 67, and the full-entitlement basis assumes the ending legally grants full gratuity. Check your contract, employer or the Public Authority for Manpower before resigning or accepting a settlement.",
        frac0: "None (0%)",
        fracHalf: "Half (50%)",
        fracTwoThirds: "Two-thirds (about 67%)",
        fracFull: "Full (100%)",
        service: "Service",
        yearUnit: "years",
      };
  }

  // The comparison defaults to the resignation basis in BOTH languages.
  // Justification: this panel is about resignation timing, and the
  // full-entitlement figure assumes the ending legally grants full
  // gratuity, which must not be the silent default. The user can switch
  // the basis explicitly; the page "reason" selector no longer changes it,
  // so AR and EN always start from the same comparison.
  var DEFAULT_BASIS = "resign";

  function moneyFor(v, isAr) {
    var t = v.toLocaleString(isAr ? "ar-KW" : "en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
    return isAr ? t + " د.ك" : "KWD " + t;
  }

  // Precise wait label: days for short waits, weeks next, months after.
  // 0.01 year -> "4 days" (not "1 month"); 0.08 year -> "4 weeks".
  function waitText(waitYears, isAr) {
    var days = waitYears * 365.25;
    if (days < 0.5) return isAr ? "أقل من يوم" : "less than a day";
    if (days < 14) {
      var d = Math.max(1, Math.round(days));
      if (!isAr) return d + (d === 1 ? " day" : " days");
      return d + " " + (d === 1 ? "يوم" : d === 2 ? "يومان" : "أيام");
    }
    if (days < 56) {
      var w = Math.max(1, Math.round(days / 7));
      if (!isAr) return w + (w === 1 ? " week" : " weeks");
      return w + " " + (w === 1 ? "أسبوع" : w === 2 ? "أسبوعان" : "أسابيع");
    }
    var m = Math.max(1, Math.round(waitYears * 12));
    if (m >= 24) {
      var y = Math.round(waitYears * 2) / 2;
      if (!isAr) return y + (y === 1 ? " year" : " years");
      return y === 2 ? "سنتان" : y + " سنة";
    }
    if (!isAr) return m + (m === 1 ? " month" : " months");
    return m + " " + (m === 1 ? "شهر" : m === 2 ? "شهران" : "شهرًا");
  }

  // Exact clipboard payload, built in one place so tests can lock the
  // full text (assumptions, basis, verdict, threshold, checklist,
  // disclaimer, URL) instead of only checking that copy exists.
  function buildSummary(o) {
    var L = strings(o.isAr);
    var lines = [
      L.title,
      L.intro,
      (o.isAr ? "الافتراضات: أجر " : "Assumptions: wage ") + moneyFor(o.salary, o.isAr) +
        " · " + L.service + " " + o.years + " " + L.yearUnit +
        " · " + (o.isAr ? "المقسوم " : "divisor ") + o.divisor,
      L.basis + ": " + (o.basis === "full" ? L.basisFull : L.basisResign),
    ];
    if (o.cmp) {
      lines.push((o.isAr ? "عرض جهة العمل: " : "Employer offer: ") + moneyFor(o.cmp.offer, o.isAr));
      lines.push(o.verdictText);
    }
    lines.push(L.estimateIs + ": " + moneyFor(o.basisEstimate, o.isAr));
    if (o.thresholdText) lines.push(o.thresholdText);
    lines.push(L.askTitle);
    L.ask.forEach(function (item) { lines.push("- " + item); });
    lines.push(L.disclaimer);
    lines.push(o.url);
    return lines.join("\n");
  }

  var api = {
    THRESHOLDS: THRESHOLDS,
    DEFAULT_BASIS: DEFAULT_BASIS,
    resignationFraction: resignationFraction,
    estimate: estimate,
    compareOffer: compareOffer,
    timing: timing,
    waitText: waitText,
    buildSummary: buildSummary,
  };
  global.QuickTinyKuwaitEosOfferTiming = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;

  if (typeof document === "undefined") return;

  var isAr = (document.documentElement.lang || "").toLowerCase().indexOf("ar") === 0;
  var L = strings(isAr);

  function money(v) {
    return moneyFor(v, isAr);
  }
  function signedMoney(v) {
    return (v > 0 ? "+" : v < 0 ? "−" : "") + money(Math.abs(v));
  }
  function fractionLabel(f) {
    if (f === 0) return L.frac0;
    if (f === 0.5) return L.fracHalf;
    if (f === 1) return L.fracFull;
    return L.fracTwoThirds;
  }
  function parseInput(id) {
    var el = document.getElementById(id);
    if (!el || String(el.value).trim() === "") return NaN;
    return Number(el.value);
  }

  function init() {
    var salaryEl = document.getElementById("salary");
    var yearsEl = document.getElementById("years");
    var divisorEl = document.getElementById("divisor");
    var reasonEl = document.getElementById("reason");
    if (!salaryEl || !yearsEl || !divisorEl) return; // V1/other layouts: pure API only.

    var panel = document.getElementById("qteos-panel");
    if (!panel) {
      panel = document.createElement("section");
      panel.className = "card qteos";
      panel.id = "qteos-panel";
      var cmp = document.querySelector(".qtcmp");
      if (cmp && cmp.parentNode) cmp.parentNode.insertBefore(panel, cmp.nextSibling);
      else { var mainEl = document.querySelector("main"); if (!mainEl) return; mainEl.appendChild(panel); }
    }
    panel.classList.add("qteos");
    panel.setAttribute("aria-labelledby", "qteos-title");
    panel.innerHTML =
      "<style>" +
      ".qteos{margin-top:16px;box-sizing:border-box}.qteos *{box-sizing:border-box;min-width:0}" +
      ".qteos-grid{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:14px 0}" +
      ".qteos-box{border:1px solid #E4E2D8;border-radius:18px;padding:16px;background:#F7F7F2;color:#17141F;overflow-wrap:anywhere}" +
      ".qteos-box b{font-size:clamp(22px,6vw,28px);display:block;margin:6px 0}" +
      ".qteos label{display:block;font-weight:700;margin:12px 0 6px}" +
      ".qteos input,.qteos select{width:100%;min-height:48px;border-radius:12px;padding:10px 12px;font:inherit}" +
      ".qteos button{min-height:48px;border-radius:999px;padding:10px 18px;border:1.5px solid #17141F;background:#17141F;color:#F7F7F2;font:inherit;font-weight:700;cursor:pointer}" +
      ".qteos button:disabled{opacity:.45;cursor:not-allowed}" +
      ".qteos :focus-visible{outline:3px solid currentColor;outline-offset:2px}" +
      // qt-ux adds a green tick (.qt-field-wrap.qt-valid .qt-field-tick) to
      // any finite number; an EOS-invalid field must not keep it.
      "input[aria-invalid='true'],select[aria-invalid='true']{outline:3px solid rgba(185,28,28,.55)!important;border-color:#B91C1C!important}" +
      ".qt-field-wrap:has(>input[aria-invalid='true']) .qt-field-tick,.qt-field-wrap:has(>select[aria-invalid='true']) .qt-field-tick{opacity:0!important;transform:translateY(-50%) scale(.4)!important}" +
      "button:disabled,a[aria-disabled='true']{opacity:.45;cursor:not-allowed}" +
      ".qteos ul{margin:8px 0;padding-inline-start:22px}" +
      "@media(max-width:560px){.qteos-grid{grid-template-columns:1fr}}" +
      "</style>" +
      '<h2 id="qteos-title"></h2><p data-qteos="intro"></p>' +
      '<label for="qteos-offer"></label>' +
      '<input id="qteos-offer" type="number" inputmode="decimal" step="any" min="0">' +
      '<label for="qteos-basis"></label>' +
      '<select id="qteos-basis"><option value="resign"></option><option value="full"></option></select>' +
      '<p class="hint" data-qteos="basis-note"></p>' +
      '<div class="qteos-box" style="margin-top:14px" aria-live="polite"><b data-qteos="verdict"></b><span data-qteos="verdict-note"></span></div>' +
      '<h3 data-qteos="timing-title"></h3><div class="qteos-grid" data-qteos="timing"></div>' +
      '<p data-qteos="timing-note"></p><h3 data-qteos="ask-title"></h3><ul data-qteos="ask"></ul>' +
      '<button type="button" data-qteos="copy"></button>' +
      '<p class="hint" data-qteos="disclaimer"></p>';

    panel.querySelector("#qteos-title").textContent = L.title;
    panel.querySelector('[data-qteos="intro"]').textContent = L.intro;
    panel.querySelector('label[for="qteos-offer"]').textContent = L.offer;
    panel.querySelector('label[for="qteos-basis"]').textContent = L.basis;
    var offerEl = panel.querySelector("#qteos-offer");
    offerEl.placeholder = L.offerPh;
    var basisEl = panel.querySelector("#qteos-basis");
    basisEl.options[0].textContent = L.basisResign;
    basisEl.options[1].textContent = L.basisFull;
    // Same default in AR and EN: resignation basis (see DEFAULT_BASIS).
    basisEl.value = DEFAULT_BASIS;
    panel.querySelector('[data-qteos="basis-note"]').textContent = L.basisNote;
    panel.querySelector('[data-qteos="timing-title"]').textContent = L.timingTitle;
    panel.querySelector('[data-qteos="timing-note"]').textContent = L.timingNote;
    panel.querySelector('[data-qteos="ask-title"]').textContent = L.askTitle;
    panel.querySelector('[data-qteos="disclaimer"]').textContent = L.disclaimer;
    var askList = panel.querySelector('[data-qteos="ask"]');
    L.ask.forEach(function (item) {
      var li = document.createElement("li");
      li.textContent = item;
      askList.appendChild(li);
    });
    var copyBtn = panel.querySelector('[data-qteos="copy"]');
    copyBtn.textContent = L.copy;

    basisEl.addEventListener("change", render);
    offerEl.addEventListener("input", render);
    [salaryEl, yearsEl, divisorEl].forEach(function (el) {
      el.addEventListener("input", render);
      el.addEventListener("change", render);
    });
    if (reasonEl) {
      // Changing the page reason does not change the comparison basis;
      // only the explicit basis selector above does (AR/EN consistent).
      reasonEl.addEventListener("change", render);
    }
    [salaryEl, yearsEl, divisorEl, offerEl].forEach(function (el) {
      el.addEventListener("focusout", function () { setTimeout(render, 0); });
    });

    var lastSummary = "";
    copyBtn.addEventListener("click", function () {
      if (!lastSummary) return;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(lastSummary);
        copyBtn.textContent = L.copied;
        setTimeout(function () {
          copyBtn.textContent = L.copy;
        }, 2000);
      }
    });

    function timingBox(heading, est, delta) {
      var box = document.createElement("div");
      box.className = "qteos-box";
      var h = document.createElement("span");
      h.textContent = heading;
      var b = document.createElement("b");
      b.textContent = money(est.resign);
      var small = document.createElement("small");
      small.textContent =
        L.service + " " + est.years + " " + L.yearUnit + " · " + L.fraction + ": " + fractionLabel(est.fraction) +
        (delta === null ? "" : " · " + L.change + ": " + signedMoney(delta));
      box.appendChild(h);
      box.appendChild(b);
      box.appendChild(small);
      return box;
    }


    // Invalid fields must not keep qt-ux's green "valid" tick: qt-ux marks
    // any finite number valid, so salary 0/-5 or divisor 32 would tick.
    // Strip qt-valid from the field and its tick wrapper, mark the field
    // aria-invalid/qt-invalid (the panel CSS also hides the tick then),
    // and re-strip after other input handlers have run.
    function markField(el, valid) {
      var wrap = el.closest ? el.closest(".qt-field-wrap") : null;
      if (valid) {
        el.classList.remove("qt-invalid");
        el.removeAttribute("aria-invalid");
      } else {
        el.classList.remove("qt-valid");
        el.classList.add("qt-invalid");
        el.setAttribute("aria-invalid", "true");
        if (wrap) wrap.classList.remove("qt-valid");
      }
    }
    function markFields(salary, years, divisor, offerRaw) {
      markField(salaryEl, isFiniteNumber(salary) && salary > 0);
      markField(yearsEl, isFiniteNumber(years) && years >= 0 && years <= 80);
      markField(divisorEl, isFiniteNumber(divisor) && divisor > 0 && divisor <= 31);
      markField(offerEl, offerRaw === "" || (isFiniteNumber(Number(offerRaw)) && Number(offerRaw) >= 0));
    }

    // Empty/invalid salary (or years/divisor) must not leave a zero result
    // anywhere on the page: clear the shared result rows and the
    // comparison boxes, and disable every share/copy/download action
    // until inputs are valid again. The shared calculator bundle renders
    // after this module's input handler, so this is re-applied on a
    // zero timeout in render().
    function setActionsEnabled(enabled) {
      ["qtcmp-share", "qtcmp-copy", "qtcmp-png"].forEach(function (id) {
        var b = document.getElementById(id);
        if (b) b.disabled = !enabled;
      });
      var wa = document.getElementById("qtcmp-wa");
      if (wa) {
        if (enabled) wa.removeAttribute("aria-disabled");
        else { wa.removeAttribute("href"); wa.setAttribute("aria-disabled", "true"); }
      }
      document.querySelectorAll(".qt-share-btn,.qt-sticky-result button,[data-qt-save-a]").forEach(function (b) {
        if (!enabled) { b.disabled = true; b.dataset.qteosDisabled = "1"; }
        else if (b.dataset.qteosDisabled) { b.disabled = false; delete b.dataset.qteosDisabled; }
      });
    }
    function suppressInvalidResults() {
      var rows = document.querySelector("[data-result-rows]");
      if (rows) rows.innerHTML = '<div class="qt-alert qt-alert-error" role="alert"></div>';
      var alert = rows ? rows.querySelector(".qt-alert") : null;
      if (alert) alert.textContent = L.invalid;
      ["qtcmp-resign", "qtcmp-full"].forEach(function (id) {
        var el = document.getElementById(id);
        if (el) el.textContent = "—";
      });
      var diff = document.getElementById("qtcmp-diff");
      if (diff) diff.textContent = L.invalid;
      var assump = document.getElementById("qtcmp-assump");
      if (assump) assump.textContent = L.invalid;
      setActionsEnabled(false);
    }

    function render() {
      var salary = parseInput("salary");
      var years = parseInput("years");
      var divisor = parseInput("divisor");
      var t = timing(salary, years, divisor);
      var offerRawEarly = String(offerEl.value).trim();
      markFields(salary, years, divisor, offerRawEarly);
      var verdict = panel.querySelector('[data-qteos="verdict"]');
      var note = panel.querySelector('[data-qteos="verdict-note"]');
      var grid = panel.querySelector('[data-qteos="timing"]');
      grid.innerHTML = "";
      if (!t) {
        verdict.textContent = "—";
        note.textContent = L.invalid;
        copyBtn.disabled = true;
        lastSummary = "";
        suppressInvalidResults();
        // Re-apply after the shared bundle / qt-ux input handlers run:
        // no zero result and no green tick may survive an invalid field.
        setTimeout(function () {
          markFields(salary, years, divisor, offerRawEarly);
          suppressInvalidResults();
        }, 0);
        return;
      }
      copyBtn.disabled = false;
      setActionsEnabled(true);
      setTimeout(function () { markFields(salary, years, divisor, offerRawEarly); }, 0);
      var basisEstimate = basisEl.value === "full" ? t.now.full : t.now.resign;
      var offerRaw = String(offerEl.value).trim();
      var cmp = offerRaw === "" ? null : compareOffer(Number(offerRaw), basisEstimate);
      var verdictText;
      if (!cmp) {
        verdictText = L.enterOffer;
        verdict.textContent = money(basisEstimate);
        note.textContent = L.estimateIs + ". " + (offerRaw === "" ? verdictText : L.invalidOffer);
      } else {
        var pctText = cmp.pct === null ? "" : " (" + (cmp.pct > 0 ? "+" : "") + cmp.pct.toFixed(1) + "%)";
        verdictText =
          cmp.status === "equal"
            ? L.equal
            : (cmp.status === "higher" ? L.higher : L.lower) + " " + money(Math.abs(cmp.diff)) + pctText;
        verdict.textContent = verdictText;
        note.textContent = L.estimateIs + ": " + money(basisEstimate) + ". " + L.notVerdict;
      }

      grid.appendChild(timingBox(L.now, t.now, null));
      var thresholdText = "";
      if (t.nextThreshold) {
        var n = t.nextThreshold;
        var heading =
          L.atThreshold + " " + n.thresholdYears + " " + L.yearsWord + " (" + L.about + " " +
          waitText(n.waitYears, isAr) + ")";
        grid.appendChild(timingBox(heading, n.estimate, n.deltaResign));
        thresholdText = heading + ": " + money(n.estimate.resign) + " (" + signedMoney(n.deltaResign) + ")";
      }
      if (t.plusYear) {
        grid.appendChild(timingBox(L.plusYear, t.plusYear.estimate, t.plusYear.deltaResign));
      }
      var extra = document.createElement("p");
      extra.textContent = t.now.capped ? L.capped : t.nextThreshold ? "" : L.noThreshold;
      if (extra.textContent) grid.appendChild(extra);

      lastSummary = buildSummary({
        isAr: isAr,
        salary: salary,
        years: years,
        divisor: divisor,
        basis: basisEl.value,
        basisEstimate: basisEstimate,
        cmp: cmp,
        verdictText: verdictText,
        thresholdText: thresholdText,
        url: location.href,
      });
    }
    render();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})(typeof window !== "undefined" ? window : globalThis);

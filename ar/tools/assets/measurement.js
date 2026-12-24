/*
 * QuickTiny measurement + AdSense scaffold for /ar/tools
 * -------------------------------------------------------
 * HOW TO ACTIVATE (Mohammed only, after creating the Google accounts):
 *   1) GA4: create a Google Analytics 4 property + Web data stream for
 *      https://quicktinyv2.vercel.app and paste its Measurement ID
 *      (looks like G-XXXXXXXXXX) into GA4_MEASUREMENT_ID below.
 *   2) AdSense: after AdSense approves the site, paste the publisher ID
 *      (looks like ca-pub-XXXXXXXXXXXXXXXX) into ADSENSE_PUBLISHER_ID and,
 *      if using a manual display ad unit, its slot ID into ADSENSE_AD_SLOT.
 *      Also publish /ads.txt at the site root with the exact line AdSense
 *      gives you (google.com, pub-..., DIRECT, f08c47fec0942fa0).
 *      Do NOT invent IDs: with empty values nothing Google-related loads.
 *   3) Consent: before serving ads / GA4 cookies to EEA, UK or Switzerland
 *      visitors, enable a Google-certified CMP (e.g. AdSense
 *      "Privacy & messaging" European regulations message). Consent Mode
 *      defaults below are "denied"; the CMP updates them on user choice.
 *   4) Search Console: verify the URL-prefix property
 *      https://quicktinyv2.vercel.app/ via the HTML-tag method (meta tag
 *      goes in the homepage <head>, not here), then submit sitemap.xml.
 *
 * Privacy: the tool_calculate event sends ONLY the tool slug.
 * Calculator inputs/results are never sent anywhere.
 */
(function () {
  "use strict";

  var CONFIG = {
    GA4_MEASUREMENT_ID: "G-GGCXN4V1KQ",   // <-- paste G-XXXXXXXXXX here when ready
    ADSENSE_PUBLISHER_ID: "ca-pub-9645339445683633", // AdSense code installed 2026-12-23; ads serve only after Google approval
    ADSENSE_AD_SLOT: ""       // <-- optional manual ad-unit slot ID
  };
  window.QuickTinyMeasurement = CONFIG;

  /* ---- Vercel Web Analytics (already used site-wide; extend to /ar/tools) ---- */
  window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };
  window.va("beforeSend", function (e) {
    try { if (localStorage.getItem("va-disable")) return null; } catch (x) {}
    return e;
  });
  if (!document.querySelector('script[src="/_vercel/insights/script.js"]')) {
    var vaScript = document.createElement("script");
    vaScript.defer = true;
    vaScript.src = "/_vercel/insights/script.js";
    document.head.appendChild(vaScript);
  }

  /* ---- Google tag (GA4) — only when a real Measurement ID is configured ---- */
  var ga4Id = CONFIG.GA4_MEASUREMENT_ID.trim();
  if (/^G-[A-Z0-9]+$/i.test(ga4Id)) {
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag("consent", "default", {
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied",
      analytics_storage: "denied"
    });
    window.gtag("js", new Date());
    window.gtag("config", ga4Id);
    var gtagScript = document.createElement("script");
    gtagScript.async = true;
    gtagScript.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(ga4Id);
    document.head.appendChild(gtagScript);
  }

  /* ---- AdSense — only when a real publisher ID is configured ---- */
  var publisherId = CONFIG.ADSENSE_PUBLISHER_ID.trim();
  if (/^ca-pub-\d+$/.test(publisherId)) {
    var adsScript = document.querySelector('script[src*="adsbygoogle.js"]') || document.createElement("script");
    adsScript.async = true;
    adsScript.crossOrigin = "anonymous";
    adsScript.src = "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=" +
      encodeURIComponent(publisherId);
    if (!adsScript.parentNode) document.head.appendChild(adsScript);

    var slotId = CONFIG.ADSENSE_AD_SLOT.trim();
    if (/^\d+$/.test(slotId)) {
      var fillSlots = function () {
        document.querySelectorAll("[data-qt-ad-slot]").forEach(function (box) {
          if (box.dataset.qtAdFilled) return;
          box.dataset.qtAdFilled = "1";
          box.hidden = false;
          box.classList.add("qt-ad-enabled");
          var ins = document.createElement("ins");
          ins.className = "adsbygoogle";
          ins.style.display = "block";
          ins.setAttribute("data-ad-client", publisherId);
          ins.setAttribute("data-ad-slot", slotId);
          ins.setAttribute("data-ad-format", "auto");
          ins.setAttribute("data-full-width-responsive", "true");
          box.appendChild(ins);
          (window.adsbygoogle = window.adsbygoogle || []).push({});
        });
      };
      if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", fillSlots);
      } else {
        fillSlots();
      }
    }
  }

  /* ---- tool_calculate event (slug only, never user-entered values) ---- */
  document.addEventListener("qt:tool-calculate", function (event) {
    var slug = event && event.detail && event.detail.tool;
    if (!slug || typeof slug !== "string") return;
    try { window.va("event", { name: "tool_calculate", data: { tool: slug } }); } catch (x) {}
    if (typeof window.gtag === "function") {
      window.gtag("event", "tool_calculate", { tool: slug });
    } else if (window.dataLayer) {
      window.dataLayer.push({ event: "tool_calculate", tool: slug });
    }
  });

  /* ---- hr_pack_click event (tool slug only, never user-entered values) ---- */
  document.addEventListener("click", function (event) {
    var link = event.target && event.target.closest ? event.target.closest("a[data-qt-hr-pack]") : null;
    if (!link) return;
    var slug = link.getAttribute("data-qt-hr-pack");
    if (!slug) return;
    try { window.va("event", { name: "hr_pack_click", data: { tool: slug } }); } catch (x) {}
    if (typeof window.gtag === "function") {
      window.gtag("event", "hr_pack_click", { tool: slug });
    } else if (window.dataLayer) {
      window.dataLayer.push({ event: "hr_pack_click", tool: slug });
    }
  });

  /* ---- share_click event (slug + channel only, never user-entered values) ---- */
  document.addEventListener("qt:share-click", function (event) {
    var detail = event && event.detail;
    if (!detail || typeof detail.tool !== "string" || typeof detail.channel !== "string") return;
    try { window.va("event", { name: "share_click", data: { tool: detail.tool, channel: detail.channel } }); } catch (x) {}
    if (typeof window.gtag === "function") {
      window.gtag("event", "share_click", { tool: detail.tool, channel: detail.channel });
    } else if (window.dataLayer) {
      window.dataLayer.push({ event: "share_click", tool: detail.tool, channel: detail.channel });
    }
  });

  /* ---- visa checker events (event name + destination only) ---- */
  document.addEventListener("qt:visa-event", function (event) {
    var detail = event && event.detail;
    if (!detail || typeof detail.name !== "string") return;
    var allowed = ["visa_checker_start", "visa_checker_complete", "paywall_click"];
    if (allowed.indexOf(detail.name) === -1) return;
    var dest = typeof detail.destination === "string" ? detail.destination : "";
    try { window.va("event", { name: detail.name, data: { destination: dest } }); } catch (x) {}
    if (typeof window.gtag === "function") window.gtag("event", detail.name, { destination: dest });
    else if (window.dataLayer) window.dataLayer.push({ event: detail.name, destination: dest });
  });
})();
/* QuickTiny glass unify loader 2026-12-24: ensures glass layer on every page loading measurement */
(function(){try{if(window.__qtUnifyLoad)return;window.__qtUnifyLoad=1;
var l=document.createElement("link");l.rel="stylesheet";l.href="/assets/qt-unify.css?v=premiumdark-20261224c";document.head.appendChild(l);
var s=document.createElement("script");s.src="/assets/qt-unify.js?v=premiumdark-20261224c";s.defer=true;
document.body?document.body.appendChild(s):document.addEventListener("DOMContentLoaded",function(){document.body.appendChild(s)});
}catch(e){}})();

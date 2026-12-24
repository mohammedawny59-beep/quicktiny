/* QuickTiny shared UX layer — qt-ux.js  ?v=ux20261224
   20 principles/tips, progressive enhancement only. IIFE, every module guarded
   in try/catch: a failure here can never break site/calculators/measurement.
   Never calls preventDefault on any control (its own "more"
   button this file itself creates). RTL/LTR + reduced-motion aware. */
(function () {
  'use strict';
  if (window.__qtUxLoaded) return; // idempotent if a loader runs twice
  window.__qtUxLoaded = true;

  var doc = document;
  var root = doc.documentElement;
  var reduced = false;
  try {
    reduced = !!(window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  } catch (e) { /* keep false */ }
  var isRTL = function () {
    return (root.getAttribute('dir') || '').toLowerCase() === 'rtl' ||
      (doc.body && (doc.body.getAttribute('dir') || '').toLowerCase() === 'rtl');
  };
  var lang = function () {
    return (root.getAttribute('lang') || '').toLowerCase().indexOf('ar') === 0 || isRTL();
  };
  function guard(name, fn) {
    try { fn(); } catch (e) {
      if (window.console && console.debug) console.debug('[qt-ux]', name, e);
    }
  }
  function onReady(fn) {
    if (doc.readyState === 'loading') {
      doc.addEventListener('DOMContentLoaded', fn, { once: true });
    } else { fn(); }
  }
  var SUCCESS_RE = /(copy|save|share|calculate|calc|نسخ|حفظ|مشاركة|شارك|احسب|حساب)/i;
  function labelOf(el) {
    if (!el) return '';
    return [el.getAttribute && el.getAttribute('aria-label'),
      el.getAttribute && el.getAttribute('data-action'),
      el.id, el.className && String(el.className),
      el.textContent].join(' ');
  }
  function closestBtn(el) {
    return el && el.closest
      ? el.closest('button,[role="button"],input[type="submit"],input[type="button"],.btn,a.btn')
      : null;
  }

  /* ---------- 7. Frequency: first visit animated, repeats calmer ------- */
  guard('frequency', function () {
    var seen = null;
    try { seen = window.sessionStorage.getItem('qt-ux-visited'); } catch (e) {}
    root.setAttribute('data-qt-visit', seen ? 'repeat' : 'first');
    try { window.sessionStorage.setItem('qt-ux-visited', '1'); } catch (e) {}
    // Mark frequent actions so CSS keeps them instant (<=80ms).
    onReady(function () {
      doc.querySelectorAll('nav a,nav button').forEach(function (el) {
        el.classList.add('qt-frequent');
      });
    });
  });

  /* ---------- 1. Pulse-to-confirm + 10. instant pressed / optimistic --- */
  var liveRegion = null;
  function announce(msg) {
    guard('announce', function () {
      if (!liveRegion) {
        liveRegion = doc.createElement('span');
        liveRegion.className = 'qt-sr-only';
        liveRegion.setAttribute('aria-live', 'polite');
        doc.body.appendChild(liveRegion);
      }
      liveRegion.textContent = '';
      window.setTimeout(function () { liveRegion.textContent = msg; }, 30);
    });
  }
  function pulse(el, ok) {
    if (!el || !el.classList) return;
    guard('pulse', function () {
      el.classList.remove('qt-pulse', 'qt-pulse-ok');
      void el.offsetWidth; // restart the ring animation
      el.classList.add('qt-pulse');
      if (ok) el.classList.add('qt-pulse-ok');
      if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
      var old = el.querySelector(':scope > .qt-check-badge');
      if (old) old.remove();
      var badge = doc.createElement('span');
      badge.className = 'qt-check-badge';
      badge.setAttribute('aria-hidden', 'true');
      badge.textContent = '✓';
      el.appendChild(badge);
      window.setTimeout(function () {
        badge.remove();
        el.classList.remove('qt-pulse', 'qt-pulse-ok');
      }, reduced ? 700 : 950);
      announce(lang() ? 'تم' : 'Done');
    });
  }
  var lastActionBtn = null;
  guard('pulse-listeners', function () {
    // Instant pressed state (Doherty): same frame as pointerdown.
    doc.addEventListener('pointerdown', function (ev) {
      var btn = closestBtn(ev.target);
      if (!btn) return;
      btn.classList.add('qt-pressed');
      var clear = function () { btn.classList.remove('qt-pressed'); };
      window.addEventListener('pointerup', clear, { once: true });
      window.addEventListener('pointercancel', clear, { once: true });
    }, { passive: true });

    doc.addEventListener('click', function (ev) {
      var btn = closestBtn(ev.target);
      if (!btn || btn.classList.contains('qt-hick-more')) return;
      if (btn.hasAttribute('data-qt-live-suppress')) return; // tip 14 auto-click
      if (SUCCESS_RE.test(labelOf(btn))) {
        lastActionBtn = btn;
        optimisticResult(btn);           // principle 10 placeholder
        // Confirm after the page's own handler has had a tick to run.
        window.setTimeout(function () { pulse(btn, true); }, 60);
      }
    }, true); // capture: observe only, never block the page handler

    doc.addEventListener('submit', function (ev) {
      var form = ev.target;
      var btn = form.querySelector('[type="submit"],button:not([type="button"])');
      lastActionBtn = btn || lastActionBtn;
      optimisticResult(btn);
      if (btn) window.setTimeout(function () { pulse(btn, true); }, 60);
    }, true);

    // Result mutation = success signal even when no button matched.
    onReady(function () {
      if (!window.MutationObserver) return;
      var targets = doc.querySelectorAll(
        '[id*="result" i],[class*="result" i],[data-qt-result],output');
      var cooling = false;
      var mo = new MutationObserver(function () {
        targets.forEach(function (t) {
          t.classList.remove('qt-skeleton', 'qt-result-pending');
          t.removeAttribute('aria-busy');
        });
        if (cooling) return;
        cooling = true;
        window.setTimeout(function () { cooling = false; }, 600);
        if (lastActionBtn) pulse(lastActionBtn, true);
      });
      targets.forEach(function (t) {
        mo.observe(t, { childList: true, characterData: true, subtree: true });
      });
    });
  });

  /* Principle 10: immediate placeholder so feedback lands well under 400ms. */
  function optimisticResult(btn) {
    guard('optimistic', function () {
      var scope = (btn && btn.closest('form,section,main')) || doc;
      var result = scope.querySelector(
        '[id*="result" i],[class*="result" i],[data-qt-result],output');
      if (!result) return;
      result.setAttribute('aria-busy', 'true');
      if (!result.textContent.trim()) {
        result.classList.add('qt-skeleton');
        result.setAttribute('data-qt-placeholder', lang() ? 'جارٍ الحساب…' : 'Calculating…');
      } else {
        result.classList.add('qt-result-pending');
      }
      // Safety: never leave a skeleton/pending state stuck.
      window.setTimeout(function () {
        result.classList.remove('qt-skeleton', 'qt-result-pending');
        result.removeAttribute('aria-busy');
      }, 2500);
    });
  }

  /* ---------- 2. Expand same-element continuity ------------------------- */
  guard('continuity', function () {
    doc.addEventListener('pointerdown', function (ev) {
      var card = ev.target.closest &&
        ev.target.closest('.card,.tool-card,.tool-link,[data-qt-expand]');
      if (!card) return;
      var r = card.getBoundingClientRect();
      if (r.width && r.height) {
        card.style.setProperty('--qt-ox',
          (((ev.clientX - r.left) / r.width) * 100).toFixed(1) + '%');
        card.style.setProperty('--qt-oy',
          (((ev.clientY - r.top) / r.height) * 100).toFixed(1) + '%');
      }
    }, { passive: true });
    doc.addEventListener('click', function (ev) {
      if (ev.defaultPrevented || ev.metaKey || ev.ctrlKey ||
          ev.shiftKey || ev.altKey || ev.button) return;
      var link = ev.target.closest && ev.target.closest('a[href]');
      var card = ev.target.closest &&
        ev.target.closest('.card,.tool-card,.tool-link,[data-qt-expand]');
      if (!card) return;
      card.classList.add('qt-expanding');
      window.setTimeout(function () { card.classList.remove('qt-expanding'); }, 420);
      if (!link || reduced) return;
      // Progressive: name the card so the cross-document view transition
      // (CSS @view-transition) morphs this element into the next page.
      // Navigation itself is left completely alone.
      try {
        var url = new URL(link.href, window.location.href);
        if (url.origin === window.location.origin && !link.target &&
            !link.hasAttribute('download')) {
          card.style.viewTransitionName = 'qt-hero-card';
        }
      } catch (e) { /* malformed href: do nothing */ }
    }, true);
  });

  /* ---------- 3. Crossfade icons with blur (day/night + state icons) ---- */
  guard('icon-crossfade', function () {
    doc.addEventListener('click', function (ev) {
      var toggle = ev.target.closest && ev.target.closest(
        '.theme-toggle,[data-qt-theme-toggle],[data-action="theme"],' +
        '[aria-label*="theme" i],[aria-label*="dark" i],[aria-label*="الوضع"]');
      if (!toggle || reduced) return;
      var icon = toggle.querySelector('svg,img,.qt-state-icon') || toggle;
      icon.classList.add('qt-icon-blur-out');
      window.setTimeout(function () {
        icon.classList.remove('qt-icon-blur-out');
        icon.classList.add('qt-icon-blur-in');
        window.setTimeout(function () {
          icon.classList.remove('qt-icon-blur-in');
        }, 260);
      }, 150); // page swaps the glyph/theme meanwhile; we only blur-crossfade
    }, true);
  });

  /* ---------- 4. Rubber-band overscroll feedback ------------------------ */
  guard('rubber-band', function () {
    if (reduced) return;
    onReady(function () {
      var surface = doc.querySelector('main') || doc.body;
      if (!surface) return;
      surface.classList.add('qt-overscroll-surface');
      var offset = 0, raf = null, releaseTimer = null;
      function render() {
        raf = null;
        root.style.setProperty('--qt-overscroll', offset.toFixed(1) + 'px');
      }
      function pull(delta) {
        // Diminishing resistance: the further you pull, the less it moves.
        offset = Math.max(-28, Math.min(28, offset + delta * 0.35));
        surface.classList.remove('qt-rubber-release');
        surface.classList.add('qt-rubbering');
        if (!raf) raf = window.requestAnimationFrame(render);
        window.clearTimeout(releaseTimer);
        releaseTimer = window.setTimeout(release, 90);
      }
      function release() {
        if (!surface.classList.contains('qt-rubbering')) return;
        offset = 0;
        surface.classList.add('qt-rubber-release');
        root.style.setProperty('--qt-overscroll', '0px');
        window.setTimeout(function () {
          surface.classList.remove('qt-rubbering', 'qt-rubber-release');
        }, 400);
      }
      function atTop() { return window.scrollY <= 0; }
      function atBottom() {
        return window.innerHeight + window.scrollY >=
          doc.documentElement.scrollHeight - 1;
      }
      var lastTouchY = null;
      doc.addEventListener('touchstart', function (ev) {
        lastTouchY = ev.touches[0] ? ev.touches[0].clientY : null;
      }, { passive: true });
      doc.addEventListener('touchmove', function (ev) {
        if (lastTouchY === null || !ev.touches[0]) return;
        var dy = ev.touches[0].clientY - lastTouchY;
        lastTouchY = ev.touches[0].clientY;
        if ((atTop() && dy > 0) || (atBottom() && dy < 0)) pull(dy);
      }, { passive: true });
      doc.addEventListener('touchend', release, { passive: true });
      doc.addEventListener('wheel', function (ev) {
        if ((atTop() && ev.deltaY < 0) || (atBottom() && ev.deltaY > 0)) {
          pull(-ev.deltaY * 0.4);
        }
      }, { passive: true });
    });
  });

  /* ---------- 5. Masked reveals on scroll into view --------------------- */
  guard('masked-reveals', function () {
    onReady(function () {
      var els = doc.querySelectorAll(
        '.card,.tool-card,section > h2,section > h3,[data-qt-reveal]');
      var list = Array.prototype.slice.call(els, 0, 120);
      if (reduced || !window.IntersectionObserver) {
        list.forEach(function (el) { el.classList.add('qt-inview'); });
        return;
      }
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            var el = entry.target;
            el.classList.add('qt-inview');
            io.unobserve(el);
            window.setTimeout(function () {
              el.classList.remove('qt-ux-reveal', 'qt-inview');
              el.style.removeProperty('--qt-reveal-delay');
            }, 750);
          }
        });
      }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
      list.forEach(function (el, i) {
        if (el.classList.contains('qt-ux-reveal')) return;
        el.style.setProperty('--qt-reveal-delay', ((i % 4) * 60) + 'ms');
        el.classList.add('qt-ux-reveal');
        io.observe(el);
      });
      // Safety net: nothing may stay masked if IO misbehaves.
      window.setTimeout(function () {
        list.forEach(function (el) {
          var r = el.getBoundingClientRect();
          if (r.top < window.innerHeight) el.classList.add('qt-inview');
        });
      }, 2500);
    });
  });

  /* ---------- 6. Stage focus: dim + blur background --------------------- */
  guard('stage-focus', function () {
    onReady(function () {
      var backdrop = doc.createElement('div');
      backdrop.className = 'qt-stage-backdrop';
      backdrop.setAttribute('aria-hidden', 'true');
      doc.body.appendChild(backdrop);
      var staged = null;
      function stage(el) {
        if (staged === el) return;
        unstage();
        staged = el;
        if (getComputedStyle(el).position === 'static') {
          el.style.position = 'relative';
          el.setAttribute('data-qt-staged-pos', '1');
        }
        el.classList.add('qt-staged-el');
        root.classList.add('qt-staged');
      }
      function unstage() {
        if (staged) {
          staged.classList.remove('qt-staged-el');
          if (staged.hasAttribute('data-qt-staged-pos')) {
            staged.style.position = '';
            staged.removeAttribute('data-qt-staged-pos');
          }
        }
        staged = null;
        root.classList.remove('qt-staged');
      }
      var STAGE_SEL = '' +
        '[data-qt-palette],.command-palette,[role="dialog"],.modal.open,.modal[open]';
      doc.addEventListener('focusin', function (ev) {
        var el = ev.target.closest && ev.target.closest(STAGE_SEL);
        if (el) stage(el.closest('[role="dialog"],.modal,.command-palette,' +
          '[data-qt-palette],form,[role="search"]') || el);
      });
      doc.addEventListener('focusout', function () {
        window.setTimeout(function () {
          if (!staged) return;
          if (!staged.contains(doc.activeElement)) unstage();
        }, 60);
      });
      doc.addEventListener('keydown', function (ev) {
        if (ev.key === 'Escape') unstage();
      });
      backdrop.addEventListener('click', function () {
        // Ask the page to close its own UI; never force-close unknown modals.
        doc.dispatchEvent(new KeyboardEvent('keydown',
          { key: 'Escape', bubbles: true }));
        if (doc.activeElement && doc.activeElement.blur) doc.activeElement.blur();
        unstage();
      });
      // Modals/palettes opened programmatically (class/attr change).
      if (window.MutationObserver) {
        var mo = new MutationObserver(function () {
          var open = doc.querySelector(
            '.modal.open,.modal[open],[role="dialog"][aria-hidden="false"],' +
            '.command-palette.open,[data-qt-palette].open');
          if (open) stage(open); else if (staged &&
              staged.matches && staged.matches('.modal,[role="dialog"],' +
              '.command-palette,[data-qt-palette]')) unstage();
        });
        mo.observe(doc.body, { attributes: true, subtree: true,
          attributeFilter: ['class', 'open', 'aria-hidden'] });
      }
    });
  });

  /* ---------- 8. Fitts: mark one primary CTA per form/main -------------- */
  guard('fitts', function () {
    onReady(function () {
      var scopes = doc.querySelectorAll('form');
      if (!scopes.length) scopes = doc.querySelectorAll('main');
      scopes.forEach(function (scope) {
        if (scope.querySelector('.qt-primary-cta')) return;
        var cta = scope.querySelector(
          '.btn-primary,[type="submit"],button[data-action="calculate"]');
        if (cta) cta.classList.add('qt-primary-cta');
      });
    });
  });

  /* ---------- 9. Hick: max 6 chips visible, then a "more" expander ------ */
  guard('hick', function () {
    onReady(function () {
      var MAX = 6;
      var containers = doc.querySelectorAll(
        '.chips,.category-chips,.filters,.chip-row,[data-qt-chips]');
      containers.forEach(function (box) {
        if (box.hasAttribute('data-qt-no-hick') ||
            box.querySelector(':scope > .qt-hick-more')) return;
        var items = Array.prototype.filter.call(box.children, function (el) {
          return el.matches('a,button,.chip,.category-chip,[role="button"]');
        });
        if (items.length <= MAX) return;
        var extra = items.slice(MAX);
        // Keep an active/selected chip visible even if it sits past the cut.
        extra = extra.filter(function (el) {
          return !el.classList.contains('active') &&
            el.getAttribute('aria-selected') !== 'true' &&
            el.getAttribute('aria-current') !== 'page';
        });
        if (!extra.length) return;
        extra.forEach(function (el) { el.classList.add('qt-hick-hidden'); });
        var more = doc.createElement('button');
        more.type = 'button';
        more.className = 'qt-hick-more';
        more.setAttribute('aria-expanded', 'false');
        var moreLabel = lang() ? 'المزيد +' : 'More +';
        var lessLabel = lang() ? 'أقل −' : 'Less −';
        more.textContent = moreLabel + ' (' + extra.length + ')';
        more.addEventListener('click', function () {
          var open = more.getAttribute('aria-expanded') === 'true';
          extra.forEach(function (el) {
            el.classList.toggle('qt-hick-hidden', open);
          });
          more.setAttribute('aria-expanded', String(!open));
          more.textContent = open
            ? moreLabel + ' (' + extra.length + ')' : lessLabel;
        });
        box.appendChild(more);
      });
    });
  });

  /* =====================================================================
     Second 10 UX tips (11-20). Same rules: guarded, observe/enhance
     only, never preventDefault on a page control (only buttons this
     file itself creates get their own handlers).
     ===================================================================== */
  function storeGet(k, d) {
    try {
      var v = JSON.parse(window.localStorage.getItem(k) || 'null');
      return v == null ? d : v;
    } catch (e) { return d; }
  }
  function storeSet(k, v) {
    try { window.localStorage.setItem(k, JSON.stringify(v)); } catch (e) {}
  }
  function debounce(fn, ms) {
    var t = null;
    return function () {
      var args = arguments, self = this;
      window.clearTimeout(t);
      t = window.setTimeout(function () { fn.apply(self, args); }, ms);
    };
  }
  var RESULT_SEL = '[data-result-rows],[id*="result" i],' +
    '[class*="result" i],output';
  function fieldHay(el) {
    var lab = '';
    try {
      if (el.id) {
        var l = doc.querySelector('label[for="' + el.id + '"]');
        if (l) lab = l.textContent;
      }
      if (!lab && el.closest) {
        var w = el.closest('label');
        if (w) lab = w.textContent;
      }
    } catch (e) {}
    return [el.name, el.id, el.getAttribute && el.getAttribute('placeholder'),
      el.getAttribute && el.getAttribute('aria-label'), lab].join(' ');
  }

  /* ---------- 12. One primary button per screen ----------------------- */
  var primaryEl = null;
  function findPrimaries() {
    var scope = doc.querySelector('main') || doc.body;
    if (!scope) return [];
    var els = Array.prototype.slice.call(scope.querySelectorAll(
      '.btn-primary,.qt-primary-cta,[data-qt-primary],' +
      'form [type="submit"],a[href*="payhip.com"],.guide-cta,.cta:not(.alt)'));
    els = els.filter(function (el, i) {
      if (els.indexOf(el) !== i) return false;
      if (el.closest && el.closest('nav,header,footer,.qt-sticky-bar,' +
        '.qt-sticky-result,[role="search"]')) return false;
      var form = el.closest && el.closest('form');
      if (form && form.querySelector('input[type="search"]')) return false;
      var r = el.getBoundingClientRect();
      return r.width > 0 && r.height > 0;
    });
    function score(el) {
      var t = labelOf(el);
      var form = el.closest && el.closest('form');
      if (form && form.hasAttribute('data-calculator')) return 0;
      if (/calculate|calc|احسب|حساب/i.test(t) ||
          (form && el.getAttribute('type') === 'submit')) return 1;
      if (/payhip|buy|اشتر|شراء/i.test(t + ' ' + (el.href || ''))) return 2;
      if (el.classList.contains('btn-primary') ||
          el.classList.contains('qt-primary-cta')) return 3;
      return 4;
    }
    return els.map(function (el, i) { return { el: el, s: score(el), i: i }; })
      .sort(function (a, b) { return a.s - b.s || a.i - b.i; })
      .map(function (x) { return x.el; });
  }
  guard('one-primary', function () {
    onReady(function () {
      var list = findPrimaries();
      if (!list.length) return;
      primaryEl = list[0];
      primaryEl.classList.add('qt-primary-cta');
      primaryEl.classList.remove('qt-demoted');
      list.slice(1).forEach(function (el) {
        el.classList.add('qt-demoted'); // visual only; handler untouched
        if (getComputedStyle(el).position === 'sticky') {
          el.classList.add('qt-demoted-static');
        }
        el.setAttribute('data-qt-demoted', '1');
      });
    });
  });

  /* ---------- 13. Total price upfront --------------------------------- */
  function pricePill(short) {
    var s = doc.createElement('span');
    s.className = 'qt-price-pill';
    s.textContent = short
      ? (lang() ? '$4.99 الإجمالي' : '$4.99 total')
      : (lang() ? '$4.99 الإجمالي · مرة واحدة · بدون اشتراك'
                : '$4.99 total · one-time · no subscription');
    return s;
  }
  guard('total-price', function () {
    function run() {
      var targets = doc.querySelectorAll(
        'a[href*="payhip.com"],.pro-tag,.badge,.price,.price-once');
      targets.forEach(function (el) {
        if (el.hasAttribute('data-qt-price')) return;
        var near = el.closest && el.closest('section,article,div,li');
        var nearText = near ? near.textContent : el.textContent;
        var isPayhip = el.tagName === 'A' &&
          /payhip\.com/.test(el.getAttribute('href') || '');
        // Never label a different product (e.g. the $29 HR pack) $4.99.
        if (!/4\.99/.test(nearText) &&
            (!isPayhip || /\$\s?29|29\s?\$|HR pack|حزمة/i.test(nearText))) return;
        el.setAttribute('data-qt-price', '1');
        if (el.classList.contains('pro-tag') &&
            el.closest && el.closest('a.related-pro')) {
          // Related rows stay compact: total goes to title/aria only.
          var a = el.closest('a');
          if (!a.title) a.title = pricePill(false).textContent;
          return;
        }
        if (el.matches('.pro-tag,.badge,.price,.price-once')) {
          el.insertAdjacentElement('afterend', pricePill(false));
        } else if (!el.querySelector('.qt-price-pill')) {
          el.appendChild(pricePill(false));
        }
      });
    }
    onReady(run);
    window.setTimeout(run, 900); // late-injected CTAs; data-attr dedupes
  });

  /* ---------- 11. Sticky action bar (mobile, above bottom nav) -------- */
  guard('sticky-bar', function () {
    onReady(function () {
      window.setTimeout(function () {
        if (!window.matchMedia ||
            !window.matchMedia('(max-width: 720px)').matches) return;
        if (doc.querySelector('.qt-sticky-bar')) return;
        var primary = primaryEl || findPrimaries()[0];
        if (!primary) return;
        var isBuy = /payhip|buy|اشتر|شراء/i.test(
          labelOf(primary) + ' ' + (primary.href || ''));
        var stickyResult = doc.querySelector('.qt-sticky-result');
        // Live calculators already get a sticky result bar; a second
        // calculate bar would just stack. Buy CTAs still get one, above it.
        if (stickyResult && !isBuy) return;
        var navH = 0;
        var nav = doc.querySelector(
          '.bottom-nav,.tab-bar,.mobile-nav,[data-qt-bottom-nav]');
        if (nav && getComputedStyle(nav).position === 'fixed') {
          navH = nav.getBoundingClientRect().height;
        }
        if (stickyResult) {
          navH = Math.max(navH, stickyResult.getBoundingClientRect().height + 8);
        }
        var bar = doc.createElement('div');
        bar.className = 'qt-sticky-bar';
        bar.setAttribute('role', 'region');
        bar.setAttribute('aria-label', lang() ? 'الإجراء الرئيسي' : 'Primary action');
        bar.style.setProperty('--qt-nav-h', navH + 'px');
        var btn = doc.createElement('button');
        btn.type = 'button';
        btn.className = 'qt-sticky-bar-btn';
        var clone = primary.cloneNode(true);
        clone.querySelectorAll('.qt-price-pill,.qt-check-badge')
          .forEach(function (n) { n.remove(); });
        btn.textContent = (clone.textContent || '').replace(/\s+/g, ' ')
          .trim() || (lang() ? 'ابدأ' : 'Start');
        btn.addEventListener('click', function () { primary.click(); });
        bar.appendChild(btn);
        if (isBuy || /4\.99/.test(primary.textContent)) {
          bar.appendChild(pricePill(true));
        }
        doc.body.appendChild(bar);
        function setShow(show) {
          if (root.classList.contains('qt-staged')) show = false;
          bar.classList.toggle('qt-show', !!show);
          doc.body.classList.toggle('qt-has-sticky-bar', !!show);
        }
        if (window.IntersectionObserver) {
          new IntersectionObserver(function (es) {
            setShow(!es[0].isIntersecting);
          }).observe(primary);
        } else { setShow(true); }
        if (window.MutationObserver) {
          new MutationObserver(function () {
            if (root.classList.contains('qt-staged')) setShow(false);
          }).observe(root, { attributes: true, attributeFilter: ['class'] });
        }
      }, 350);
    });
  });

  /* ---------- 14. Live preview: input updates result ------------------ */
  guard('live-preview', function () {
    var pending = null, lastClick = 0;
    function pulseResult(result) {
      if (!result || reduced) return;
      result.classList.remove('qt-preview-pulse');
      void result.offsetWidth;
      result.classList.add('qt-preview-pulse');
      window.setTimeout(function () {
        result.classList.remove('qt-preview-pulse');
      }, 500);
    }
    function onField(ev) {
      if (ev.isTrusted === false) return; // our own synthetic events
      var field = ev.target;
      if (!field || !field.matches ||
          !field.matches('input,select,textarea')) return;
      if (/^(search|file|password|hidden|submit|button)$/.test(field.type || '')) return;
      var scope = (field.closest && field.closest('form,main,section')) || doc;
      var result = scope.querySelector(RESULT_SEL) ||
        doc.querySelector(RESULT_SEL);
      if (!result) return;
      result.setAttribute('data-qt-live', '1');
      if (pending) { pending.field = field; return; }
      pending = { field: field, before: result.textContent };
      window.setTimeout(function () {
        var p = pending; pending = null;
        if (!p) return;
        if (result.textContent !== p.before) { pulseResult(result); return; }
        // Page did not react to the native event: re-fire input/change
        // on the field (bubbling) so form-level listeners run.
        ['input', 'change'].forEach(function (type) {
          p.field.dispatchEvent(new Event(type, { bubbles: true }));
        });
        window.setTimeout(function () {
          if (result.textContent !== p.before) { pulseResult(result); return; }
          // Last resort, calculate-only buttons (never buy/download/
          // process actions), throttled, pulse/announce suppressed.
          var form = p.field.closest && p.field.closest('form');
          if (!form || (form.checkValidity && !form.checkValidity())) return;
          var btn = Array.prototype.filter.call(
            form.querySelectorAll('button[type="button"]'), function (b) {
              return /calculate|calc|احسب|حساب/i.test(labelOf(b));
            })[0];
          if (!btn || Date.now() - lastClick < 900) return;
          lastClick = Date.now();
          btn.setAttribute('data-qt-live-suppress', '1');
          btn.click();
          window.setTimeout(function () {
            btn.removeAttribute('data-qt-live-suppress');
            pulseResult(result);
          }, 60);
        }, 200);
      }, 200);
    }
    doc.addEventListener('input', onField);
    doc.addEventListener('change', onField);
  });

  /* ---------- 15. Forgiving search: fuzzy + AR/EN synonyms ------------ */
  function qtNorm2(s) {
    return String(s || '').toLowerCase()
      .replace(/[ً-ٰٟ]/g, '')
      .replace(/[أإآٱ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي')
      .replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').replace(/ـ/g, '')
      .replace(/[٠-٩]/g, function (d) {
        return '0123456789'[d.charCodeAt(0) - 1632];
      })
      .replace(/[^a-z0-9؀-ۿ]+/g, ' ').trim();
  }
  var SYNONYMS = [
    ['مخالصه', 'مكافاه نهايه الخدمه', 'نهايه الخدمه', 'end of service', 'gratuity'],
    ['راتب', 'salary', 'wage', 'pay', 'اجر', 'مرتب'],
    ['فيزا', 'visa', 'تاشيره'],
    ['اعلان', 'ad', 'ads', 'advertising', 'cpm', 'cpc', 'تسويق', 'marketing'],
    ['قرض', 'loan', 'تمويل', 'finance', 'قسط', 'instalment', 'installment'],
    ['زكاه', 'zakat'], ['ضريبه', 'vat', 'tax', 'قيمه مضافه'],
    ['عمله', 'currency', 'exchange', 'تحويل عملات', 'صرف'],
    ['صوره', 'image', 'photo', 'ضغط صور', 'compress'],
    ['اجازه', 'leave', 'vacation', 'عطله'],
    ['اضافي', 'overtime', 'عمل اضافي'],
    ['ذهب', 'gold'], ['خصم', 'discount', 'تخفيض'],
    ['رهن', 'mortgage', 'عقار'], ['سياره', 'car', 'vehicle'],
    ['فاتوره', 'invoice'], ['ربح', 'profit', 'margin', 'هامش'],
    ['يوتيوب', 'youtube'], ['كلمه مرور', 'password'],
    ['تأمينات', 'gosi', 'social insurance', 'تقاعد'],
    ['استقاله', 'resign', 'resignation'], ['فصل', 'termination'],
    ['شحن', 'shipping', 'delivery'], ['متجر', 'store', 'shop', 'ecommerce']
  ].map(function (g) { return g.map(qtNorm2); });
  function expandQuery(q) {
    var nq = qtNorm2(q), terms = {};
    if (!nq) return [];
    terms[nq] = 1;
    nq.split(' ').forEach(function (tok) { if (tok) terms[tok] = 1; });
    SYNONYMS.forEach(function (group) {
      var hit = group.some(function (t) {
        return nq.indexOf(t) !== -1 || (nq.length > 2 && t.indexOf(nq) !== -1);
      });
      if (hit) group.forEach(function (t) { terms[t] = 1; });
    });
    return Object.keys(terms).filter(Boolean);
  }
  function lev(a, b) {
    if (Math.abs(a.length - b.length) > 2) return 99;
    var prev = [], i, j;
    for (j = 0; j <= b.length; j++) prev[j] = j;
    for (i = 1; i <= a.length; i++) {
      var cur = [i];
      for (j = 1; j <= b.length; j++) {
        cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1,
          prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      }
      prev = cur;
    }
    return prev[b.length];
  }
  function fuzzyMatch(text, q) {
    var nt = qtNorm2(text);
    if (!qtNorm2(q)) return true;
    var terms = expandQuery(q);
    for (var i = 0; i < terms.length; i++) {
      if (nt.indexOf(terms[i]) !== -1) return true;
    }
    var words = nt.split(' ');
    return qtNorm2(q).split(' ').some(function (tok) {
      if (tok.length < 4) return false;
      var maxD = tok.length >= 7 ? 2 : 1;
      return words.some(function (w) {
        return w.indexOf(tok.slice(0, 4)) === 0 || lev(w, tok) <= maxD;
      });
    });
  }
  window.__qtUxSearch = { norm: qtNorm2, expand: expandQuery, match: fuzzyMatch };
  guard('forgiving-search', function () {
    function applySearch(input) {
      var cards = Array.prototype.slice.call(
        doc.querySelectorAll('.tool-card'));
      if (!cards.length) return;
      var q = input.value || '';
      // Existing page filter (calculators*.js) already hid non-matches:
      // we only rescue extra fuzzy/synonym matches, never hide its hits.
      var superset = !!window.qtRefreshToolsSearch ||
        input.id === 'qtToolSearch';
      var activeChip = doc.querySelector(
        '#qtChips [aria-pressed="true"],.qt-chips [aria-pressed="true"]');
      var chipText = activeChip ? activeChip.textContent.trim() : '';
      var rescued = 0, shown = 0;
      cards.forEach(function (card) {
        var link = card.querySelector('a[href]');
        var hay = card.textContent + ' ' +
          (link ? link.getAttribute('href').replace(/[-/]/g, ' ') : '');
        var match = !q.trim() || fuzzyMatch(hay, q);
        if (match && card.style.display === 'none' && q.trim()) {
          var sec = card.closest && card.closest('section');
          var secTitle = sec && sec.querySelector('h2')
            ? sec.querySelector('h2').textContent.trim() : '';
          var chipOk = !chipText || /^(all|الكل)/i.test(chipText) ||
            secTitle === chipText ||
            (/fav|مفضل/i.test(chipText) && card.dataset.qtFav === '1');
          if (chipOk) { card.style.display = ''; rescued++; }
        } else if (!match && !superset) {
          card.style.display = 'none';
        } else if (match && !superset) {
          card.style.display = '';
        }
        if (card.style.display !== 'none') shown++;
      });
      doc.querySelectorAll('main section').forEach(function (sec) {
        if (!sec.querySelector('.tool-card')) return;
        var any = Array.prototype.some.call(
          sec.querySelectorAll('.tool-card'), function (c) {
            return c.style.display !== 'none';
          });
        if (any && sec.style.display === 'none') sec.style.display = '';
        if (!any && !superset && q.trim()) sec.style.display = 'none';
        if (!q.trim() && !superset) sec.style.display = '';
      });
      var status = doc.getElementById('qtSearchStatus');
      if (status && q.trim()) {
        status.textContent = lang()
          ? 'عرض ' + shown + ' أداة' : 'Showing ' + shown + ' tools';
      }
      var hint = input.parentNode &&
        input.parentNode.querySelector(':scope > .qt-search-hint');
      if (!hint && input.parentNode) {
        hint = doc.createElement('p');
        hint.className = 'qt-search-hint';
        hint.setAttribute('aria-live', 'polite');
        input.insertAdjacentElement('afterend', hint);
      }
      if (hint) {
        hint.textContent = !q.trim() ? ''
          : shown === 0
            ? (lang() ? 'لا نتائج — جرّب «راتب» أو «مخالصة» أو «فيزا»'
                      : 'No matches — try “salary”, “end of service” or “visa”')
            : rescued
              ? (lang() ? 'أضفنا نتائج قريبة من بحثك' : 'Close matches included')
              : '';
      }
    }
    doc.addEventListener('input', function (ev) {
      var el = ev.target;
      if (!el || !el.matches) return;
      if (!el.matches('input[type="search"],#qtToolSearch,[data-qt-search]') &&
          !/search|ابحث|بحث/i.test(fieldHay(el))) return;
      if (el.type && el.type !== 'search' && el.type !== 'text') return;
      // Let the page's own filter run first, then rescue fuzzy matches.
      window.setTimeout(function () { applySearch(el); }, 0);
    });
  });

  /* ---------- 16. Icons need labels ------------------------------------ */
  guard('icon-labels', function () {
    var MAP = [
      [/theme|dark|light|الوضع|ليلي/i, 'الوضع', 'Theme'],
      [/search|بحث/i, 'بحث', 'Search'],
      [/menu|قائمه|قائمة/i, 'القائمة', 'Menu'],
      [/close|اغلاق|إغلاق/i, 'إغلاق', 'Close'],
      [/home|الرئيسيه|الرئيسية/i, 'الرئيسية', 'Home'],
      [/share|مشاركه|مشاركة|شارك/i, 'مشاركة', 'Share'],
      [/copy|نسخ/i, 'نسخ', 'Copy'],
      [/fav|star|مفضله|المفضلة/i, 'المفضلة', 'Favorites'],
      [/english|العربيه|العربية|lang/i, 'اللغة', 'Language'],
      [/back|رجوع/i, 'رجوع', 'Back'],
      [/download|تنزيل|تحميل/i, 'تنزيل', 'Download'],
      [/setting|اعدادات|الإعدادات/i, 'الإعدادات', 'Settings'],
      [/account|user|حساب/i, 'حسابي', 'Account'],
      [/tool|ادوات|الأدوات/i, 'الأدوات', 'Tools']
    ];
    function run() {
      doc.querySelectorAll('button,a,[role="button"]').forEach(function (el) {
        if (el.hasAttribute('data-qt-icon-labelled')) return;
        var clone = el.cloneNode(true);
        clone.querySelectorAll('svg,img,.qt-check-badge,.qt-price-pill')
          .forEach(function (n) { n.remove(); });
        var text = (clone.textContent || '').trim();
        if (/[\p{L}\p{N}]/u.test(text)) return; // already has a label
        if (!el.querySelector('svg,img') && !text) return;
        var hay = labelOf(el) + ' ' + (el.getAttribute('href') || '') +
          ' ' + (el.title || '');
        var short = null;
        for (var i = 0; i < MAP.length; i++) {
          if (MAP[i][0].test(hay)) {
            short = lang() ? MAP[i][1] : MAP[i][2]; break;
          }
        }
        var slug = (el.getAttribute('href') || '').split(/[?#]/)[0]
          .replace(/\/$/, '').split('/').pop() || '';
        var label = el.getAttribute('aria-label') || el.title || short ||
          (slug && slug.length > 2
            ? slug.replace(/[-_]/g, ' ') : (lang() ? 'زر' : 'Button'));
        if (!el.getAttribute('aria-label')) el.setAttribute('aria-label', label);
        if (!el.title) el.title = label;
        el.setAttribute('data-qt-icon-labelled', '1');
        var inNav = el.closest && el.closest(
          'nav,header,footer,.qt-topnav,.bottom-nav,.tab-bar');
        var visible = short || (label.length <= 14 ? label : null);
        if (inNav && visible && !el.querySelector('.qt-icon-label')) {
          var s = doc.createElement('span');
          s.className = 'qt-icon-label';
          s.textContent = visible;
          el.appendChild(s);
          el.classList.add('qt-icon-labelled');
        }
      });
    }
    onReady(run);
    window.setTimeout(run, 900); // fav/share buttons injected late
  });

  /* ---------- 17. Inline validation ------------------------------------ */
  guard('inline-validation', function () {
    var seq = 0;
    function message(field) {
      var v = field.validity || {};
      var ar = lang();
      if (v.valueMissing) return ar ? 'هذا الحقل مطلوب' : 'This field is required';
      if (v.typeMismatch && field.type === 'email') {
        return ar ? 'أدخل بريداً إلكترونياً صحيحاً' : 'Enter a valid email address';
      }
      if (v.badInput || (field.type === 'number' && field.value &&
          isNaN(Number(field.value.replace(/[٠-٩]/g, function (d) {
            return '0123456789'[d.charCodeAt(0) - 1632];
          }))))) {
        return ar ? 'أدخل رقماً صحيحاً' : 'Enter a valid number';
      }
      if (v.rangeUnderflow) {
        return ar ? 'القيمة يجب أن تكون ' + field.min + ' على الأقل'
                  : 'Must be at least ' + field.min;
      }
      if (v.rangeOverflow) {
        return ar ? 'القيمة يجب أن تكون ' + field.max + ' كحد أقصى'
                  : 'Must be at most ' + field.max;
      }
      if (v.stepMismatch) return ar ? 'أدخل قيمة بخطوة صحيحة' : 'Enter a value in the allowed step';
      if (v.patternMismatch || v.typeMismatch) {
        return ar ? 'تحقق من صيغة القيمة' : 'Check the format of this value';
      }
      if (v.tooShort) return ar ? 'القيمة قصيرة جداً' : 'This value is too short';
      return '';
    }
    function arabicDigitsOk(field) {
      if (field.type !== 'number' || !/[٠-٩]/.test(field.value || '')) return false;
      var n = Number(field.value.replace(/[٠-٩]/g, function (d) {
        return '0123456789'[d.charCodeAt(0) - 1632];
      }));
      if (!isFinite(n)) return false;
      if (field.min !== '' && n < Number(field.min)) return false;
      if (field.max !== '' && n > Number(field.max)) return false;
      return true;
    }
    function validate(field, show) {
      if (!field.matches || !field.matches('input,select,textarea')) return;
      if (/^(search|hidden|file|checkbox|radio|submit|button)$/
          .test(field.type || '')) return;
      var err = field.nextElementSibling;
      if (!err || !err.classList.contains('qt-field-error')) {
        err = doc.createElement('span');
        err.className = 'qt-field-error';
        err.id = 'qt-err-' + (++seq);
        field.insertAdjacentElement('afterend', err);
        var described = field.getAttribute('aria-describedby');
        field.setAttribute('aria-describedby',
          described ? described + ' ' + err.id : err.id);
      }
      var msg = arabicDigitsOk(field) ? '' : message(field);
      if (msg && show) {
        err.textContent = msg;
        field.classList.add('qt-invalid');
        field.classList.remove('qt-valid');
        field.setAttribute('aria-invalid', 'true');
      } else if (!msg) {
        err.textContent = '';
        field.classList.remove('qt-invalid');
        field.removeAttribute('aria-invalid');
        if (field.value && field.hasAttribute('data-qt-touched')) {
          field.classList.add('qt-valid');
        }
      }
    }
    doc.addEventListener('focusout', function (ev) {
      if (ev.target && ev.target.matches &&
          ev.target.matches('input,select,textarea')) {
        ev.target.setAttribute('data-qt-touched', '1');
        validate(ev.target, true);
      }
    });
    ['input', 'change'].forEach(function (type) {
      doc.addEventListener(type, function (ev) {
        var f = ev.target;
        if (f && f.hasAttribute && f.hasAttribute('data-qt-touched')) {
          validate(f, true); // live fix/clear after first blur
        }
      });
    });
  });

  /* ---------- 18. Autocomplete inputs + datalists ---------------------- */
  guard('autocomplete', function () {
    function ensureList(id, options) {
      if (doc.getElementById(id)) return id;
      var dl = doc.createElement('datalist');
      dl.id = id;
      options.forEach(function (o) {
        var opt = doc.createElement('option');
        opt.value = o;
        dl.appendChild(opt);
      });
      doc.body.appendChild(dl);
      return id;
    }
    onReady(function () {
      var toolNames = [];
      doc.querySelectorAll('.tool-card h2 a,.tool-card h3 a')
        .forEach(function (a) {
          var t = a.textContent.trim();
          if (t && toolNames.indexOf(t) === -1) toolNames.push(t);
        });
      var lists = {
        country: function () {
          return ensureList('qt-ux-dl-country', [
            'السعودية', 'Saudi Arabia', 'الكويت', 'Kuwait', 'الإمارات',
            'United Arab Emirates', 'قطر', 'Qatar', 'البحرين', 'Bahrain',
            'عمان', 'Oman', 'الأردن', 'Jordan', 'مصر', 'Egypt']);
        },
        currency: function () {
          return ensureList('qt-ux-dl-currency', [
            'KWD', 'SAR', 'AED', 'QAR', 'BHD', 'OMR', 'USD', 'EUR',
            'دينار كويتي', 'ريال سعودي', 'درهم إماراتي', 'ريال قطري']);
        },
        tools: function () {
          return toolNames.length
            ? ensureList('qt-ux-dl-tools', toolNames.slice(0, 80)) : null;
        }
      };
      doc.querySelectorAll('input').forEach(function (field) {
        if (/^(hidden|password|file|checkbox|radio|submit|button)$/
            .test(field.type || '')) return;
        var hay = fieldHay(field);
        var token = null, list = null;
        if (/email|بريد/i.test(hay) || field.type === 'email') token = 'email';
        else if (/phone|tel|جوال|هاتف|موبايل/i.test(hay) || field.type === 'tel') token = 'tel';
        else if (/country|دوله|دولة|بلد/i.test(hay)) {
          token = 'country-name'; list = 'country';
        } else if (/currency|عمله|عملة/i.test(hay)) {
          token = 'transaction-currency'; list = 'currency';
        } else if (/city|مدينه|مدينة/i.test(hay)) token = 'address-level2';
        else if (/company|organization|شركه|شركة/i.test(hay)) token = 'organization';
        else if (/username|اسم المستخدم/i.test(hay)) token = 'username';
        else if (/search|ابحث|بحث|tool|أداة|اداة/i.test(hay) ||
                 field.type === 'search') list = 'tools';
        else if (/(^|\s)name(\s|$)|الاسم/i.test(hay)) token = 'name';
        var existing = field.getAttribute('autocomplete');
        if (token && (!existing || existing === 'off')) {
          field.setAttribute('autocomplete', token);
        }
        if (list && (field.type === 'text' || field.type === 'search' ||
                     !field.type) && !field.getAttribute('list')) {
          var id = lists[list]();
          if (id) {
            field.setAttribute('list', id);
            if (field.getAttribute('autocomplete') === 'off') {
              field.setAttribute('autocomplete', token || 'on');
            }
          }
        }
        if ((field.type === 'text' || !field.type) &&
            /salary|amount|price|راتب|مبلغ|سعر|قيمه|قيمة/i.test(hay) &&
            !field.getAttribute('inputmode')) {
          field.setAttribute('inputmode', 'decimal');
        }
      });
    });
  });

  /* ---------- 19. Smart defaults: remember last inputs ----------------- */
  guard('smart-defaults', function () {
    onReady(function () {
      var form = doc.querySelector('form[data-calculator]') ||
        Array.prototype.filter.call(doc.querySelectorAll('main form'),
          function (f) {
            return f.querySelectorAll('input[type="number"]').length >= 2;
          })[0];
      var scope = form || doc.querySelector('main');
      if (!scope) return;
      var fields = Array.prototype.filter.call(
        scope.querySelectorAll('input,select,textarea'), function (f) {
          if (f.tagName === 'TEXTAREA') return false;
          if ((f.type === 'text' || !f.type) &&
              !/salary|amount|price|rate|راتب|مبلغ|سعر|نسبه|نسبة/i
                .test(fieldHay(f))) return false;
          return (f.name || f.id) &&
            !/^(search|hidden|file|password|email|tel|submit|button)$/
              .test(f.type || '');
        });
      if (!fields.length) return;
      var key = 'qt-ux-inputs-v1:' + window.location.pathname;
      var originals = {};
      fields.forEach(function (f) {
        originals[f.name || f.id] =
          f.type === 'checkbox' ? f.checked : f.value;
        // Sensible placeholder hints for empty fields (never fake values).
        if (!f.value && !f.getAttribute('placeholder')) {
          var hay = fieldHay(f), hint = null;
          if (/salary|راتب|wage|اجر|أجر/i.test(hay)) hint = '800';
          else if (/years|سنوات|خدمه|خدمة/i.test(hay)) hint = '8';
          else if (/rate|نسبه|نسبة|فائده|فائدة/i.test(hay)) hint = '5';
          else if (/amount|مبلغ|price|سعر/i.test(hay)) hint = '1000';
          if (hint) {
            f.setAttribute('placeholder',
              (lang() ? 'مثال: ' : 'e.g. ') + hint);
          }
        }
        if (f.type === 'number' && !f.getAttribute('inputmode')) {
          f.setAttribute('inputmode', 'decimal');
        }
      });
      var params = null;
      try { params = new URLSearchParams(window.location.search); } catch (e) {}
      var saved = storeGet(key, null), restored = 0;
      if (saved && typeof saved === 'object') {
        fields.forEach(function (f) {
          var k = f.name || f.id;
          if (!(k in saved)) return;
          if (params && f.name && params.has(f.name)) return; // share link wins
          var val = saved[k];
          if (f.type === 'checkbox') {
            if (typeof val === 'boolean' && f.checked !== val) {
              f.checked = val; restored++;
            }
            return;
          }
          val = String(val).slice(0, 100);
          if (f.tagName === 'SELECT') {
            var ok = Array.prototype.some.call(f.options, function (o) {
              return o.value === val;
            });
            if (!ok) return;
          }
          if (f.type === 'number') {
            var n = Number(val);
            if (!isFinite(n)) return;
            if (f.min !== '' && n < Number(f.min)) return;
            if (f.max !== '' && n > Number(f.max)) return;
          }
          if (f.type === 'date' && !/^\d{4}-\d{2}-\d{2}$/.test(val)) return;
          if (f.value !== val) {
            f.value = val;
            f.classList.add('qt-restored');
            restored++;
          }
        });
      }
      if (restored && form) {
        fields.forEach(function (f) {
          f.dispatchEvent(new Event('input', { bubbles: true }));
        });
        var note = doc.createElement('div');
        note.className = 'qt-restored-note';
        var txt = doc.createElement('span');
        txt.textContent = lang()
          ? 'استعدنا آخر قيم أدخلتها هنا' : 'Restored your last inputs here';
        var reset = doc.createElement('button');
        reset.type = 'button';
        reset.textContent = lang() ? 'إعادة تعيين' : 'Reset';
        reset.addEventListener('click', function () {
          try { window.localStorage.removeItem(key); } catch (e) {}
          fields.forEach(function (f) {
            var k = f.name || f.id;
            if (f.type === 'checkbox') f.checked = !!originals[k];
            else f.value = originals[k];
            f.classList.remove('qt-restored');
            f.dispatchEvent(new Event('input', { bubbles: true }));
          });
          note.remove();
        });
        note.appendChild(txt);
        note.appendChild(reset);
        form.insertAdjacentElement('beforebegin', note);
      }
      var save = debounce(function () {
        var out = {};
        fields.forEach(function (f) {
          out[f.name || f.id] =
            f.type === 'checkbox' ? f.checked : f.value;
        });
        storeSet(key, out);
      }, 400);
      scope.addEventListener('input', save);
      scope.addEventListener('change', save);
    });
  });

  /* ---------- 20. Recently viewed (last 8 tools) ----------------------- */
  guard('recently-viewed', function () {
    onReady(function () {
      var path = window.location.pathname.replace(/\/$/, '') || '/';
      var key = 'qt-ux-recent-v1';
      var isTool = /^\/(ar\/)?tools\/[^/.]+$/.test(path) ||
        (/^\/ar\/[^/.]+$/.test(path) &&
         !/^\/ar\/(tools|about|privacy|guides|categories)$/.test(path));
      var list = storeGet(key, []);
      if (!Array.isArray(list)) list = [];
      if (isTool) {
        var h1 = doc.querySelector('h1');
        var title = h1 ? h1.textContent.trim() : doc.title;
        list = list.filter(function (x) { return x && x.url !== path; });
        list.unshift({ url: path, title: title.slice(0, 90) });
        list = list.slice(0, 8);
        storeSet(key, list);
        return; // strip lives on index/home, not on the tool itself
      }
      var isIndex = /^\/(ar\/?)?$/.test(path) ||
        /^\/(ar\/)?tools$/.test(path);
      var container = doc.querySelector('[data-qt-recent],#qtRecent');
      if (!isIndex && !container) return;
      var existing = doc.querySelector('.qt-recent');
      if (existing) { // calculators*.js already renders one; just glass it
        existing.classList.add('qt-recent-glass');
        return;
      }
      var items = list.filter(function (x) {
        return x && x.url && x.url !== path;
      }).slice(0, 8);
      if (!items.length) { // merge legacy slug list from calculators*.js
        var legacy = storeGet('qt-recent-tools', []);
        if (Array.isArray(legacy)) {
          items = legacy.slice(0, 8).map(function (slug) {
            return {
              url: '/tools/' + slug,
              title: String(slug).replace(/-/g, ' ')
                .replace(/\b\w/g, function (c) { return c.toUpperCase(); })
            };
          });
        }
      }
      if (!items.length) return;
      var sec = doc.createElement('section');
      sec.className = 'qt-recent-strip';
      sec.setAttribute('aria-label',
        lang() ? 'شاهدتها مؤخراً' : 'Recently viewed');
      var h = doc.createElement('h2');
      h.textContent = lang() ? 'شاهدتها مؤخراً' : 'Recently viewed';
      var row = doc.createElement('div');
      row.className = 'qt-recent-row';
      items.forEach(function (item) {
        var a = doc.createElement('a');
        a.className = 'qt-recent-chip';
        a.href = item.url;
        a.textContent = item.title || item.url;
        row.appendChild(a);
      });
      sec.appendChild(h);
      sec.appendChild(row);
      if (container) container.appendChild(sec);
      else {
        var anchor = doc.querySelector('.qt-tools-search') ||
          doc.querySelector('main h1');
        if (anchor && anchor.parentNode) {
          anchor.insertAdjacentElement('afterend', sec);
        } else {
          var main = doc.querySelector('main');
          if (main) main.insertBefore(sec, main.firstChild);
        }
      }
    });
  });
})();

/* FIX additions: toast + magnetic lean (desktop, reduced-motion off) */
(function(){try{var reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('button,.btn');if(!b)return;var t=(b.textContent||'').toLowerCase();if(/copy|نسخ/.test(t)){var st=document.querySelector('.qt-toast-stack')||Object.assign(document.createElement('div'),{className:'qt-toast-stack'});document.body.appendChild(st);var d=document.createElement('div');d.className='qt-toast';d.textContent=document.documentElement.lang==='ar'?'✓ تم النسخ':'✓ Copied';st.appendChild(d);setTimeout(function(){d.remove()},2600);}});
if(!reduced&&matchMedia('(pointer:fine)').matches){document.addEventListener('pointermove',function(e){var b=e.target.closest&&e.target.closest('.btn-primary,.buy-btn,.btn-cta');if(!b)return;var r=b.getBoundingClientRect();b.style.transform='translate('+((e.clientX-r.left-r.width/2)*.06)+'px,'+((e.clientY-r.top-r.height/2)*.12)+'px)';b.addEventListener('pointerleave',function(){b.style.transform=''},{once:true});});}
}catch(e){}})();

/* ===== Premium details 2026-12-24 (reel DhGSxM9FcfV) — guarded, additive ===== */
(function(){try{
var reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
var ar=(document.documentElement.lang||'').indexOf('ar')===0;
/* 1. Shimmer skeletons: brief placeholder in empty result/stat slots only */
try{document.querySelectorAll('[data-qt-skeleton]').forEach(function(el){
 if(el.textContent.trim())return;el.classList.add('qt-skel');
 setTimeout(function(){el.classList.remove('qt-skel')},1400);});}catch(e){}
/* 2. Form fields tick as valid while typing (never blocks input) */
try{document.querySelectorAll('input[type=number],input[type=email],input[type=tel],input[type=text],select').forEach(function(inp){
 if(inp.closest('nav,header,[role=search]')||inp.type==='search')return;
 var wrap=document.createElement('span');wrap.className='qt-field-wrap';
 inp.parentNode.insertBefore(wrap,inp);wrap.appendChild(inp);
 var tick=document.createElement('span');tick.className='qt-field-tick';tick.textContent='✓';tick.setAttribute('aria-hidden','true');wrap.appendChild(tick);
 function check(){var v=(inp.value||'').trim();var ok=false;
  if(inp.type==='number')ok=v!==''&&isFinite(Number(v));
  else if(inp.type==='email')ok=/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v);
  else ok=v.length>=2;
  wrap.classList.toggle('qt-valid',ok);}
 inp.addEventListener('input',check);inp.addEventListener('change',check);check();
});}catch(e){}
/* 3. Sliding tabs indicator */
try{document.querySelectorAll('[role=tablist],.tabs,.qt-chip-row').forEach(function(list){
 var ind=document.createElement('span');ind.className='qt-tab-ind';list.classList.add('qt-tabs');list.appendChild(ind);
 function move(){var act=list.querySelector('[aria-selected=true],.active,.qt-chip[aria-pressed=true]');
  if(!act){ind.style.width='0';return;}
  ind.style.left=(act.offsetLeft)+'px';ind.style.width=act.offsetWidth+'px';}
 list.addEventListener('click',function(){setTimeout(move,30)});
 window.addEventListener('resize',move);setTimeout(move,60);
});}catch(e){}
/* 4. Count-up only for marked stats, never calculator results */
try{if(!reduced&&'IntersectionObserver' in window){
 var io=new IntersectionObserver(function(es){es.forEach(function(en){
  if(!en.isIntersecting)return;io.unobserve(en.target);
  var el=en.target,end=parseFloat(el.getAttribute('data-qt-countup'));if(!isFinite(end))return;
  var t0=performance.now(),dur=900;
  (function step(t){var p=Math.min(1,(t-t0)/dur);var v=end*(1-Math.pow(1-p,3));
   el.textContent=Math.round(v).toLocaleString(ar?'ar-EG':'en-US');
   if(p<1)requestAnimationFrame(step);})(t0);
 });},{threshold:.4});
 document.querySelectorAll('[data-qt-countup]').forEach(function(el){io.observe(el)});
}}catch(e){}
/* 5. Copy/send buttons turn to tick, then restore */
try{document.addEventListener('click',function(e){
 var b=e.target.closest&&e.target.closest('button,.btn,a.btn');if(!b||b.dataset.qtTicking)return;
 var t=(b.textContent||'').trim();
 if(!/copy|send|share|نسخ|إرسال|ارسل|مشاركة|شارك/i.test(t))return;
 b.dataset.qtTicking='1';var old=b.innerHTML;
 setTimeout(function(){b.classList.add('qt-ticked');b.innerHTML='✓ '+(ar?'تم':'Done');
  setTimeout(function(){b.innerHTML=old;b.classList.remove('qt-ticked');delete b.dataset.qtTicking;},1600);},60);
});}catch(e){}
/* 6. Sections rise on scroll (skip tool panels/results to avoid layout risk) */
try{if(!reduced&&'IntersectionObserver' in window){
 var io2=new IntersectionObserver(function(es){es.forEach(function(en){
  if(en.isIntersecting){en.target.classList.add('qt-risen');io2.unobserve(en.target);}
 });},{threshold:.08});
 document.querySelectorAll('main section,main .qt-cross,.faq-item').forEach(function(el){
  if(el.closest('.tool-panel,.card.result,form'))return;
  var r=el.getBoundingClientRect();if(r.top<innerHeight)return;
  el.classList.add('qt-rise');io2.observe(el);});
}}catch(e){}
}catch(e){}})();

/* UX laws audit (DesB64aB4kM): Von Restorff, goal gradient, Postel,
   progressive disclosure, peak-end. Jakob/Miller/recognition already in
   base layer (familiar nav, chunked categories, recent+favorites). */
(function(){try{
var ar=(document.documentElement.lang||'').indexOf('ar')===0;
/* Von Restorff: one coral standout per screen, demote extras */
try{var corals=[].slice.call(document.querySelectorAll('.btn-cta,.buy-btn,.paywall-btn'));
 corals.slice(1).forEach(function(b){b.classList.add('qt-coral-demote')});}catch(e){}
/* Goal gradient: completion progress in visa/adpack/tool forms */
try{if(/visa|ad-pack|tools\//.test(location.pathname)){
 var form=document.querySelector('form,.tool-panel,main');
 var inputs=form?[].slice.call(form.querySelectorAll('input,select,textarea')).filter(function(i){return i.type!=='hidden'&&i.type!=='submit'}):[];
 if(inputs.length>=3&&form){var bar=document.createElement('div');bar.className='qt-progress';bar.setAttribute('aria-hidden','true');
  bar.innerHTML='<i></i>';form.insertBefore(bar,form.firstChild);
  var fill=bar.firstChild;
  function upd(){var done=inputs.filter(function(i){return (i.value||'').trim()!==''}).length;
   fill.style.width=Math.round(done/inputs.length*100)+'%';}
  inputs.forEach(function(i){i.addEventListener('input',upd);i.addEventListener('change',upd)});upd();}
}}catch(e){}
/* Postel: forgiving inputs — Arabic-Indic digits, commas, spaces */
try{document.addEventListener('change',function(e){var i=e.target;
 if(!i||!i.value||(i.type!=='number'&&i.type!=='text'&&i.type!=='tel'))return;
 var v=i.value.replace(/[٠-٩]/g,function(d){return '٠١٢٣٤٥٦٧٨٩'.indexOf(d)})
   .replace(/[٬,](?=\d{3}\b)/g,'').trim();
 if(i.type==='number')v=v.replace(',','.');
 if(v!==i.value){i.value=v;i.dispatchEvent(new Event('input',{bubbles:true}));}
});}catch(e){}
/* Progressive disclosure: collapse advanced sections */
try{document.querySelectorAll('h2,h3,summary,legend').forEach(function(h){
 if(!/advanced|more options|خيارات متقدمة|متقدم/i.test(h.textContent||''))return;
 var sec=h.closest('section,fieldset,div');if(!sec||sec.dataset.qtAdv)return;sec.dataset.qtAdv='1';
 var kids=[].slice.call(sec.children).filter(function(c){return c!==h});
 if(!kids.length)return;
 var btn=document.createElement('button');btn.type='button';btn.className='qt-adv-toggle';
 btn.textContent=(ar?'إظهار الخيارات المتقدمة ▾':'Show advanced options ▾');
 kids.forEach(function(k){k.style.display='none'});
 h.insertAdjacentElement('afterend',btn);
 btn.addEventListener('click',function(){var open=btn.dataset.open==='1';
  kids.forEach(function(k){k.style.display=open?'none':''});
  btn.dataset.open=open?'':'1';
  btn.textContent=open?(ar?'إظهار الخيارات المتقدمة ▾':'Show advanced options ▾'):(ar?'إخفاء ▴':'Hide ▴');});
});}catch(e){}
/* Peak-end: success moment pulse on result after calculate */
try{document.addEventListener('click',function(e){
 var b=e.target.closest&&e.target.closest('button,.btn');if(!b)return;
 if(!/calculate|calc|احسب|حساب/i.test(b.textContent||''))return;
 setTimeout(function(){var r=document.querySelector('.card.result,.result,[class*=result]');
  if(r){r.classList.remove('qt-peak');void r.offsetWidth;r.classList.add('qt-peak');}},120);
});}catch(e){}
}catch(e){}})();

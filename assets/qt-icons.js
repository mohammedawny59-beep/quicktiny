/* QuickTiny glass icons: one frosted pale-blue glass icon per tool concept.
   New icons are stored as .b64 text (connector is UTF-8 only) and fetched
   only when a card on the page needs them; existing /assets/icons/*.webp
   are already in the same style and are reused directly. */
(function () {
  var EXPLICIT = {
    'ai-clip-maker':'new:reels','add-subtitles-to-video':'new:subtitles','add-subtitles-to-video-free':'new:subtitles',
    'animated-captions':'new:captions','video-templates':'new:templates','remove-silence-from-video':'new:silence',
    'horizontal-to-vertical-video':'new:vertical','youtube-thumbnail-maker':'new:thumbnail','paper-animation':'new:paper',
    'glass-slides':'old:glass','creator-studio':'new:record','countdown-timer-green-screen':'old:clock',
    'green-screen-overlay-capcut':'new:templates','like-button-green-screen':'new:templates',
    'subscribe-button-green-screen':'new:templates','lower-third-green-screen':'new:captions',
    'instagram-reels-captions':'new:captions','tiktok-captions':'new:captions','youtube-shorts-captions':'new:captions',
    'translate-video-to-english':'new:subtitles','youtube-thumbnail-size':'new:thumbnail','instagram-story-size':'new:vertical',
    'youtube-earnings-estimator':'new:creator',
    'n8n':'new:automation','activepieces':'new:automation','shotcut':'new:timeline','kdenlive':'new:timeline',
    'handbrake':'new:trim','losslesscut':'new:trim','obs-studio':'new:record','yt-dlp':'new:download',
    'libreoffice':'new:office','onlyoffice':'new:office','markitdown':'new:pdfmerge','stirling-pdf':'new:pdfmerge',
    'upscayl':'new:upscale','rembg':'new:bgremove','localsend':'new:transfer','whisper':'new:audio',
    'audacity':'new:audio','excalidraw':'new:whiteboard','joplin':'new:notebook','keepassxc':'new:vault',
    'sharex':'new:screenshot','openrefine':'new:sheetclean','gimp':'new:layers','krita':'new:brush',
    'inkscape':'new:vector','natron':'new:vfx','appflowy':'new:notesdb','immich':'new:photocloud',
    'umami':'new:analytics','wekan':'new:kanban','github-simple':'new:automation','alternatives':'new:layers',
    'roblox':'new:gamecoins','robux-prices':'new:gamecoins','codes':'new:ticket','games':'new:gamemap',
    'errors':'new:error','parents':'new:shield','creator':'new:creator',
    'visa-file-checker':'new:passport','ad-pack-studio':'new:adpack','product-photo-studio':'old:sneaker',
    'guides':'new:notebook','motion-titles':'new:templates','how-smart-actions-detects-pasted-content':'new:automation','tools':'new:wallet','private-browser-tools':'new:vault'
  };
  var RULES = [
    [/end-of-service|gratuity/,'new:medal'],[/overtime/,'new:overtime'],[/leave|probation|notice-period|sick/,'new:leave'],
    [/salary|gosi|payroll/,'new:wallet'],[/loan|mortgage|car-finance|flat-rate|early-settlement/,'new:loan'],
    [/rent|lease|property|rental/,'new:rent'],[/debt|credit-card/,'new:debt'],[/savings|emergency-fund/,'new:piggy'],
    [/currency/,'new:exchange'],[/gold/,'new:gold'],[/zakat/,'old:zakat'],[/ramadan/,'old:ramadan'],
    [/prayer/,'new:mosque'],[/qibla/,'new:compass'],[/hijri|days-between|age-calculator|pregnancy|due-date/,'old:calendar'],
    [/discount|black-friday|white-friday/,'new:discount'],[/invoice|vat|tax|tafqeet/,'new:invoice'],
    [/profit|margin|break-even|roi|roas|cac|dividend|stock|compound|investment|inflation/,'new:profit'],
    [/ecommerce|shopify|inventory|import|shipping|volumetric/,'new:shipping'],[/freelancer|project-pricing|employee/,'new:freelancer'],
    [/fuel|car-depreciation/,'new:rent'],[/qr|zatca/,'old:qr'],[/pdf/,'old:pdf'],
    [/compress|bulk-image|batch-image/,'old:image'],
    [/remove-background|background/,'new:bgremove'],[/image|photo|heic|jpg|png|webp|resize|social-image/,'old:image'],
    [/color|palette/,'old:palette'],[/video|reel|clip/,'new:reels'],[/caption|subtitle/,'new:captions'],
    [/json|base64|url-encode|data/,'old:data'],[/regex/,'old:regex'],[/diff/,'old:diff'],[/jwt|token|password/,'old:key'],
    [/cron|timestamp|unix/,'old:clock'],[/slug|link|utm|meta-tag|seo/,'old:link'],[/word-counter|text|case-converter|clean|duplicate|sort-lines|number-to-words|arabic/,'old:text'],
    [/keyboard/,'old:keyboard'],[/cv|resume/,'old:resume'],[/gpa|grade|weighted/,'old:graduation'],
    [/bmi|health/,'new:health'],[/celsius|fahrenheit|temperature/,'new:temperature'],
    [/unit|cm-to|kg-to|feddan|converter/,'old:ruler'],[/percentage/,'old:receipt'],[/bill-split/,'new:invoice'],
    [/sensitivity|controller|cps|reaction|mouse|game|fancy-name|name-decorator/,'old:controller'],
    [/ad-metrics|ads/,'old:megaphone'],[/percentage|percent/,'old:receipt']
  ];
  function pickIcon(slug) {
    if (EXPLICIT[slug]) return EXPLICIT[slug];
    for (var i = 0; i < RULES.length; i++) if (RULES[i][0].test(slug)) return RULES[i][1];
    return 'new:layers';
  }
  if (typeof module !== 'undefined' && module.exports) { module.exports = { pickIcon: pickIcon }; return; }

  var cache = {};
  function loadNew(name) {
    if (!cache[name]) {
      cache[name] = fetch('/assets/icons/' + name + '.b64').then(function (r) { return r.text(); })
        .then(function (t) { return 'data:image/webp;base64,' + t.trim(); })
        .catch(function () { return ''; });
    }
    return cache[name];
  }
  function slugOf(card) {
    var a = card.tagName === 'A' ? card : card.querySelector('a[href]');
    if (!a) return '';
    var path = (a.getAttribute('href') || '').split(/[?#]/)[0].replace(/\/$/, '');
    var parts = path.split('/').filter(Boolean);
    return parts.length ? parts[parts.length - 1] : '';
  }
  function apply() {
    var cards = document.querySelectorAll('a.tool-card, a.gh-card, a.alt-card, a.card[href], article.tool-card, article.rb-card');
    cards.forEach(function (card) {
      if (card.dataset.qtIconDone) return;
      var slug = slugOf(card);
      if (!slug) return;
      card.dataset.qtIconDone = '1';
      var spec = pickIcon(slug);
      var kind = spec.split(':')[0], name = spec.split(':')[1];
      var holder = card.querySelector('.tc-icon, .gh-ico, .alt-ico, .rb-ico');
      var img = document.createElement('img');
      img.className = 'qt-glass-icon';
      img.alt = ''; img.loading = 'lazy'; img.decoding = 'async'; img.width = 56; img.height = 56;
      if (holder) {
        holder.classList.add('qt-has-glass');
        holder.innerHTML = '';
        holder.appendChild(img);
      } else {
        var wrap = document.createElement('span');
        wrap.className = 'tc-icon tc-3d qt-has-glass qt-icon-added';
        wrap.appendChild(img);
        var arrow = card.querySelector('.arr');
        if (arrow) arrow.replaceWith(wrap); else card.insertBefore(wrap, card.firstChild);
      }
      if (kind === 'old') img.src = '/assets/icons/' + name + '.webp';
      else loadNew(name).then(function (src) { if (src) img.src = src; });
    });
    document.querySelectorAll('.gh-ico, .alt-ico').forEach(function (holder) {
      if (holder.classList.contains('qt-has-glass')) return;
      var parts = location.pathname.replace(/\/$/, '').split('/').filter(Boolean);
      var slug = parts.length ? parts[parts.length - 1] : '';
      var spec = pickIcon(slug), kind = spec.split(':')[0], name = spec.split(':')[1];
      var img = document.createElement('img');
      img.className = 'qt-glass-icon'; img.alt = ''; img.width = 56; img.height = 56;
      holder.classList.add('qt-has-glass'); holder.innerHTML = ''; holder.appendChild(img);
      if (kind === 'old') img.src = '/assets/icons/' + name + '.webp';
      else loadNew(name).then(function (src) { if (src) img.src = src; });
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', apply);
  else apply();
})();

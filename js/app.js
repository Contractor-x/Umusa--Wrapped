/* ============================================================
   UMUSA — Christmas Studio
   Vanilla card renderer, personalisation, PNG + ZIP export.
   ============================================================ */
(function () {
  'use strict';

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  var DEFAULT_BLESSING = 'With blessings and prayers from Umusa, wishing you all a merry Christmas and a happy new year.';
  var PEACE_BLESSING = 'Peace and joy to you and yours this Christmas, and every blessing in the new year.';

  var PRESETS = {
    umusa: DEFAULT_BLESSING,
    peace: PEACE_BLESSING
  };

  /* ----------------------------------------------------------
     Templates — every value is taken from the Figma file.
     ---------------------------------------------------------- */
  var TEMPLATES = [
    {
      id: 'gold',
      n: 1,
      label: 'Classic Gold',
      studioName: 'GOLDEN CLASSIC',
      exportName: 'CLASSIC GOLD',
      bg: '#21160f',
      kicker: {
        portrait: 'UMUSA  /  CHRISTMAS COLLECTION',
        square: 'UMUSA  /  CHRISTMAS SPECIAL',
        story: 'UMUSA  /  CHRISTMAS SPECIALS',
        landscape: 'UMUSA  /  CHRISTMAS PRAYERSVH'
      },
      greeting: {
        portrait: 'Home for Christmas',
        square: 'Merry Christmas',
        story: 'Home for Christmas',
        landscape: 'Merry Christmas'
      },
      footer: {
        portrait: 'MADE WITH LOVE  ·  UMUSA.CLOUD',
        square: 'CHRISTMAS BLESSINGS AND A HAPPY NEW YEAR FROM · UMUSA',
        story: 'CHRISTMAS BLESSINGS\nAND A HAPPY NEW YEAR FROM · UMUSA',
        landscape: 'MAY YOUR DAYS BE LONG AND PROSPEROUS.'
      }
    },
    {
      id: 'snow',
      n: 2,
      label: 'Snowy Night',
      studioName: 'SNOWY NIGHT',
      exportName: 'SNOWY NIGHT',
      bg: '#e5edf6',
      kicker: {
        portrait: 'UMUSA  /  CHRISTMAS COLLECTION',
        square: 'UMUSA  /  CHRISTMAS SPECIALS',
        story: 'UMUSA  /  CHRISTMAS SPECIALS',
        landscape: 'UMUSA  /  CHRISTMAS BLESSINGS'
      },
      greeting: {
        portrait: 'Snowy wishes',
        square: 'Christmas Blessings',
        story: 'Snowy wishes',
        landscape: 'Snowy Blessings'
      },
      footer: {
        portrait: 'MADE WITH LOVE  ·  UMUSA.CLOUD',
        square: 'WISHING YOU THE BEST BLESSINGS AS YOU ENTER THE NEW YEAR',
        story: 'WISHING YOU THE BEST BLESSINGS\nAS YOU ENTER THE NEW YEAR.',
        landscape: '365 DAYS OF JOY, PEACE, BLESSINGS AND GRACE'
      }
    },
    {
      id: 'wrap',
      n: 3,
      label: 'Wrapped Gift',
      studioName: 'WRAPPED GIFT',
      exportName: 'WRAPPED GIFT',
      bg: '#f8eedb',
      kicker: {
        portrait: 'UMUSA  /  CHRISTMAS COLLECTION',
        square: 'UMUSA  /  CHRISTMAS SPECIALS',
        story: 'UMUSA  /  CHRISTMAS SPECIALS',
        landscape: 'UMUSA  /  CHRISTMAS JOY'
      },
      greeting: {
        portrait: 'Joy to the world!',
        square: 'Joy to the world!',
        story: 'Joy to the world!',
        landscape: 'Joy to the world!'
      },
      footer: {
        portrait: 'MADE WITH LOVE  ·  UMUSA.CLOUD',
        square: 'UNLIMITED BLESSINGS AND GRACE BE WITH YOU',
        story: 'UNLIMITED BLESSINGS AND GRACE BE WITH YOU',
        landscape: 'YOU SHALL WALK IN FEEDS OF GREEN GRASS.'
      }
    },
    {
      id: 'minimal',
      n: 4,
      label: 'Minimal Elegant',
      studioName: 'MINIMAL ELEGANT',
      exportName: 'MINIMAL ELEGANT',
      bg: '#f7e7e8',
      kicker: {
        portrait: 'UMUSA  /  CHRISTMAS COLLECTION',
        square: 'UMUSA  /  CHRISTMAS SPECIALS',
        story: 'UMUSA  /  CHRISTMAS SPECIALS',
        landscape: 'UMUSA  /  CHRISTMAS DECREMENT'
      },
      greeting: {
        portrait: 'A merry little Christmas',
        square: 'A Very Merry Christmas',
        story: 'A merry little Christmas',
        landscape: 'Blessings of Christmas'
      },
      footer: {
        portrait: 'MADE WITH LOVE  ·  UMUSA.CLOUD',
        square: 'NEW YEAR, NEW BLESSINGS, MORE FAVORS, MORE JOY.',
        story: 'NEW YEAR, NEW BLESSINGS, MORE FAVORS, MORE JOY.',
        landscape: 'FOR HE WILL GUIDE YOU IN ALL YOU DO.'
      }
    },
    {
      id: 'festive',
      n: 5,
      label: 'Festive Lights',
      studioName: 'FESTIVE SPIRITS',
      exportName: 'FESTIVE LIGHTS',
      bg: '#191332',
      kicker: {
        portrait: 'UMUSA  /  CHRISTMAS COLLECTION',
        square: 'UMUSA  /  CHRISTMAS SPECIALS',
        story: 'UMUSA  /  CHRISTMAS SPECIALS',
        landscape: 'UMUSA  /  CHRISTMAS ANNOUNCEMENTS'
      },
      greeting: {
        portrait: 'Christmas Eve',
        square: 'Christ is born',
        story: 'Christmas Eve',
        landscape: 'Christmas Eve'
      },
      footer: {
        portrait: 'MADE WITH LOVE  ·  UMUSA.CLOUD',
        square: 'BLESSING FROM ABOVE, GRACE AROUND YOU.',
        story: 'BLESSING FROM ABOVE, GRACE AROUND YOU.',
        landscape: 'THE SAVIOR HAS BEEN BORN TODAY IN BETHLEHEM'
      }
    }
  ];

  var TPL = {};
  TEMPLATES.forEach(function (t) { TPL[t.id] = t; });

  var EXPORT_FORMATS = {
    portrait: { kind: 'portrait', w: 1080, h: 1350, pill: '4:5 PORTRAIT' },
    square: { kind: 'square', w: 1080, h: 1080, pill: '1:1 SQUARE' },
    story: { kind: 'story', w: 1080, h: 1920, pill: '9:16 STORY' },
    landscape: { kind: 'landscape', w: 1200, h: 630, pill: '1.91:1 LANDSCAPE' },
    hires: { kind: 'portrait', w: 2160, h: 2700, pill: '4:5 HIGH-RES' }
  };
  var FORMAT_ORDER = ['portrait', 'square', 'story', 'landscape', 'hires'];
  // The live preview only needs the four distinct shapes.
  var PREVIEW_ORDER = ['portrait', 'square', 'story', 'landscape'];

  /* ----------------------------------------------------------
     State
     ---------------------------------------------------------- */
  var state = {
    screen: 'welcome',
    template: 'festive',
    format: 'portrait',
    studioFormat: 'portrait',
    name: 'The Adeyemi Family',
    blessing: DEFAULT_BLESSING,
    photo: 'assets/photo.webp',
    zoom: 1.2,
    panX: 0,
    panY: 0
  };

  /* ----------------------------------------------------------
     Elements
     ---------------------------------------------------------- */
  var els = {
    studioMount: $('#studio-mount'),
    exportMount: $('#export-mount'),
    studioCaption: $('#studio-caption'),
    exportCaption: $('#export-caption'),
    templateGrid: $('#template-grid'),
    name: $('#name'),
    blessing: $('#blessing'),
    nameCount: $('#name-count'),
    blessingCount: $('#blessing-count'),
    zoom: $('#zoom'),
    zoomValue: $('#zoom-value'),
    presets: $('#presets'),
    photoInput: $('#photo-input'),
    download: $('#download'),
    share: $('#share'),
    downloadAll: $('#download-all'),
    video: $('#video'),
    exportPanel: $('.panel--preview-export'),
    toast: $('#toast')
  };

  var mqMobile = window.matchMedia('(max-width: 900px)');

  /* ----------------------------------------------------------
     Rendering
     ---------------------------------------------------------- */
  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function escapeAttr(value) {
    return escapeHtml(value).replace(/\n/g, '');
  }

  function blessingHTML(text, bold) {
    var html = escapeHtml(text);
    if (bold) html = html.replace(/Umusa/g, '<strong>Umusa</strong>');
    return html;
  }

  function maxPan() {
    return Math.max(0, (state.zoom - 1) * 50);
  }

  function cardHTML(template, format, options) {
    options = options || {};
    var isPortrait = format === 'portrait';
    var greeting = options.greeting != null ? options.greeting : template.greeting[format];
    var name = options.name != null ? options.name : state.name;
    var blessing = options.blessing != null ? options.blessing : state.blessing;
    var photo = options.photo != null ? options.photo : state.photo;
    var bold = options.boldUmusa != null ? options.boldUmusa : (!isPortrait && template.id !== 'gold');

    var art = '';
    if (template.id === 'gold') {
      art = '<img class="card__art" src="assets/fireside.webp" alt="" draggable="false">' +
            '<div class="card__tint"></div>';
    }
    if (template.id === 'festive') {
      art = '<img class="card__art" src="assets/enchanted.webp" alt="" draggable="false">' +
            '<div class="card__tint"></div>';
    }
    if (template.id === 'snow') {
      art += '<img class="card__band-art" src="assets/alpine.webp" alt="" draggable="false">' +
             '<div class="card__band-glaze"></div>';
    }
    if (template.id === 'wrap') {
      art += '<img class="card__strip" src="assets/gift-wrap.webp" alt="" draggable="false">' +
             '<div class="card__ribbon"></div>';
    }

    var keyline2 = template.id === 'minimal' ? '<div class="card__keyline2"></div>' : '';
    var rules = (template.id === 'minimal' && isPortrait)
      ? '<span class="card__rule card__rule--l"></span><span class="card__rule card__rule--r"></span>'
      : '';
    var footerRule = (template.id === 'snow' && isPortrait) ? '<span class="card__fr"></span>' : '';

    return '<div class="card card--' + format + ' t-' + template.id + '"' +
      ' style="--zoom:' + state.zoom + ';--px:' + state.panX + ';--py:' + state.panY + '">' +
      art +
      '<div class="card__keyline"></div>' + keyline2 + rules +
      '<div class="card__photo"><img src="' + escapeAttr(photo) + '" alt="" draggable="false"></div>' +
      '<p class="card__kicker">' + escapeHtml(template.kicker[format]) + '</p>' +
      '<p class="card__greeting">' + escapeHtml(greeting) + '</p>' +
      '<div class="card__body">' +
        '<p class="card__name">' + escapeHtml(name) + '</p>' +
        '<p class="card__blessing">' + blessingHTML(blessing, bold) + '</p>' +
      '</div>' +
      '<p class="card__footer">' + escapeHtml(template.footer[format]) + '</p>' +
      footerRule +
      '</div>';
  }

  function studioGreeting(template) {
    // The Figma studio frame shows "Merry christmas" on the desktop festive
    // preview, while every other festive portrait surface says "Christmas Eve".
    if (template.id === 'festive' && !mqMobile.matches) return 'Merry christmas';
    return template.greeting.portrait;
  }

  function renderStudio() {
    var t = TPL[state.template];
    var spec = EXPORT_FORMATS[state.studioFormat] || EXPORT_FORMATS.portrait;
    els.studioMount.setAttribute('data-format', state.studioFormat);
    els.studioMount.innerHTML = cardHTML(t, spec.kind, {
      greeting: spec.kind === 'portrait' ? studioGreeting(t) : t.greeting[spec.kind],
      boldUmusa: spec.kind !== 'portrait' && t.id !== 'gold'
    });
    els.studioCaption.textContent = t.studioName + '  /  TEMPLATE NO ' + t.n;
  }

  function renderExport() {
    var t = TPL[state.template];
    var spec = EXPORT_FORMATS[state.format];
    els.exportMount.innerHTML = cardHTML(t, spec.kind, {
      greeting: t.greeting[spec.kind],
      boldUmusa: spec.kind !== 'portrait' && t.id !== 'gold'
    });
    if (els.exportPanel) els.exportPanel.classList.toggle('is-story', spec.kind === 'story');
    els.exportCaption.textContent = t.exportName + '  /  TEMPLATE ' + String(t.n).padStart(2, '0');
    scheduleCardWarm();
  }

  function renderHero() {
    var minimal = $('[data-card-mount="hero-minimal"]');
    var snow = $('[data-card-mount="hero-snow"]');
    var festive = $('[data-card-mount="hero-festive"]');
    if (minimal) minimal.innerHTML = cardHTML(TPL.minimal, 'portrait', { greeting: TPL.minimal.greeting.portrait, boldUmusa: false });
    if (snow) snow.innerHTML = cardHTML(TPL.snow, 'portrait', { greeting: TPL.snow.greeting.portrait, boldUmusa: false });
    if (festive) festive.innerHTML = cardHTML(TPL.festive, 'portrait', { greeting: TPL.festive.greeting.portrait, boldUmusa: false });
  }

  function renderThumbs() {
    if (!els.templateGrid) return;
    els.templateGrid.innerHTML = TEMPLATES.map(function (t) {
      var active = t.id === state.template;
      return '<button type="button" class="tpl' + (active ? ' is-active' : '') + '" data-template="' + t.id + '"' +
        ' aria-pressed="' + active + '" aria-label="' + escapeAttr(t.label) + ' template">' +
        '<span class="tpl__card">' + cardHTML(t, 'portrait', { greeting: t.greeting.portrait, boldUmusa: false }) + '</span>' +
        '<span class="tpl__label">' + escapeHtml(t.label) + '</span>' +
        '</button>';
    }).join('');
  }

  function renderCards() {
    renderStudio();
    renderExport();
    renderHero();
    renderThumbs();
  }

  function renderAll() {
    renderCards();
    updateCounts();
    updateFormatUI();
    syncPresetChips();
    syncZoomUI();
  }

  /* ----------------------------------------------------------
     Chrome / form state
     ---------------------------------------------------------- */
  function updateCounts() {
    els.nameCount.textContent = els.name.value.length + ' / 24';
    els.blessingCount.textContent = els.blessing.value.length + ' / 160';
  }

  function syncPresetChips() {
    var active = state.blessing === PRESETS.umusa ? 'umusa'
      : state.blessing === PRESETS.peace ? 'peace'
      : 'own';
    $$('.chip', els.presets).forEach(function (chip) {
      chip.classList.toggle('is-active', chip.getAttribute('data-preset') === active);
    });
  }

  function syncZoomUI() {
    var value = Math.round(state.zoom * 100);
    els.zoom.value = value;
    els.zoomValue.textContent = value + '%';
    var min = Number(els.zoom.min) || 100;
    var max = Number(els.zoom.max) || 200;
    els.zoom.style.setProperty('--fill', ((value - min) / (max - min)) * 100 + '%');
  }

  function syncCardVars() {
    $$('.card').forEach(function (card) {
      card.style.setProperty('--zoom', state.zoom);
      card.style.setProperty('--px', state.panX);
      card.style.setProperty('--py', state.panY);
    });
  }

  function updateFormatUI() {
    var spec = EXPORT_FORMATS[state.format];
    $$('[data-format-option]').forEach(function (button) {
      var active = button.getAttribute('data-format-option') === state.format;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-checked', String(active));
    });
    var studioPill = $('.panel--preview:not(.panel--preview-export) [data-format-pill]');
    var exportPill = $('.panel--preview-export [data-format-pill]');
    if (studioPill) studioPill.textContent = (EXPORT_FORMATS[state.studioFormat] || EXPORT_FORMATS.portrait).pill;
    if (exportPill) exportPill.textContent = spec.pill;
  }

  /* ----------------------------------------------------------
     Navigation
     ---------------------------------------------------------- */
  function showScreen(name) {
    if (!document.getElementById('screen-' + name)) return;
    state.screen = name;
    ['welcome', 'studio', 'export'].forEach(function (key) {
      var screen = document.getElementById('screen-' + key);
      if (screen) screen.classList.toggle('is-active', key === name);
    });
    if (name === 'studio') renderStudio();
    if (name === 'export') renderExport();
    window.scrollTo(0, 0);
  }

  /* ----------------------------------------------------------
     Toast
     ---------------------------------------------------------- */
  var toastTimer = null;
  function toast(message, duration) {
    els.toast.textContent = message;
    els.toast.classList.add('is-visible');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      els.toast.classList.remove('is-visible');
    }, duration || 2800);
  }

  /* ----------------------------------------------------------
     Export helpers
     ---------------------------------------------------------- */
  function waitForImages(root) {
    var images = $$('img', root);
    return Promise.all(images.map(function (img) {
      if (img.complete) return img.decode ? img.decode().catch(function () {}) : Promise.resolve();
      return new Promise(function (resolve) {
        img.addEventListener('load', resolve, { once: true });
        img.addEventListener('error', resolve, { once: true });
      });
    }));
  }

  /* html-to-image cannot read the cross-origin Google Fonts stylesheet, so the
     rasterizer would fall back to generic fonts. Fetch only the families the
     cards actually use (latin subset) and hand the inlined CSS over. Keeping
     this small matters on iPads/Safari, where huge SVG data URLs can fail. */
  var CARD_FONTS_URL = 'https://fonts.googleapis.com/css2?family=Cinzel:wght@400&family=Cormorant+Garamond:ital,wght@1,600&family=Fraunces:opsz,wght@9..144,600&family=Inter:wght@400;700&family=Mountains+of+Christmas:wght@700&family=Pinyon+Script&family=Space+Grotesk:wght@700&family=Space+Mono:wght@700&display=swap';

  function fetchWithTimeout(url, ms) {
    if (!window.fetch) return Promise.reject(new Error('fetch unavailable'));
    var controller = window.AbortController ? new AbortController() : null;
    var options = controller ? { signal: controller.signal } : {};
    return new Promise(function (resolve, reject) {
      var timer = window.setTimeout(function () {
        if (controller) { try { controller.abort(); } catch (error) {} }
        reject(new Error('Font request timed out'));
      }, ms);
      fetch(url, options).then(function (response) {
        window.clearTimeout(timer);
        resolve(response);
      }, function (error) {
        window.clearTimeout(timer);
        reject(error);
      });
    });
  }

  var fontEmbedPromise = null;
  function getFontEmbedCSS() {
    if (fontEmbedPromise) return fontEmbedPromise;
    fontEmbedPromise = (async function () {
      try {
        var css = await (await fetchWithTimeout(CARD_FONTS_URL, 9000)).text();
        var blocks = css.match(/@font-face\s*\{[^}]*\}/g) || [];
        // The cards only ever show latin copy; latin-ext files are dead weight.
        blocks = blocks.filter(function (block) { return block.indexOf('U+0000-00FF') !== -1; });
        var latin = blocks.join('\n');
        if (!latin) return '';
        var urls = [];
        latin.replace(/url\((https:[^)]+)\)/g, function (match, url) { urls.push(url); return match; });
        var unique = urls.filter(function (url, index) { return urls.indexOf(url) === index; });
        var encoded = {};
        await Promise.all(unique.map(async function (url) {
          try {
            var blob = await (await fetchWithTimeout(url, 9000)).blob();
            encoded[url] = await new Promise(function (resolve, reject) {
              var reader = new FileReader();
              reader.onload = function () { resolve(reader.result); };
              reader.onerror = reject;
              reader.readAsDataURL(blob);
            });
          } catch (error) { /* leave this face out rather than break the export */ }
        }));
        var ready = blocks.filter(function (block) {
          var complete = true;
          block.replace(/url\((https:[^)]+)\)/g, function (match, url) {
            if (!encoded[url]) complete = false;
            return match;
          });
          return complete;
        });
        return ready.join('\n').replace(/url\((https:[^)]+)\)/g, function (match, url) {
          return 'url(' + encoded[url] + ')';
        });
      } catch (error) {
        return '';
      }
    })();
    return fontEmbedPromise;
  }

  /* A stalled font/image request must never leave the buttons hanging. */
  function settleWithin(promise, ms) {
    return Promise.race([
      promise,
      new Promise(function (resolve) { window.setTimeout(resolve, ms); })
    ]);
  }

  async function makeCardBlob(template, formatKey) {
    var spec = EXPORT_FORMATS[formatKey];
    var host = document.createElement('div');
    host.setAttribute('aria-hidden', 'true');
    host.style.cssText = 'position:fixed;left:-200vw;top:0;width:' + spec.w + 'px;height:' + spec.h + 'px;' +
      'z-index:-1;pointer-events:none;contain:layout paint size;';
    host.innerHTML = cardHTML(template, spec.kind, {
      greeting: template.greeting[spec.kind],
      boldUmusa: spec.kind !== 'portrait' && template.id !== 'gold'
    });
    var card = host.firstElementChild;
    card.style.width = spec.w + 'px';
    card.style.height = spec.h + 'px';
    document.body.appendChild(host);

    try {
      if (document.fonts && document.fonts.ready) await settleWithin(document.fonts.ready, 5000);
      await settleWithin(waitForImages(host), 5000);
      var fontEmbedCSS = await getFontEmbedCSS();
      var options = {
        width: spec.w,
        height: spec.h,
        pixelRatio: 1,
        cacheBust: false,
        backgroundColor: template.bg
      };
      if (fontEmbedCSS) options.fontEmbedCSS = fontEmbedCSS;
      var render = function () {
        return Promise.race([
          htmlToImage.toBlob(card, options),
          new Promise(function (resolve, reject) {
            window.setTimeout(function () { reject(new Error('Rendering timed out')); }, 20000);
          })
        ]);
      };
      var blob;
      try {
        blob = await render();
      } catch (error) {
        // Safari can choke on very large embedded-font payloads. Retry with the
        // browser's own fallbacks rather than leaving the user with nothing.
        if (!options.fontEmbedCSS) throw error;
        options.fontEmbedCSS = '';
        blob = await render();
      }
      if (!blob) throw new Error('The card could not be rendered.');
      return blob;
    } finally {
      host.remove();
    }
  }

  function slug(value) {
    return String(value).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  }

  function cardFilename(template, formatKey) {
    var spec = EXPORT_FORMATS[formatKey];
    return 'umusa-' + String(template.n).padStart(2, '0') + '-' + slug(template.label) + '-' + spec.w + 'x' + spec.h + '.png';
  }

  var isIOS = /iP(ad|hone|od)/.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

  /* iOS blocks window.open once the click handler has awaited anything, so we
     open the tab while the gesture is live and point it at the PNG later. */
  function preopenTab() {
    if (!isIOS) return null;
    try {
      var win = window.open('', '_blank');
      if (win && win.document && win.document.body) {
        win.document.title = 'Preparing your card…';
        win.document.body.innerHTML = '<p style="font:16px/1.5 -apple-system,sans-serif;padding:32px;text-align:center;color:#2b2140">Preparing your card…</p>';
      }
      return win;
    } catch (error) {
      return null;
    }
  }

  function saveBlob(blob, filename, preopened) {
    var url = URL.createObjectURL(blob);
    if (preopened && !preopened.closed) {
      preopened.location.href = url;
      window.setTimeout(function () { URL.revokeObjectURL(url); }, 120000);
      return;
    }
    var link = document.createElement('a');
    link.href = url;
    link.download = filename;
    if (isIOS) {
      // iOS ignores the download attribute for blobs — open the PNG so it can
      // be saved with a long-press (or the system share sheet).
      link.target = '_blank';
      link.rel = 'noopener';
    }
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(function () { URL.revokeObjectURL(url); }, isIOS ? 120000 : 5000);
  }

  /* Warm the PNG in the background so Download/Share react immediately (and
     iOS keeps its user gesture when the share sheet opens). */
  var cardCache = { key: '', blob: null, pendingKey: '', pending: null };
  var warmTimer = null;

  function cardCacheKey(template, formatKey) {
    return [
      template.id, formatKey, state.name, state.blessing, state.zoom,
      state.panX, state.panY, state.photo.length, state.photo.slice(-24)
    ].join('|');
  }

  function scheduleCardWarm() {
    window.clearTimeout(warmTimer);
    warmTimer = window.setTimeout(function () {
      if (document.visibilityState === 'hidden') return;
      if (state.screen !== 'export') return;
      var template = TPL[state.template];
      if (!template) return;
      var key = cardCacheKey(template, state.format);
      if (cardCache.key === key || cardCache.pendingKey === key) return;
      cardCache.pendingKey = key;
      cardCache.pending = makeCardBlob(template, state.format).then(function (blob) {
        if (cardCache.pendingKey === key) {
          cardCache.key = key;
          cardCache.blob = blob;
          cardCache.pending = null;
          cardCache.pendingKey = '';
        }
        return blob;
      }, function () {
        if (cardCache.pendingKey === key) {
          cardCache.pending = null;
          cardCache.pendingKey = '';
        }
        return null;
      });
    }, 1400);
  }

  async function cardBlobForCurrent() {
    var template = TPL[state.template];
    var key = cardCacheKey(template, state.format);
    if (cardCache.key === key && cardCache.blob) return cardCache.blob;
    if (cardCache.pendingKey === key && cardCache.pending) {
      var pendingBlob = await cardCache.pending;
      if (pendingBlob) return pendingBlob;
    }
    var blob = await makeCardBlob(template, state.format);
    cardCache.key = key;
    cardCache.blob = blob;
    return blob;
  }

  async function runBusy(button, busyLabel, task) {
    var original = button.textContent;
    button.disabled = true;
    button.textContent = busyLabel;
    try {
      return await task();
    } finally {
      button.disabled = false;
      button.textContent = original;
    }
  }

  async function downloadCurrent() {
    var template = TPL[state.template];
    var preopened = preopenTab();
    await runBusy(els.download, 'Preparing…', async function () {
      try {
        var blob = await cardBlobForCurrent();
        saveBlob(blob, cardFilename(template, state.format), preopened);
        toast(isIOS && !preopened
          ? 'Your card is ready. Long-press the image to save it.'
          : 'Your card is ready.');
      } catch (error) {
        if (preopened && !preopened.closed) preopened.close();
        console.error(error);
        toast('Sorry — the card could not be exported. Please try again.');
      }
    });
  }

  /* Must be called synchronously from the tap for iOS/Safari to allow it. */
  function shareBlob(blob, filename, preopened) {
    var file = new File([blob], filename, { type: 'image/png' });
    if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
      return navigator.share({
        files: [file],
        title: 'Umusa Christmas Card',
        text: state.name + ' — with blessings and prayers from Umusa.'
      }).then(function () {
        if (preopened && !preopened.closed) preopened.close();
        toast('Card shared.');
      });
    }
    saveBlob(blob, filename, preopened);
    toast('Sharing is not available here, so we downloaded the card instead.');
    return Promise.resolve();
  }

  async function shareCurrent() {
    var template = TPL[state.template];
    var filename = cardFilename(template, state.format);
    var key = cardCacheKey(template, state.format);

    // Fast path: the PNG is already warm, so share fires inside the tap and
    // Safari does not lose the user gesture.
    if (cardCache.key === key && cardCache.blob) {
      // Keep a tab ready: if the share sheet is unavailable the PNG still
      // opens instead of being swallowed by the popup blocker.
      var preopenedFast = preopenTab();
      try {
        await shareBlob(cardCache.blob, filename, preopenedFast);
      } catch (error) {
        if (error && error.name === 'AbortError') {
          if (preopenedFast && !preopenedFast.closed) preopenedFast.close();
          return;
        }
        console.error(error);
        saveBlob(cardCache.blob, filename, preopenedFast);
        toast('Sharing is not available here, so we downloaded the card instead.');
      }
      return;
    }

    var preopened = preopenTab();
    await runBusy(els.share, 'Preparing…', async function () {
      try {
        var blob = await cardBlobForCurrent();
        if (isIOS) {
          // The async render burns the tap's activation on iOS, so an opened
          // PNG tab is the reliable path instead of a share sheet that fails.
          saveBlob(blob, filename, preopened);
          toast('Your card is ready. Long-press the image to save or share it.');
          return;
        }
        await shareBlob(blob, filename);
      } catch (error) {
        if (preopened && !preopened.closed) preopened.close();
        if (error && error.name === 'AbortError') return;
        console.error(error);
        toast('Sorry — the card could not be shared. Please try the download button.');
      }
    });
  }

  async function downloadAll() {
    if (!els.downloadAll || els.downloadAll.disabled) return;
    var original = els.downloadAll.textContent;
    var preopened = preopenTab();
    els.downloadAll.disabled = true;
    els.downloadAll.textContent = 'Preparing 1 of 5…';
    try {
      var files = {};
      var spec = EXPORT_FORMATS[state.format];
      for (var i = 0; i < TEMPLATES.length; i += 1) {
        var template = TEMPLATES[i];
        els.downloadAll.textContent = 'Preparing ' + (i + 1) + ' of 5…';
        var blob = template.id === state.template
          ? await cardBlobForCurrent()
          : await makeCardBlob(template, state.format);
        files[cardFilename(template, state.format)] = new Uint8Array(await blob.arrayBuffer());
      }
      els.downloadAll.textContent = 'Making ZIP…';
      var zipped = fflate.zipSync(files, { level: 0 });
      saveBlob(new Blob([zipped], { type: 'application/zip' }), 'umusa-christmas-cards-' + state.format + '-' + spec.w + 'x' + spec.h + '.zip', preopened);
      toast('All five cards downloaded.');
    } catch (error) {
      if (preopened && !preopened.closed) preopened.close();
      console.error(error);
      toast('Sorry — the cards could not be zipped. Please try one at a time.');
    } finally {
      els.downloadAll.disabled = false;
      els.downloadAll.textContent = original;
    }
  }

  /* ----------------------------------------------------------
     Photo upload + framing
     ---------------------------------------------------------- */
  function readFile(file) {
    return new Promise(function (resolve, reject) {
      var reader = new FileReader();
      reader.onload = function () { resolve(String(reader.result)); };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  async function handlePhoto(file) {
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      toast('That photo is over 10 MB. Please choose a smaller file.');
      els.photoInput.value = '';
      return;
    }
    try {
      var dataUrl = await readFile(file);
      var image = new Image();
      image.src = dataUrl;
      if (image.decode) await image.decode();
      state.photo = dataUrl;
      state.panX = 0;
      state.panY = 0;
      renderCards();
      toast('Photo added.');
    } catch (error) {
      console.error(error);
      toast('We could not read that image. Please try a JPG or PNG.');
    } finally {
      els.photoInput.value = '';
    }
  }

  /* ----------------------------------------------------------
     Drag to reposition (uses container-query percentage units)
     ---------------------------------------------------------- */
  var drag = null;

  document.addEventListener('pointerdown', function (event) {
    var photo = event.target.closest ? event.target.closest('.preview-card .card__photo') : null;
    if (!photo) return;
    var card = photo.closest('.card');
    if (!card) return;
    drag = {
      card: card,
      startX: event.clientX,
      startY: event.clientY,
      panX: state.panX,
      panY: state.panY
    };
    photo.classList.add('is-dragging');
    if (photo.setPointerCapture) {
      try { photo.setPointerCapture(event.pointerId); } catch (error) { /* ignore */ }
    }
    event.preventDefault();
  });

  document.addEventListener('pointermove', function (event) {
    if (!drag) return;
    var rect = drag.card.getBoundingClientRect();
    if (!rect.width) return;
    var limit = maxPan();
    var dx = ((event.clientX - drag.startX) / rect.width) * 100;
    var dy = ((event.clientY - drag.startY) / rect.width) * 100;
    state.panX = Math.max(-limit, Math.min(limit, drag.panX + dx));
    state.panY = Math.max(-limit, Math.min(limit, drag.panY + dy));
    syncCardVars();
  });

  function endDrag() {
    if (!drag) return;
    $$('.card__photo.is-dragging').forEach(function (photo) { photo.classList.remove('is-dragging'); });
    drag = null;
  }
  document.addEventListener('pointerup', endDrag);
  document.addEventListener('pointercancel', endDrag);

  /* ----------------------------------------------------------
     Events
     ---------------------------------------------------------- */
  document.addEventListener('click', function (event) {
    var go = event.target.closest ? event.target.closest('[data-go]') : null;
    if (go) {
      event.preventDefault();
      showScreen(go.getAttribute('data-go'));
      return;
    }

    var templateButton = event.target.closest ? event.target.closest('[data-template]') : null;
    if (templateButton) {
      state.template = templateButton.getAttribute('data-template');
      renderStudio();
      renderExport();
      renderThumbs();
      return;
    }

    var cyclePreview = event.target.closest ? event.target.closest('[data-cycle-preview]') : null;
    if (cyclePreview) {
      var previewIndex = PREVIEW_ORDER.indexOf(state.studioFormat);
      state.studioFormat = PREVIEW_ORDER[(previewIndex + 1) % PREVIEW_ORDER.length];
      renderStudio();
      updateFormatUI();
      return;
    }

    var cycleExport = event.target.closest ? event.target.closest('[data-cycle-export]') : null;
    if (cycleExport) {
      var exportIndex = FORMAT_ORDER.indexOf(state.format);
      state.format = FORMAT_ORDER[(exportIndex + 1) % FORMAT_ORDER.length];
      renderExport();
      updateFormatUI();
      return;
    }

    var formatButton = event.target.closest ? event.target.closest('[data-format-option]') : null;
    if (formatButton) {
      state.format = formatButton.getAttribute('data-format-option');
      if (!EXPORT_FORMATS[state.format]) state.format = 'portrait';
      renderExport();
      updateFormatUI();
      return;
    }

    var preset = event.target.closest ? event.target.closest('[data-preset]') : null;
    if (preset) {
      var key = preset.getAttribute('data-preset');
      if (key === 'own') {
        els.blessing.focus();
        els.blessing.select();
        syncPresetChips();
        return;
      }
      if (PRESETS[key] != null) {
        state.blessing = PRESETS[key];
        els.blessing.value = state.blessing;
        updateCounts();
        syncPresetChips();
        renderCards();
      }
    }
  });

  els.name.addEventListener('input', function () {
    state.name = els.name.value;
    updateCounts();
    renderCards();
  });

  els.blessing.addEventListener('input', function () {
    state.blessing = els.blessing.value;
    updateCounts();
    syncPresetChips();
    renderCards();
  });

  els.zoom.addEventListener('input', function () {
    state.zoom = Math.max(1, Math.min(2, Number(els.zoom.value) / 100));
    state.panX = Math.max(-maxPan(), Math.min(maxPan(), state.panX));
    state.panY = Math.max(-maxPan(), Math.min(maxPan(), state.panY));
    syncZoomUI();
    syncCardVars();
  });

  $('#recenter').addEventListener('click', function () {
    state.panX = 0;
    state.panY = 0;
    syncCardVars();
    toast('Photo recentered.');
  });

  els.photoInput.addEventListener('change', function () {
    var file = els.photoInput.files && els.photoInput.files[0];
    handlePhoto(file);
  });

  els.download.addEventListener('click', downloadCurrent);
  els.share.addEventListener('click', shareCurrent);
  els.downloadAll.addEventListener('click', downloadAll);
  els.video.addEventListener('click', function () {
    toast('Video cards are coming soon — download your PNG to share it today.');
  });

  $('#studio-form').addEventListener('submit', function (event) { event.preventDefault(); });

  var onMediaChange = function () {
    if (state.screen === 'studio') renderStudio();
  };
  if (mqMobile.addEventListener) mqMobile.addEventListener('change', onMediaChange);
  else if (mqMobile.addListener) mqMobile.addListener(onMediaChange);

  /* ----------------------------------------------------------
     Boot
     ---------------------------------------------------------- */
  state.name = els.name.value;
  state.blessing = els.blessing.value;
  renderAll();
  showScreen('welcome');
})();

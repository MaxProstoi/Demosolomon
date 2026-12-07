/*
 * Спільна логіка всіх дизайнів. Розмітка в кожного своя, а поведінка керується атрибутами:
 *   data-i18n="path"                 текст із content.js
 *   data-i18n-attr="attr:path;..."   атрибути з content.js
 *   data-list="path" + <template>    список; усередині data-f, data-f-attr, data-if, data-num, data-icon-f
 *   data-icon="name"                 інлайн SVG
 */
(function () {
  'use strict';

  var CONTENT = window.CONTENT;
  var LANGS = ['uk', 'ru'];
  var STORE_KEY = 'sp-demo-lang';
  var PHONE_DIGITS = 10;
  var DESKTOP_QUERY = '(min-width: 1024px)';
  var root = document.documentElement;
  var page = document.body.getAttribute('data-page') || 'index';
  var lang = 'uk';

  /* ---------- іконки ---------- */
  var ICONS = {
    phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>',
    send: '<path d="M21 4 3 11l6 2 2 7 3-4 5 4z M9 13l8-6-6 8"/>',
    telegram: '<path d="M21 4 3 11l6 2 2 7 3-4 5 4z M9 13l8-6-6 8"/>',
    viber: '<path d="M12 3c6 0 9 2.5 9 8s-3 8-9 8l-4 3v-3.6C4.5 17 3 14.5 3 11c0-5.5 3-8 9-8z M9 8c0 4 3 7 7 7l1-2-2.5-1-1 1c-1.5-.5-2.5-1.5-3-3l1-1-1-2.5z"/>',
    whatsapp: '<path d="M3 21l1.5-4.5A9 9 0 1 1 8 19.5z M9 8c0 4 3 7 7 7l1-2-2.5-1-1 1c-1.5-.5-2.5-1.5-3-3l1-1-1-2.5z"/>',
    mail: '<path d="M3 6h18v12H3z M3 7l9 7 9-7"/>',
    pin: '<path d="M12 21s7-6 7-11a7 7 0 0 0-14 0c0 5 7 11 7 11z M12 7.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z"/>',
    grid: '<path d="M4 4h6v6H4z M14 4h6v6h-6z M4 14h6v6H4z M14 14h6v6h-6z"/>',
    arrow: '<path d="M5 12h14 M13 6l6 6-6 6"/>',
    left: '<path d="M19 12H5 M11 6l-6 6 6 6"/>',
    shield: '<path d="M12 3l8 3v6c0 5-3.5 7.5-8 9-4.5-1.5-8-4-8-9V6z M9 12l2 2 4-4"/>',
    badge: '<path d="M12 3l2.6 5.5 5.9.8-4.3 4.1 1.1 5.9-5.3-2.9-5.3 2.9 1.1-5.9-4.3-4.1 5.9-.8z"/>',
    bank: '<path d="M3 9l9-5 9 5z M5 10v7 M10 10v7 M14 10v7 M19 10v7 M3 20h18"/>',
    land: '<path d="M3 11l9-7 9 7 M5 10v10h14V10 M10 20v-6h4v6"/>',
    clock: '<path d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z M12 7v5l3 3"/>',
    family: '<path d="M9 4a3 3 0 1 0 0 6 3 3 0 0 0 0-6z M3 20a6 6 0 0 1 12 0 M16 6a2.5 2.5 0 1 1 0 5 M17 14a5 5 0 0 1 4 5"/>',
    scroll: '<path d="M6 3h9l4 4v14H6z M15 3v4h4 M9 12h7 M9 16h7"/>',
    case: '<path d="M3 8h18v12H3z M9 8V5h6v3 M3 13h18"/>',
    idea: '<path d="M9 18h6 M10 21h4 M12 3a6 6 0 0 0-3.5 10.9V15h7v-1.1A6 6 0 0 0 12 3z"/>',
    calc: '<path d="M6 3h12v18H6z M9 7h6 M9 12h.01 M12 12h.01 M15 12h.01 M9 16h.01 M12 16h.01 M15 16h.01"/>'
  };

  function iconSvg(name) {
    return '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + (ICONS[name] || '') + '</svg>';
  }

  /* ---------- допоміжне ---------- */
  function $(selector, scope) { return (scope || document).querySelector(selector); }
  function $all(selector, scope) { return Array.prototype.slice.call((scope || document).querySelectorAll(selector)); }

  function lookup(path) {
    return path.split('.').reduce(function (node, key) {
      return node === undefined || node === null ? undefined : node[key];
    }, CONTENT[lang]);
  }

  function parsePairs(value) {
    return value.split(';').filter(Boolean).map(function (pair) {
      var parts = pair.split(':');
      return { attr: parts[0].trim(), key: parts.slice(1).join(':').trim() };
    });
  }

  function readStored() {
    try {
      return window.localStorage.getItem(STORE_KEY);
    } catch (error) {
      console.info('Сховище недоступне, мова за замовчуванням.', error.name);
      return null;
    }
  }
  function writeStored(value) {
    try {
      window.localStorage.setItem(STORE_KEY, value);
    } catch (error) {
      console.info('Мову не збережено: сховище недоступне.', error.name);
    }
  }

  function formatNumber(index, style) {
    var number = index + 1;
    if (style === 'roman') return ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'][index] || String(number);
    if (style === 'pad') return (number < 10 ? '0' : '') + number;
    return String(number);
  }

  /* ---------- рендер ---------- */
  function applyText(scope) {
    $all('[data-i18n]', scope).forEach(function (el) {
      var value = lookup(el.getAttribute('data-i18n'));
      if (value !== undefined) el.textContent = value;
    });
    $all('[data-i18n-attr]', scope).forEach(function (el) {
      parsePairs(el.getAttribute('data-i18n-attr')).forEach(function (pair) {
        var value = lookup(pair.key);
        if (value !== undefined) el.setAttribute(pair.attr, value);
      });
    });
    $all('[data-icon]', scope).forEach(function (el) {
      // Лише статичні рядки з ICONS, жодних даних користувача.
      el.innerHTML = iconSvg(el.getAttribute('data-icon'));
    });
  }

  function fieldValue(item, key) { return key === '.' ? item : item[key]; }

  function fillItem(fragment, item, index) {
    $all('[data-if]', fragment).forEach(function (el) {
      var value = item[el.getAttribute('data-if')];
      if (!value || (Array.isArray(value) && !value.length)) el.remove();
    });
    $all('[data-f]', fragment).forEach(function (el) {
      el.textContent = fieldValue(item, el.getAttribute('data-f'));
    });
    $all('[data-f-attr]', fragment).forEach(function (el) {
      parsePairs(el.getAttribute('data-f-attr')).forEach(function (pair) {
        el.setAttribute(pair.attr, fieldValue(item, pair.key));
      });
    });
    $all('[data-num]', fragment).forEach(function (el) {
      el.textContent = formatNumber(index, el.getAttribute('data-num'));
    });
    $all('[data-icon-f]', fragment).forEach(function (el) {
      el.innerHTML = iconSvg(item[el.getAttribute('data-icon-f')]);
    });
    $all('[data-sublist]', fragment).forEach(function (el) {
      renderInto(el, item[el.getAttribute('data-sublist')] || []);
    });
    applyText(fragment);
  }

  function renderInto(container, items) {
    var template = $(':scope > template', container);
    if (!template) return;
    $all(':scope > [data-item]', container).forEach(function (el) { el.remove(); });
    items.forEach(function (item, index) {
      var fragment = template.content.cloneNode(true);
      fillItem(fragment, item, index);
      Array.prototype.forEach.call(fragment.children, function (child) { child.setAttribute('data-item', ''); });
      container.appendChild(fragment);
    });
  }

  function renderLists() {
    $all('[data-list]').forEach(function (container) {
      var openIndexes = $all(':scope > [data-item]', container).reduce(function (found, el, index) {
        return el.open ? found.concat(index) : found;
      }, []);
      renderInto(container, lookup(container.getAttribute('data-list')) || []);
      $all(':scope > [data-item]', container).forEach(function (el, index) {
        if (openIndexes.indexOf(index) !== -1) el.open = true;
      });
    });
  }

  function setLanguage(next) {
    lang = LANGS.indexOf(next) !== -1 ? next : 'uk';
    root.lang = lang;
    var titleKey = 'meta.title' + (page === 'index' ? 'Index' : page.toUpperCase());
    document.title = lookup(titleKey) || document.title;
    renderLists();
    applyText(document);
    $all('[data-lang]').forEach(function (button) {
      button.setAttribute('aria-pressed', String(button.getAttribute('data-lang') === lang));
    });
  }

  function initLanguage() {
    var fromUrl = new URLSearchParams(window.location.search).get('lang');
    var isUrlValid = LANGS.indexOf(fromUrl) !== -1;
    if (isUrlValid) writeStored(fromUrl);
    setLanguage(isUrlValid ? fromUrl : readStored() || 'uk');

    document.addEventListener('click', function (event) {
      var button = event.target.closest('[data-lang]');
      if (!button) return;
      setLanguage(button.getAttribute('data-lang'));
      writeStored(lang);
      var url = new URL(window.location.href);
      if (url.searchParams.has('lang')) {
        url.searchParams.set('lang', lang);
        window.history.replaceState(null, '', url);
      }
    });
  }

  /* ---------- елементи демо: плашка, кнопка зміни дизайну, нижня панель ---------- */
  function buildChrome() {
    var badge = document.createElement('p');
    badge.className = 'demo-badge';
    badge.setAttribute('data-i18n', 'ui.demoBadge');
    document.body.insertBefore(badge, document.body.firstChild);

    if (page === 'index') return;

    var switcher = document.createElement('a');
    switcher.className = 'design-switch';
    switcher.href = '../';
    switcher.innerHTML = iconSvg('grid') + '<span data-i18n="ui.switchDesign"></span>';
    document.body.appendChild(switcher);

    var bar = document.createElement('nav');
    bar.className = 'mobile-bar';
    bar.setAttribute('data-i18n-attr', 'aria-label:ui.quickActions');
    bar.innerHTML =
      '<a class="mobile-bar__call" data-i18n-attr="href:contacts.phone1Href">' + iconSvg('phone') + '<span data-i18n="ui.call"></span></a>' +
      '<a class="mobile-bar__apply" href="#form">' + iconSvg('send') + '<span data-i18n="ui.leaveRequest"></span></a>';
    document.body.appendChild(bar);
  }

  /* ---------- мобільне меню ---------- */
  function initMenu() {
    var burger = $('[data-burger]');
    var menu = $('[data-menu]');
    if (!burger || !menu) return;
    var desktop = window.matchMedia(DESKTOP_QUERY);

    function setOpen(open) {
      root.classList.toggle('menu-open', open);
      burger.setAttribute('aria-expanded', String(open));
      $all('main, footer, .mobile-bar, .design-switch').forEach(function (el) { el.inert = open; });
    }

    burger.addEventListener('click', function () {
      setOpen(burger.getAttribute('aria-expanded') !== 'true');
    });
    menu.addEventListener('click', function (event) {
      if (event.target.closest('a')) setOpen(false);
    });
    document.addEventListener('keydown', function (event) {
      if (event.key !== 'Escape' || !root.classList.contains('menu-open')) return;
      setOpen(false);
      burger.focus();
    });
    desktop.addEventListener('change', function (event) { if (event.matches) setOpen(false); });
  }

  /* ---------- вкладки практик ---------- */
  function initTabs() {
    $all('[role="tablist"]').forEach(function (list) {
      var tabs = $all('[role="tab"]', list);

      function select(tab, focus) {
        tabs.forEach(function (other) {
          var active = other === tab;
          other.setAttribute('aria-selected', String(active));
          other.tabIndex = active ? 0 : -1;
          document.getElementById(other.getAttribute('aria-controls')).hidden = !active;
        });
        if (focus) tab.focus();
      }

      list.addEventListener('click', function (event) {
        var tab = event.target.closest('[role="tab"]');
        if (tab) select(tab, false);
      });
      list.addEventListener('keydown', function (event) {
        var current = tabs.indexOf(document.activeElement);
        if (current === -1) return;
        var targets = {
          ArrowRight: (current + 1) % tabs.length,
          ArrowLeft: (current - 1 + tabs.length) % tabs.length,
          Home: 0,
          End: tabs.length - 1
        };
        if (targets[event.key] === undefined) return;
        event.preventDefault();
        select(tabs[targets[event.key]], true);
      });
    });
  }

  /* ---------- форма ---------- */

  // Повертає цифри номера після коду +38 (очікується 0XXXXXXXXX).
  function phoneDigits(value) {
    var digits = value.replace(/\D/g, '');
    var hasCode = value.trim().indexOf('+38') === 0 || digits.indexOf('380') === 0;
    if (hasCode) digits = digits.slice(2);
    else if (digits.indexOf('80') === 0) digits = digits.slice(1);
    if (digits && digits.charAt(0) !== '0') digits = '0' + digits;
    return digits;
  }

  function formatPhone(value) {
    var raw = value.trim();
    if (raw === '+' || raw === '+3') return raw;
    if (raw === '3') return '+3';
    // Чужі коди (+48, 00380…) не переписуємо: хай валідація їх відхилить.
    if ((raw.charAt(0) === '+' && raw.indexOf('+38') !== 0) || raw.indexOf('00') === 0) return value;
    var digits = phoneDigits(value);
    // Зайві цифри не обрізаємо мовчки.
    if (digits.length > PHONE_DIGITS) return value;
    if (!digits) return raw.indexOf('+38') === 0 || raw === '38' ? '+38 ' : '';
    var result = '+38 ' + digits.slice(0, 3);
    if (digits.length > 3) result += ' ' + digits.slice(3, 6);
    if (digits.length > 6) result += '-' + digits.slice(6, 8);
    if (digits.length > 8) result += '-' + digits.slice(8, 10);
    return result;
  }

  function isValidPhone(value) {
    var hasOtherChars = /[^\d\s()+-]/.test(value);
    var digits = value.replace(/\D/g, '');
    // Дозволені лише 0XXXXXXXXX, 380XXXXXXXXX та 80XXXXXXXXX.
    return !hasOtherChars && /^(38|8)?0\d{9}$/.test(digits);
  }

  function initForm() {
    var form = $('[data-form]');
    if (!form) return;
    var phone = form.elements.phone;
    var status = $('[data-form-status]', form);
    var rules = [
      { field: form.elements.name, key: 'form.errName', ok: function (el) { return el.value.trim().length > 0; } },
      { field: phone, key: 'form.errPhone', ok: function (el) { return isValidPhone(el.value); } },
      { field: form.elements.consent, key: 'form.errConsent', ok: function (el) { return el.checked; } }
    ];

    function setMessage(box, key) {
      if (key) {
        box.setAttribute('data-i18n', key);
        box.textContent = lookup(key);
      } else {
        box.removeAttribute('data-i18n');
        box.textContent = '';
      }
    }

    function setError(rule, invalid) {
      rule.field.setAttribute('aria-invalid', String(invalid));
      setMessage(document.getElementById(rule.field.id + '-error'), invalid ? rule.key : null);
    }

    phone.addEventListener('input', function (event) {
      var deleting = String(event.inputType || '').indexOf('delete') === 0;
      if (phone.selectionStart !== phone.value.length) return;
      if (deleting) {
        if (phone.value.replace(/\D/g, '').length <= 2) phone.value = '';
        return;
      }
      phone.value = formatPhone(phone.value);
    });
    phone.addEventListener('blur', function () {
      // Не обрізаємо зайві цифри мовчки: некоректний номер лишаємо для помилки.
      if (phone.value && isValidPhone(phone.value)) phone.value = formatPhone(phone.value);
    });

    rules.forEach(function (rule) {
      var eventName = rule.field.type === 'checkbox' ? 'change' : 'input';
      rule.field.addEventListener(eventName, function () {
        setMessage(status, null);
        if (rule.field.getAttribute('aria-invalid') === 'true' && rule.ok(rule.field)) setError(rule, false);
      });
    });

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      setMessage(status, null);
      var failed = rules.filter(function (rule) {
        var invalid = !rule.ok(rule.field);
        setError(rule, invalid);
        return invalid;
      });
      if (failed.length) {
        failed[0].field.focus();
        return;
      }
      // Демо: нічого не надсилається на сервер.
      form.reset();
      setMessage(status, 'form.success');
    });
  }

  /* ---------- каруселі, поява при прокрутці, заглушки фото ---------- */
  function initCarousels() {
    $all('[data-scroll]').forEach(function (button) {
      button.addEventListener('click', function () {
        var track = document.getElementById(button.getAttribute('aria-controls'));
        var direction = button.getAttribute('data-scroll') === 'next' ? 1 : -1;
        var card = $(':scope > [data-item]', track);
        track.scrollBy({ left: direction * (card ? card.offsetWidth + 16 : track.clientWidth) });
      });
    });
  }

  function initReveal() {
    var targets = $all('[data-reveal]');
    var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || !('IntersectionObserver' in window)) return;
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -40px 0px' });
    root.classList.add('reveal-on');
    targets.forEach(function (el) { observer.observe(el); });
  }

  function placeholderFor(label) {
    var initials = label.split(/\s+/).slice(0, 2).map(function (word) { return word.charAt(0); }).join('').toUpperCase();
    var safe = initials.replace(/[<>&"']/g, '');
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 500"><rect width="400" height="500" fill="#2f3a5c"/><text x="200" y="280" font-family="sans-serif" font-size="110" fill="#fff" text-anchor="middle">' + safe + '</text></svg>';
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }

  function initImageFallback() {
    function replace(img) {
      if (img.getAttribute('data-fallback')) return;
      img.setAttribute('data-fallback', '1');
      img.src = placeholderFor(img.alt || '—');
    }
    document.addEventListener('error', function (event) {
      if (event.target.tagName === 'IMG') replace(event.target);
    }, true);
    $all('img[src]').forEach(function (img) {
      if (img.complete && !img.naturalWidth && img.loading !== 'lazy') replace(img);
    });
  }

  buildChrome();
  initLanguage();
  initImageFallback();
  initMenu();
  initTabs();
  initForm();
  initCarousels();
  initReveal();

  // Контент з'являється після рендеру, тому якір з адреси прокручуємо повторно.
  if (window.location.hash.length > 1) {
    var anchor = document.getElementById(window.location.hash.slice(1));
    if (anchor) anchor.scrollIntoView();
  }

  window.SPDemo = { formatPhone: formatPhone, isValidPhone: isValidPhone };
})();

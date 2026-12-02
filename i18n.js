/* =====================================================================
   IDIOMAS (español / inglés)

   · El español está escrito directamente en index.html.
   · Aquí abajo están las traducciones al INGLÉS. Para cambiar un texto en
     inglés, edítalo en el bloque "en". Cada clave corresponde a un
     elemento de index.html que tiene data-i18n="clave".
   · El idioma se elige solo: si el navegador/PC está en español se ve en
     español; en cualquier otro idioma se ve en inglés. El visitante
     puede cambiarlo con el botón ES / EN del menú (se recuerda su elección).
   ===================================================================== */
(function () {
  'use strict';

  var EN = {
    'meta.title': 'Samuel Machado · Video Editor',
    'meta.desc': 'Samuel Machado, video editor. Dynamic editing, color and pacing for YouTube, Shorts, Reels and vlogs.',

    'loader.text': 'SAMUEL MACHADO · VIDEO EDITOR',

    'nav.work': 'Work',
    'nav.reviews': 'Reviews',
    'nav.about': 'About me',
    'nav.cta': 'Let’s talk!',
    'nav.menu': 'Menu',
    'nav.home': 'Home',

    'hero.badge': 'VIDEO EDITOR &amp; CONTENT CREATOR',
    'hero.statement': 'I turn your footage into videos that <span class="hl">hook and sell</span>.',
    'hero.sub': 'Specialist in dynamic editing, color and pacing for YouTube, Reels and vlogs.',
    'hero.cta1': 'See my work <span class="arrow">→</span>',
    'hero.cta2': 'Contact',

    'work.eyebrow': 'Portfolio',
    'work.title': '<span class="blue">Work</span>',
    'work.soon': 'Coming soon',

    'sound.off': 'Tap for sound',
    'sound.on': 'Sound on',
    'sound.offAria': 'Turn sound on',
    'sound.onAria': 'Mute',

    'rev.eyebrow': 'Clients',
    'rev.title': 'What they <span class="blue">say</span>',
    'rev.stars5': '5 out of 5',
    'rev.stars4': '4 out of 5',
    'rev.q1': '“A very responsible and professional person. Meets deadlines, adapts to the type of content requested and is proactive, finding solutions to any problems that come up while editing. 10/10, highly recommended!”',
    'rev.r1': 'GTA 6 channel · YouTube',
    'rev.q2': '“I’d highlight his speed, great attitude and on-time delivery. For future projects I’d only strengthen proactive communication and attention to the initial details, but he has a very solid foundation.”',
    'rev.r2': 'Creator · YouTube',
    'rev.q3': '“Punctual, organized, good editing style and eager to improve.”',
    'rev.r3': 'Clothing brand · Social media',
    'rev.channel': 'View channel',
    'rev.profile': 'View profile',
    'rev.newTab': '(opens in a new tab)',

    'about.title': 'About <span style="color:var(--blue)">me</span>',
    'about.p1': 'I’m Samuel Machado, an editor passionate about visual rhythm and storytelling. I love turning ideas into videos that grab attention from the very first second.',
    'about.p2': 'I’ve spent more than a year teaching myself to take your videos from ordinary to professional.',
    'about.vision': 'You’ll be happy with the result.',

    'contact.title': 'Let’s work<br><span class="blue">together.</span>',
    'contact.whatsapp': 'https://wa.me/573117426248?text=Hi%20Samuel,%20I%27d%20like%20to%20know%20more%20about%20your%20video%20editing%20services.',
    'contact.email': 'https://mail.google.com/mail/?view=cm&fs=1&to=contactosenizz@gmail.com&su=Contact%20from%20your%20portfolio&body=Hi%20Samuel,%20I%27d%20like%20to%20know%20more%20about%20your%20services.',

    'footer.copy': '© 2026 Samuel Machado. All rights reserved.'
  };

  // Textos que solo crea el JavaScript (no están en index.html)
  var ES_DYNAMIC = {
    'work.soon': 'Próximamente',
    'sound.off': 'Toca para sonido',
    'sound.on': 'Sonido activado',
    'sound.offAria': 'Activar sonido',
    'sound.onAria': 'Silenciar',
    'rev.channel': 'Ver canal',
    'rev.profile': 'Ver perfil',
    'rev.newTab': '(se abre en otra pestaña)'
  };

  var ES = {};           // se rellena leyendo el español de index.html
  var captured = false;
  var STORE = 'samuel-lang';

  function detect() {
    try {
      var saved = localStorage.getItem(STORE);
      if (saved === 'es' || saved === 'en') return saved;
    } catch (e) {}
    var langs = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || 'es'];
    return String(langs[0] || 'es').toLowerCase().indexOf('es') === 0 ? 'es' : 'en';
  }

  // Guarda el español original de cada elemento antes de cambiar nada
  function capture() {
    if (captured) return;
    captured = true;
    each('[data-i18n]', function (el, k) { ES[k] = el.innerHTML.trim(); }, 'i18n');
    each('[data-i18n-aria]', function (el, k) { ES[k] = el.getAttribute('aria-label'); }, 'i18nAria');
    each('[data-i18n-href]', function (el, k) { ES[k] = el.getAttribute('href'); }, 'i18nHref');
    ES['meta.title'] = document.title;
    var d = document.querySelector('meta[name="description"]');
    if (d) ES['meta.desc'] = d.getAttribute('content');
    for (var k in ES_DYNAMIC) if (!(k in ES)) ES[k] = ES_DYNAMIC[k];
  }

  function each(sel, fn, dataKey) {
    var list = document.querySelectorAll(sel);
    for (var i = 0; i < list.length; i++) fn(list[i], list[i].dataset[dataKey]);
  }

  var I18N = {
    lang: 'es',
    t: function (key) {
      var dict = I18N.lang === 'en' ? EN : ES;
      if (key in dict) return dict[key];
      return ES[key] || ES_DYNAMIC[key] || key;
    },
    apply: function () {
      capture();
      var t = I18N.t;
      each('[data-i18n]', function (el, k) {
        var v = t(k);
        if (el.innerHTML.trim() !== v) el.innerHTML = v;
      }, 'i18n');
      each('[data-i18n-aria]', function (el, k) { el.setAttribute('aria-label', t(k)); }, 'i18nAria');
      each('[data-i18n-href]', function (el, k) { el.setAttribute('href', t(k)); }, 'i18nHref');
      document.title = t('meta.title');
      var d = document.querySelector('meta[name="description"]');
      if (d) d.setAttribute('content', t('meta.desc'));
      document.documentElement.lang = I18N.lang;
      each('.lang-btn', function (el) {
        var on = el.dataset.lang === I18N.lang;
        el.classList.toggle('is-active', on);
        el.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
    },
    set: function (lang, remember) {
      if (lang !== 'es' && lang !== 'en') return;
      var changed = lang !== I18N.lang;
      I18N.lang = lang;
      if (remember) { try { localStorage.setItem(STORE, lang); } catch (e) {} }
      I18N.apply();
      if (changed) {
        var ev;
        try { ev = new CustomEvent('langchange', { detail: lang }); }
        catch (e) { ev = document.createEvent('CustomEvent'); ev.initCustomEvent('langchange', false, false, lang); }
        document.dispatchEvent(ev);
      }
    }
  };
  window.I18N = I18N;

  function init() {
    try {
      capture();
      I18N.lang = detect();
      I18N.apply();
      document.addEventListener('click', function (e) {
        var btn = e.target.closest && e.target.closest('.lang-btn');
        if (btn) { e.preventDefault(); I18N.set(btn.dataset.lang, true); }
      });
    } catch (err) {
      console.warn('[i18n] falló, la página se queda en español:', err);
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();

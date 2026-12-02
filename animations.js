/* Portafolio Samuel Machado — scripts (sin módulos, sin dependencias) */
(function () {
  'use strict';

  function safe(fn, name) {
    try { fn(); } catch (err) { console.warn('[init] ' + name + ' falló:', err); }
  }

  // Texto traducido (i18n.js). Si no cargó, se usa el español.
  var ES_FALLBACK = { 'work.soon': 'Próximamente', 'sound.off': 'Toca para sonido', 'sound.on': 'Sonido activado',
    'sound.offAria': 'Activar sonido', 'sound.onAria': 'Silenciar', 'rev.newTab': '(se abre en otra pestaña)' };
  function T(key) {
    try { if (window.I18N) return window.I18N.t(key); } catch (e) {}
    return ES_FALLBACK[key] || key;
  }

  var PLAY_SVG ='<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>';
  var isTouch = window.matchMedia('(hover: none)').matches;

  /* ===== LOADER ===== */
  function initLoader() {
    var loader = document.getElementById('loader');
    var start = Date.now();
    var MIN = 1500;  // tiempo mínimo para que se vea el logo
    var done = false;

    function hide() {
      if (done) return;
      done = true;
      var wait = Math.max(0, MIN - (Date.now() - start));
      setTimeout(function () {
        if (loader) loader.classList.add('is-hidden');
        document.body.classList.remove('is-loading');
        document.body.classList.add('is-ready');
      }, wait);
    }

    window.addEventListener('load', hide);
    setTimeout(hide, 3000); // no esperar nunca más de 3 s
  }

  /* ===== HAMBURGER ===== */
  function initMenu() {
    var hamburger = document.getElementById('hamburger');
    var mobileMenu = document.getElementById('mobileMenu');
    if (!hamburger || !mobileMenu) return;

    hamburger.addEventListener('click', function (e) {
      e.preventDefault();
      hamburger.classList.toggle('open');
      mobileMenu.classList.toggle('open');
    });
    mobileMenu.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () {
        hamburger.classList.remove('open');
        mobileMenu.classList.remove('open');
      });
    });
  }

  /* ===== CÍRCULO QUE SIGUE AL CURSOR ===== */
  function initOrbits() {
    document.querySelectorAll('[data-orbit-zone]').forEach(function (zone) {
      var glow = zone.querySelector('.cursor-glow');
      if (!glow || isTouch) return;

      var homeX = parseFloat(zone.dataset.homeX || '0.8');
      var homeY = parseFloat(zone.dataset.homeY || '0.3');
      var w = zone.offsetWidth, h = zone.offsetHeight;
      var target = { x: w * homeX, y: h * homeY };
      var gpos = { x: target.x, y: target.y };
      var inside = false;
      var running = false;
      var visible = false;

      function setHome() {
        w = zone.offsetWidth; h = zone.offsetHeight;
        if (!inside) { target.x = w * homeX; target.y = h * homeY; }
      }

      function frame() {
        gpos.x = target.x;  // sin retardo: sigue al cursor al instante
        gpos.y = target.y;
        glow.style.transform = 'translate3d(' + gpos.x + 'px,' + gpos.y + 'px,0)';
        if (visible) requestAnimationFrame(frame); else running = false;
      }
      function startLoop() {
        if (running) return;
        running = true;
        requestAnimationFrame(frame);
      }

      // Solo anima cuando la sección está en pantalla
      if ('IntersectionObserver' in window) {
        new IntersectionObserver(function (entries) {
          visible = entries[0].isIntersecting;
          if (visible) startLoop();
        }, { threshold: 0 }).observe(zone);
      } else {
        visible = true; startLoop();
      }

      zone.addEventListener('mousemove', function (e) {
        var r = zone.getBoundingClientRect();
        target.x = e.clientX - r.left;
        target.y = e.clientY - r.top;
        if (!inside) {
          // primera entrada: el círculo aparece directamente bajo el cursor
          gpos.x = target.x; gpos.y = target.y;
          inside = true;
          glow.classList.add('is-active');
        }
      });
      zone.addEventListener('mouseleave', function () {
        inside = false;
        glow.classList.remove('is-active');
      });

      window.addEventListener('resize', setHome);
    });
  }

  /* ===== TARJETAS DE PROYECTO (video o placeholder) ===== */
  function initCards() {
    document.querySelectorAll('.proyecto-card').forEach(function (card) {
      if (card.children.length > 0) return; // ya montada
      var src = (card.dataset.src || '').trim();
      var title = card.dataset.title || '';

      if (!src) {
        card.classList.add('is-placeholder');
        card.innerHTML =
          '<div class="ph">' +
            '<div class="ph-icon">' + PLAY_SVG + '</div>' +
            '<div class="ph-title"></div>' +
            '<div class="ph-note" data-i18n="work.soon">' + T('work.soon') + '</div>' +
          '</div>';
        card.querySelector('.ph-title').textContent = title;
        return;
      }

      // --- Enlace de TikTok / Instagram / YouTube: reproductor de la plataforma ---
      var embed = toEmbed(src);
      if (embed) {
        card.classList.add('has-embed', 'is-' + embed.platform);

        // Abierto con doble clic (file://): YouTube bloquea su reproductor (error 153).
        // En ese caso se muestra la miniatura con un enlace a YouTube.
        if (embed.platform === 'youtube' && location.protocol === 'file:') {
          var a = document.createElement('a');
          a.className = 'yt-fallback';
          a.href = 'https://www.youtube.com/watch?v=' + embed.id;
          a.target = '_blank';
          a.rel = 'noopener';
          a.innerHTML = '<img alt="" src="https://i.ytimg.com/vi/' + embed.id + '/hqdefault.jpg">' +
            '<span class="play-btn">' + PLAY_SVG + '</span>';
          card.appendChild(a);
          return;
        }

        // YouTube: empieza pausado mostrando su miniatura. Al hacer clic se
        // carga el reproductor ahí mismo, con sonido y en bucle.
        if (embed.platform === 'youtube') {
          var poster = makePoster(title);
          var img = poster.querySelector('img');
          img.src = 'https://i.ytimg.com/vi/' + embed.id + '/maxresdefault.jpg';
          img.onload = function () {
            // si el video no tiene miniatura HD, YouTube devuelve una imagen gris de 120px
            if (img.naturalWidth <= 120) img.src = 'https://i.ytimg.com/vi/' + embed.id + '/hqdefault.jpg';
          };
          img.onerror = function () { img.onerror = null; img.src = 'https://i.ytimg.com/vi/' + embed.id + '/hqdefault.jpg'; };
          poster.addEventListener('click', function () {
            stopOthers(card);
            card.removeChild(poster);
            card.appendChild(makeFrame(embed.url, title));
            card.classList.add('is-playing');
          });
          card._restore = function () {
            var f = card.querySelector('iframe');
            if (f) card.removeChild(f);
            if (!card.contains(poster)) card.appendChild(poster);
            card.classList.remove('is-playing');
          };
          card.appendChild(poster);
          return;
        }

        // TikTok e Instagram: su propio reproductor, pausado, mostrando el primer cuadro
        card.appendChild(makeFrame(embed.url, title, true));
        return;
      }

      if (/^https?:\/\//i.test(src)) {
        // enlace que no es de una plataforma conocida: se intenta como video directo
      } else {
        src = encodeURI(src);
      }

      // --- Archivo de video: empieza pausado mostrando su primer cuadro ---
      var video = document.createElement('video');
      video.loop = true;
      video.playsInline = true;
      video.setAttribute('playsinline', '');
      video.preload = 'metadata';
      video.src = src + (src.indexOf('#') === -1 ? '#t=0.1' : ''); // muestra un cuadro en vez de negro
      card.appendChild(video);
      card.classList.add('has-video');

      if (title) {
        var label = document.createElement('div');
        label.className = 'card-label';
        label.textContent = title;
        card.appendChild(label);
      }
      var overlay = document.createElement('span');
      overlay.className = 'video-play';
      overlay.innerHTML = '<span class="play-btn">' + PLAY_SVG + '</span>';
      card.appendChild(overlay);

      // Clic: se reproduce con sonido y en bucle, sin salir de la tarjeta. Otro clic: pausa.
      card.addEventListener('click', function () {
        if (video.paused) {
          stopOthers(card);
          video.muted = false;
          video.play().catch(function () {});
          card.classList.add('is-playing');
        } else {
          video.pause();
          card.classList.remove('is-playing');
        }
      });
      card._restore = function () { video.pause(); card.classList.remove('is-playing'); };
      videoCards.push(card);
    });

    // Si un video sale de la pantalla, se pausa
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting && entry.target._restore) entry.target._restore();
        });
      }, { threshold: 0 });
      videoCards.forEach(function (c) { io.observe(c); });
    }
  }

  /* Miniatura con botón de play (YouTube) */
  function makePoster(title) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'yt-fallback video-poster';
    b.setAttribute('aria-label', (title ? title + ' · ' : '') + 'Play');
    b.innerHTML = '<img alt="" loading="lazy"><span class="play-btn">' + PLAY_SVG + '</span>';
    return b;
  }

  function makeFrame(url, title, lazy) {
    var frame = document.createElement('iframe');
    frame.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
    frame.src = url;
    frame.title = title || 'Video';
    if (lazy) frame.loading = 'lazy';
    frame.setAttribute('allow', 'autoplay; encrypted-media; fullscreen; picture-in-picture; clipboard-write');
    frame.setAttribute('allowfullscreen', '');
    frame.setAttribute('scrolling', 'no');
    frame.setAttribute('frameborder', '0');
    return frame;
  }

  // Solo suena un video a la vez: los demás vuelven a pausa / miniatura
  function stopOthers(keep) {
    document.querySelectorAll('.proyecto-card.is-playing').forEach(function (c) {
      if (c !== keep && c._restore) c._restore();
    });
  }

  var videoCards = [];

  /* Convierte un enlace de TikTok, Instagram o YouTube en su reproductor */
  function toEmbed(url) {
    var m;
    // TikTok: https://www.tiktok.com/@usuario/video/1234567890
    if ((m = url.match(/tiktok\.com\/.*\/video\/(\d+)/i)) || (m = url.match(/tiktok\.com\/(?:embed\/v2|player\/v1)\/(\d+)/i))) {
      return { platform: 'tiktok', url: 'https://www.tiktok.com/player/v1/' + m[1] +
        '?autoplay=0&loop=1&controls=1&progress_bar=1&play_button=1&volume_control=1&fullscreen_button=0&timestamp=0&music_info=0&description=0&rel=0&native_context_menu=0&closed_caption=0' };
    }
    // Instagram: https://www.instagram.com/reel/CODIGO/  (o /p/CODIGO/)
    if ((m = url.match(/instagram\.com\/(?:[^\/]+\/)?(reels?|p|tv)\/([\w-]+)/i))) {
      var kind = m[1].toLowerCase() === 'reels' ? 'reel' : m[1].toLowerCase();
      return { platform: 'instagram', url: 'https://www.instagram.com/' + kind + '/' + m[2] + '/embed/' };
    }
    // YouTube: /shorts/ID, youtu.be/ID, watch?v=ID, /embed/ID
    if ((m = url.match(/(?:youtube\.com\/(?:shorts\/|embed\/|live\/|watch\?(?:.*&)?v=)|youtu\.be\/)([\w-]{11})/i))) {
      var id = m[1];
      var origin = /^https?:/.test(location.protocol) ? '&origin=' + encodeURIComponent(location.origin) : '';
      return { platform: 'youtube', id: id, url: 'https://www.youtube-nocookie.com/embed/' + id +
        '?autoplay=1&loop=1&playlist=' + id + '&playsinline=1&controls=1&rel=0&modestbranding=1' + origin };
    }
    return null;
  }

  /* ===== PESTAÑAS VIDEOS / SHORTS / VLOGS ===== */
  function initTabs() {
    var tabs = document.querySelectorAll('.tab');
    var indicator = document.querySelector('.tab-indicator');
    var panels = document.querySelectorAll('.tab-panel');
    if (!tabs.length) return;

    // Contadores automáticos según el número de tarjetas
    tabs.forEach(function (tab) {
      var panel = document.querySelector('[data-panel="' + tab.dataset.tab + '"]');
      var sup = tab.querySelector('sup');
      if (panel && sup) {
        var n = panel.querySelectorAll('.proyecto-card').length;
        sup.textContent = (n < 10 ? '0' : '') + n;
      }
    });

    function moveIndicator(tab) {
      if (!indicator || !tab) return;
      indicator.style.width = tab.offsetWidth + 'px';
      indicator.style.transform = 'translateX(' + tab.offsetLeft + 'px)';
    }

    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        tabs.forEach(function (t) {
          t.classList.toggle('is-active', t === tab);
          t.setAttribute('aria-selected', t === tab ? 'true' : 'false');
        });
        panels.forEach(function (p) {
          p.classList.toggle('is-active', p.dataset.panel === tab.dataset.tab);
        });
        moveIndicator(tab);
        // pausar videos de otras pestañas
        document.querySelectorAll('.tab-panel:not(.is-active) .proyecto-card.is-playing').forEach(function (c) { if (c._restore) c._restore(); });
      });
    });

    var active = document.querySelector('.tab.is-active');
    moveIndicator(active);
    window.addEventListener('resize', function () { moveIndicator(document.querySelector('.tab.is-active')); });
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(function () { moveIndicator(document.querySelector('.tab.is-active')); });
    }
  }

  /* ===== REVEAL AL HACER SCROLL ===== */
  function initReveal() {
    var els = document.querySelectorAll('.reveal');
    if (!('IntersectionObserver' in window)) {
      els.forEach(function (el) { el.classList.add('visible'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.05, rootMargin: '0px 0px -8% 0px' });
    els.forEach(function (el) { io.observe(el); });

    // red de seguridad: nada se queda oculto
    setTimeout(function () {
      els.forEach(function (el) { el.classList.add('visible'); });
    }, 6000);
  }

  /* ===== NAV + HERO AL HACER SCROLL ===== */
  function initScroll() {
    var nav = document.getElementById('navbar');
    var heroContent = document.getElementById('heroContent');
    var heroSection = document.getElementById('inicio');
    var progress = document.querySelector('.scroll-progress');
    var ticking = false;

    function update() {
      ticking = false;
      var y = window.scrollY;
      if (progress) {
        var max = document.documentElement.scrollHeight - window.innerHeight;
        progress.style.transform = 'scaleX(' + (max > 0 ? Math.min(y / max, 1) : 0) + ')';
      }
      if (nav) nav.style.background = y > 40 ? 'rgba(8,15,32,0.80)' : 'rgba(12,20,40,0.55)';
      if (heroContent && heroSection) {
        var hh = heroSection.offsetHeight;
        var p = (y - hh * 0.45) / (hh * 0.5);
        p = Math.max(0, Math.min(p, 1));
        heroContent.style.opacity = 1 - p;
        heroContent.style.transform = 'translateY(' + (p * 40) + 'px)';
      }
    }
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
  }

  /* ===== FRASE DEL HERO: PALABRAS QUE SUBEN ===== */
  function initWords() {
    var el = document.querySelector('[data-words]');
    if (!el || el.classList.contains('is-split')) return;
    var i = 0;

    function splitNode(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (child) {
        if (child.nodeType === 3) {
          var frag = document.createDocumentFragment();
          child.textContent.split(/(\s+)/).forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
            var w = document.createElement('span');
            w.className = 'w';
            var inner = document.createElement('span');
            inner.textContent = part;
            inner.style.setProperty('--i', i++);
            w.appendChild(inner);
            frag.appendChild(w);
          });
          node.replaceChild(frag, child);
        } else if (child.nodeType === 1) {
          splitNode(child);
        }
      });
    }
    splitNode(el);
    el.classList.add('is-split');
  }

  /* ===== TARJETAS DE CLIENTES: INCLINACIÓN 3D ===== */
  function initTilt() {
    if (isTouch) return;
    var MAX = 9; // grados
    document.querySelectorAll('.opinion-card').forEach(function (card) {
      var raf = null;
      card.addEventListener('mouseenter', function () {
        card.classList.add('is-tilting');
        card.style.transition = 'transform .15s ease-out, border-color .4s, box-shadow .4s';
      });
      card.addEventListener('mousemove', function (e) {
        var r = card.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width;
        var py = (e.clientY - r.top) / r.height;
        if (raf) cancelAnimationFrame(raf);
        raf = requestAnimationFrame(function () {
          var ry = (px - 0.5) * 2 * MAX;
          var rx = (0.5 - py) * 2 * MAX;
          card.style.transform = 'perspective(900px) rotateX(' + rx.toFixed(2) + 'deg) rotateY(' + ry.toFixed(2) + 'deg) scale(1.03)';
          card.style.setProperty('--mx', (px * 100).toFixed(1) + '%');
          card.style.setProperty('--my', (py * 100).toFixed(1) + '%');
        });
      });
      card.addEventListener('mouseleave', function () {
        if (raf) cancelAnimationFrame(raf);
        card.style.transition = 'transform .7s cubic-bezier(.22,1,.36,1), border-color .4s, box-shadow .4s';
        card.style.transform = '';
        setTimeout(function () { card.classList.remove('is-tilting'); }, 700);
      });
    });
  }

  /* ===== RESEÑAS: FOTO DEL CANAL Y BOTÓN "VER CANAL" ===== */
  var ICONS = {
    youtube: '<svg viewBox="0 0 24 24"><path fill="#ff0033" d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31 31 0 0 0 0 12a31 31 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31 31 0 0 0 24 12a31 31 0 0 0-.5-5.8z"/><path fill="#fff" d="m9.6 15.6 6.3-3.6-6.3-3.6z"/></svg>',
    tiktok: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M19.6 6.7a4.8 4.8 0 0 1-3.8-4.2V2h-3.4v13.4a2.9 2.9 0 1 1-2-2.7V9.2a6.3 6.3 0 1 0 5.4 6.2V8.6a8.2 8.2 0 0 0 4.8 1.5V6.7z"/></svg>',
    instagram: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></svg>',
    x: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M18.2 2.3h3.3l-7.2 8.3 8.5 11.2h-6.6l-5.2-6.8-6 6.8H1.7l7.7-8.8L1.3 2.3h6.8l4.7 6.2 5.4-6.2zm-1.2 17.5h1.8L7.1 4.1H5.1L17 19.8z"/></svg>',
    twitch: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M4.3 2 3 5.4v13.3h4.6V22h2.6l3.2-3.3h3.8L22 13.5V2H4.3zm15.8 10.6-2.9 2.9h-4.6l-2.5 2.5v-2.5H6.2V3.9h13.9v8.7zM15.4 7v5h1.9V7h-1.9zm-5 0v5h1.9V7h-1.9z"/></svg>',
    link: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/></svg>'
  };
  var EXT_SVG = '<svg class="ext" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17 17 7M8 7h9v9"/></svg>';

  function initReviews() {
    document.querySelectorAll('.opinion-card .avatar[data-img]').forEach(function (av) {
      var src = (av.dataset.img || '').trim();
      if (!src || av.querySelector('img')) return;
      var img = new Image();
      img.alt = '';
      img.onload = function () { av.appendChild(img); };   // si la imagen no existe, se quedan las iniciales
      img.src = /^https?:\/\//i.test(src) ? src : encodeURI(src);
    });

    document.querySelectorAll('.opinion-card .channel-link').forEach(function (a) {
      var href = (a.getAttribute('href') || '').trim();
      if (!href || href === '#') { a.hidden = true; return; }
      if (a.querySelector('svg')) return;
      var p = /youtu\.?be/i.test(href) ? 'youtube' :
              /tiktok\.com/i.test(href) ? 'tiktok' :
              /instagram\.com/i.test(href) ? 'instagram' :
              /(twitter|x)\.com/i.test(href) ? 'x' :
              /twitch\.tv/i.test(href) ? 'twitch' : 'link';
      var labelKey = a.getAttribute('data-i18n');
      a.removeAttribute('data-i18n');
      a.innerHTML = ICONS[p] + '<span' + (labelKey ? ' data-i18n="' + labelKey + '"' : '') + '>' + a.textContent.trim() + '</span>' + EXT_SVG;
    });
  }

  /* ===== CAMBIO DE IDIOMA (ES / EN) ===== */
  function initLangChange() {
    document.addEventListener('langchange', function () {
      // la frase del hero se vuelve a partir en palabras para su animación
      var st = document.querySelector('[data-words]');
      if (st) { st.classList.remove('is-split'); safe(initWords, 'words'); }
      // aria-label de los botones "Ver canal"
      document.querySelectorAll('.opinion-card .channel-link').forEach(function (a) {
        a.setAttribute('aria-label', a.textContent.trim() + ' ' + T('rev.newTab'));
      });
      // la línea azul de las pestañas se recoloca
      window.dispatchEvent(new Event('resize'));
    });
    document.querySelectorAll('.opinion-card .channel-link').forEach(function (a) {
      if (!a.hidden) a.setAttribute('aria-label', a.textContent.trim() + ' ' + T('rev.newTab'));
    });
  }

  function boot() {
    safe(initReviews, 'reviews');
    safe(initLangChange, 'lang');
    safe(initWords, 'words');
    safe(initTilt, 'tilt');
    safe(initMenu, 'menu');
    safe(initCards, 'cards');
    safe(initTabs, 'tabs');
    safe(initReveal, 'reveal');
    safe(initOrbits, 'orbits');
    safe(initScroll, 'scroll');
  }

  safe(initLoader, 'loader');
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();

/* SOURCE. Le site sert main.min.*, fabriqué par scripts/build-assets.mjs.
   Après une modification : cd scripts && npm run build */
/**
 * BM Data — JavaScript principal
 * Léger, sans dépendance externe
 */

/* ─── Typographie française : « ? », « : » et « » » ne passent jamais seuls à la ligne,
   et un titre ne se coupe pas au milieu de « qu'est-ce » ou de « faut-il ».
   À rappeler sur tout texte ajouté ensuite par le code ─── */
function typographie(zone) {
  'use strict';
  var texts = document.createTreeWalker(zone, NodeFilter.SHOW_TEXT);
  var node;
  while ((node = texts.nextNode())) {
    if (!/ [:;?!»]|« |-/.test(node.nodeValue)) continue;
    if (node.parentElement.closest('pre, code, script, style, textarea, select')) continue;
    node.nodeValue = node.nodeValue.replace(/ (?=[:;?!»])/g, '\u00a0').replace(/« /g, '«\u00a0');
    if (node.parentElement.closest('h1, h2, h3, .contact-band__title')) node.nodeValue = node.nodeValue.replace(/-(?=(ce|ci|il|ils|elle|elles|on|vous|nous|je|moi|le|la|les|même|mêmes)\b)/g, '-\u2060');
  }
}
typographie(document.body);

(function () {
  'use strict';

  /* ─── Header scroll ─── */
  const header = document.querySelector('.site-header');
  if (header) {
    const onScroll = () => {
      header.classList.toggle('scrolled', window.scrollY > 20);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    /* À l'image suivante : lire scrollY tout de suite forcerait un calcul de mise en page */
    requestAnimationFrame(onScroll);
  }

  /* ─── Navigation mobile ─── */
  const navToggle  = document.querySelector('.nav-toggle');
  const siteNav    = document.querySelector('.site-nav');
  const navBackdrop = document.getElementById('nav-backdrop');
  let savedScrollY = 0;

  /* Menu ouvert : le reste de la page sort du parcours clavier et des lecteurs d'écran */
  function setPageInert(on) {
    document.querySelectorAll('#main-content, .site-footer, .skip-link').forEach(el => { el.inert = on; });
  }

  function openNav() {
    savedScrollY = window.scrollY;
    siteNav.classList.add('nav-open');
    navToggle.classList.add('active');
    navToggle.setAttribute('aria-expanded', 'true');
    navToggle.setAttribute('aria-label', 'Fermer le menu');
    document.body.style.position = 'fixed';
    document.body.style.top = '-' + savedScrollY + 'px';
    document.body.style.width = '100%';
    if (navBackdrop) navBackdrop.classList.add('active');
    // Désactiver backdrop-filter du header (bug de rendu navigateur au survol)
    if (header) header.classList.add('nav-is-open');
    setPageInert(true);
  }

  function closeNav() {
    siteNav.classList.remove('nav-open');
    navToggle.classList.remove('active');
    navToggle.setAttribute('aria-expanded', 'false');
    navToggle.setAttribute('aria-label', 'Ouvrir le menu');
    setPageInert(false);
    document.body.style.position = '';
    document.body.style.top = '';
    document.body.style.width = '';
    window.scrollTo({ top: savedScrollY, behavior: 'instant' });
    if (navBackdrop) navBackdrop.classList.remove('active');
    if (header) header.classList.remove('nav-is-open');
  }

  if (navToggle && siteNav) {
    navToggle.addEventListener('click', () => {
      siteNav.classList.contains('nav-open') ? closeNav() : openNav();
    });

    // Fermer en cliquant sur un lien
    siteNav.querySelectorAll('.nav-link, .nav-sub__link').forEach(link => {
      link.addEventListener('click', closeNav);
    });

    // Fermer via le backdrop
    if (navBackdrop) {
      navBackdrop.addEventListener('click', closeNav);
    }

    // Fermer avec Escape
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && siteNav.classList.contains('nav-open')) {
        closeNav();
        navToggle.focus();
      }
    });

    // Focus retenu entre le menu et son bouton de fermeture
    header.addEventListener('keydown', (e) => {
      if (e.key !== 'Tab' || !siteNav.classList.contains('nav-open')) return;
      const stops = Array.from(siteNav.querySelectorAll('a[href], button')).filter(el =>
        el.offsetParent !== null && getComputedStyle(el).visibility !== 'hidden');
      if (!stops.length) return;
      const first = stops[0], last = stops[stops.length - 1];
      const here = document.activeElement;
      if (e.shiftKey && here === navToggle)      { e.preventDefault(); last.focus(); }
      else if (e.shiftKey && here === first)     { e.preventDefault(); navToggle.focus(); }
      else if (!e.shiftKey && here === last)     { e.preventDefault(); navToggle.focus(); }
      else if (!e.shiftKey && here === navToggle){ e.preventDefault(); first.focus(); }
    });

    // Passage au format desktop pendant que le menu est ouvert
    window.matchMedia('(min-width: 1101px)').addEventListener('change', (m) => {
      if (m.matches && siteNav.classList.contains('nav-open')) closeNav();
    });
  }

  /* ─── Menu déroulant « Services » ───
     Le chevron ouvre/ferme le sous-menu (clic, clavier, tactile). Sur desktop,
     le survol l'ouvre aussi en CSS ; ici on gère l'état
     explicite (.open + aria-expanded), le clic extérieur et Échap. */
  (function () {
    var dropdowns = Array.from(document.querySelectorAll('.nav-dropdown'));
    if (!dropdowns.length) return;

    function setOpen(dd, open) {
      dd.classList.toggle('open', open);
      var btn = dd.querySelector('.nav-dropdown__toggle');
      if (btn) btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    }
    function closeAll(except) {
      dropdowns.forEach(function (dd) { if (dd !== except) setOpen(dd, false); });
    }

    dropdowns.forEach(function (dd) {
      var btn = dd.querySelector('.nav-dropdown__toggle');
      if (!btn) return;
      btn.addEventListener('click', function (e) {
        e.stopPropagation();
        var willOpen = !dd.classList.contains('open');
        closeAll(dd);
        setOpen(dd, willOpen);
      });
      // Desktop : un sous-menu ouvert au clic se referme quand la souris s'en va
      dd.addEventListener('mouseleave', function () {
        if (window.innerWidth > 1100) setOpen(dd, false);
      });
      // Clavier : il se referme quand on en sort avec Tab
      dd.addEventListener('focusout', function (e) {
        if (window.innerWidth > 1100 && e.relatedTarget && !dd.contains(e.relatedTarget)) setOpen(dd, false);
      });
    });

    document.addEventListener('click', function (e) {
      if (!e.target.closest('.nav-dropdown')) closeAll();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      var opened = dropdowns.find(function (dd) { return dd.classList.contains('open'); });
      if (opened) {
        setOpen(opened, false);
        var btn = opened.querySelector('.nav-dropdown__toggle');
        if (btn) btn.focus();
      }
    });
  }());

  /* ─── Active nav link ─── */
  const currentPath = window.location.pathname;
  document.querySelectorAll('.nav-link').forEach(link => {
    const href = link.getAttribute('href');
    if (href && href !== '/' && currentPath.startsWith(href)) {
      link.classList.add('active');
    } else if (href === '/' && currentPath === '/') {
      link.classList.add('active');
    }
  });

  /* ─── Nav pill indicator (desktop uniquement) ─── */
  (function () {
    var nav  = document.querySelector('.site-nav');
    var pill = document.getElementById('nav-pill');
    if (!nav || !pill) return;

    var links    = Array.from(nav.querySelectorAll('.nav-link:not(.nav-cta)'));
    var pinnedEl = nav.querySelector('.nav-link.active:not(.nav-cta)') || null;
    var currentHovered = null;

    function movePill(el, instant) {
      var navRect = nav.getBoundingClientRect();
      var rect    = el.getBoundingClientRect();
      if (instant) {
        pill.style.transition = 'none';
        requestAnimationFrame(function () { pill.style.transition = ''; });
      }
      pill.style.left   = (rect.left   - navRect.left - nav.clientLeft) + 'px';
      pill.style.top    = (rect.top    - navRect.top  - nav.clientTop)  + 'px';
      pill.style.width  = rect.width   + 'px';
      pill.style.height = rect.height  + 'px';
      pill.classList.add('visible');
    }

    links.forEach(function (link) {
      link.addEventListener('mouseenter', function () {
        currentHovered = link;
        movePill(link);
      });
      link.addEventListener('mouseleave', function () {
        currentHovered = null;
      });
    });

    nav.addEventListener('mouseleave', function () {
      if (pinnedEl) { movePill(pinnedEl); }
      else { pill.classList.remove('visible'); }
    });

    /* Position initiale sur le lien actif.
       On attend que les polices soient appliquées : avec `display=swap`, les liens
       sont d'abord rendus en police de repli, donc mesurés à la mauvaise largeur.
       Sans ça le pill reste décalé jusqu'au rechargement suivant. */
    if (pinnedEl) {
      var placePill = function () {
        requestAnimationFrame(function () { movePill(pinnedEl, true); });
      };
      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(placePill).catch(placePill);
      } else {
        setTimeout(placePill, 150);
      }
    }

    /* Repositionnement quand le nav se compacte au scroll */
    window.addEventListener('scroll', function () {
      if (pill.classList.contains('visible')) {
        var target = currentHovered || pinnedEl;
        if (target) requestAnimationFrame(function () { movePill(target); });
      }
    }, { passive: true });

    window.addEventListener('resize', function () {
      if (pinnedEl && pill.classList.contains('visible')) {
        requestAnimationFrame(function () { movePill(pinnedEl, true); });
      }
    }, { passive: true });

    /* Le menu change de taille en s'animant (défilement, polices) : la pastille
       suit la taille réelle, au lieu de garder une mesure prise trop tôt. */
    if (window.ResizeObserver) {
      var suivi = new ResizeObserver(function () {
        var target = currentHovered || pinnedEl;
        if (target && pill.classList.contains('visible')) movePill(target, true);
      });
      suivi.observe(nav);
      Array.from(nav.querySelectorAll('.nav-link, .nav-tel')).forEach(function (el) { suivi.observe(el); });
    }
  }());

  /* ─── Nav cursor glow (desktop) ─── */
  (function () {
    var header = document.querySelector('.site-header');
    if (!header || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (window.innerWidth < 768) return;

    var glow = document.createElement('div');
    glow.className = 'nav-cursor-glow';
    header.prepend(glow);

    header.addEventListener('mousemove', function (e) {
      var rect = header.getBoundingClientRect();
      glow.style.left    = (e.clientX - rect.left) + 'px';
      glow.style.top     = (e.clientY - rect.top)  + 'px';
      glow.style.opacity = '1';
    });
    header.addEventListener('mouseleave', function () {
      glow.style.opacity = '0';
    });
  }());

  /* ─── Timeline Parcours — chemin SVG courbé + accordion ─── */
  (function () {
    var tl = document.querySelector('.timeline');
    if (!tl) return;

    /* ── Construit le chemin SVG bezier reliant les dots ── */
    function buildTimelinePath() {
      var dots = tl.querySelectorAll('.timeline-line');
      if (dots.length < 2) return;

      var isMobile = window.innerWidth < 640;
      var tlRect = tl.getBoundingClientRect();
      var H = tl.scrollHeight;
      var W = tlRect.width;

      /* Amplitude : forte sur desktop pour le S bien visible, nulle sur mobile (trait droit) */
      var amp = isMobile ? 0 : Math.min(W * 0.22, 130);

      /* Centre de chaque dot : top + 1rem (offset CSS) + 9px (demi-dot 18px) */
      var pts = Array.prototype.map.call(dots, function (dot) {
        var r = dot.getBoundingClientRect();
        return {
          x: r.left - tlRect.left + r.width / 2,
          y: r.top - tlRect.top + 25
        };
      });

      /*
       * Arc alterné : les DEUX points de contrôle sont du MÊME côté (sign).
       * Segment 1 → arc à DROITE  | Segment 2 → arc à GAUCHE | etc.
       * Résultat : sinusoïde lisse droite-gauche-droite...
       */
      var d = 'M ' + pts[0].x.toFixed(1) + ' ' + pts[0].y.toFixed(1);
      for (var i = 1; i < pts.length; i++) {
        var p0 = pts[i - 1], p1 = pts[i];
        var dy = p1.y - p0.y;
        var sign = (i % 2 === 1) ? 1 : -1;
        d += ' C ' + (p0.x + sign * amp).toFixed(1) + ' ' + (p0.y + dy * 0.35).toFixed(1) +
             ', '  + (p1.x + sign * amp).toFixed(1) + ' ' + (p1.y - dy * 0.35).toFixed(1) +
             ', '  + p1.x.toFixed(1) + ' ' + p1.y.toFixed(1);
      }

      var ns  = 'http://www.w3.org/2000/svg';
      var svg = tl.querySelector('.timeline-svg-path');

      if (!svg) {
        svg = document.createElementNS(ns, 'svg');
        svg.classList.add('timeline-svg-path');
        svg.setAttribute('aria-hidden', 'true');

        /* Dégradé */
        var defs = document.createElementNS(ns, 'defs');
        var grad = document.createElementNS(ns, 'linearGradient');
        grad.id = 'tlGrad';
        grad.setAttribute('gradientUnits', 'userSpaceOnUse');
        grad.setAttribute('x1', '0'); grad.setAttribute('y1', '0');
        grad.setAttribute('x2', '0'); grad.setAttribute('y2', String(H));
        [['0%','#2bd48f'],['50%','#4aa8ff'],['100%','#6677ff']].forEach(function (s) {
          var stop = document.createElementNS(ns, 'stop');
          stop.setAttribute('offset', s[0]);
          stop.setAttribute('stop-color', s[1]);
          grad.appendChild(stop);
        });
        defs.appendChild(grad);
        svg.appendChild(defs);

        /* Halo flou */
        var glow = document.createElementNS(ns, 'path');
        glow.classList.add('tl-path-glow');
        glow.setAttribute('fill', 'none');
        glow.setAttribute('stroke', 'rgba(102,119,255,0.13)');
        glow.setAttribute('stroke-width', '10');
        glow.setAttribute('stroke-linecap', 'round');
        svg.appendChild(glow);

        /* Trait principal */
        var main = document.createElementNS(ns, 'path');
        main.classList.add('tl-path-main');
        main.setAttribute('fill', 'none');
        main.setAttribute('stroke', 'url(#tlGrad)');
        main.setAttribute('stroke-width', '2.5');
        main.setAttribute('stroke-linecap', 'round');
        svg.appendChild(main);

        tl.insertBefore(svg, tl.firstChild);
      }

      svg.setAttribute('viewBox', '0 0 ' + W.toFixed(0) + ' ' + H);
      svg.style.height = H + 'px';

      var gGrad = svg.querySelector('#tlGrad');
      if (gGrad) gGrad.setAttribute('y2', String(H));

      var mPath = svg.querySelector('.tl-path-main');
      var gPath = svg.querySelector('.tl-path-glow');
      if (gPath) gPath.setAttribute('d', d);
      if (mPath) {
        mPath.setAttribute('d', d);
        /* Animation draw-in */
        if (mPath.getTotalLength) {
          var len = mPath.getTotalLength();
          mPath.style.transition = 'none';
          mPath.style.strokeDasharray  = len;
          mPath.style.strokeDashoffset = len;
          /* Force reflow puis anime */
          mPath.getBoundingClientRect();
          mPath.style.transition = 'stroke-dashoffset 1.6s cubic-bezier(.4,0,.2,1)';
          mPath.style.strokeDashoffset = '0';
        }
      }
    }

    /* ── Accordion ── */
    var toggles = tl.querySelectorAll('.timeline-toggle');
    toggles.forEach(function (btn, idx) {
      var body = btn.nextElementSibling;

      /* Premier item ouvert par défaut */
      if (idx === 0) {
        btn.setAttribute('aria-expanded', 'true');
        body.classList.add('timeline-body--open');
      }

      btn.addEventListener('click', function () {
        var isOpen = btn.getAttribute('aria-expanded') === 'true';
        btn.setAttribute('aria-expanded', String(!isOpen));
        body.classList.toggle('timeline-body--open', !isOpen);
        /* Recalculer le chemin après la transition */
        setTimeout(buildTimelinePath, 420);
      });
    });

    /* Construction initiale : images chargées (load) ET polices appliquées
       (document.fonts.ready), sinon le tracé est calculé sur des positions
       mesurées en police de repli. Le délai couvre la transition CSS du 1er item ouvert. */
    var scheduleTimeline = function () {
      var run = function () { setTimeout(buildTimelinePath, 450); };
      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(run).catch(run);
      } else {
        run();
      }
    };
    if (document.readyState === 'complete') {
      scheduleTimeline();
    } else {
      window.addEventListener('load', scheduleTimeline);
    }
    window.addEventListener('resize', buildTimelinePath);
  }());

  /* ─── Fade-in au scroll (fallback sans motion) ─── */
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) {
    document.querySelectorAll('.fade-up').forEach(el => el.classList.add('visible'));
  }

  /* ─── Pied de page : colonnes repliées sur mobile ─── */
  if (window.matchMedia('(max-width: 768px)').matches) {
    document.querySelectorAll('.footer-col').forEach(col => {
      const title = col.querySelector('.footer-col-title');
      const list  = col.querySelector('ul');
      const btn   = document.createElement('button');
      btn.type = 'button';
      btn.className = 'footer-col-btn';
      btn.textContent = title.textContent;
      btn.setAttribute('aria-expanded', 'false');
      btn.setAttribute('aria-controls', list.id);
      title.replaceChildren(btn);
      list.hidden = true;
      btn.addEventListener('click', () => {
        list.hidden = !list.hidden;
        btn.setAttribute('aria-expanded', String(!list.hidden));
      });
    });
  }

  /* ─── Sujet de la demande ───
     Déduit du lien d'arrivée (?service=…, ?audit=1), ou choisi d'un clic parmi les phrases
     de la page Contact. Il arrive dans l'email. */
  const serviceField = document.getElementById('service');
  if (serviceField) {
    const params = new URLSearchParams(window.location.search);
    const subjects = {
      'tableau-de-bord': 'Tableau de bord de pilotage',
      'automatisation': 'Automatisation',
      'analyse': 'Analyse de données',
      'strategie': 'Stratégie et gouvernance',
      'formation': 'Formation',
      'interconnexion': 'Interconnexion de logiciels',
      'migration': 'Migration et intégration',
      'application': 'Remplacer un fichier Excel par une application',
      'pennylane': 'Connecter Pennylane',
      'sage': 'Connecter Sage',
      'talend': 'Talend / Talaxie',
      'audit': 'Audit gratuit',
      'autre': 'Autre'
    };
    // Certains liens du site emploient un autre mot que la liste.
    const aliases = { 'reporting': 'tableau-de-bord', 'automatisations': 'automatisation' };
    const asked = params.get('audit') === '1' ? 'audit' : (params.get('service') || '').toLowerCase();
    const key = aliases[asked] || asked;
    const known = Object.prototype.hasOwnProperty.call(subjects, key);

    // Phrases à cliquer : elles choisissent le sujet et la question posée sous le message.
    const topicList = document.getElementById('pf-topics');
    const hint = document.getElementById('message-hint');
    const defaultHint = hint ? hint.textContent : '';
    const pick = (chosen) => {
      serviceField.value = chosen;
      serviceField.dataset.label = subjects[chosen] || '';
      if (!topicList) return;
      let question = '';
      topicList.querySelectorAll('.pf-topic').forEach(btn => {
        const on = !!chosen && btn.dataset.service === chosen;
        btn.setAttribute('aria-pressed', String(on));
        if (on) question = btn.dataset.hint || '';
      });
      if (hint) hint.textContent = question || defaultHint;
    };
    if (topicList) {
      // Sujet absent de la liste (Pennylane, Sage, formation…) : le visiteur voit qu'il est déjà pris en compte.
      if (known && !topicList.querySelector('[data-service="' + key + '"]')) {
        const extra = document.createElement('button');
        extra.type = 'button';
        extra.className = 'pf-topic';
        extra.dataset.service = key;
        extra.textContent = subjects[key];
        topicList.prepend(extra);
      }
      topicList.addEventListener('click', (e) => {
        const btn = e.target.closest('.pf-topic');
        if (btn) pick(btn.getAttribute('aria-pressed') === 'true' ? '' : btn.dataset.service);
      });
    }
    if (known) pick(key);
  }

  /* ─── Révélation des cartes au scroll ───
     Les titres et les textes de section restent toujours lisibles : seules les cartes
     s'animent, et elles commencent un peu avant d'entrer dans l'écran. */
  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {

    // Repères chiffrés en cascade
    document.querySelectorAll('.stats-grid .stat-item').forEach((item, i) => {
      item.classList.add('fade-up');
      item.style.transitionDelay = (i * 0.1) + 's';
    });

    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px 40px 0px' });

    document.querySelectorAll('.fade-up').forEach(el => revealObserver.observe(el));
  }

  /* ─── Barre de progression au scroll (les articles ont la leur) ─── */
  if (!document.getElementById('readingProgress')) {
    const progressBar = document.createElement('div');
    progressBar.className = 'scroll-progress';
    progressBar.setAttribute('aria-hidden', 'true');
    document.body.prepend(progressBar);
    window.addEventListener('scroll', () => {
      const scrolled = window.scrollY / (document.documentElement.scrollHeight - window.innerHeight);
      progressBar.style.width = (scrolled * 100) + '%';
    }, { passive: true });
  }

  /* ─── Orbes animés dans le hero ─── */
  const hero = document.querySelector('.hero');
  if (hero && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    [1, 2, 3].forEach(i => {
      const orb = document.createElement('div');
      orb.className = `hero-orb hero-orb-${i}`;
      orb.setAttribute('aria-hidden', 'true');
      hero.appendChild(orb);
    });

    /* Indicateur scroll (flèche bas) */
    const scrollHint = document.createElement('div');
    scrollHint.className = 'hero-scroll-hint';
    scrollHint.setAttribute('aria-hidden', 'true');
    scrollHint.innerHTML = '<div class="scroll-mouse"><div class="scroll-wheel"></div></div><span>Défiler</span>';
    hero.appendChild(scrollHint);
    /* Masquer au premier scroll */
    window.addEventListener('scroll', function hideHint() {
      if (window.scrollY > 80) {
        scrollHint.style.opacity = '0';
        window.removeEventListener('scroll', hideHint);
      }
    }, { passive: true });
  }

  /* ─── Compteur animé des statistiques ─── */
  function animateCounter(el) {
    const raw = el.textContent.trim();
    const match = raw.match(/([\d.]+)/);
    if (!match) return;
    const numStr = match[1];
    const target = parseFloat(numStr);
    const suffix = raw.replace(numStr, '');
    const isFloat = numStr.includes('.');
    const decimals = isFloat ? (numStr.split('.')[1] || '').length : 0;
    const duration = 1600;
    const startTime = performance.now();
    el.classList.add('counting');
    const tick = (now) => {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const value = eased * target;
      el.textContent = (isFloat ? value.toFixed(decimals) : Math.round(value)) + suffix;
      if (progress < 1) {
        requestAnimationFrame(tick);
      } else {
        el.textContent = raw;
        el.classList.remove('counting');
      }
    };
    requestAnimationFrame(tick);
  }

  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const counterObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const grid = entry.target.closest('.stats-grid');
          const idx = grid ? Array.from(grid.querySelectorAll('.stat-value')).indexOf(entry.target) : 0;
          setTimeout(() => animateCounter(entry.target), idx * 150);
          counterObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.6 });
    document.querySelectorAll('.stat-value').forEach(el => counterObserver.observe(el));
  }

  /* ─── Animations en cascade pour les grilles ─── */
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.querySelectorAll('.grid-3, .grid-auto').forEach(grid => {
      grid.querySelectorAll('.fade-up').forEach((card, i) => {
        if (!card.style.transitionDelay) {
          card.style.transitionDelay = (i * 0.1) + 's';
        }
      });
    });
  }

  /* ─── Cursor spotlight sur sections sombres ─── */
  if (window.innerWidth > 768 && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const spotlight = document.createElement('div');
    spotlight.className = 'cursor-spotlight';
    spotlight.setAttribute('aria-hidden', 'true');
    document.body.appendChild(spotlight);
    let spotX = 0, spotY = 0, rafSpot;
    document.addEventListener('mousemove', (e) => {
      spotX = e.clientX;
      spotY = e.clientY;
      const darkEl = e.target.closest('.section--dark, .section--navy, .hero, .stats-band, .cta-banner');
      if (darkEl) {
        spotlight.classList.add('active');
      } else {
        spotlight.classList.remove('active');
      }
      if (!rafSpot) {
        rafSpot = requestAnimationFrame(() => {
          spotlight.style.left = spotX + 'px';
          spotlight.style.top  = spotY + 'px';
          rafSpot = null;
        });
      }
    }, { passive: true });
  }

  /* ─── Effet magnétique sur les boutons principaux ─── */
  if (window.innerWidth > 768 && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.querySelectorAll('.btn-gold, .btn-primary').forEach(btn => {
      btn.addEventListener('mousemove', (e) => {
        const rect = btn.getBoundingClientRect();
        const x = (e.clientX - rect.left - rect.width / 2) * 0.18;
        const y = (e.clientY - rect.top - rect.height / 2) * 0.18;
        btn.style.transform = `translateY(-1px) translate(${x}px, ${y}px)`;
      });
      btn.addEventListener('mouseleave', () => {
        btn.style.transform = '';
      });
    });
  }

  /* ─── Particules connectées globales ─── */
  const _bmdExcluded = ['page-404', 'page-blog', 'page-contact'];
  if (
    !_bmdExcluded.some(c => document.body.classList.contains(c)) &&
    window.innerWidth >= 768 &&
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    const bmdCanvas = document.getElementById('bmd-particles-bg');
    if (bmdCanvas) {
      const bmdCtx = bmdCanvas.getContext('2d');
      let bmdW, bmdH, bmdPts, bmdRaf;
      const BMD_COUNT = 60;
      const BMD_LINK  = 130;
      const BMD_COLS  = [
        [102, 119, 255],   /* periwinkle */
        [43,  212, 143],   /* vert signature */
        [29,  185, 154]    /* teal */
      ];

      function bmdResize() {
        bmdW = bmdCanvas.width  = window.innerWidth;
        bmdH = bmdCanvas.height = window.innerHeight;
      }

      function bmdMkPt() {
        const col = BMD_COLS[Math.floor(Math.random() * BMD_COLS.length)];
        return {
          x:  Math.random() * bmdW,
          y:  Math.random() * bmdH,
          vx: (Math.random() - .5) * .25,
          vy: (Math.random() - .5) * .25,
          r:  Math.random() * 1.5 + .5,
          col,
          a:  Math.random() * .35 + .2
        };
      }

      function bmdTick() {
        bmdCtx.clearRect(0, 0, bmdW, bmdH);

        /* lignes de connexion */
        for (let i = 0; i < bmdPts.length; i++) {
          for (let j = i + 1; j < bmdPts.length; j++) {
            const dx = bmdPts[i].x - bmdPts[j].x;
            const dy = bmdPts[i].y - bmdPts[j].y;
            const d2 = dx * dx + dy * dy;
            if (d2 < BMD_LINK * BMD_LINK) {
              const dist = Math.sqrt(d2);
              bmdCtx.beginPath();
              bmdCtx.strokeStyle = 'rgba(102,119,255,' + (.18 * (1 - dist / BMD_LINK)) + ')';
              bmdCtx.lineWidth = .6;
              bmdCtx.moveTo(bmdPts[i].x, bmdPts[i].y);
              bmdCtx.lineTo(bmdPts[j].x, bmdPts[j].y);
              bmdCtx.stroke();
            }
          }
        }

        /* points */
        bmdPts.forEach(p => {
          p.x += p.vx; p.y += p.vy;
          if (p.x < 0) p.x = bmdW; else if (p.x > bmdW) p.x = 0;
          if (p.y < 0) p.y = bmdH; else if (p.y > bmdH) p.y = 0;
          bmdCtx.beginPath();
          bmdCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          bmdCtx.fillStyle = 'rgba(' + p.col[0] + ',' + p.col[1] + ',' + p.col[2] + ',' + p.a + ')';
          bmdCtx.fill();
        });

        bmdRaf = requestAnimationFrame(bmdTick);
      }

      bmdResize();
      bmdPts = Array.from({ length: BMD_COUNT }, bmdMkPt);
      bmdTick();

      window.addEventListener('resize', bmdResize, { passive: true });

      /* Pause quand l'onglet est caché (économie CPU/batterie) */
      document.addEventListener('visibilitychange', () => {
        cancelAnimationFrame(bmdRaf);
        if (!document.hidden) bmdTick();
      });
    }
  }

})();

/* ═══ TRACKING GoatCounter ═══ */
(function () {
  'use strict';

  function gcTrack(name) {
    if (window.goatcounter && window.goatcounter.count) {
      window.goatcounter.count({ path: 'event/' + name, title: name, event: true });
    }
  }

  /* ── Clics data-track ── */
  document.addEventListener('click', function (e) {
    var el = e.target.closest('[data-track]');
    if (el) gcTrack(el.getAttribute('data-track'));
  });

  /* ── Formulaire : compté uniquement quand l'envoi est confirmé ── */
  document.addEventListener('bmdata:form-sent', function () { gcTrack('form-submit'); });
  document.addEventListener('bmdata:booking-open', function () { gcTrack('click-calendly'); });
  document.addEventListener('bmdata:quiz-done', function () { gcTrack('diagnostic-termine'); });
  document.addEventListener('bmdata:quiz-sent', function () { gcTrack('diagnostic-submit'); });
  document.addEventListener('bmdata:test-done', function () { gcTrack('test-rapide'); });
  document.addEventListener('bmdata:demo-used', function () { gcTrack('essai-tableau-utilise'); });
  document.addEventListener('bmdata:calc-used', function () { gcTrack('calculateur'); });

  /* ── Scroll depth ── */
  var scrollReached = {};
  function onScroll() {
    var el = document.documentElement;
    var scrollable = el.scrollHeight - el.clientHeight;
    if (scrollable < 200) return;
    var pct = Math.round((window.scrollY / scrollable) * 100);
    [25, 50, 75, 100].forEach(function (t) {
      if (!scrollReached[t] && pct >= t) {
        scrollReached[t] = true;
        gcTrack('scroll-' + t);
      }
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ── Temps actif sur page ── */
  var activeSeconds = 0;
  var lastActivity = Date.now();
  var timeReached = {};
  var INACTIVITY_LIMIT = 30000;

  function onActivity() { lastActivity = Date.now(); }
  ['mousemove', 'keydown', 'scroll', 'click', 'touchstart'].forEach(function (ev) {
    document.addEventListener(ev, onActivity, { passive: true });
  });

  setInterval(function () {
    if (document.hidden) return;
    if (Date.now() - lastActivity > INACTIVITY_LIMIT) return;
    activeSeconds++;
    [30, 60, 180].forEach(function (s) {
      if (!timeReached[s] && activeSeconds >= s) {
        timeReached[s] = true;
        gcTrack('time-' + (s < 60 ? s + 's' : (s / 60) + 'm'));
      }
    });
  }, 1000);

})();

/* ─── FAQ : chercher un ou plusieurs mots, sans tenir compte des accents, des majuscules
   ni du pluriel. Les synonymes (« tarif » pour « prix ») sont dans la clé « mots » de faq.json ─── */
(function () {
  'use strict';
  const field = document.getElementById('faq-search');
  if (!field) return;
  const plain = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ').toLowerCase().trim();
  const items = [...document.querySelectorAll('.faq__body details')].map(el => ({ el, text: plain(el.textContent + ' ' + el.dataset.mots), open: el.open }));
  const petits = /^(de|du|des|d|la|le|les|l|un|une|et|ou|a|au|aux|en|que|qui|quoi|est|ce|c|j|je|mon|ma|mes|vous|votre|vos|on|il|pour|sur|avec|ne|pas|y|se|s|ca|cela|si|n|etes|suis|avez|faut|peut)$/;
  const groups = document.querySelectorAll('.faq__group');
  const count = document.getElementById('faq-count');
  const none  = document.getElementById('faq-none');
  const nav   = document.querySelector('.faq__nav');

  field.parentElement.hidden = false;
  field.addEventListener('input', () => {
    const typed = plain(field.value).split(/[^a-z0-9]+/).filter(Boolean);
    const useful = typed.filter(w => !petits.test(w));
    const words = (useful.length ? useful : typed).map(w => w.length > 4 ? w.replace(/[sx]$/, '') : w);
    /* Mot court : seulement en début de mot, sinon « rh » se trouve partout */
    const has = (i, w) => w.length > 3 ? i.text.includes(w) : new RegExp('(^|[^a-z0-9])' + w).test(i.text);
    /* Tous les mots, sinon au moins un */
    let found = items.filter(i => words.every(w => has(i, w)));
    if (!found.length) found = items.filter(i => words.some(w => has(i, w)));
    items.forEach(i => {
      i.el.hidden = !found.includes(i);
      /* Peu de résultats : la réponse s'affiche tout de suite */
      i.el.open = words.length ? !i.el.hidden && found.length <= 2 : i.open;
    });
    groups.forEach(g => { g.hidden = !g.querySelector('details:not([hidden])'); });
    none.hidden = found.length > 0;
    nav.classList.toggle('is-off', words.length > 0);
    count.textContent = !words.length ? '' : found.length > 1 ? found.length + ' réponses' : found.length + ' réponse';
  });
  /* Entrée : aller aux résultats */
  field.addEventListener('keydown', e => {
    if (e.key === 'Enter') { e.preventDefault(); document.querySelector('.faq').scrollIntoView({ block: 'start' }); }
  });
})();

/* ═══ Anti-spam des formulaires (contact et diagnostic) ═══
   Trois signaux sont calculés ici, mais c'est n8n qui juge :
     · honeypot : le champ « website », hors écran, qu'un humain ne voit
                  pas et n'atteint pas au clavier ;
     · rythme   : temps passé sur la page, durée de saisie et nombre
                  d'interactions réelles dans la zone observée ;
     · jeton    : empreinte du timestamp de chargement, qu'un POST
                  envoyé directement sur l'URL du webhook n'a pas.
   Rien n'est supprimé dans le navigateur : la décision appartient au
   workflow. Sinon un remplissage automatique malheureux ferait
   disparaître un vrai message sans que personne le sache. */
function bmdAntispam(zone, hpField) {
  var HP_SECRET    = 'bmdata-contact-v1';
  var loadedAt     = Date.now();
  var typingFrom   = 0;
  var interactions = 0;

  /* FNV-1a 32 bits : quelques lignes à reproduire à l'identique dans n8n. */
  function hpToken(ts) {
    var s = HP_SECRET + ':' + ts;
    var h = 0x811c9dc5;
    for (var i = 0; i < s.length; i++) {
      h = Math.imul(h ^ s.charCodeAt(i), 0x01000193) >>> 0;
    }
    return h.toString(36);
  }

  /* Un robot qui affecte .value ne déclenche aucun de ces événements. */
  ['keydown', 'pointerdown', 'paste', 'input', 'change'].forEach(function (type) {
    zone.addEventListener(type, function (ev) {
      if (ev.target === hpField) return;
      if (!typingFrom) typingFrom = Date.now();
      if (interactions < 500) interactions++;
    }, true);
  });

  return function () {
    var now = Date.now();
    return {
      hp:           hpField ? hpField.value.trim() : '',
      ts:           loadedAt,
      token:        hpToken(loadedAt),
      page_ms:      now - loadedAt,
      typing_ms:    typingFrom ? now - typingFrom : 0,
      interactions: interactions
    };
  };
}

/* ═══ AGENDA, ouvert depuis n'importe quelle page ═══
   Tout lien qui finit par « #agenda » ouvre la fenêtre de components/booking-dialog.html
   au lieu de changer de page. L'agenda Microsoft n'est chargé qu'à ce moment-là.
   Sans JavaScript, ou sur un navigateur sans <dialog>, le lien mène à la page Contact. */
(function () {
  'use strict';

  var dialog = document.getElementById('bk');
  if (!dialog || typeof dialog.showModal !== 'function') return;

  var frame = document.getElementById('bk-frame');
  var wait  = document.getElementById('bk-wait');
  var write = document.getElementById('bk-write');

  function openAgenda(query) {
    if (dialog.open) return;
    if (!frame.getAttribute('src')) {
      frame.addEventListener('load', function () { wait.hidden = true; }, { once: true });
      frame.src = frame.dataset.src;
    }
    /* « Écrivez-moi » garde le sujet de la page d'où vient le visiteur */
    write.search = query || '';
    document.documentElement.classList.add('bk-open');
    dialog.showModal();
    document.dispatchEvent(new CustomEvent('bmdata:booking-open'));
  }

  dialog.addEventListener('close', function () { document.documentElement.classList.remove('bk-open'); });
  document.getElementById('bk-close').addEventListener('click', function () { dialog.close(); });
  write.addEventListener('click', function () { dialog.close(); });
  /* Clic en dehors de la fenêtre */
  dialog.addEventListener('click', function (e) { if (e.target === dialog) dialog.close(); });

  document.addEventListener('click', function (e) {
    var link = e.target.closest('a[href$="#agenda"], a[data-agenda]');
    if (!link || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    openAgenda(link.hasAttribute('data-agenda') ? window.location.search : link.search);
  });

  /* Lien ouvert dans un nouvel onglet, ou partagé : la page s'ouvre sur l'agenda */
  if (window.location.hash === '#agenda') {
    window.addEventListener('load', function () { openAgenda(window.location.search); });
  }
})();

/* ═══ PAGE: contact.html ═══ */
if (document.querySelector('.page-contact')) {
  (function () {
    'use strict';

    /* « Envoyer un message » : descend au formulaire et place le curseur */
    function goToForm(withFocus) {
      var card = document.querySelector('.action-card');
      card.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
      if (withFocus) document.getElementById('firstname').focus({ preventScroll: true });
    }
    var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.querySelectorAll('.open-form').forEach(function (btn) {
      btn.addEventListener('click', function (e) { e.preventDefault(); goToForm(true); });
    });

    /* Arrivée depuis un lien qui vise le formulaire (?service=…, ?audit=1, #formulaire) */
    var query = new URLSearchParams(window.location.search);
    if (window.location.hash !== '#agenda' &&
        (query.get('service') || query.get('audit') === '1' || window.location.hash === '#formulaire')) {
      window.addEventListener('load', function () { goToForm(false); });
    }

    /* ── FORM ── */
    var form      = document.getElementById('contact-form');
    var successEl = document.getElementById('pf-success');
    var errorEl   = document.getElementById('pf-error');
    var submitBtn = document.getElementById('pf-submit');
    var submitLbl = submitBtn.querySelector('.pf-submit-label');
    var idleLabel = submitLbl ? submitLbl.textContent : 'Envoyer ma demande';

    /* URL du webhook n8n : pilotée par l'attribut action du formulaire. */
    var WEBHOOK_URL = form.getAttribute('action');
    var REQUEST_TIMEOUT = 15000;
    var sending = false;

    var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    var antispamSignals = bmdAntispam(form, form.querySelector('#website'));

    /* Le message renvoyé par n8n est inséré en HTML : on l'échappe. */
    function escHtml(str) {
      return String(str)
        .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    }

    function showError(html) {
      errorEl.innerHTML = html;
      errorEl.style.display = 'block';
      errorEl.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
    }

    /* Message sous un champ, relié au champ pour les lecteurs d'écran */
    function setFieldError(el, text) {
      var id = el.id + '-error';
      var msg = document.getElementById(id);
      el.classList.toggle('field-error', !!text);
      if (!text) {
        el.removeAttribute('aria-invalid');
        el.removeAttribute('aria-describedby');
        if (msg) msg.remove();
        return;
      }
      if (!msg) {
        msg = document.createElement('p');
        msg.id = id;
        msg.className = 'pf-field-error';
        el.insertAdjacentElement('afterend', msg);
      }
      msg.textContent = text;
      el.setAttribute('aria-invalid', 'true');
      el.setAttribute('aria-describedby', id);
    }

    /* Corps de la réponse n8n, tolérant : un webhook muet ou non-JSON
       ne doit pas faire passer un envoi réussi pour un échec. */
    function readBody(res) {
      var type = res.headers.get('content-type') || '';
      if (type.indexOf('json') === -1) return Promise.resolve({});
      return res.json().catch(function () { return {}; });
    }

    /* n8n ne confirme que s'il renvoie explicitement ok/success à true.
       La réponse par défaut ("Workflow was started") n'affiche donc rien. */
    function confirmedBy(data) {
      return data.ok === true || data.success === true;
    }

    function showSuccess(data) {
      var textEl = document.getElementById('pf-success-text');
      var custom = confirmedBy(data) ? (data.user_message || data.message) : '';

      if (custom && textEl) textEl.textContent = custom;

      form.style.display = 'none';
      successEl.style.display = 'block';
      document.getElementById('contact-duo').classList.add('is-sent');
      successEl.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
      document.dispatchEvent(new CustomEvent('bmdata:form-sent'));
    }

    function setSending(on) {
      sending = on;
      submitBtn.disabled = on;
      submitBtn.classList.toggle('is-sending', on);
      if (submitLbl) submitLbl.textContent = on ? 'Envoi en cours…' : idleLabel;
    }

    /* Repli si le webhook est injoignable : on propose l'email pré-rempli. */
    function mailtoFallback(payload) {
      var subject = 'Demande de contact BM Data : ' + payload.full_name;
      var body =
        'Nom : ' + payload.full_name + '\n' +
        'Email : ' + payload.email + '\n' +
        (payload.subject_label ? 'Sujet : ' + payload.subject_label + '\n' : '') +
        '\nDemande :\n' + (payload.message || '(non précisée)');
      return 'mailto:contact@bmdata.fr?subject=' + encodeURIComponent(subject) +
             '&body=' + encodeURIComponent(body);
    }

    /* Envoi vers n8n. `silent` : soumission piégée, on poste quand même
       pour que le workflow puisse la classer, mais sans rien attendre ni
       afficher de différent. */
    function sendPayload(payload, silent) {
      var controller = ('AbortController' in window) ? new AbortController() : null;
      var timer = controller ? setTimeout(function () { controller.abort(); }, REQUEST_TIMEOUT) : null;

      var req = fetch(WEBHOOK_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        signal: controller ? controller.signal : undefined
      });

      if (silent) {
        req.catch(function () {}).then(function () { if (timer) clearTimeout(timer); });
        return;
      }

      req
        .then(function (res) {
          return readBody(res).then(function (data) {
            /* n8n peut répondre 200 tout en signalant un échec applicatif
               (Zoho injoignable, doublon refusé…) : on respecte son verdict. */
            var rejected = data.ok === false || data.success === false || !!data.error;
            if (!res.ok || rejected) {
              var err = new Error('Webhook ' + res.status);
              err.userMessage = data.user_message || data.message ||
                                (typeof data.error === 'string' ? data.error : '');
              throw err;
            }
            showSuccess(data);
          });
        })
        .catch(function (err) {
          var detail = (err && err.userMessage) ? escHtml(err.userMessage) :
                       'L\'envoi a échoué.';
          showError(
            detail + ' Merci de réessayer dans un instant, ou de ' +
            '<a href="' + mailtoFallback(payload) + '">m\'écrire directement par email</a>.'
          );
        })
        .then(function () {
          if (timer) clearTimeout(timer);
          setSending(false);
        });
    }

    /* Un champ corrigé perd son message dès la saisie */
    form.addEventListener('input', function (e) {
      if (e.target.getAttribute('aria-invalid') === 'true') setFieldError(e.target, '');
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (sending) return;

      var firstEl = form.querySelector('#firstname');
      var lastEl  = form.querySelector('#lastname');
      var emailEl = form.querySelector('#email');
      var servEl  = form.querySelector('#service');

      var firstname = firstEl.value.trim();
      var lastname  = lastEl.value.trim();
      var email     = emailEl.value.trim();
      var message   = form.querySelector('#message').value.trim();

      var signals = antispamSignals();

      var payload = {
        first_name:         firstname,
        last_name:          lastname,
        full_name:          firstname + ' ' + lastname,
        email:              email,
        /* Champs retirés du formulaire, gardés vides : le workflow n8n les attend */
        phone:              '',
        company:            '',
        company_size:       '',
        company_size_label: '',
        employees:          null,
        subject:            servEl.value,
        subject_label:      servEl.dataset.label || '',
        message:            message,
        lead_source:        'Site web bmdata.fr',
        page_url:           window.location.href,
        referrer:           document.referrer || '',
        submitted_at:       new Date().toISOString(),
        antispam:           signals
      };

      /* Piège rempli : ce n'est pas un humain. On affiche le même écran de
         succès, pour que le robot n'ait rien à apprendre, et on transmet
         quand même à n8n, qui le mettra en quarantaine. Un visiteur victime
         du remplissage automatique de son navigateur n'est donc pas perdu :
         son message arrive, simplement signalé. Aucune validation avant ce
         test, pour ne pas renvoyer d'erreur exploitable au robot. */
      if (signals.hp) {
        sendPayload(payload, true);
        form.style.display = 'none';
        successEl.style.display = 'block';
        document.getElementById('contact-duo').classList.add('is-sent');
        return;
      }

      /* Validation : seuls prénom, nom et email sont obligatoires.
         Chaque champ fautif porte son message, le curseur va sur le premier. */
      errorEl.style.display = 'none';
      setFieldError(firstEl, firstname ? '' : 'Indiquez votre prénom.');
      setFieldError(lastEl,  lastname  ? '' : 'Indiquez votre nom.');
      setFieldError(emailEl, !email ? 'Indiquez votre adresse email.' :
        (EMAIL_RE.test(email) ? '' : 'Cette adresse semble incomplète, par exemple jean@exemple.fr.'));

      var invalid = form.querySelectorAll('[aria-invalid="true"]');
      if (invalid.length) {
        errorEl.textContent = invalid.length > 1
          ? 'Il manque ' + invalid.length + ' informations pour pouvoir vous répondre.'
          : 'Il manque une information pour pouvoir vous répondre.';
        errorEl.style.display = 'block';
        invalid[0].focus({ preventScroll: true });
        invalid[0].scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
        return;
      }

      setSending(true);
      sendPayload(payload, false);
    });

  })();
}

/* ═══ Animation d'un canvas, uniquement quand il est visible ═══
   Rien si le visiteur a demandé moins de mouvement ; en pause hors de l'écran
   et quand l'onglet est caché. */
function bmdAnimate(canvas, draw) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { draw(); return; }
  var raf = 0, onScreen = !('IntersectionObserver' in window);
  function loop() { draw(); raf = requestAnimationFrame(loop); }
  function update() {
    var run = onScreen && !document.hidden;
    if (run && !raf) loop();
    else if (!run && raf) { cancelAnimationFrame(raf); raf = 0; }
  }
  if (!onScreen) {
    new IntersectionObserver(function (entries) {
      onScreen = entries[entries.length - 1].isIntersecting;
      update();
    }).observe(canvas);
  }
  document.addEventListener('visibilitychange', update);
  update();
}

/* ═══ Particules des en-têtes de page ═══ */
(function () {
  var canvases = document.querySelectorAll('.hero-particles');
  if (!canvases.length) return;

  var COLORS = ['rgba(102,119,255,', 'rgba(43,212,143,', 'rgba(29,185,154,'];

  function initParticles(canvas) {
    var ctx = canvas.getContext('2d');
    var W, H, pts;
    /* Moins de points sur petit écran : même densité, quatre fois moins de calcul */
    var COUNT = window.innerWidth < 768 ? 36 : 85, LINK = 130;

    function resize() {
      W = canvas.width  = canvas.offsetWidth;
      H = canvas.height = canvas.offsetHeight;
    }

    function mkPt() {
      return {
        x:  Math.random() * W,
        y:  Math.random() * H,
        vx: (Math.random() - .5) * .38,
        vy: (Math.random() - .5) * .38,
        r:  Math.random() * 1.6 + .5,
        c:  COLORS[Math.floor(Math.random() * COLORS.length)],
        a:  Math.random() * .55 + .2
      };
    }

    function tick() {
      ctx.clearRect(0, 0, W, H);
      for (var i = 0; i < pts.length; i++) {
        for (var j = i + 1; j < pts.length; j++) {
          var dx = pts[i].x - pts[j].x;
          var dy = pts[i].y - pts[j].y;
          var d  = Math.sqrt(dx * dx + dy * dy);
          if (d < LINK) {
            ctx.beginPath();
            ctx.strokeStyle = 'rgba(102,119,255,' + (.14 * (1 - d / LINK)) + ')';
            ctx.lineWidth = .55;
            ctx.moveTo(pts[i].x, pts[i].y);
            ctx.lineTo(pts[j].x, pts[j].y);
            ctx.stroke();
          }
        }
      }
      pts.forEach(function (p) {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0) p.x = W; else if (p.x > W) p.x = 0;
        if (p.y < 0) p.y = H; else if (p.y > H) p.y = 0;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.c + p.a + ')';
        ctx.fill();
      });
    }

    resize();
    pts = Array.from({ length: COUNT }, mkPt);
    bmdAnimate(canvas, tick);
    window.addEventListener('resize', resize);
  }

  canvases.forEach(function (c) { initParticles(c); });
}());

/* ═══ PAGE: 404.html ═══ */
if (document.querySelector('.page-404')) {
  (function () {
    const canvas = document.getElementById('e404-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let W, H, pts;
    const COUNT = 85, LINK = 130;
    const COLORS = [
      'rgba(102,119,255,',
      'rgba(43,212,143,',
      'rgba(29,185,154,'
    ];

    function resize() {
      W = canvas.width  = canvas.offsetWidth;
      H = canvas.height = canvas.offsetHeight;
    }

    function mkPt() {
      return {
        x:  Math.random() * W,
        y:  Math.random() * H,
        vx: (Math.random() - .5) * .38,
        vy: (Math.random() - .5) * .38,
        r:  Math.random() * 1.6 + .5,
        c:  COLORS[Math.floor(Math.random() * COLORS.length)],
        a:  Math.random() * .55 + .2
      };
    }

    function init() { resize(); pts = Array.from({ length: COUNT }, mkPt); }

    function tick() {
      ctx.clearRect(0, 0, W, H);

      /* lignes */
      for (let i = 0; i < pts.length; i++) {
        for (let j = i + 1; j < pts.length; j++) {
          const dx = pts[i].x - pts[j].x;
          const dy = pts[i].y - pts[j].y;
          const d  = Math.sqrt(dx * dx + dy * dy);
          if (d < LINK) {
            ctx.beginPath();
            ctx.strokeStyle = 'rgba(102,119,255,' + (.14 * (1 - d / LINK)) + ')';
            ctx.lineWidth = .55;
            ctx.moveTo(pts[i].x, pts[i].y);
            ctx.lineTo(pts[j].x, pts[j].y);
            ctx.stroke();
          }
        }
      }

      /* points */
      pts.forEach(p => {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0) p.x = W; else if (p.x > W) p.x = 0;
        if (p.y < 0) p.y = H; else if (p.y > H) p.y = 0;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.c + p.a + ')';
        ctx.fill();
      });
    }

    init();
    bmdAnimate(canvas, tick);
    window.addEventListener('resize', resize);
  })();
}

/* ═══ PAGE: _layouts/post.html ═══ */
if (document.getElementById('postArticle')) {
  (function () {
    'use strict';

    var content  = document.getElementById('postContent');
    var tocList  = document.getElementById('postTocList');
    var progress = document.getElementById('readingProgress');
    var bar      = document.getElementById('readingProgressBar');
    var toTop    = document.getElementById('backToTop');
    var smooth   = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';

    /* ─── 1. Sommaire : les grands titres seulement ─── */
    var titles = Array.from(content.querySelectorAll('h2:not(.no-toc)'));
    var links  = [];

    if (titles.length > 1) {
      titles.forEach(function (title, i) {
        if (!title.id) title.id = 'partie-' + (i + 1);
        var item = document.createElement('li');
        var link = document.createElement('a');
        item.className = 'post-toc__item';
        link.className = 'post-toc__link';
        link.href = '#' + title.id;
        link.textContent = title.textContent;
        item.appendChild(link);
        tocList.appendChild(item);
        links.push(link);
      });
      document.getElementById('postToc').classList.remove('post-toc--hidden');

      /* Le même, repliable, en tête d'article sur tablette et téléphone */
      var folded = document.getElementById('postTocMobile');
      var copy   = tocList.cloneNode(true);
      copy.removeAttribute('id');
      folded.appendChild(copy);
      folded.hidden = false;

      [tocList, copy].forEach(function (list) {
        list.addEventListener('click', function (e) {
          var link = e.target.closest('a');
          if (!link) return;
          e.preventDefault();
          folded.open = false;
          var title = titles[Array.from(list.querySelectorAll('a')).indexOf(link)];
          window.scrollTo({ top: title.getBoundingClientRect().top + window.scrollY - 88, behavior: smooth });
          history.replaceState(null, '', '#' + encodeURIComponent(title.id));
        });
      });
    }

    /* ─── 2. Au défilement : progression, partie en cours, retour en haut ─── */
    var current = -1;
    var waiting = false;

    function update() {
      waiting = false;
      var total = content.offsetHeight - window.innerHeight;
      var done  = Math.max(0, -content.getBoundingClientRect().top);
      var pct   = total > 0 ? Math.min(100, (done / total) * 100) : 0;
      bar.style.width = pct + '%';
      progress.setAttribute('aria-valuenow', Math.round(pct));
      toTop.classList.toggle('is-visible', window.scrollY > 600);

      var now = -1;
      titles.forEach(function (title, i) { if (title.getBoundingClientRect().top < 160) now = i; });
      if (now === current || !links.length) return;
      if (links[current]) links[current].classList.remove('is-active');
      current = now;
      if (!links[current]) return;
      links[current].classList.add('is-active');
      tocList.scrollTop = links[current].offsetTop - tocList.clientHeight / 2;
    }
    window.addEventListener('scroll', function () {
      if (waiting) return;
      waiting = true;
      requestAnimationFrame(update);
    }, { passive: true });
    update();

    toTop.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: smooth }); });

    /* ─── 3. Partage : une seule ligne, en fin d'article ─── */
    document.querySelector('[data-share="copy"]').addEventListener('click', function () {
      var label = this.querySelector('span');
      navigator.clipboard.writeText(window.location.href).then(function () {
        label.textContent = 'Lien copié';
        setTimeout(function () { label.textContent = 'Copier le lien'; }, 2200);
      });
    });

    /* « Envoyer » n'apparaît que si l'appareil sait partager vers ses applications */
    if (navigator.share) {
      var send = document.querySelector('[data-share="native"]');
      send.hidden = false;
      send.addEventListener('click', function () {
        navigator.share({ title: document.title, url: window.location.href }).catch(function () {});
      });
    }
  })();
}

/* ─── Service worker : le site reste lisible en cas de coupure de réseau ─── */
if ('serviceWorker' in navigator) {
  window.addEventListener('load', function () {
    navigator.serviceWorker.register('/sw.js').catch(function () {});
  });
}
/* Pas de fenêtre « Installer l'application » : elle détournait du contact */
window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); });

/* ─── Articles : tableaux et blocs de code défilants, utilisables au clavier ─── */
(function () {
  'use strict';
  var content = document.querySelector('.post-content');
  if (!content) return;

  content.querySelectorAll('table').forEach(function (table) {
    if (table.closest('.table-scroll, .highlight')) return;
    var box = document.createElement('div');
    box.className = 'table-scroll';
    box.setAttribute('role', 'group');
    box.setAttribute('aria-label', 'Tableau');
    table.parentNode.insertBefore(box, table);
    box.appendChild(table);
  });

  function markScrollable() {
    content.querySelectorAll('.table-scroll, pre').forEach(function (el) {
      if (el.scrollWidth > el.clientWidth + 1) el.setAttribute('tabindex', '0');
      else el.removeAttribute('tabindex');
    });
  }
  markScrollable();
  window.addEventListener('resize', markScrollable, { passive: true });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(markScrollable);

  content.querySelectorAll('.task-list-item input[type="checkbox"]').forEach(function (box) {
    box.setAttribute('aria-label', box.parentElement.textContent.trim().slice(0, 120));
  });
})();

/* ─── Score de Maturité Data ─── */
(function () {
  'use strict';

  var TOTAL_STEPS   = 6;   // un axe par étape, le résultat s'affiche aussitôt après
  var CIRCUMFERENCE = 326.7;

  var AXES_LABELS = [
    'Saisie & récupération',
    'Fiabilité des chiffres',
    'Temps perdu',
    'Suivi de l\'activité',
    'Circulation des infos',
    'Simplicité & autonomie'
  ];

  /* Niveau global, selon le score en % */
  var LEVELS = [
    {
      badge: 'À organiser',
      name: 'Vous avez beaucoup de temps à récupérer',
      color: '#f59e0b',
      desc: 'Beaucoup de choses se font encore à la main. C\'est fréquent, et c\'est aussi là que les premiers changements se voient le plus. Inutile de tout reprendre : commencez par les deux points ci-dessous.'
    },
    {
      badge: 'En progression',
      name: 'Vous êtes sur la bonne voie',
      color: '#3b82f6',
      desc: 'Une partie de votre organisation tourne déjà bien. Il reste des endroits où vous perdez du temps, et ils sont maintenant identifiés. Voici les deux premiers à traiter.'
    },
    {
      badge: 'Bien organisé',
      name: 'Votre organisation est déjà solide',
      color: '#6677ff',
      desc: 'Vos informations sont globalement fiables et bien rangées. Quelques points méritent encore d\'être allégés : les voici, par ordre de priorité.'
    },
    {
      badge: 'Très bien organisé',
      name: 'Vous êtes un exemple à suivre',
      color: '#2bd48f',
      desc: 'Vos outils se parlent, vos chiffres sont fiables et votre équipe est autonome. Vous n\'avez probablement pas besoin de moi pour l\'essentiel. Voici tout de même ce que vous pourriez encore simplifier.'
    }
  ];

  /* Un conseil par thème, dans l'ordre de AXES_LABELS. Le résultat affiche ceux des
     deux thèmes les plus faibles : « tip » se fait seul, le lien mène à la prestation. */
  var ADVICE = [
    {
      tip: 'Notez pendant une semaine chaque information que vous tapez deux fois. Celle qui revient le plus souvent est la première à faire circuler toute seule.',
      url: '/interconnexion-logiciels/', link: 'Comment supprimer une ressaisie', service: 'interconnexion'
    },
    {
      tip: 'Prenez votre chiffre le plus important et écrivez en une phrase comment il se calcule, et d\'où il vient. Si deux personnes répondent différemment, commencez par là.',
      url: '/tableaux-de-bord/', link: 'Comment obtenir des chiffres fiables', service: 'reporting'
    },
    {
      tip: 'Chronométrez une seule fois votre suivi le plus long. Multipliez par le nombre de fois où il revient dans l\'année : vous saurez si le sujet mérite d\'être automatisé.',
      url: '/automatisation-donnees/', link: 'Comment automatiser une tâche répétitive', service: 'automatisations'
    },
    {
      tip: 'Choisissez cinq chiffres, pas plus : ceux qui vous font prendre une décision chaque semaine. Regroupez-les sur une seule page.',
      url: '/tableaux-de-bord/', link: 'Comment suivre son activité sur un seul écran', service: 'reporting'
    },
    {
      tip: 'Faites la liste de vos logiciels et demandez à chaque éditeur s\'il propose déjà une connexion avec les autres. Parfois, il suffit de l\'activer.',
      url: '/interconnexion-logiciels/', link: 'Comment relier vos logiciels', service: 'interconnexion'
    },
    {
      tip: 'Repérez la tâche que seule une personne sait faire, et écrivez-en les étapes. C\'est la meilleure protection en cas d\'absence.',
      url: '/automatisation-donnees/', link: 'Comment ne plus dépendre d\'une seule personne', service: 'automatisations'
    }
  ];

  /* Les deux thèmes les plus faibles, du plus urgent au moins urgent */
  function priorities(axeScores) {
    return axeScores.map(function (s, i) { return { i: i, s: s }; })
      .sort(function (a, b) { return a.s - b.s || a.i - b.i; })
      .slice(0, 2)
      .map(function (p) { return { name: AXES_LABELS[p.i], score: p.s, advice: ADVICE[p.i] }; });
  }

  /* Mêmes teintes, assombries : lisibles en petit texte sur fond clair */
  var TEXT_COLORS = { '#f59e0b': '#92400e', '#3b82f6': '#1d4ed8', '#6677ff': '#4338ca', '#2bd48f': '#0b6b52' };

  /* Seuils par axe (score 0-100) */
  var AXIS_LEVELS = [
    { label: 'À explorer',     color: '#f59e0b' },
    { label: 'En progression', color: '#3b82f6' },
    { label: 'Bien engagé',    color: '#6677ff' },
    { label: 'Optimisé',       color: '#2bd48f' }
  ];

  var quizWrapper = document.querySelector('.quiz-wrapper');
  if (!quizWrapper) return;

  var currentStep = 1;
  var answers = {};

  /* ── Afficher une étape ── */
  function showStep(n) {
    quizWrapper.querySelectorAll('.quiz-step').forEach(function (s) {
      s.classList.remove('active');
      s.style.display = 'none';
    });
    var selector = (n === 'results') ? '#step-results' : '[data-step="' + n + '"]';
    var step = quizWrapper.querySelector(selector);
    if (step) {
      step.style.display = '';
      step.classList.add('active');
    }
    currentStep = n;
    updateProgress(n);
    var section = document.getElementById('quiz-section');
    if (section) {
      var top = section.getBoundingClientRect().top + window.scrollY - 80;
      window.scrollTo({ top: top, behavior: 'smooth' });
    }
    /* Le focus suit l'étape : clavier et lecteurs d'écran repartent du titre */
    var title = step && step.querySelector('h2');
    if (title) {
      title.tabIndex = -1;
      title.focus({ preventScroll: true });
    }
  }

  /* ── Barre de progression ── */
  function updateProgress(step) {
    var fill  = document.getElementById('qp-fill');
    var label = document.getElementById('qp-label');
    if (!fill || !label) return;
    if (step === 'results') {
      fill.style.width = '100%';
      label.textContent = 'Diagnostic terminé !';
    } else {
      fill.style.width = Math.round((step / (TOTAL_STEPS + 1)) * 100) + '%';
      label.textContent = 'Étape ' + step + ' sur ' + TOTAL_STEPS;
    }
  }

  /* ── Clic délégué ── */
  quizWrapper.addEventListener('click', function (e) {
    /* Sélection d'une réponse */
    var opt = e.target.closest('.qa-option');
    if (opt) {
      var qId = parseInt(opt.dataset.q, 10);
      var val  = parseInt(opt.dataset.val, 10);
      var radio = opt.querySelector('input[type="radio"]');
      if (radio) radio.checked = true;
      opt.closest('.quiz-answers').querySelectorAll('.qa-option').forEach(function (o) {
        o.classList.remove('selected');
      });
      opt.classList.add('selected');
      answers[qId] = val;
      clearQuestionError(opt.closest('.quiz-fieldset'));
      return;
    }

    /* Bouton Suivant */
    var nextBtn = e.target.closest('.btn-quiz-next');
    if (nextBtn) {
      var next = parseInt(nextBtn.dataset.next, 10);
      if (!validateStep(currentStep)) return;
      if (currentStep === TOTAL_STEPS) {
        displayResults(calcScores());
        document.dispatchEvent(new CustomEvent('bmdata:quiz-done'));
      } else {
        showStep(next);
      }
      return;
    }

    /* Bouton Précédent */
    var prevBtn = e.target.closest('.btn-quiz-prev');
    if (prevBtn) {
      var prev = parseInt(prevBtn.dataset.prev, 10);
      showStep(prev);
    }
  });

  /* ── Validation d'une étape ── */
  function validateStep(stepNum) {
    if (typeof stepNum !== 'number' || stepNum > TOTAL_STEPS) return true;
    var step = quizWrapper.querySelector('[data-step="' + stepNum + '"]');
    if (!step) return true;
    var missing = [];
    step.querySelectorAll('.quiz-fieldset').forEach(function (fs) {
      var firstOpt = fs.querySelector('.qa-option');
      if (firstOpt && !answers[parseInt(firstOpt.dataset.q, 10)]) missing.push(fs);
    });
    missing.forEach(function (fs) {
      fs.classList.add('quiz-fieldset--error');
      if (fs.querySelector('.quiz-question-error')) return;
      var msg = document.createElement('p');
      msg.className = 'quiz-question-error';
      msg.setAttribute('role', 'alert');
      msg.textContent = 'Choisissez une réponse pour continuer.';
      fs.querySelector('.quiz-question').insertAdjacentElement('afterend', msg);
    });
    if (missing.length) {
      missing[0].querySelector('input').focus({ preventScroll: true });
      missing[0].scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    return !missing.length;
  }

  function clearQuestionError(fs) {
    if (!fs) return;
    fs.classList.remove('quiz-fieldset--error');
    var msg = fs.querySelector('.quiz-question-error');
    if (msg) msg.remove();
  }

  /* ── Calcul des scores (pondérés, scores 0-100) ── */
  function calcScores() {
    var data = window.QUIZ_DATA;
    if (!data || !data.axes) return { axeScores: [], axeScoresById: {}, total: 0 };

    /* Score par axe : moyenne pondérée des questions → 0-100 */
    var axeScoresById = {};
    var axeScores = data.axes.map(function (axe) {
      var weightedSum = axe.questions.reduce(function (sum, q) {
        return sum + ((answers[q.id] || 0) * q.weight);
      }, 0);
      var maxWeightedSum = axe.questions.reduce(function (sum, q) {
        return sum + (4 * q.weight);
      }, 0);
      var score = maxWeightedSum > 0 ? Math.round((weightedSum / maxWeightedSum) * 100) : 0;
      axeScoresById[axe.id] = score;
      return score;
    });

    /* Score global : moyenne pondérée des axes → 0-100 */
    var totalWeight = data.axes.reduce(function (sum, axe) { return sum + axe.axis_weight; }, 0);
    var weightedSum = data.axes.reduce(function (sum, axe) {
      return sum + (axeScoresById[axe.id] * axe.axis_weight);
    }, 0);
    var global = totalWeight > 0 ? Math.round(weightedSum / totalWeight) : 0;

    /* Règle de plafonnement : Fiabilité des chiffres (axe id=2) < 40 → score global ≤ 55 */
    if (axeScoresById[2] < 40) {
      global = Math.min(global, 55);
    }

    return { axeScores: axeScores, axeScoresById: axeScoresById, total: global };
  }

  function getLevel(total) {
    if (total <= 40) return LEVELS[0];
    if (total <= 60) return LEVELS[1];
    if (total <= 80) return LEVELS[2];
    return LEVELS[3];
  }

  function getAxisLevel(score) {
    if (score <= 39) return AXIS_LEVELS[0];
    if (score <= 59) return AXIS_LEVELS[1];
    if (score <= 79) return AXIS_LEVELS[2];
    return AXIS_LEVELS[3];
  }

  /* ── Affichage résultats ── */
  function displayResults(scores) {
    var axeScores = scores.axeScores;
    var total     = scores.total;
    var level     = getLevel(total);

    /* Ring SVG */
    var ringFill = document.getElementById('qr-ring-fill');
    if (ringFill) {
      ringFill.style.stroke = level.color;
      setTimeout(function () {
        ringFill.style.strokeDashoffset = CIRCUMFERENCE * (1 - total / 100);
      }, 300);
    }

    /* Compteur animé */
    var scoreNum = document.getElementById('qr-score-num');
    if (scoreNum) animateNumber(scoreNum, 0, total, 1400, '%');

    /* Badge & texte */
    var badge = document.getElementById('qr-level-badge');
    var name  = document.getElementById('qr-level-name');
    var desc  = document.getElementById('qr-level-desc');
    if (badge) {
      badge.textContent = level.badge;
      badge.style.cssText = 'background:' + level.color + '22;color:' + TEXT_COLORS[level.color] + ';border-color:' + level.color + '55';
    }
    if (name) name.textContent = level.name;
    if (desc) desc.textContent = level.desc;

    /* Grille des axes */
    var axesGrid = document.getElementById('qr-axes-grid');
    if (axesGrid) {
      axesGrid.innerHTML = axeScores.map(function (s, i) {
        var al = getAxisLevel(s);
        return '<div class="qr-axe-item">' +
          '<div class="qr-axe-header">' +
            '<span class="qr-axe-name">' + AXES_LABELS[i] + '</span>' +
            '<span class="qr-axe-score" style="color:' + TEXT_COLORS[al.color] + '">' + s + '%</span>' +
          '</div>' +
          '<div class="qr-axe-bar"><div class="qr-axe-fill" style="width:' + s + '%;background:' + al.color + '"></div></div>' +
          '<span class="qr-axe-level" style="color:' + TEXT_COLORS[al.color] + '">' + al.label + '</span>' +
        '</div>';
      }).join('');
    }

    /* Par où commencer : les deux thèmes les plus faibles */
    var first  = priorities(axeScores);
    var recoEl = document.getElementById('qr-reco');
    if (recoEl) {
      recoEl.innerHTML =
        '<div class="qr-reco-inner">' +
          '<h3 class="qr-reco-title">Par où commencer</h3>' +
          '<ol class="qr-reco-list">' +
            first.map(function (p, n) {
              return '<li class="qr-reco-item"><span class="qr-reco-num" aria-hidden="true">' + (n + 1) + '</span>' +
                '<div><strong>' + p.name + '</strong><p>' + p.advice.tip + '</p>' +
                '<a href="' + p.advice.url + '" data-track="diagnostic-prestation">' + p.advice.link + '&nbsp;→</a></div></li>';
            }).join('') +
          '</ol>' +
        '</div>';
    }

    /* Les liens vers l'agenda portent le sujet du thème le plus faible */
    if (first.length) {
      document.querySelectorAll('[data-qr-book]').forEach(function (a) {
        a.href = '/contact/?service=' + first[0].advice.service + '#agenda';
      });
    }

    typographie(document.getElementById('step-results'));
    showStep('results');
  }

  function animateNumber(el, from, to, duration, suffix) {
    suffix = suffix || '';
    var startTime = performance.now();
    function step(now) {
      var p = Math.min((now - startTime) / duration, 1);
      el.textContent = Math.round(from + (to - from) * (1 - Math.pow(1 - p, 3))) + suffix;
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  /* ── Envoi du résultat par email (facultatif, le score est déjà affiché) ── */
  var quizForm  = document.getElementById('quiz-form');
  var quizSent  = document.getElementById('quiz-sent');
  var antispamSignals = bmdAntispam(quizWrapper, quizForm && quizForm.querySelector('[name="website"]'));
  var sendLabel = 'Recevoir mon résultat';
  if (quizForm) {
    quizForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var errorEl   = document.getElementById('quiz-error');
      var submitBtn = document.getElementById('quiz-submit');
      if (errorEl) errorEl.style.display = 'none';

      var firstEl   = quizForm.querySelector('[name="firstname"]');
      var lastEl    = quizForm.querySelector('[name="lastname"]');
      var emailEl   = quizForm.querySelector('[name="email"]');
      var consentEl = quizForm.querySelector('[name="consent"]');
      var conseilsEl = quizForm.querySelector('[name="conseils"]');
      var emailVal  = emailEl.value.trim();

      var problems = [
        [firstEl,   !firstEl.value.trim(), 'votre prénom'],
        [lastEl,    !lastEl.value.trim(),  'votre nom'],
        [emailEl,   !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal), emailVal ? 'une adresse email valide' : 'votre adresse email'],
        [consentEl, !consentEl.checked, 'votre accord pour recevoir le résultat']
      ].filter(function (p) {
        p[0].classList.toggle('field-error', p[1]);
        if (p[1]) p[0].setAttribute('aria-invalid', 'true'); else p[0].removeAttribute('aria-invalid');
        return p[1];
      });

      if (problems.length) {
        if (errorEl) {
          errorEl.textContent = 'Il manque : ' + problems.map(function (p) { return p[2]; }).join(', ') + '.';
          errorEl.style.display = 'block';
        }
        problems[0][0].focus({ preventScroll: true });
        (errorEl || problems[0][0]).scrollIntoView({ behavior: 'smooth', block: 'center' });
        return;
      }

      var scores  = calcScores();
      var level   = getLevel(scores.total);
      var webhook = window.QUIZ_CONFIG && window.QUIZ_CONFIG.webhook;

      submitBtn.disabled = true;
      submitBtn.textContent = 'Envoi en cours…';

      var payload = {
        firstname:    quizForm.querySelector('[name="firstname"]').value.trim(),
        lastname:     quizForm.querySelector('[name="lastname"]').value.trim(),
        email:          emailVal,
        company:        quizForm.querySelector('[name="company"]').value.trim(),
        /* Champs retirés du formulaire, gardés vides : le workflow n8n les attend */
        sector:         '',
        company_size:   '',
        total_score:    scores.total,
        max_score:    100,
        level_badge:  level.badge,
        level_name:   level.name,
        axes: scores.axeScores.map(function (s, i) {
          return { name: AXES_LABELS[i], score: s, max: 100, level: getAxisLevel(s).label };
        }),
        recommendations: priorities(scores.axeScores).map(function (p) { return p.name + ' : ' + p.advice.tip; }),
        /* Accord facultatif pour les conseils par email, avec le texte exact qui a été coché */
        conseils:       !!(conseilsEl && conseilsEl.checked),
        conseils_texte: conseilsEl && conseilsEl.checked ? document.getElementById('quiz-conseils-texte').textContent.trim() : '',
        submitted_at: new Date().toISOString(),
        source:       window.location.href,
        antispam:     antispamSignals()
      };

      function finish(failed) {
        submitBtn.disabled = false;
        submitBtn.textContent = sendLabel;
        if (failed) {
          errorEl.innerHTML = 'L\'envoi a échoué. Merci de réessayer dans un instant, ou de ' +
            '<a href="mailto:contact@bmdata.fr?subject=' + encodeURIComponent('Mon diagnostic : ' + scores.total + ' %') + '">m\'écrire directement par email</a>.';
          errorEl.style.display = 'block';
          errorEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
          return;
        }
        quizForm.style.display = 'none';
        quizSent.hidden = false;
        quizSent.focus({ preventScroll: true });
      }

      if (webhook) {
        fetch(webhook, {
          method:  'POST',
          headers: { 'Content-Type': 'application/json' },
          body:    JSON.stringify(payload)
        }).then(function (res) {
          /* n8n peut répondre 200 avec ok:false quand rien n'a pu être enregistré */
          return res.text().then(function (txt) {
            var body = null;
            try { body = JSON.parse(txt); } catch (e) { /* réponse vide ou texte simple */ }
            var sent = res.ok && !(body && body.ok === false);
            if (sent) document.dispatchEvent(new CustomEvent('bmdata:quiz-sent'));
            finish(!sent);
          });
        }).catch(function (err) {
          console.warn('Quiz webhook error:', err);
          finish(true);
        });
      } else {
        finish(true);
      }
    });
  }

  /* ── Refaire le diagnostic ── */
  var restartBtn = document.getElementById('btn-restart');
  if (restartBtn) {
    restartBtn.addEventListener('click', function () {
      Object.keys(answers).forEach(function (k) { delete answers[k]; });
      quizWrapper.querySelectorAll('.qa-option').forEach(function (o) { o.classList.remove('selected'); });
      quizWrapper.querySelectorAll('input[type="radio"]').forEach(function (r) { r.checked = false; });
      if (quizForm) {
        quizForm.reset();
        quizForm.style.display = '';
        quizSent.hidden = true;
        document.getElementById('quiz-error').style.display = 'none';
      }
      var ringFill = document.getElementById('qr-ring-fill');
      if (ringFill) ringFill.style.strokeDashoffset = CIRCUMFERENCE;
      showStep(1);
    });
  }

  /* ── Init ── */
  quizWrapper.querySelectorAll('.quiz-step').forEach(function (s) {
    var isFirst = s.dataset.step === '1';
    s.style.display = isFirst ? '' : 'none';
    s.classList.toggle('active', isFirst);
  });
  updateProgress(1);

})();

/* ═══ CARTE des zones (page À propos, components/carte-zone.html) ═══
   Un clic sur un lieu ou sur la carte allume les départements et affiche le détail. */
(function () {
  'use strict';
  var root = document.querySelector('[data-zone-map]');
  if (!root) return;
  var btns  = Array.prototype.slice.call(root.querySelectorAll('.zone__btn'));
  var deps  = Array.prototype.slice.call(root.querySelectorAll('.zone__dep'));
  var pins  = Array.prototype.slice.call(root.querySelectorAll('.zone__pin'));
  var infos = Array.prototype.slice.call(root.querySelectorAll('[data-zone-info]'));

  function light(codes, ville, france) {
    deps.forEach(function (d) { d.classList.toggle('is-on', codes.indexOf(d.dataset.code) !== -1); });
    pins.forEach(function (p) { p.classList.toggle('is-on', p.dataset.pin === ville); });
    root.classList.toggle('is-france', !!france);
  }
  function show(id) { infos.forEach(function (i) { i.hidden = i.dataset.zoneInfo !== id; }); }
  function press(btn) { btns.forEach(function (b) { b.setAttribute('aria-pressed', String(b === btn)); }); }
  function pick(btn) {
    press(btn);
    light(btn.dataset.dep.split(' '), btn.dataset.ville, btn.hasAttribute('data-france'));
    show(btn.dataset.zone);
  }

  btns.forEach(function (b) { b.addEventListener('click', function () { pick(b); }); });
  pins.forEach(function (p) {
    p.addEventListener('click', function () { pick(root.querySelector('.zone__btn[data-ville="' + p.dataset.pin + '"]')); });
  });
  deps.forEach(function (d) {
    d.addEventListener('click', function () {
      var own = btns.filter(function (b) { return b.dataset.dep === d.dataset.code && !b.dataset.ville; })[0];
      if (own) { pick(own); return; }
      press(null);
      light([d.dataset.code]);
      root.querySelector('[data-zone-nom]').textContent = d.dataset.nom + ' (' + d.dataset.code + ')';
      show('dep');
    });
  });
}());

/* ─── Avis Google ───
   Chargés à l'approche du bloc, depuis l'adresse réglée dans _data/global.json
   (google_reviews.endpoint). Sans adresse, en cas d'erreur ou sans avis, le bloc
   reste masqué et la page ne change pas. Les avis ne sont jamais stockés. */
(function () {
  'use strict';
  var box = document.querySelector('[data-google-reviews]');
  if (!box || !window.fetch) return;

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  }
  function safeUrl(u) { return /^https:\/\//.test(u || '') ? u : ''; }
  function stars(n) {
    var s = el('span', 'gr-stars');
    s.setAttribute('role', 'img');
    s.setAttribute('aria-label', String(n).replace('.', ',') + ' sur 5');
    s.style.setProperty('--note', n);
    return s;
  }

  function render(data) {
    var reviews = (data && data.reviews || []).filter(function (r) { return r.text && r.author; });
    if (!reviews.length) return;

    if (data.rating && data.total) {
      var sum = box.querySelector('[data-gr-summary]');
      sum.appendChild(el('strong', 'gr-note', Number(data.rating).toFixed(1).replace('.', ',')));
      sum.appendChild(stars(data.rating));
      sum.appendChild(el('span', 'gr-total', data.total + ' avis sur Google'));
    }
    var list = box.querySelector('[data-gr-list]');
    reviews.slice(0, Number(box.dataset.grMax) || reviews.length).forEach(function (r) {
      var li = el('li', 'gr-card');
      var head = el('div', 'gr-card__head');
      if (safeUrl(r.photo)) {
        var img = el('img', 'gr-card__photo');
        img.src = r.photo; img.alt = ''; img.width = 40; img.height = 40; img.loading = 'lazy';
        img.referrerPolicy = 'no-referrer';
        head.appendChild(img);
      }
      var who = el('div');
      var name = el(safeUrl(r.author_url) ? 'a' : 'span', 'gr-card__name', r.author);
      if (name.tagName === 'A') { name.href = r.author_url; name.target = '_blank'; name.rel = 'noopener noreferrer nofollow'; }
      who.appendChild(name);
      who.appendChild(el('span', 'gr-card__date', r.when || ''));
      head.appendChild(who);
      li.appendChild(head);
      if (r.rating) li.appendChild(stars(r.rating));
      var text = el('p', 'gr-card__text', r.text);
      li.appendChild(text);
      /* Sur l'accueil, un avis long s'ouvre d'un clic */
      if (box.dataset.grMax && r.text.length > 230) {
        text.classList.add('gr-card__text--court');
        var more = el('button', 'gr-card__more', "Lire tout l'avis");
        more.type = 'button';
        more.setAttribute('aria-label', "Lire tout l'avis de " + r.author);
        more.addEventListener('click', function () { text.classList.remove('gr-card__text--court'); more.remove(); });
        li.appendChild(more);
      }
      list.appendChild(li);
    });
    if (reviews.length === 1) box.classList.add('gr--single');

    /* Un avis Google déjà recopié à la main sur la page ne doit pas apparaître deux fois */
    var plain = function (t) { return t.toLowerCase().replace(/[^a-zà-ÿ0-9]+/g, ''); };
    var live = reviews.map(function (r) { return plain(r.text); });
    document.querySelectorAll('[data-google-copy]').forEach(function (card) {
      if (card.closest('[data-gr-proof]')) { card.hidden = true; return; }
      var quote = card.querySelector('.testimonial-quote');
      if (!quote) return;
      /* La citation peut être raccourcie : chaque morceau, entre les « […] », doit se trouver dans le même avis */
      var parts = quote.textContent.split('[…]').map(plain).filter(Boolean);
      if (live.some(function (t) { return parts.every(function (p) { return t.indexOf(p) !== -1; }); })) card.hidden = true;
    });

    var alone = document.querySelector('[data-gr-alone]');
    if (alone) alone.hidden = true;
    box.hidden = false;
  }

  function load() {
    /* Au-delà de 8 s on abandonne : le bloc reste masqué */
    var ctrl = window.AbortController ? new AbortController() : null;
    var timer = ctrl && setTimeout(function () { ctrl.abort(); }, 8000);
    fetch(box.dataset.googleReviews, { headers: { 'Accept': 'application/json' }, signal: ctrl ? ctrl.signal : undefined })
      .then(function (res) { return res.ok ? res.json() : null; })
      .then(render)
      .catch(function () {})
      .then(function () { clearTimeout(timer); });
  }

  /* Le bloc masqué n'a pas de hauteur : on observe l'élément qui le précède */
  var anchor = box.previousElementSibling || box.parentElement;
  if (!('IntersectionObserver' in window)) { load(); return; }
  var io = new IntersectionObserver(function (entries) {
    if (entries.some(function (e) { return e.isIntersecting; })) { io.disconnect(); load(); }
  }, { rootMargin: '600px 0px' });
  io.observe(anchor);
}());

/* ═══ Test rapide et calculateur ═══
   Rien n'est envoyé. Si le visiteur clique sur le bouton, son résultat est gardé dans l'onglet
   et préremplit le message du formulaire de contact : il peut le modifier ou l'effacer. */
(function () {
  'use strict';
  var NOTE = 'bmdata-note';
  function keep(text) { try { sessionStorage.setItem(NOTE, text); } catch (e) { /* stockage bloqué */ } }
  function euros(n) { return Math.round(n).toLocaleString('fr-FR'); }

  document.querySelectorAll('[data-test]').forEach(function (box) {
    var boxes = box.querySelectorAll('input[type="checkbox"]');
    var min = parseInt(box.dataset.min, 10) || 3;
    var part = function (name) { return box.querySelector('[data-test-' + name + ']'); };
    var done = false;
    function checked() { return Array.prototype.filter.call(boxes, function (b) { return b.checked; }); }
    box.addEventListener('change', function () {
      var n = checked().length;
      part('rule').hidden = n > 0;
      part('count').hidden = n === 0;
      part('count').textContent = n + ' sur ' + boxes.length;
      part('low').hidden = n === 0 || n >= min;
      part('high').hidden = n < min;
      if (!done && n >= min) { done = true; document.dispatchEvent(new CustomEvent('bmdata:test-done')); }
    });
    part('link').addEventListener('click', function () {
      var list = checked().map(function (b) { return '- ' + b.parentNode.textContent.trim(); });
      if (list.length) keep('J\'ai fait le test de l\'article « ' + box.dataset.title + ' ». Je me reconnais dans :\n' + list.join('\n') + '\n\n');
    });
  });

  document.querySelectorAll('[data-calc]').forEach(function (box) {
    var part = function (name) { return box.querySelector('[data-calc-' + name + ']'); };
    var used = false, last = '';
    function num(name) {
      var el = part(name), v = parseFloat(el.value);
      return isFinite(v) && v > 0 ? Math.min(v, parseFloat(el.max)) : 0;
    }
    function compute() {
      var hours = num('min') / 60 * parseInt(part('freq').value, 10) * num('pers');
      var cost = hours * num('cost');
      part('hours').textContent = euros(hours);
      part('euros').textContent = euros(cost);
      var weeks = Math.round(hours / 35);
      part('note').textContent = weeks >= 2 ? 'Soit environ ' + weeks + ' semaines de travail à 35 heures.'
        : 'Une petite tâche. Additionnez les autres : c\'est l\'ensemble qui pèse.';
      last = 'Une tâche me prend ' + num('min') + ' minutes, ' + part('freq').selectedOptions[0].text.toLowerCase() +
        ' (personnes concernées : ' + num('pers') + '), soit environ ' + euros(hours) + ' heures et ' + euros(cost) + ' € par an.\nIl s\'agit de : ';
    }
    box.addEventListener('input', function () {
      compute();
      if (!used) { used = true; document.dispatchEvent(new CustomEvent('bmdata:calc-used')); }
    });
    /* Sans bouton (résultat du diagnostic), le calcul suit le bouton « Choisir un créneau » */
    var link = part('link') || document.getElementById('qr-cta-link');
    if (link) link.addEventListener('click', function () { if (used) keep(last); });
  });

  var message = document.getElementById('message');
  if (message && !message.value) {
    try {
      var note = sessionStorage.getItem(NOTE);
      if (note) { message.value = note; sessionStorage.removeItem(NOTE); }
    } catch (e) { /* stockage bloqué */ }
  }
})();

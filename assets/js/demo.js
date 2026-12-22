/* Tableau de bord à essayer (_includes/components/demo-dash.html).
   Chargé seulement sur les pages qui l'affichent. Tous les chiffres sont fictifs. */
(function () {
  'use strict';

  const MOIS = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];
  const COURT = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];

  /* Montants en milliers d'euros, sauf les chantiers (en euros) */
  const D = {
    nord: {
      ca:      [98, 94, 106, 110, 102, 118, 104, 62, 112, 120, 116, 108],
      budget:  [100, 100, 104, 108, 108, 112, 106, 66, 110, 114, 114, 110],
      marge:   [59, 59, 60, 59, 58, 59, 58, 56, 59, 60, 60, 59],
      treso:   [62, 58, 51, 47, 52, 60, 64, 50, 55, 63, 70, 74],
      retard:  [12, 14, 9, 18, 11, 8, 10, 15, 12, 9, 7, 8],
      effectif:[10, 10, 10, 10, 11, 11, 11, 11, 11, 12, 12, 12],
      absence: [6, 7, 6, 5, 5, 5, 4, 3, 6, 6, 7, 7],
      heures:  [14, 12, 15, 16, 14, 18, 12, 6, 15, 17, 16, 14]
    },
    sud: {
      ca:      [84, 81, 88, 89, 86, 96, 88, 59, 95, 99, 95, 90],
      budget:  [85, 86, 90, 92, 92, 95, 90, 62, 95, 98, 98, 92],
      marge:   [57, 57, 56, 55, 53, 53, 52, 50, 52, 51, 51, 50],
      treso:   [48, 45, 40, 31, 34, 38, 41, 29, 33, 37, 40, 43],
      retard:  [16, 19, 22, 27, 24, 21, 19, 25, 22, 18, 17, 15],
      effectif:[9, 9, 9, 8, 8, 8, 8, 8, 9, 9, 9, 9],
      absence: [9, 10, 10, 9, 11, 11, 10, 7, 12, 13, 13, 14],
      heures:  [26, 28, 33, 41, 44, 47, 40, 18, 42, 45, 46, 44]
    }
  };
  const CHANTIERS = [
    { nom: 'Extension maison B',   site: 'sud',  prevue: 18820, estimee: 3320, avance: 50,  hp: 310, ht: 520 },
    { nom: 'Local commercial E',   site: 'sud',  prevue: 15680, estimee: 5114, avance: 70,  hp: 340, ht: 380 },
    { nom: 'Toiture atelier C',    site: 'nord', prevue: 9560,  estimee: 9544, avance: 90,  hp: 190, ht: 210 },
    { nom: 'Rénovation cuisine A', site: 'nord', prevue: 6120,  estimee: 6195, avance: 80,  hp: 96,  ht: 120 },
    { nom: 'Salle de bains D',     site: 'nord', prevue: 3520,  estimee: 3377, avance: 35,  hp: 22,  ht: 70 },
    { nom: 'Terrasse F',           site: 'sud',  prevue: 3170,  estimee: 2968, avance: 100, hp: 48,  ht: 45 }
  ];
  const SEUIL = 40;          // trésorerie minimale par agence
  const SALAIRE = 3.6;       // coût mensuel moyen par personne
  const JOURS = 20;          // jours de travail par mois et par personne

  const nf = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 });
  const nf1 = new Intl.NumberFormat('fr-FR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const euros = (k) => nf.format(Math.round(k * 1000)) + '\u00a0€';
  const eur = (n) => nf.format(n) + '\u00a0€';
  const pct = (n) => nf1.format(n) + '\u00a0%';
  const sum = (a) => a.reduce((x, y) => x + y, 0);

  function el(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined) e.textContent = text;
    return e;
  }

  function init(root) {
    const q = (s) => root.querySelector(s);
    const st = { tab: root.dataset.tab, period: 'all', site: 'all', month: null };
    let used = false;

    const sites = () => (st.site === 'all' ? ['nord', 'sud'] : [st.site]);
    const serie = (k) => MOIS.map((_, i) => sum(sites().map((s) => D[s][k][i])));
    const idx = () => {
      if (st.month !== null) return [st.month];
      if (st.period === 'all') return MOIS.map((_, i) => i);
      return [0, 1, 2].map((n) => n + 3 * Number(st.period));
    };
    const margeEuros = (i) => sum(sites().map((s) => D[s].ca[i] * D[s].marge[i] / 100));
    const quand = () => (st.month !== null ? 'en ' + MOIS[st.month].toLowerCase()
      : st.period === 'all' ? "sur l'année" : 'sur le trimestre');

    function kpi(label, value, note, state) {
      const c = el('div', 'dash-kpi');
      c.append(el('p', 'dash-kpi__label', label), el('p', 'dash-kpi__value', value));
      const n = el('p', 'dash-kpi__note' + (state ? ' is-' + state : ''), note);
      c.append(n);
      return c;
    }

    function say(fact, action) {
      const box = q('[data-dash-say]');
      box.replaceChildren();
      const a = el('p'); a.append(el('strong', null, 'Ce que ça dit : '), fact);
      const b = el('p'); b.append(el('strong', null, 'Ce que vous pouvez décider : '), action);
      box.append(a, b);
    }

    /* Un graphique = 12 colonnes. Chaque colonne est un bouton : survol, clavier et clic. */
    function chart(o) {
      const sel = idx();
      const max = Math.max(...o.values, ...(o.target || []), o.limit || 0) * 1.12;
      const box = el('figure', 'dash-chart');
      const cap = el('figcaption');
      cap.append(el('span', 'dash-chart__title', o.title));
      if (o.keys) {
        const k = el('span', 'dash-chart__keys');
        o.keys.forEach(([c, t]) => { const s = el('span', 'dash-key dash-key--' + c, t); k.append(s); });
        cap.append(k);
      }
      const read = el('p', 'dash-chart__read');
      const defaultRead = o.read || 'Touchez un mois pour filtrer tout le tableau.';
      read.textContent = defaultRead;
      const plot = el('div', 'dash-plot dash-plot--' + o.type);

      if (o.type === 'line') {
        const NS = 'http://www.w3.org/2000/svg';
        const svg = document.createElementNS(NS, 'svg');
        svg.setAttribute('viewBox', '0 0 120 100'); svg.setAttribute('preserveAspectRatio', 'none'); svg.setAttribute('aria-hidden', 'true');
        const pt = o.values.map((v, i) => (i * 10 + 5) + ',' + (100 - v / max * 100).toFixed(2));
        const mk = (tag, cls, at) => { const n = document.createElementNS(NS, tag); n.setAttribute('class', cls); Object.keys(at).forEach((k) => n.setAttribute(k, at[k])); svg.append(n); };
        mk('polygon', 'dash-area', { points: '5,100 ' + pt.join(' ') + ' 115,100' });
        mk('polyline', 'dash-line', { points: pt.join(' ') });
        const y = (100 - o.limit / max * 100).toFixed(2);
        mk('line', 'dash-limit', { x1: 0, x2: 120, y1: y, y2: y });
        plot.append(svg);
      }
      o.values.forEach((v, i) => {
        const b = el('button', 'dash-col' + (sel.includes(i) ? '' : ' is-off'));
        b.type = 'button';
        b.setAttribute('aria-pressed', String(st.month === i));
        b.setAttribute('aria-label', o.tip(i));
        b.style.setProperty('--h', (v / max * 100).toFixed(2) + '%');
        b.append(el('span', 'dash-mark'));
        if (o.target) { const t = el('span', 'dash-target'); t.style.setProperty('--t', (o.target[i] / max * 100).toFixed(2) + '%'); b.append(t); }
        if (o.limit && v < o.limit) b.classList.add('is-low');
        const m = el('span', 'dash-month'); m.append(el('span', 'dash-month__l', COURT[i]), el('span', 'dash-month__s', MOIS[i][0]));
        b.append(m);
        const show = () => { read.textContent = o.tip(i); };
        b.addEventListener('pointerenter', show); b.addEventListener('focus', show);
        b.addEventListener('pointerleave', () => { read.textContent = defaultRead; });
        b.addEventListener('click', () => {
          st.month = st.month === i ? null : i;
          act();
          const again = root.querySelectorAll('.dash-plot--' + o.type + '[data-id="' + o.id + '"] .dash-col')[i];
          if (again) again.focus({ preventScroll: true });
        });
        plot.append(b);
      });
      plot.dataset.id = o.id;
      box.append(cap, plot, read);
      return box;
    }

    function table(head, rows) {
      const t = el('table'); const h = el('tr');
      head.forEach((x) => { const c = el('th', null, x); c.scope = 'col'; h.append(c); });
      const th = el('thead'); th.append(h);
      const tb = el('tbody');
      rows.forEach((r) => { const tr = el('tr'); r.forEach((x, i) => { const c = el(i ? 'td' : 'th', null, x); if (!i) c.scope = 'row'; tr.append(c); }); tb.append(tr); });
      t.append(th, tb);
      q('[data-dash-table]').replaceChildren(t);
    }

    const views = {
      finance() {
        const I = idx(); const last = I[I.length - 1];
        const ca = serie('ca'); const bu = serie('budget'); const tr = serie('treso'); const re = serie('retard');
        const limit = SEUIL * sites().length;
        const caS = sum(I.map((i) => ca[i])); const buS = sum(I.map((i) => bu[i]));
        const r1 = (n) => Math.round(n * 10) / 10;
        const ec = r1((caS / buS - 1) * 100); const mg = r1(sum(I.map(margeEuros)) / caS * 100);
        const mg0 = margeEuros(0) / ca[0] * 100;
        const low = I.reduce((m, i) => (tr[i] < tr[m] ? i : m), I[0]);
        const res = [
          kpi("Chiffre d'affaires", euros(caS), ec === 0 ? 'Pile au budget' : (ec > 0 ? '+' : '−') + pct(Math.abs(ec)) + ' par rapport au budget', ec < -2 ? 'warn' : ec < 0 ? '' : 'ok'),
          kpi('Marge', pct(mg), mg < 55 ? 'Sous l\'objectif de 55 %' : mg === 55 ? 'Pile à l\'objectif' : 'Au-dessus de l\'objectif de 55 %', mg < 55 ? 'warn' : 'ok'),
          kpi('En banque, au plus bas', euros(tr[low]), tr[low] < limit ? 'Sous votre seuil, en ' + MOIS[low].toLowerCase() : 'Au-dessus de votre seuil', tr[low] < limit ? 'warn' : 'ok'),
          kpi('Factures en retard', euros(re[last]), 'À la fin de ' + MOIS[last].toLowerCase(), '')
        ];
        if (tr[low] < limit) say('en ' + MOIS[low].toLowerCase() + ', il ne reste que ' + euros(tr[low]) + ' en banque, sous votre seuil de ' + euros(limit) + '. Au même moment, ' + euros(re[low]) + ' de factures sont en retard.', 'relancer ces factures avant de repousser un achat.');
        else if (mg < 55) say('la marge est de ' + pct(mg) + ' ' + quand() + ', contre ' + pct(mg0) + ' en janvier.', 'revoir les prix ou les achats, avant la fin de l\'année.');
        else if (ec < 0) say('les ventes sont ' + pct(Math.abs(ec)) + ' sous le budget ' + quand() + ', mais la marge tient.', 'garder vos prix, et regarder les devis en attente.');
        else say((ec === 0 ? 'les ventes sont au budget ' : 'les ventes dépassent le budget ') + quand() + ' et la trésorerie est au-dessus de votre seuil.', 'c\'est le bon moment pour lancer l\'achat que vous repoussez.');
        table(['Mois', "Chiffre d'affaires", 'Budget', 'En banque', 'Factures en retard'], MOIS.map((m, i) => [m, euros(ca[i]), euros(bu[i]), euros(tr[i]), euros(re[i])]));
        return [res, [
          chart({ id: 'ca', type: 'bar', title: "Chiffre d'affaires", keys: [['a', 'Facturé'], ['t', 'Budget']], values: ca, target: bu, tip: (i) => MOIS[i] + ' : ' + euros(ca[i]) + ' facturés, ' + euros(bu[i]) + ' prévus' }),
          chart({ id: 'tr', type: 'line', title: 'Argent en banque, fin de mois', keys: [['l', 'Solde'], ['s', 'Votre seuil']], values: tr, limit: limit, tip: (i) => MOIS[i] + ' : ' + euros(tr[i]) + (tr[i] < limit ? ', sous votre seuil' : '') })
        ]];
      },
      rh() {
        const I = idx(); const last = I[I.length - 1];
        const ef = serie('effectif'); const ab = serie('absence'); const hs = serie('heures'); const ca = serie('ca');
        const rate = (i) => ab[i] / (ef[i] * JOURS) * 100;
        const abT = sum(I.map((i) => ab[i])) / sum(I.map((i) => ef[i] * JOURS)) * 100;
        const hsT = sum(I.map((i) => hs[i])); const ms = sum(I.map((i) => ef[i] * SALAIRE)) / sum(I.map((i) => ca[i])) * 100;
        const res = [
          kpi('Effectif', nf.format(ef[last]) + ' personnes', 'À la fin de ' + MOIS[last].toLowerCase(), ''),
          kpi('Absences', pct(abT), abT > 5 ? 'Au-dessus du repère de 5 %' : 'Sous le repère de 5 %', abT > 5 ? 'warn' : 'ok'),
          kpi('Heures supplémentaires', nf.format(hsT) + ' h', 'Soit ' + nf.format(Math.round(hsT / I.length)) + ' h par mois', ''),
          kpi('Salaires sur les ventes', pct(ms), 'La part des ventes qui paie l\'équipe', '')
        ];
        if (abT > 5) say('les absences montent à ' + pct(abT) + ' ' + quand() + ', et les heures supplémentaires suivent : ' + nf.format(hsT) + ' heures.', 'vérifier si l\'équipe est trop courte. Une embauche coûte parfois moins cher.');
        else if (st.site === 'all') say('l\'ensemble paraît stable : ' + pct(abT) + ' d\'absences ' + quand() + '.', 'choisir « Sud » dans le filtre. La moyenne cache un problème.');
        else say('l\'équipe est stable : ' + pct(abT) + ' d\'absences ' + quand() + '.', 'demander à cette agence ce qui marche, et l\'essayer ailleurs.');
        table(['Mois', 'Effectif', "Jours d'absence", "Taux d'absence", 'Heures supplémentaires'], MOIS.map((m, i) => [m, nf.format(ef[i]), nf.format(ab[i]), pct(rate(i)), nf.format(hs[i]) + ' h']));
        return [res, [
          chart({ id: 'ab', type: 'bar', title: "Jours d'absence", values: ab, tip: (i) => MOIS[i] + ' : ' + ab[i] + ' jours d\'absence, soit ' + pct(rate(i)) }),
          chart({ id: 'hs', type: 'bar', title: 'Heures supplémentaires', values: hs, tip: (i) => MOIS[i] + ' : ' + hs[i] + ' heures supplémentaires' })
        ]];
      },
      chantier() {
        const L = CHANTIERS.filter((c) => st.site === 'all' || c.site === st.site);
        const bad = L.filter((c) => c.estimee < c.prevue * 0.8);
        const pv = sum(L.map((c) => c.prevue)); const es = sum(L.map((c) => c.estimee));
        const max = Math.max(...CHANTIERS.map((c) => c.prevue));
        const res = [
          kpi('Chantiers suivis', String(L.length), L.filter((c) => c.avance === 100).length + ' terminé' , ''),
          kpi('Marge prévue', eur(pv), 'Au moment du devis', ''),
          kpi('Marge estimée à la fin', eur(es), es < pv * 0.95 ? eur(pv - es) + ' de moins que prévu' : 'Conforme aux devis', es < pv * 0.95 ? 'warn' : 'ok'),
          kpi('À surveiller', String(bad.length), bad.length ? 'La marge fond' : 'Rien à signaler', bad.length ? 'warn' : 'ok')
        ];
        if (bad.length) { const b = bad[0]; say(b.nom + ' a déjà pris ' + Math.round(b.hp / b.ht * 100) + ' % des heures prévues pour ' + b.avance + ' % d\'avancement. La marge passe de ' + eur(b.prevue) + ' à ' + eur(b.estimee) + '.', 'faire chiffrer le travail en plus, tant que le chantier est ouvert.'); }
        else say('les chantiers de cette agence tiennent leurs devis.', 'reprendre ces temps de travail pour vos prochains devis.');
        const box = el('div', 'dash-jobs'); const lg = el('p', 'dash-chart__keys');
        lg.append(el('span', 'dash-key dash-key--p', 'Marge prévue'), el('span', 'dash-key dash-key--a', 'Marge estimée'));
        const ul = el('ul');
        L.forEach((c) => {
          const warn = c.estimee < c.prevue * 0.8; const li = el('li', 'dash-job');
          const h = el('p', 'dash-job__head'); h.append(el('strong', null, c.nom), el('span', 'dash-state is-' + (warn ? 'warn' : 'ok'), warn ? 'À surveiller' : 'Dans les clous'));
          const bars = el('div', 'dash-job__bars');
          [['p', c.prevue], ['a', c.estimee]].forEach(([k, v]) => { const r = el('div', 'dash-job__row'); const w = el('span', 'dash-job__track'); const f = el('span', 'dash-job__fill dash-job__fill--' + k); f.style.width = (v / max * 100).toFixed(1) + '%'; w.append(f); r.append(w, el('span', 'dash-job__val', eur(v))); bars.append(r); });
          li.append(h, bars, el('p', 'dash-job__meta', 'Avancement : ' + c.avance + ' %. Heures : ' + c.hp + ' sur ' + c.ht + '.'));
          ul.append(li);
        });
        box.append(lg, ul);
        table(['Chantier', 'Marge prévue', 'Marge estimée', 'Avancement', 'Heures passées', 'Heures prévues'], L.map((c) => [c.nom, eur(c.prevue), eur(c.estimee), c.avance + ' %', c.hp + ' h', c.ht + ' h']));
        return [res, [box]];
      }
    };

    function render() {
      root.querySelectorAll('[data-dash-tab]').forEach((b) => { const on = b.dataset.dashTab === st.tab; b.setAttribute('aria-selected', String(on)); b.tabIndex = on ? 0 : -1; });
      q('.dash__body').setAttribute('aria-labelledby', 'dash-t-' + st.tab);
      root.querySelectorAll('[data-period]').forEach((b) => b.setAttribute('aria-pressed', String(st.month === null && b.dataset.period === st.period)));
      root.querySelectorAll('[data-site]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.site === st.site)));
      q('[data-dash-when]').hidden = st.tab === 'chantier';
      const [k, c] = views[st.tab]();
      q('[data-dash-kpis]').replaceChildren(...k);
      q('[data-dash-charts]').replaceChildren(...c);
    }
    function act() {
      render();
      if (!used) { used = true; document.dispatchEvent(new CustomEvent('bmdata:demo-used')); }
    }

    root.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.dashTab) { st.tab = b.dataset.dashTab; st.month = null; act(); }
      else if (b.dataset.period) { st.period = b.dataset.period; st.month = null; act(); }
      else if (b.dataset.site) { st.site = b.dataset.site; act(); }
    });
    q('.dash__tabs').addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      const t = [...root.querySelectorAll('[data-dash-tab]')]; const i = t.indexOf(document.activeElement);
      const n = t[(i + (e.key === 'ArrowRight' ? 1 : t.length - 1)) % t.length]; n.focus(); n.click(); e.preventDefault();
    });
    const hash = { '#finance': 'finance', '#rh': 'rh', '#chantier': 'chantier' }[location.hash];
    if (hash && root.hasAttribute('data-dash')) st.tab = hash;
    render();
    root.classList.add('is-ready');
  }

  document.querySelectorAll('[data-dash]').forEach(init);
}());

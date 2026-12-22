/* Test fonctionnel des formulaires (contact et diagnostic) et de leur anti-spam, via jsdom.
   Charge les vraies pages et le vrai assets/js/main.js.

   Usage :  npm install jsdom  puis  node scripts/test-contact-form.js .
   Le verdict n8n vient de scripts/antispam-verdict.js, copie de reference unique. */
const fs = require('fs');
const path = require('path');
let jsdom;
try {
  jsdom = require('jsdom');
} catch (e) {
  console.error('jsdom introuvable. Depuis la racine du site :  npm install jsdom');
  process.exit(2);
}
const { JSDOM, VirtualConsole } = jsdom;

const SITE = process.argv[2] || '.';
const read = p => fs.readFileSync(path.join(SITE, p), 'utf8');

/* --- HTML : on retire le front matter, les balises Liquid et les canvas --- */
function pageHtml(file, bodyClass) {
  const page = read(file)
    .replace(/^---[\s\S]*?---\r?\n/, '')
    .replace(/<script>[\s\S]*?<\/script>/g, '')
    .replace(/\{%[\s\S]*?%\}/g, '').replace(/\{\{[\s\S]*?\}\}/g, 'texte')
    .replace(/<canvas[\s\S]*?<\/canvas>/g, '');
  return `<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"></head>
<body class="${bodyClass}">${page}</body></html>`;
}
const html = pageHtml('pages/contact.html', 'page-contact');

/* Diagnostic : les etapes sont generees par Jekyll, on les refait depuis le meme JSON */
const quizData = JSON.parse(read('_data/score-maturite-questions.json'));
const quizSteps = quizData.axes.map((axe, i) => `<div class="quiz-step" data-step="${i + 1}"><h2>${axe.step_title}</h2>` +
  axe.questions.map(q => `<fieldset class="quiz-fieldset"><legend class="quiz-question">${q.text}</legend><div class="quiz-answers">` +
    q.answers.map(r => `<label class="qa-option" data-q="${q.id}" data-val="${r.value}"><input type="radio" name="q${q.id}"></label>`).join('') +
    '</div></fieldset>').join('') +
  `<button class="btn-quiz-next" data-next="${i + 2}" type="button">Suivant</button></div>`).join('');
const quizHtml = pageHtml('pages/score-maturite-data.html', 'page-quiz')
  .replace(/<div class="quiz-step[^"]*" id="step-texte"[\s\S]*?(?=<!-- ── RÉSULTATS)/, quizSteps);

const results = [];
function check(name, cond, detail) {
  results.push({ name, ok: !!cond, detail: detail || '' });
  console.log((cond ? 'OK   ' : 'FAIL ') + name + (detail ? '  — ' + detail : ''));
}

/* --- Verdict n8n : copie de reference partagee avec le noeud Code --- */
const { HP_SECRET, hpToken, verdict } = require('./antispam-verdict');
const n8nToken = hpToken;
const n8nVerdict = body => { const v = verdict(body); return { spam: v.spam, reasons: v.spam_reasons }; };

function boot(source = html, url = 'https://bmdata.fr/contact/') {
  const vc = new VirtualConsole();
  vc.on('jsdomError', e => { if (!/Not implemented/.test(e.message)) console.error('DOM ERROR:', e.message); });
  const dom = new JSDOM(source, { runScripts: 'outside-only', virtualConsole: vc, url });
  const w = dom.window;

  w.matchMedia = () => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
  w.IntersectionObserver = class { observe() {} unobserve() {} disconnect() {} };
  w.requestAnimationFrame = cb => setTimeout(() => cb(Date.now()), 0);
  w.scrollTo = () => {};
  w.HTMLElement.prototype.scrollIntoView = function () {};

  const calls = [];
  w.fetch = (url, opts) => {
    const entry = { url, opts, body: JSON.parse(opts.body) };
    calls.push(entry);
    entry.promise = new Promise((resolve, reject) => { entry.resolve = resolve; entry.reject = reject; });
    return entry.promise;
  };
  w.AbortController = class { constructor() { this.signal = {}; } abort() {} };

  w.QUIZ_CONFIG = { webhook: 'https://n8n.bmdata.fr/webhook/score-maturite' };
  w.QUIZ_DATA = quizData;
  w.eval(read('assets/js/main.js'));
  return { w, d: w.document, calls };
}

/* Saisie « humaine » : evenements reels, comme un visiteur. */
function type(w, el, value) {
  el.value = value;
  el.dispatchEvent(new w.Event('keydown', { bubbles: true }));
  el.dispatchEvent(new w.Event('input', { bubbles: true }));
  el.dispatchEvent(new w.Event('change', { bubbles: true }));
}
const submit = (w, form) => form.dispatchEvent(new w.Event('submit', { bubbles: true, cancelable: true }));
const tick = () => new Promise(r => setTimeout(r, 30));

(async function run() {

  /* ═══ 1. Visiteur humain ═══ */
  {
    const { w, d, calls } = boot();
    const form = d.getElementById('contact-form');
    check('1. honeypot present dans le HTML livre', !!d.getElementById('website'));
    check('1. honeypot hors ordre de tabulation', d.getElementById('website').getAttribute('tabindex') === '-1');
    check('1. honeypot sans autocomplete', d.getElementById('website').getAttribute('autocomplete') === 'off');
    check('1. honeypot non requis', !d.getElementById('website').hasAttribute('required'));

    const visibles = [...form.querySelectorAll('input:not([type=hidden]), select, textarea')].filter(e => !e.closest('.pf-hp'));
    check('1. quatre champs visibles', visibles.length === 4, visibles.map(e => e.id).join(', '));
    check('1. aucun onglet a ouvrir', !d.querySelector('[role=tab]'));

    type(w, d.getElementById('firstname'), 'Jean');
    type(w, d.getElementById('lastname'), 'Dupont');
    type(w, d.getElementById('email'), 'jean@exemple.fr');
    type(w, d.getElementById('message'), 'Bonjour, j ai besoin d un tableau de bord.');
    await new Promise(r => setTimeout(r, 120));
    submit(w, form);
    await tick();

    check('1. requete envoyee au webhook', calls.length === 1, calls.length + ' appel(s)');
    const body = calls[0] && calls[0].body;
    check('1. honeypot transmis et vide', body && body.antispam.hp === '');
    check('1. jeton conforme cote n8n', body && n8nToken(body.antispam.ts) === body.antispam.token, body && body.antispam.token);
    check('1. interactions comptees', body && body.antispam.interactions >= 3, body && String(body.antispam.interactions));
    check('1. donnees metier intactes', body && body.email === 'jean@exemple.fr' && body.full_name === 'Jean Dupont');
    check('1. bouton en cours d envoi', d.getElementById('pf-submit').disabled);

    /* Verdict n8n : legitime, sauf le delai de 3 s qu on force ici */
    const v = n8nVerdict(Object.assign({}, body, { antispam: Object.assign({}, body.antispam, { page_ms: 12000 }) }));
    check('1. n8n classe le message en legitime', !v.spam, v.reasons.join(', '));

    calls[0].resolve({ ok: true, status: 200, headers: { get: () => 'application/json' }, json: async () => ({ ok: true }) });
    await tick();
    check('1. ecran de succes affiche', d.getElementById('pf-success').style.display === 'block');
    check('1. formulaire masque', form.style.display === 'none');
    check('1. bouton reinitialise', !d.getElementById('pf-submit').disabled);
  }

  /* ═══ 2. Robot qui remplit tous les champs, honeypot compris ═══ */
  {
    const { w, d, calls } = boot();
    const form = d.getElementById('contact-form');
    ['firstname', 'lastname'].forEach(id => { d.getElementById(id).value = 'Spam'; });
    d.getElementById('email').value = 'spam@casino-bot.xyz';
    d.getElementById('message').value = 'Cheap SEO backlinks';
    d.getElementById('website').value = 'http://spam.example';
    submit(w, form);
    await tick();

    check('2. succes simule immediatement', d.getElementById('pf-success').style.display === 'block');
    check('2. aucune erreur exploitable affichee', d.getElementById('pf-error').style.display !== 'block');
    check('2. transmis a n8n pour quarantaine', calls.length === 1);
    const v = calls[0] && n8nVerdict(calls[0].body);
    check('2. n8n classe en spam', v && v.spam, v && v.reasons.join(', '));
    check('2. motif honeypot remonte', v && v.reasons.some(r => r.startsWith('honeypot')), v && v.reasons.join(', '));
    check('2. bouton jamais bloque', !d.getElementById('pf-submit').disabled);
    /* Le robot ne doit rien apprendre : meme rendu qu un envoi reussi */
    calls[0].reject(new Error('n8n indisponible'));
    await tick();
    check('2. echec reseau invisible pour le robot', d.getElementById('pf-error').style.display !== 'block');
  }

  /* ═══ 3. Robot qui evite le honeypot mais n interagit pas ═══ */
  {
    const { w, d, calls } = boot();
    const form = d.getElementById('contact-form');
    d.getElementById('firstname').value = 'Bot';
    d.getElementById('lastname').value = 'Net';
    d.getElementById('email').value = 'bot@spam.xyz';
    d.getElementById('message').value = 'Buy now';
    submit(w, form);
    await tick();

    const body = calls[0] && calls[0].body;
    check('3. requete envoyee (le tri revient a n8n)', calls.length === 1);
    check('3. aucune interaction enregistree', body && body.antispam.interactions === 0);
    check('3. remplissage instantane detecte', body && body.antispam.page_ms < 3000, body && body.antispam.page_ms + ' ms');
    const v = body && n8nVerdict(body);
    check('3. n8n classe en spam', v && v.spam, v && v.reasons.join(', '));
  }

  /* ═══ 4. POST direct sur le webhook (sans passer par la page) ═══ */
  {
    const direct = { first_name: 'Direct', last_name: 'Post', email: 'a@b.fr', message: 'spam' };
    const v1 = n8nVerdict(direct);
    check('4. POST direct sans metadonnees classe en spam', v1.spam, v1.reasons.join(', '));
    const forged = { first_name: 'Direct', last_name: 'Post', email: 'a@b.fr',
      antispam: { hp: '', ts: Date.now(), token: 'nimporte', page_ms: 9000, interactions: 12 } };
    const v2 = n8nVerdict(forged);
    check('4. jeton invente rejete', v2.spam, v2.reasons.join(', '));
    const replayed = { first_name: 'Direct', last_name: 'Post', email: 'a@b.fr',
      antispam: { hp: '', ts: Date.now() - 30 * 24 * 3600 * 1000, token: n8nToken(Date.now() - 30 * 24 * 3600 * 1000), page_ms: 9000, interactions: 12 } };
    check('4. vieux jeton rejoue rejete', n8nVerdict(replayed).spam);
    const okTs = Date.now() - 3 * 24 * 3600 * 1000;
    const oldTab = { first_name: 'Vrai', last_name: 'Visiteur', email: 'a@b.fr',
      antispam: { hp: '', ts: okTs, token: n8nToken(okTs), page_ms: 9000, interactions: 12 } };
    check('4. onglet ouvert depuis 3 jours accepte', !n8nVerdict(oldTab).spam, n8nVerdict(oldTab).reasons.join(', '));
  }

  /* ═══ 5. Non-regression : validation et panne du webhook ═══ */
  {
    const { w, d, calls } = boot();
    const form = d.getElementById('contact-form');
    type(w, d.getElementById('firstname'), 'Jean');
    submit(w, form);
    await tick();
    check('5. champs manquants : rien n est envoye', calls.length === 0);
    check('5. champs manquants : erreur affichee', d.getElementById('pf-error').style.display === 'block');
    check('5. champ fautif signale', d.getElementById('email').classList.contains('field-error'));

    type(w, d.getElementById('lastname'), 'Dupont');
    type(w, d.getElementById('email'), 'jean@exemple.fr');
    submit(w, form);
    await tick();
    check('5. correction : envoi relance', calls.length === 1);
    calls[0].reject(new Error('reseau'));
    await tick();
    const err = d.getElementById('pf-error');
    check('5. panne webhook : message affiche', err.style.display === 'block');
    check('5. panne webhook : repli mailto propose', /mailto:contact@bmdata\.fr/.test(err.innerHTML), err.textContent.slice(0, 60));
    check('5. panne webhook : bouton reactive', !d.getElementById('pf-submit').disabled);
  }

  /* ═══ 6. Sujet deduit du lien d'arrivee ═══ */
  {
    const cas = { '?service=formation': 'formation', '?service=automatisations': 'automatisation', '?service=reporting': 'tableau-de-bord',
      '?audit=1': 'audit', '?service=inconnu': '', '?service=constructor': '', '': '' };
    for (const [q, attendu] of Object.entries(cas)) {
      const { d } = boot(html, 'https://bmdata.fr/contact/' + q);
      const v = d.getElementById('service').value;
      check('6. sujet pour « ' + (q || 'sans parametre') + ' »', v === attendu, v || 'vide');
    }
    const { w, d, calls } = boot(html, 'https://bmdata.fr/contact/?service=migration');
    ['firstname', 'lastname'].forEach(id => type(w, d.getElementById(id), 'Test'));
    type(w, d.getElementById('email'), 'a@b.fr');
    submit(w, d.getElementById('contact-form'));
    const b = calls[0].body;
    check('6. sujet transmis en clair', b.subject === 'migration' && b.subject_label === 'Migration et intégration', b.subject_label);
    check('6. cles attendues par n8n toujours presentes', ['phone', 'company', 'company_size', 'employees'].every(k => k in b));
  }

  /* ═══ 7. Diagnostic : score d'abord, email ensuite ═══ */
  {
    const { w, d, calls } = boot(quizHtml, 'https://bmdata.fr/score-maturite-data/');
    let fini = 0, envoye = 0;
    d.addEventListener('bmdata:quiz-done', () => fini++);
    d.addEventListener('bmdata:quiz-sent', () => envoye++);
    const suivant = n => d.querySelector(`[data-step="${n}"] .btn-quiz-next`).click();
    const resultats = d.getElementById('step-results');

    suivant(1);
    check('7. impossible de passer sans repondre', d.querySelector('[data-step="1"]').classList.contains('active'));
    for (let n = 1; n <= 6; n++) {
      d.querySelectorAll(`[data-step="${n}"] .quiz-answers`).forEach(g => {
        const o = g.querySelectorAll('.qa-option')[1];
        o.dispatchEvent(new w.Event('pointerdown', { bubbles: true }));
        o.click();
      });
      suivant(n);
    }
    check('7. resultat affiche apres la derniere question', resultats.classList.contains('active') && fini === 1);
    check('7. aucun envoi avant d avoir demande l email', calls.length === 0);
    check('7. deux priorites, chacune avec un lien', d.querySelectorAll('.qr-reco-item').length === 2 && d.querySelectorAll('.qr-reco-item a[href^="/"]').length === 2);
    check('7. bouton contact pre-rempli avec le bon sujet', /\/contact\/\?service=[a-z]+$/.test(d.getElementById('qr-cta-link').href), d.getElementById('qr-cta-link').href);
    check('7. six themes notes', d.querySelectorAll('.qr-axe-item').length === 6);

    const f = d.getElementById('quiz-form');
    submit(w, f);
    check('7. champs manquants signales', d.getElementById('quiz-error').style.display === 'block' && calls.length === 0, d.getElementById('quiz-error').textContent);
    type(w, d.getElementById('quiz-firstname'), 'Jean');
    type(w, d.getElementById('quiz-name'), 'Dupont');
    type(w, d.getElementById('quiz-email'), 'jean@exemple.fr');
    d.getElementById('quiz-consent').checked = true;
    submit(w, f);
    const b = calls[0].body;
    check('7. score et themes transmis', typeof b.total_score === 'number' && b.axes.length === 6, b.total_score + ' %');
    check('7. signaux anti-spam transmis', n8nToken(b.antispam.ts) === b.antispam.token && b.antispam.interactions >= 3, b.antispam.interactions + ' interactions');
    check('7. bouton bloque pendant l envoi', d.getElementById('quiz-submit').disabled);

    calls[0].reject(new Error('reseau'));
    await tick();
    check('7. echec annonce, formulaire toujours la', /mailto:/.test(d.getElementById('quiz-error').innerHTML) && f.style.display !== 'none' && !envoye);
    submit(w, f);
    calls[1].resolve({ ok: true, status: 200, text: async () => '{"ok":false}' });
    await tick(); await tick();
    check('7. refus de n8n (ok:false) annonce comme un echec', /mailto:/.test(d.getElementById('quiz-error').innerHTML) && f.style.display !== 'none' && !envoye);
    submit(w, f);
    calls[2].resolve({ ok: true, status: 200, text: async () => '{"message":"Workflow was started"}' });
    await tick(); await tick();
    check('7. confirmation affichee apres reprise', !d.getElementById('quiz-sent').hidden && f.style.display === 'none' && envoye === 1);
    d.getElementById('btn-restart').click();
    check('7. recommencer remet tout a zero', d.querySelector('[data-step="1"]').classList.contains('active') && d.getElementById('quiz-sent').hidden && f.style.display === '');
  }

  const failed = results.filter(r => !r.ok);
  console.log('\n' + (results.length - failed.length) + '/' + results.length + ' verifications OK');
  process.exit(failed.length ? 1 : 0);
})();

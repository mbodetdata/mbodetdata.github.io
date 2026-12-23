/* Tableau de bord à essayer (_includes/components/demo-dash.html).
   Chargé seulement sur les pages qui l'affichent. L'entreprise et tous les chiffres sont fictifs.

   Un seul jeu de données (« lignes », plus bas) alimente toutes les pages du tableau :
   chaque clic filtre ces lignes, puis tout est recalculé. Rien n'est écrit en dur dans les phrases.
   Pour changer l'histoire racontée : modifier D (par agence et par mois), ECARTS et CHANTIERS. */
(function () {
  'use strict';

  /* ── Les données ── */
  const MOIS = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];
  const COURT = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
  const AGENCES = { nord: 'Nord', sud: 'Sud' };
  const ACTIVITES = ['Rénovation', 'Toiture', 'Électricité', 'Dépannage'];
  /* Fond de carte : IGN Admin Express, tracés simplifiés */
  const CARTE = {"16":["Charente","M115 117l4-2-1-1 3-3-2-2 4 0 4-4 2 0 0-1 5 2 2-1 5 3 8-1 2 2 4-1-3-4 4-3 3 5 4 1 1-2 5-1-1-1 3-3 7 1 0 8 3 3 1-1 3 2 1 5-4 3-5 0 1 4-3 9-4-1 0 4-6 5-4 7-2 1-1-2-1 2 0 7-3 1-2 6-4 0-3 4-2-2 1 3-3 1-2 5 1 7-6 3-3 6-5-2-4 3 0-3-3-2-5 0 1-4-8-4-2 3-2-1 0-4 2 1 0-2-2 0-2-3 5-2-3-5 3-4-6-3 2-3-6-6-3 0 1-3 2 0-3-3 2-4-4-2 4-2 0-1 5 0 2-2 4 0 1 3 4-2 0 1 1-6 3-3-3-2 0-3 3 0z"],"17":["Charente-Maritime","M16 90l4-1 2 2-3 0 1 3 3-2 3 0-2 1 10 3 3 2-2 2-3 0-9-6-5 0zM71 84l0 6 4 3 0 3 6 3-2 0 1 2 5-1 3 4 4 1 1-2 0 2 2 1 1-2 1 3 5-2 1 3 6 1 0 2 2-1 0 3 4 4 0 4-3 0 0 3 3 2-3 3-1 6 0-1-4 2-1-3-4 0-2 2-5 0 0 1-4 2 4 2-2 4 3 3-2 0-1 3 3 0 6 6-2 3 6 3-3 4 3 5-5 2 2 3 2 0 0 2-2-1 0 4 2 1 2-3 8 4-1 4 5 0 3 2 0 3-1 3 1 1-2 1-1 4-4-2-3 3-3 0-5-2-1-3-2 0-3-3-2 3-3-6 1-7-4-2-6 0-2-5 0 3-11 0-6-11-13-14 3-1-3-4-1 1-11-8-2 1 3 1-3 0-1-10 8-2-3-5 4-1 3-5-2-3 3 0-4-5 4 0 0-1-3-8-3-1 1-2-3-1 1-2-3 1-2-2 2-5 6-4 0-6 3 0 1-3 6 0 3-2-3 5 3 1 3-2 2 1 1-2 2 0 0 1zM26 109l3 1 4 4 5 1 0 6 3 4 0 2 0 3-3 3-2-7-8-8z"],"19":["Corrèze","M251 143l2-1 2 0 0-1 3 0 0-3 4-1 2 3 3-1 2 2 1-2 2 2 0 2 1-1 4 2 1 2 3 0 1-4 6 1 4-4 2 3 0 5 0 2-3 0-1 4 4 4-2 13 2 3-3 2-9-4 1 7-12 11 1 4 2 2-3 3-1 5-2-1-3 3 3 5-1 2-9 1-3 2-3-2-7 5-4-1 0-2-8-8-6 1 0-2-6 3-5-8 2-2-8-2-2-2 2-2-4-2 3-5-3-2 0-4 2-1 4-5-4-2 0-2 2 0 0-1-3-1 3-5 4 2 9-9 1 1 2-1 4 1 9-8 4-2 1-2 6 1 0-1 2 0z"],"23":["Creuse","M292 139l-4 4-6-1-1 4-3 0-1-2-4-2-1 1 0-2-2-2-1 2-2-2-3 1-2-3-4 1 0 3-3 0 0 1-2 0-2 1-1-3 0-2 2-2-1-2-4-3 0 1-4-2 0-3-3 2-5 1-4-2-1-3 4-1-1-4-3 1-1 1-4-2 5-4-3-2 0-8-4-2 2-2-1-2-3-1 1-2-3 0-3-4 4-5-2-1 3-5-2-2 7-7 1 3 5-3 1 3 4-3 3 3 2-3-1-3 3 0 3 3 5-2 12 3 8-2 5 1 1 4 3 2-2 2 4 3 2-2 2 4 3 0 3 5 1 5 2 1 0 9 3 5 1 6-3 1-1 4-4 5-3 0-1 3-3 1 4 6z"],"24":["Dordogne","M165 142l2 2 4-1 4 3-2 5 4 4 2-1 2-4 2 3 9-1 4 7 2-1 4 2-4 5 3-1 1 2 5 2 3 1 0 1-2 0 0 2 4 2-4 5-2 1 0 4 3 2-3 5 4 2-2 2 2 2 8 2-2 2 5 8-3 1 2 9-2 0 2 4-5 3 0 3-4 1 1 6-6 5-6 2 0 3-3 4 0 2-2 0 0-2-6-5-7 3-1 2-2-1-1-2 2-4-4-3-2 2-5 0-4-3-1 2-2-1-3 3-2-1-7 3-4-1 0-6-4-4-2-6 4-2-3-2-3-1-3 5-5 0-1-1-2 1-3-3-4 0 4-6-2-3 5-12-2-4-3-1-3 2 1-4 2-1-1-1 1-3 4-3 5 2 3-6 6-3-1-7 2-5 3-1-1-3 2 2 3-4 4 0 2-6 3-1 0-7 1-2 1 2 2-1z"],"33":["Gironde","M52 155l13 14 6 11 11 0 0-3 2 5 6 0 4 2-1 7 3 6 2-3 3 3 2 0 1 3 5 2 3 0 3-3 4 2 3-2 3 1 2 4-5 12 2 3-4 6 4 0 3 3 2-1 1 1 5 0 3-5 3 1 3 2-4 2 2 6-3 1-1-1-1 3-2-2-1 2-2-1-1 3-2 0 0 2 6 3-2 2-1 0 0 3-4 2-1 3-5 0 1 2-2 2 2 6-2 3 3 4-7 2 3 8-7 5-4-5-2 1 0 6-3 1-8-2 0-7-3-2 0-2-6-1-1-3-8-3 1-1-1-4-9 1-2 2-8-2-7 2 3-6 0-3-7-2-1 3-10 3-1-7 5-11 3 0 0 2 10-1-1-3-4-2 2 1-1-2-7-7-5 8-1 7-1-1 7-64 0-17 5-9z"],"40":["Landes","M106 348l-3 0-4 3-4-2-4 2 0-1 2-2-2-1-7 5-1-2-3 2-3-1 1-2-4 1-1 2-3-4-6 4-10 0 0 4-6-2-4 3-2-1 3-2-3-2-8 4-8 0-4-4-4 1 6-11 9-48 4-32 10-3 1-3 7 2 0 3-3 6 7-2 8 2 2-2 9-1 1 4-1 1 8 3 1 3 6 1 0 2 3 2 0 7 8 2 3-1 0-6 2-1 4 5 0 7 18 3-5 9 1 4-1 2 1 5-1 2-6-4 3-2-3-3-4 5-2-1-3 2-1-1-4 3 3 4-1 0 1 5-2 0 0 6 2 1-4 3 1 5-3 1z"],"47":["Lot-et-Garonne","M142 234l4 4 0 6 4 1 7-3 2 1 3-3 2 1 1-2 4 3 5 0 2-2 4 3-2 4 1 2 2 1 1-2 7-3 6 5 0 2-4 4-2-1 2 4 1 7 2 0 0 6-7 1-1 1-1-4-2 2-2 6 6 3-2 1-1 7-4 1 3 1-1 4-6-1 1 3-3 0-2 5-5 3-4-5-3 2-7 0-1 3-4 2-4 0-1 1-6-3-4 5-2-3-4 2-1-4 5-9-18-3 0-7 7-5-3-8 7-2-3-4 2-3-2-6 2-2-1-2 5 0 1-3 4-2 0-3 1 0 2-2-6-3 0-2 2 0 1-3 2 1 1-2 2 2 1-3 1 1z"],"64":["Pyrénées-Atlantiques","M106 348l4-1 1 1 5 0 0 4 2-1 1 6 2 2-3 1 1 4-1 1 4-4 0 7 2 3-1 2-3-1-1 3 2 3-2 5-2 0 0 4-2 1-1-1-2 5-3 1 1 6-5 2-1 2-1 1 0 7-3 1 1 5-1 3-2 0-2 4-4 0-4-3-3 5-9-10-4-2-1-6-4 1-7-1-2 1-12-7-2 2-1-3-5-2-2 1-3-2 3-5-6 2 0 7-6-2-2-4 4-4 2-6 0-7-10-3-2 1-1 3-2 0-2-5-3-1-4 2 0-4-4-3 9-2 4-5 5-9 4-1 4 4 8 0 8-4 3 2-3 2 2 1 4-3 6 2 0-4 10 0 6-4 3 4 1-2 4-1-1 2 3 1 3-2 1 2 7-5 2 1-2 2 0 1 4-2 4 2 4-3z"],"79":["Deux-Sèvres","M115 11l1 7 4 1-1 2 2 5-1 3 4 2-5 3 4 1-2 4 4 4-3 2 0 3-5 5 5-1-1 2 3 0 1 3-3 2 1 2-3 2-1 4 2 2 0 6 3 3-1 4 4 2 4-4 3 2-2 3 2 2-3 1 1 4-3 4 5 3 3 0-1 6-2 1-5-2 0 1-2 0-4 4-4 0 2 2-3 3 1 1-4 2-4-4 0-3-2 1 0-2-6-1-1-3-5 2-1-3-1 2-2-1 0-2-1 2-4-1-3-4-5 1-1-2 2 0-6-3 0-3-4-3 0-6 4-2 3 1 3-4 3 0 1-3-4-2-1 2-2-1 3-5-3-7 3 0 0-2-1-3 0-4-3-2 2-2-3-3 1-1-4-6 1-5-5-3-4-4 2-3-6-5 3 0 4-3 5 2 3-2 6 0 3-3-1-3 4-2 3 0-2 3 5-1 1-3 11-1 2 1 1-1 3 0-2 4z"],"86":["Vienne","M115 11l1-4 4 2 0-4 3-5 4 3 1 3 2-1 3 2 2-1 1 2-2 3 2 1 3-2 1 0 0 3 3-1 0 5-1 1 2 6 3-2 5 2 5-3 6 0-2-5 3 0 1 2 4 2 1 6 4 5 2 0 2 7 6 6 1 3-1 1 1 3-2 2 1 3 4 3 3 0 1 3 4 0 4 3 1 5 4 2-3 5-1-1-2 4-5-1-3 8-8-1-3 6-3 0-1 1 3 4 1 4-2 0-7-1-3 3 1 1-5 1-1 2-4-1-3-5-4 3 3 4-4 1-2-2-8 1-5-3 1-6-3 0-5-3 3-4-1-4 3-1-2-2 2-3-3-2-4 4-4-2 1-4-3-3 0-6-2-2 1-4 3-2-1-2 3-2-1-3-3 0 1-2-5 1 5-5 0-3 3-2-4-4 2-4-4-1 5-3-4-2 1-3-2-5 1-2-4-1z"],"87":["Haute-Vienne","M178 101l2 0-1-4-3-4 1-1 3 0 3-6 8 1 3-8 5 1 2-4 1 1 3-1 0 2 6 0 1-2 2-1 5 5 2 2-3 5 2 1-4 5 3 4 3 0-1 2 3 1 1 2-2 2 4 2 0 8 3 2-5 4 4 2 1-1 3-1 1 4-4 1 1 3 4 2 5-1 3-2 0 3 4 2 0-1 4 3 1 2-2 2 0 2 1 3 1 2-2 0 0 1-6-1-1 2-4 2-9 8-4-1-2 1-1-1-9 9-4-2-3 5-5-2-1-2-3 1 4-5-4-2-2 1-4-7-9 1-2-3-2 4-2 1-4-4 2-5-4-3-4 1-2-2 6-5 0-4 4 1 3-9-1-4 5 0 4-3-1-5-3-2-1 1-3-3z"]};
  const nomDep = (d) => CARTE[d][0];
  const agenceDe = (d) => (POIDS.nord[d] ? 'nord' : 'sud');
  const POIDS = {
    nord: { 16: 0.16, 17: 0.26, 19: 0.08, 23: 0.05, 79: 0.14, 86: 0.17, 87: 0.14 },
    sud: { 24: 0.13, 33: 0.41, 40: 0.13, 47: 0.18, 64: 0.15 }
  };
  const PART = { nord: [0.38, 0.27, 0.2, 0.15], sud: [0.44, 0.22, 0.2, 0.14] };
  /* Montants en milliers d'euros */
  const D = {
    nord: {
      ca:      [98, 94, 106, 110, 102, 118, 104, 62, 112, 120, 116, 108],
      budget:  [100, 100, 104, 108, 108, 112, 106, 66, 110, 114, 114, 110],
      marge:   [59, 59, 60, 59, 58, 59, 58, 56, 59, 60, 60, 59],
      avant: 0.94, margeAvant: 58.5,
      treso:   [62, 58, 51, 47, 52, 60, 64, 50, 55, 63, 70, 74],
      suite:   [-6, -8, -9, -4, 6, 9],
      retard:  [12, 14, 9, 18, 11, 8, 10, 15, 12, 9, 7, 8],
      effectif:[10, 10, 10, 10, 11, 11, 11, 11, 11, 12, 12, 12],
      absence: [6, 7, 6, 5, 5, 5, 4, 3, 6, 6, 7, 7],
      heures:  [14, 12, 15, 16, 14, 18, 12, 6, 15, 17, 16, 14]
    },
    sud: {
      ca:      [84, 81, 88, 89, 86, 96, 88, 59, 95, 99, 95, 90],
      budget:  [85, 86, 90, 92, 92, 95, 90, 62, 95, 98, 98, 92],
      marge:   [57, 57, 56, 55, 53, 53, 52, 50, 52, 51, 51, 50],
      avant: 0.985, margeAvant: 58,
      treso:   [48, 45, 40, 31, 34, 38, 41, 29, 33, 37, 40, 43],
      suite:   [-5, -6, -8, -9, 3, 5],
      retard:  [16, 19, 22, 27, 24, 21, 19, 25, 22, 18, 17, 15],
      effectif:[9, 9, 9, 8, 8, 8, 8, 8, 9, 9, 9, 9],
      absence: [9, 10, 10, 9, 11, 11, 10, 7, 12, 13, 13, 14],
      heures:  [26, 28, 33, 41, 44, 47, 40, 18, 42, 45, 46, 44]
    }
  };
  /* Points de marge en plus ou en moins selon l'activité */
  const ECARTS = [-4, -1, 3, 9];
  const EQUIPES = [
    ['Rénovation', 'nord', 0.45], ['Toiture', 'nord', 0.3], ['Électricité', 'nord', 0.25],
    ['Rénovation', 'sud', 0.62], ['Toiture', 'sud', 0.23], ['Électricité', 'sud', 0.15]
  ];
  /* Chantiers et clients : montants en euros. hp = heures passées, ht = heures prévues */
  const CHANTIERS = [
    { nom: 'Extension maison',     dep: '33', act: 0, devis: 96000, prevue: 18820, estimee: 3320,  avance: 50,  hp: 310, ht: 520 },
    { nom: 'Local commercial',     dep: '33', act: 0, devis: 74000, prevue: 15680, estimee: 5114,  avance: 70,  hp: 340, ht: 380 },
    { nom: 'Toiture de l\'école',  dep: '40', act: 1, devis: 62000, prevue: 14200, estimee: 13900, avance: 65,  hp: 182, ht: 290 },
    { nom: 'Électricité hôtel',    dep: '64', act: 2, devis: 48000, prevue: 11900, estimee: 11200, avance: 25,  hp: 52,  ht: 190 },
    { nom: 'Toiture atelier',      dep: '87', act: 1, devis: 41000, prevue: 9560,  estimee: 9544,  avance: 90,  hp: 190, ht: 210 },
    { nom: 'Électricité bureaux',  dep: '79', act: 2, devis: 33000, prevue: 8300,  estimee: 8650,  avance: 45,  hp: 60,  ht: 140 },
    { nom: 'Garage automobile',    dep: '16', act: 1, devis: 29000, prevue: 7400,  estimee: 7350,  avance: 15,  hp: 18,  ht: 130 },
    { nom: 'Cuisine rénovée',      dep: '86', act: 0, devis: 24000, prevue: 6120,  estimee: 6195,  avance: 80,  hp: 96,  ht: 120 },
    { nom: 'Salle de bains',       dep: '17', act: 0, devis: 14000, prevue: 3520,  estimee: 3377,  avance: 35,  hp: 22,  ht: 70 },
    { nom: 'Terrasse',             dep: '47', act: 0, devis: 11000, prevue: 3170,  estimee: 2968,  avance: 100, hp: 48,  ht: 45 }
  ];
  /* Clients : part des ventes de leur département et de leur activité */
  const CLIENTS = [
    ['Résidence des Pins', '33', 0, 0.42], ['Hôtel du port', '33', 0, 0.3], ['Groupe scolaire', '17', 0, 0.55], ['Usine de meubles', '86', 0, 0.62],
    ['Camping de la dune', '40', 0, 0.7], ['Mairie annexe', '16', 1, 0.6], ['Coopérative agricole', '47', 0, 0.58], ['Clinique du parc', '87', 2, 0.66],
    ['Cave viticole', '33', 1, 0.45], ['Syndic du centre', '64', 3, 0.5], ['Garage du pont', '24', 1, 0.6], ['Boulangerie', '79', 3, 0.4]
  ];
  const IMPAYES = [
    ['Hôtel du port', 'sud', 7, 63], ['Coopérative agricole', 'sud', 5, 34], ['Garage du pont', 'sud', 3, 12],
    ['Groupe scolaire', 'nord', 5, 41], ['Boulangerie', 'nord', 3, 18]
  ];
  const SEUIL = 40;          // trésorerie minimale par agence
  const SALAIRE = 3.6;       // coût mensuel moyen par personne
  const JOURS = 20;          // jours de travail par mois et par personne

  /* Une ligne = un mois, un département, une activité. y : 1 cette année, 0 l'an dernier */
  const lignes = [];
  [0, 1].forEach((y) => MOIS.forEach((_, i) => Object.keys(D).forEach((s) => {
    const o = D[s];
    const total = y ? o.ca[i] : o.ca[i] * o.avant * (1 + 0.02 * Math.sin(i * 1.7));
    const taux = y ? o.marge[i] : o.margeAvant;
    const c = [];
    Object.keys(POIDS[s]).forEach((d, di) => ACTIVITES.forEach((_, a) => {
      const base = POIDS[s][d] * PART[s][a];
      const derive = y && s === 'sud' && a === 0 ? (d === '33' ? -26 : -6) * i / 11 : 0;
      c.push({ y, i, s, d, a, base, w: base * (1 + 0.14 * Math.sin(i * 0.9 + di * 2.1 + a * 1.3 + y * 0.35)), e: ECARTS[a] + derive + 0.8 * Math.sin(di + a + i) });
    }));
    const W = c.reduce((t, x) => t + x.w, 0);
    const moyen = c.reduce((t, x) => t + x.w / W * x.e, 0);
    c.forEach((x) => {
      x.ca = total * x.w / W; x.bu = o.budget[i] * x.base; x.re = o.retard[i] * x.w / W;
      x.mg = x.ca * (taux + x.e - moyen) / 100; lignes.push(x);
    });
  })));

  /* ── Écriture ── */
  const entier = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 });
  const nf = { format: (n) => entier.format(n).replace(/\u202f/g, '\u00a0') };   // espace plus large, plus lisible en grand
  const nf1 = new Intl.NumberFormat('fr-FR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const euros = (k) => nf.format(Math.round(k * 10) * 100) + '\u00a0€';
  const eur = (n) => nf.format(n) + '\u00a0€';
  const ke = (k) => nf.format(k) + '\u00a0k€';
  const pct = (n) => nf1.format(n) + '\u00a0%';
  const pc0 = (n) => nf.format(n) + '\u00a0%';
  const signe = (n, f) => (n < 0 ? '−' : '+') + f(Math.abs(n));
  const fin = (s) => (typeof s === 'string' ? s.replace(/ ([?:!])/g, '\u00a0$1') : s);   // pas de « ? » seul en début de ligne
  const sum = (a) => a.reduce((x, y) => x + y, 0);
  const min = (s) => s.charAt(0).toLowerCase() + s.slice(1);

  const NS = 'http://www.w3.org/2000/svg';
  const DESSIN = new Set(['svg', 'path', 'line', 'g', 'circle', 'rect']);
  /* h('button', { class, do: fonction au clic, tip: fonction qui rend la bulle, k: repère pour garder le focus }, …enfants) */
  function h(tag, at, ...kids) {
    const n = DESSIN.has(tag) ? document.createElementNS(NS, tag) : document.createElement(tag);
    Object.entries(at || {}).forEach(([k, v]) => {
      if (v === null || v === undefined || v === false) return;
      if (k === 'do') { n._do = v; n.setAttribute('data-do', ''); }
      else if (k === 'tip') { n._tip = v; n.setAttribute('data-tip', ''); }
      else if (k === 'css') Object.entries(v).forEach(([p, x]) => n.style.setProperty(p, x));
      else n.setAttribute(k === 'k' ? 'data-k' : k, v === true ? '' : v);
    });
    kids.flat(3).forEach((c) => { if (c !== null && c !== undefined && c !== false) n.append(fin(c)); });
    return n;
  }
  /* Graduations rondes, de 0 (ou « bas ») au-dessus du maximum */
  function graduations(haut, bas) {
    const etendue = haut - (bas || 0); const p = Math.pow(10, Math.floor(Math.log10(etendue / 3)));
    const pas = [1, 2, 2.5, 5, 10].map((x) => x * p).find((x) => etendue / x <= 4);
    const t = []; for (let v = bas || 0; v < haut + pas * 0.999; v += pas) t.push(Math.round(v * 100) / 100);
    return t;
  }
  const courbe = (pts) => pts.map(([x, y], i) => {
    if (!i) return 'M' + x + ' ' + y;
    const m = (pts[i - 1][0] + x) / 2;
    return 'C' + m + ' ' + pts[i - 1][1] + ' ' + m + ' ' + y + ' ' + x + ' ' + y;
  }).join('');

  const calme = window.matchMedia('(prefers-reduced-motion: reduce)');

  function init(root) {
    const q = (s) => root.querySelector(s);
    const sim0 = () => ({ jours: 0, prix: 0, emb: 0, achat: 0 });
    const st = { tab: root.dataset.tab, period: 'all', month: null, site: 'all', act: null, dep: null, role: 'all', sim: sim0(), job: null, path: [] };
    const avant = new Map();   // dernières valeurs dessinées, pour animer d'un état à l'autre
    let attente = []; let used = false; let muet = false; let tour = 0;

    /* ── Filtres ── */
    const sites = () => (st.site === 'all' ? ['nord', 'sud'] : [st.site]);
    const idx = () => {
      if (st.month !== null) return [st.month];
      if (st.period === 'all') return MOIS.map((_, i) => i);
      return [0, 1, 2].map((n) => n + 3 * Number(st.period));
    };
    const quand = () => (st.month !== null ? 'en ' + min(MOIS[st.month]) : st.period === 'all' ? "sur l'année" : 'sur le trimestre');
    const serie = (k) => MOIS.map((_, i) => sum(sites().map((s) => D[s][k][i])));
    /* Additionne les lignes. o remplace un filtre : { act: 2 }, ou l'ignore : { act: null } */
    function total(o) {
      const f = Object.assign({ y: 1, m: idx(), site: st.site, act: st.act, dep: st.dep }, o);
      const der = f.m[f.m.length - 1]; const r = { ca: 0, bu: 0, mg: 0, re: 0 };
      lignes.forEach((x) => {
        if (x.y !== f.y || !f.m.includes(x.i) || (f.site !== 'all' && x.s !== f.site) || (f.act !== null && x.a !== f.act) || (f.dep !== null && x.d !== f.dep)) return;
        r.ca += x.ca; r.bu += x.bu; r.mg += x.mg; if (x.i === der) r.re += x.re;
      });
      r.tx = r.ca ? r.mg / r.ca * 100 : 0;
      return r;
    }
    const parMois = (k, o) => MOIS.map((_, i) => total(Object.assign({ m: [i] }, o))[k]);

    /* ── Pièces communes ── */
    const grandir = (n, prop, val, id) => { attente.push([n, prop, val, id + prop]); return n; };
    function carte(titre, o, ...kids) {
      const c = h('figure', { class: 'dash-card ' + (o.cls || ''), 'data-keep': o.keep });
      c.append(h('figcaption', { class: 'dash-card__head' }, h('span', { class: 'dash-card__title' }, titre), o.sous && h('span', { class: 'dash-card__sub' }, o.sous),
        o.cles && h('span', { class: 'dash-keys' }, o.cles.map(([c2, t]) => h('span', { class: 'dash-key dash-key--' + c2 }, t)))));
      c.append(...kids.flat().filter(Boolean));
      return c;
    }
    /* Carte chiffre : valeur, évolution, petite courbe des 12 mois */
    function kpi(o) {
      const c = h('div', { class: 'dash-card dash-kpi' });
      const v = h('p', { class: 'dash-kpi__value' }); attente.push([v, null, o.n, 'kpi' + st.tab + o.label, o.f]);
      c.append(h('p', { class: 'dash-kpi__label' }, o.label), v,
        h('p', { class: 'dash-kpi__note' }, o.etat && h('span', { class: 'dash-pill is-' + o.etat }, o.pill), h('span', null, o.note)));
      if (o.serie) {
        const mx = Math.max(...o.serie); const mn = Math.min(...o.serie); const e = (mx - mn) || 1; const I = idx();
        const pts = o.serie.map((x, i) => [i * 100 / 11, 90 - (x - mn) / e * 76]); const p = pts[I[I.length - 1]];
        c.append(h('div', { class: 'dash-spark', 'aria-hidden': 'true' },
          h('svg', { viewBox: '0 0 100 100', preserveAspectRatio: 'none' }, h('path', { class: 'dash-area', d: courbe(pts) + 'L100 100L0 100Z' }), h('path', { class: 'dash-line', d: courbe(pts) })),
          h('i', { css: { left: p[0] + '%', top: p[1] + '%' } })));
      }
      return c;
    }
    /* La phrase qui aide à décider, avec un bouton vers la suite */
    function phrase(fait, action, suite, faire) {
      const b = q('[data-dash-say]');
      b.replaceChildren(h('div', null, h('p', null, h('strong', null, 'Ce que ça dit : '), fait), h('p', null, h('strong', null, 'Ce que vous pouvez décider : '), action)),
        suite ? h('button', { type: 'button', class: 'dash-go', do: faire, k: 'suite' }, suite + '\u00a0→') : '');
    }
    function tableau(tete, rangs) {
      q('[data-dash-table]').replaceChildren(h('table', null, h('thead', null, h('tr', null, tete.map((x) => h('th', { scope: 'col' }, x)))),
        h('tbody', null, rangs.map((r) => h('tr', null, r.map((x, i) => h(i ? 'td' : 'th', { scope: i ? null : 'row' }, x)))))));
    }
    const axe = (T, f, bas) => h('div', { class: 'dash-ticks', 'aria-hidden': 'true' }, T.map((t) => h('span', { class: 'dash-tick', css: { bottom: ((t - (bas || 0)) / (T[T.length - 1] - (bas || 0)) * 100) + '%' } }, h('b', null, f(t)))));

    /* 12 colonnes. Un clic sur un mois filtre toute la page */
    function colonnes(o) {
      const sel = idx(); const T = graduations(Math.max(...o.vals, ...(o.cible || []))); const M = T[T.length - 1];
      return h('div', { class: 'dash-plot' }, axe(T, o.axe), h('div', { class: 'dash-cols' }, o.vals.map((v, i) => {
        const b = h('button', { type: 'button', class: 'dash-col' + (sel.includes(i) ? '' : ' is-off'), k: o.id + i, 'aria-pressed': String(st.month === i),
          'aria-label': o.dire(i), tip: () => o.bulle(i), do: () => { st.month = st.month === i ? null : i; act(); } },
        grandir(h('span', { class: 'dash-mark' }), '--h', v / M * 100, o.id + i),
        o.cible && h('span', { class: 'dash-target', css: { '--t': (o.cible[i] / M * 100) + '%' } }),
        h('span', { class: 'dash-month', 'aria-hidden': 'true' }, h('span', { class: 'dash-month__l' }, COURT[i]), h('span', { class: 'dash-month__s' }, MOIS[i][0])));
        return b;
      })));
    }
    /* Courbes sur un seul axe. La bulle suit la souris, ou les flèches du clavier */
    function courbes(o) {
      const n = o.noms.length; const tous = o.series.flatMap((s) => s.v).filter((v) => v !== null);
      const T = graduations(Math.max(...tous, o.seuil || 0), o.bas || 0); const B = o.bas || 0; const M = T[T.length - 1];
      const X = (i) => (i + 0.5) / n * 100; const Y = (v) => 100 - (v - B) / (M - B) * 100;
      const svg = h('svg', { viewBox: '0 0 100 100', preserveAspectRatio: 'none', 'aria-hidden': 'true' });
      const reper = h('span', { class: 'dash-cross', hidden: true });
      const zone = h('div', { class: 'dash-lines', tabindex: '0', role: 'img', 'aria-label': o.dire, k: o.id });
      o.series.forEach((s) => {
        const pts = s.v.map((v, i) => (v === null ? null : [X(i), Y(v)])).filter(Boolean);
        if (s.aire) svg.append(h('path', { class: 'dash-area dash-area--' + s.c, d: courbe(pts) + 'L' + pts[pts.length - 1][0] + ' 100L' + pts[0][0] + ' 100Z' }));
        svg.append(h('path', { class: 'dash-line dash-line--' + s.c, d: courbe(pts) }));
      });
      zone.append(svg);
      if (o.seuil) zone.append(h('span', { class: 'dash-limit', css: { top: Y(o.seuil) + '%' } }, h('b', null, o.seuilNom)));
      if (o.des !== undefined) zone.append(h('span', { class: 'dash-future', css: { left: (o.des / n * 100) + '%' } }, h('b', null, 'À venir')));
      o.series.forEach((s) => (s.points || []).forEach((i) => zone.append(h('span', { class: 'dash-dot dash-dot--' + (s.etat && s.etat(i) || s.c), css: { left: X(i) + '%', top: Y(s.v[i]) + '%' } }))));
      o.series.forEach((s) => { if (s.nom2) { const i = s.v.length - 1; zone.append(h('span', { class: 'dash-end', css: { top: Y(s.v[i]) + '%' } }, s.nom2)); } });
      zone.append(reper);
      let ici = -1;
      const vers = (i) => {
        ici = Math.max(0, Math.min(n - 1, i)); reper.hidden = false; reper.style.left = X(ici) + '%';
        const r = zone.getBoundingClientRect();
        montrer(o.bulle(ici), r.left + r.width * X(ici) / 100, r.top + 8);
      };
      const fin = () => { reper.hidden = true; ici = -1; cacher(); };
      zone.addEventListener('pointermove', (e) => { const r = zone.getBoundingClientRect(); vers(Math.floor((e.clientX - r.left) / r.width * n)); });
      zone.addEventListener('pointerleave', fin); zone.addEventListener('blur', fin);
      zone.addEventListener('keydown', (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); vers(ici < 0 ? (d > 0 ? 0 : n - 1) : ici + d); } });
      return h('div', { class: 'dash-plot' + (o.series.some((s) => s.nom2) ? ' has-ends' : '') }, axe(T, o.axe, B), zone,
        h('div', { class: 'dash-names', 'aria-hidden': 'true' }, o.noms.map((x, i) => h('span', { class: i % 2 ? 'is-odd' : null }, x))));
    }

    /* ── Les cinq pages ── */
    const pages = {
      finance() {
        const t = total(); const p = total({ y: 0 }); const ec = t.ca / t.bu * 100 - 100; const ev = t.ca / p.ca * 100 - 100;
        const ca = parMois('ca'); const bu = parMois('bu'); const mg = parMois('mg'); const tx = parMois('tx'); const re = parMois('re'); const cp = parMois('ca', { y: 0 });
        const I = idx(); const der = I[I.length - 1];
        const K = [
          kpi({ label: "Chiffre d'affaires", n: t.ca, f: euros, etat: ev < -1 ? 'warn' : 'ok', pill: signe(ev, pct), note: "sur l'an dernier", serie: ca }),
          kpi({ label: 'Marge en euros', n: t.mg, f: euros, etat: t.mg < p.mg * 0.99 ? 'warn' : 'ok', pill: signe(t.mg / p.mg * 100 - 100, pct), note: "sur l'an dernier", serie: mg }),
          kpi({ label: 'Taux de marge', n: t.tx, f: pct, etat: t.tx < p.tx - 0.95 ? 'warn' : 'ok', pill: signe(t.tx - p.tx, (x) => nf1.format(x) + '\u00a0pt'), note: "sur l'an dernier", serie: tx }),
          kpi({ label: 'Factures en retard', n: t.re, f: euros, note: 'à la fin de ' + min(MOIS[der]), serie: re })
        ];
        const cause = () => { st.tab = 'marge'; st.path = []; act(); suivre(); };
        const sud = total({ site: 'sud', act: null, dep: null }); const sudP = total({ y: 0, site: 'sud', act: null, dep: null });
        if (t.tx < p.tx - 3) phrase('les ventes sont là, mais il en reste moins : la marge passe de ' + pct(p.tx) + ' à ' + pct(t.tx) + ' ' + quand() + '.', "trouver d'où vient la baisse, avant de toucher à tous vos prix.", 'Trouver la cause', cause);
        else if (st.site === 'all' && st.act === null && st.dep === null && sud.tx < sudP.tx - 1) phrase("l'ensemble paraît stable " + quand() + '. Mais la moyenne cache un problème : le Sud a perdu ' + nf1.format(sudP.tx - sud.tx) + ' points de marge.', 'regarder le Sud à part, puis chercher la cause.', 'Voir le Sud', () => { st.site = 'sud'; act(); });
        else if (ec < -2) phrase('les ventes sont ' + pct(Math.abs(ec)) + ' sous le budget ' + quand() + ', et la marge tient.', 'garder vos prix, et relancer les devis en attente.');
        else phrase((ec < 0.05 ? 'les ventes sont au niveau du budget ' : 'les ventes dépassent le budget ') + quand() + ', avec une marge de ' + pct(t.tx) + '.', "regarder si l'argent rentre aussi bien.", 'Voir la trésorerie', () => { st.tab = 'treso'; act(); });

        /* Carte de la région */
        const deps = Object.keys(CARTE); const val = {}; deps.forEach((d) => { val[d] = total({ dep: d, act: st.act }); });
        const mx = Math.max(...deps.map((d) => val[d].ca)) || 1; const ton = (v) => Math.min(5, 1 + Math.floor(v / mx * 4.999));
        const map = h('div', { class: 'dash-map' }, h('svg', { viewBox: '-4 -4 308 434', role: 'group', 'aria-label': 'Carte de Nouvelle-Aquitaine, un département par bouton' }, deps.map((d) => {
          const vu = st.site === 'all' || agenceDe(d) === st.site;
          return h('path', vu ? { d: CARTE[d][1], class: 'q' + ton(val[d].ca) + (st.dep && st.dep !== d ? ' is-off' : ''), role: 'button', tabindex: '0', k: 'dep' + d, 'aria-pressed': String(st.dep === d),
            'aria-label': nomDep(d) + ' : ' + euros(val[d].ca) + ', marge ' + pct(val[d].tx),
            do: () => { st.dep = st.dep === d ? null : d; act(); },
            tip: () => ({ t: nomDep(d), r: [[euros(val[d].ca), 'de ventes'], [pct(val[d].tx), 'de marge']], n: 'Agence ' + AGENCES[agenceDe(d)] + '. Cliquez pour filtrer.' }) } : { d: CARTE[d][1], class: 'is-out' });
        })), h('p', { class: 'dash-scale' }, 'Moins', [1, 2, 3, 4, 5].map((n) => h('i', { class: 'q' + n })), 'Plus'),
        h('ol', { class: 'dash-top', 'aria-label': 'Les trois premiers départements' }, deps.filter((d) => val[d].ca && (st.site === 'all' || agenceDe(d) === st.site)).sort((a, b) => val[b].ca - val[a].ca).slice(0, 3).map((d) => h('li', null, h('i', { class: 'q' + ton(val[d].ca) }), h('span', null, nomDep(d)), h('b', null, euros(val[d].ca))))));

        /* Activités */
        const A = ACTIVITES.map((nom, a) => Object.assign({ nom, a, p: total({ y: 0, act: a }) }, total({ act: a }))); const mA = Math.max(...A.map((x) => x.ca));
        const listeA = h('div', { class: 'dash-bars' }, A.map((x) => {
          const mal = x.tx < x.p.tx - 3;
          return h('button', { type: 'button', class: 'dash-bar' + (st.act !== null && st.act !== x.a ? ' is-off' : ''), k: 'act' + x.a, 'aria-pressed': String(st.act === x.a), do: () => { st.act = st.act === x.a ? null : x.a; act(); },
            tip: () => ({ t: x.nom, r: [[euros(x.ca), 'de ventes'], [pct(x.tx), 'de marge'], [pct(x.p.tx), "l'an dernier"]] }) },
          h('span', { class: 'dash-bar__n' }, x.nom), h('span', { class: 'dash-bar__v' }, euros(x.ca)),
          h('span', { class: 'dash-bar__t' }, grandir(h('i'), '--w', x.ca / mA * 100, 'act' + x.a)),
          h('span', { class: 'dash-bar__m' + (mal ? ' is-warn' : '') }, (mal ? '▼ ' : '') + 'Marge ' + pct(x.tx)));
        }));

        /* Clients */
        const C = CLIENTS.filter(([, d, a]) => (st.site === 'all' || agenceDe(d) === st.site) && (st.act === null || st.act === a) && (st.dep === null || st.dep === d))
          .map(([nom, d, a, w]) => { const x = total({ dep: d, act: a, site: 'all' }); return { nom, d, a, ca: x.ca * w, tx: x.tx, s: parMois('ca', { dep: d, act: a, site: 'all' }) }; })
          .sort((x, y) => y.ca - x.ca).slice(0, 5);
        const mC = C.length ? C[0].ca : 1;
        const listeC = C.length ? h('table', { class: 'dash-matrix' }, h('thead', null, h('tr', null, h('th', { scope: 'col' }, 'Client'), h('th', { scope: 'col' }, 'Ventes'), h('th', { scope: 'col' }, 'Marge'))),
          h('tbody', null, C.map((c) => {
            return h('tr', { tip: () => ({ t: c.nom, r: [[euros(c.ca), 'de ventes'], [pct(c.tx), 'de marge']], n: ACTIVITES[c.a] + ', ' + nomDep(c.d) }) },
              h('th', { scope: 'row' }, c.nom), h('td', null, h('span', { class: 'dash-data' }, grandir(h('i'), '--w', c.ca / mC * 100, 'cli' + c.nom), h('b', null, euros(c.ca)))),
              h('td', null, h('span', { class: 'dash-flag is-' + (c.tx < 45 ? 'warn' : 'ok') }, pct(c.tx))));
          }))) : h('p', { class: 'dash-empty' }, 'Aucun client important avec ces filtres.');

        tableau(['Mois', "Chiffre d'affaires", 'Budget', 'L\'an dernier', 'Marge', 'Taux de marge', 'Factures en retard'], MOIS.map((m, i) => [m, euros(ca[i]), euros(bu[i]), euros(cp[i]), euros(mg[i]), pct(tx[i]), euros(re[i])]));
        return [...K,
          carte("Chiffre d'affaires par mois", { cls: 'w8', cles: [['a', 'Facturé'], ['t', 'Budget']] }, colonnes({ id: 'ca', vals: ca, cible: bu, axe: ke,
            dire: (i) => MOIS[i] + ' : ' + euros(ca[i]) + ' facturés, ' + euros(bu[i]) + ' prévus',
            bulle: (i) => ({ t: MOIS[i], r: [[euros(ca[i]), 'facturés', 'a'], [euros(bu[i]), 'de budget', 't'], [euros(cp[i]), "l'an dernier"], [pct(tx[i]), 'de marge']], n: st.month === i ? 'Cliquez pour enlever le filtre.' : 'Cliquez pour filtrer toute la page.' }) })),
          carte('Où se font les ventes', { cls: 'w4 h2' }, map),
          carte('Par activité', { cls: 'w4' }, listeA),
          carte('Vos plus gros clients', { cls: 'w4' }, listeC)];
      },

      marge() {
        const t = total(); const p = total({ y: 0 }); const NIV = [['site', 'Par agence'], ['act', 'Par activité'], ['dep', 'Par département']];
        /* Un filtre a pu rendre le chemin impossible : on garde ce qui tient encore */
        if (!sites().includes(st.path[0])) st.path = []; else if (st.path.length > 1 && st.act !== null && st.path[1] !== st.act) st.path = st.path.slice(0, 1);
        const ecart = (o) => total(o).mg - total(Object.assign({ y: 0 }, o)).mg;
        const choix = (n) => (n === 0 ? sites() : n === 1 ? (st.act === null ? [0, 1, 2, 3] : [st.act]) : Object.keys(POIDS[st.path[0]]).filter((d) => st.dep === null || st.dep === d));
        const nomme = (n, v) => (n === 0 ? 'Agence ' + AGENCES[v] : n === 1 ? ACTIVITES[v] : nomDep(v));
        const niveaux = [];
        for (let n = 0; n <= st.path.length && n < 3; n++) {
          const base = {}; st.path.slice(0, n).forEach((v, i) => { base[NIV[i][0]] = v; });
          niveaux.push(choix(n).map((v) => ({ v, e: ecart(Object.assign({}, base, { [NIV[n][0]]: v })) })).sort((a, b) => a.e - b.e));
        }
        pages.pire = niveaux.length ? niveaux[niveaux.length - 1][0] : null;
        const tot = t.mg - p.mg; const S = {}; sites().forEach((s) => { S[s] = ecart({ site: s }); });

        const K = [
          kpi({ label: 'Marge cette année', n: t.mg, f: euros, etat: tot < -1 ? 'warn' : 'ok', pill: signe(tot, euros), note: "sur l'an dernier", serie: parMois('mg') }),
          kpi({ label: 'Taux de marge', n: t.tx, f: pct, etat: t.tx < p.tx - 0.95 ? 'warn' : 'ok', pill: signe(t.tx - p.tx, (x) => nf1.format(x) + '\u00a0pt'), note: "sur l'an dernier", serie: parMois('tx') })
        ];
        if (st.path.length === 3) {
          const perte = ecart({ site: st.path[0], act: st.path[1], dep: st.path[2] }); const nom = min(ACTIVITES[st.path[1]]) + ' en ' + nomDep(st.path[2]);
          if (perte < 0) phrase('la ' + (st.path[1] === 1 ? 'toiture' : st.path[1] === 2 ? "partie électricité" : nom.split(' en ')[0]) + ' en ' + nomDep(st.path[2]) + ' a fait perdre ' + euros(-perte) + ' de marge ' + quand() + ", par rapport à l'an dernier.", "ouvrir les chantiers concernés, avant d'en signer d'autres au même prix.", 'Voir ces chantiers', () => { st.tab = 'chantier'; st.site = st.role === 'all' ? st.path[0] : st.role; st.act = st.path[1]; st.dep = null; st.job = null; act(); });
          else phrase('ici, la marge progresse de ' + euros(perte) + ' ' + quand() + '.', 'comprendre ce qui marche, et le refaire ailleurs.');
        } else if (sites().length === 2) phrase('au total, la marge ' + (Math.abs(tot) < 8 ? 'bouge à peine' : tot > 0 ? 'augmente' : 'baisse') + ' (' + signe(tot, euros) + '). En dessous, le Nord ' + (S.nord < 0 ? 'perd ' : 'gagne ') + euros(Math.abs(S.nord)) + ' et le Sud ' + (S.sud < 0 ? 'en perd ' : 'en gagne ') + euros(Math.abs(S.sud)) + '.', 'chercher la cause. Le tableau suit la plus grosse perte pour vous.', 'Trouver la cause', suivre);
        else phrase('la marge ' + (tot < 0 ? 'recule' : 'progresse') + ' de ' + euros(Math.abs(tot)) + ' ' + quand() + ", par rapport à l'an dernier.", 'descendre d\'un niveau, jusqu\'à trouver ce qui change.', 'Trouver la cause', suivre);

        const A = ACTIVITES.map((nom, a) => ({ nom, a, e: ecart({ act: a }) })).filter((x) => st.act === null || st.act === x.a); const mA = Math.max(...A.map((x) => Math.abs(x.e))) || 1;
        const div = h('div', { class: 'dash-diver' }, A.map((x) => h('div', { class: 'dash-diver__r', tip: () => { const a = total({ act: x.a }); const b = total({ act: x.a, y: 0 }); return { t: x.nom, r: [[euros(a.mg), 'cette année'], [euros(b.mg), "l'an dernier"], [signe(x.e, euros), "d'écart"]] }; } },
          h('span', { class: 'dash-diver__n' }, x.nom), h('span', { class: 'dash-diver__t' }, grandir(h('i', { class: x.e < 0 ? 'is-neg' : 'is-pos' }), '--w', Math.abs(x.e) / mA * 50, 'div' + x.a)), h('span', { class: 'dash-diver__v' }, signe(x.e, euros)))));

        const tN = sites().map((s) => ({ s, v: parMois('tx', { site: s }) }));
        const lig = courbes({ id: 'tx', noms: COURT, bas: Math.max(0, Math.floor((Math.min(...tN.flatMap((x) => x.v)) - 1) / 5) * 5), axe: pc0, series: tN.map((x) => ({ c: x.s === 'nord' ? 'a' : 'b', v: x.v, nom2: AGENCES[x.s] })),
          dire: 'Taux de marge par mois. ' + tN.map((x) => AGENCES[x.s] + ' : de ' + pct(x.v[0]) + ' à ' + pct(x.v[11])).join(', ') + '. Flèches gauche et droite pour lire chaque mois.',
          bulle: (i) => ({ t: MOIS[i], r: tN.map((x) => [pct(x.v[i]), AGENCES[x.s], x.s === 'nord' ? 'a' : 'b']) }) });

        const mxE = Math.max(...niveaux.flat().map((x) => Math.abs(x.e)), Math.abs(tot)) || 1;
        const noeud = (cls, nom, e, at) => h(at ? 'button' : 'div', Object.assign({ class: 'dash-node' + cls }, at ? Object.assign({ type: 'button' }, at) : {}),
          h('span', { class: 'dash-node__n' }, nom), h('span', { class: 'dash-node__v' }, signe(e, euros)), h('span', { class: 'dash-node__t' }, h('i', { class: e < 0 ? 'is-neg' : 'is-pos', css: { width: Math.max(2, Math.abs(e) / mxE * 100) + '%' } })));
        const arbre = h('div', { class: 'dash-tree' }, h('svg', { class: 'dash-links', 'aria-hidden': 'true' }),
          h('div', { class: 'dash-tree__c' }, h('p', null, 'Total'), noeud(' is-on', 'Écart de marge', tot)),
          niveaux.map((L, n) => h('div', { class: 'dash-tree__c' }, h('p', null, NIV[n][1]), L.map((x) => {
            const on = st.path[n] === x.v;
            return noeud((on ? ' is-on' : st.path[n] !== undefined ? ' is-off' : ''), nomme(n, x.v), x.e, { k: 'n' + n + x.v, 'aria-pressed': String(on), do: () => { st.path = on ? st.path.slice(0, n) : st.path.slice(0, n).concat([x.v]); act(); } });
          }))));
        tableau(['Activité', 'Marge cette année', "Marge l'an dernier", 'Écart'], ACTIVITES.map((nom, a) => { const x = total({ act: a }); const y = total({ act: a, y: 0 }); return [nom, euros(x.mg), euros(y.mg), signe(x.mg - y.mg, euros)]; }));
        return [h('div', { class: 'dash-duo w4' }, K), carte('Taux de marge, agence par agence', { cls: 'w4' }, lig),
          carte('Ce qui a bougé depuis l\'an dernier', { cls: 'w4', sous: 'Marge gagnée ou perdue, par activité' }, div),
          carte('Remonter à la cause', { cls: 'w12', sous: 'Cliquez sur une case pour voir ce qu\'il y a derrière' }, arbre)];
      },

      treso() {
        const S = sites(); const lim = SEUIL * S.length; const tr = serie('treso'); const ca = serie('ca'); const m = st.sim;
        const moy = sum(ca.slice(0, 6)) / 6; let a = tr[11]; let b = tr[11]; const base = []; const plan = [];
        for (let i = 0; i < 6; i++) {
          const f = sum(S.map((s) => D[s].suite[i])); a += f;
          b += f + (i < 2 ? moy * m.jours / 60 : 0) + ca[i] * m.prix / 100 - SALAIRE * m.emb - (i === 1 ? m.achat : 0);
          base.push(a); plan.push(b);
        }
        const bouge = m.jours || m.prix || m.emb || m.achat; const vu = bouge ? plan : base;
        const bas = vu.indexOf(Math.min(...vu)); const imp = IMPAYES.filter((x) => S.includes(x[1])); const du = sum(imp.map((x) => x[2]));
        const K = [
          kpi({ label: "En banque aujourd'hui", n: tr[11], f: euros, etat: tr[11] < lim ? 'warn' : 'ok', pill: tr[11] < lim ? 'Sous le seuil' : 'Au-dessus du seuil', note: '' }),
          kpi({ label: "Au plus bas, d'ici juin", n: vu[bas], f: euros, etat: vu[bas] < lim ? 'warn' : 'ok', pill: vu[bas] < lim ? 'Sous le seuil' : 'Au-dessus du seuil', note: 'en ' + min(MOIS[bas]) }),
          kpi({ label: 'Votre seuil de sécurité', n: lim, f: euros, note: 'réglé avec vous' }),
          kpi({ label: 'Factures à relancer', n: du, f: euros, note: imp.length + ' factures en retard' })
        ];
        const qui = m.emb ? 'embaucher ' + (m.emb > 1 ? m.emb + ' personnes' : 'une personne') : '';
        if (vu[bas] < lim) phrase((bouge ? 'avec ces choix' : 'sans rien changer') + ', il ne restera que ' + euros(vu[bas]) + ' en ' + min(MOIS[bas]) + ', sous votre seuil de ' + euros(lim) + '.', bouge ? 'ajuster un curseur. Être payé plus tôt change souvent tout.' : 'relancer les ' + euros(du) + ' de factures en retard, ou décaler un achat. Essayez avec les curseurs.', m.jours < 10 ? 'Et si j\'étais payé 10 jours plus tôt ?' : null, () => { m.jours = 10; act(); });
        else phrase((bouge ? 'avec ces choix' : 'sans rien changer') + ', il reste au moins ' + euros(vu[bas]) + ', en ' + min(MOIS[bas]) + '. Vous restez au-dessus de votre seuil.', (qui ? 'vous pouvez ' + qui + ' dès janvier' : 'vous avez de quoi investir') + ', en gardant de la réserve.');

        const noms = COURT.concat(COURT.slice(0, 6)); const vide = Array(11).fill(null);
        const sB = vide.concat([tr[11]], base); const sP = vide.concat([tr[11]], plan);
        const series = [{ c: 'a', v: tr, aire: true, points: [11] }, { c: 'n', v: sB }];
        if (bouge) series.push({ c: 'b', v: sP, aire: true, points: [12 + bas], etat: () => (vu[bas] < lim ? 'w' : 'b') }); else series[1].points = [12 + bas], series[1].etat = () => (vu[bas] < lim ? 'w' : 'n');
        const g = courbes({ id: 'tr', noms, des: 12, seuil: lim, seuilNom: 'Seuil : ' + euros(lim), axe: ke, series,
          dire: 'Argent en banque : ' + euros(tr[11]) + ' en décembre, au plus bas ' + euros(vu[bas]) + ' en ' + min(MOIS[bas]) + '. Flèches gauche et droite pour lire chaque mois.',
          bulle: (i) => ({ t: MOIS[i % 12] + (i > 11 ? ', prévision' : ''), r: i < 12 ? [[euros(tr[i]), 'en banque', 'a']] : [bouge ? [euros(sP[i]), 'avec vos choix', 'b'] : null, [euros(sB[i]), 'sans rien changer', 'n']].filter(Boolean) }) });

        const R = [['jours', 'Vos clients vous paient plus tôt', 0, 20, 1, (v) => v + (v > 1 ? ' jours' : ' jour')], ['prix', 'Vous augmentez vos prix', 0, 8, 0.5, (v) => (v % 1 ? nf1.format(v) : v) + '\u00a0%'],
          ['emb', 'Vous embauchez', 0, 3, 1, (v) => v + (v > 1 ? ' personnes' : ' personne')], ['achat', 'Vous achetez un véhicule en février', 0, 60, 5, (v) => nf.format(v * 1000) + '\u00a0€']];
        const curseurs = h('div', { class: 'dash-sliders' }, R.map(([k, t, mn, mx, pas, f]) => {
          const out = h('output', null, f(m[k])); const inp = h('input', { type: 'range', min: mn, max: mx, step: pas, value: m[k], 'aria-valuetext': f(m[k]), k: 'sim' + k });
          const peindre = () => { inp.style.setProperty('--p', (inp.value - mn) / (mx - mn) * 100 + '%'); out.textContent = f(Number(inp.value)); inp.setAttribute('aria-valuetext', out.textContent); };
          inp.addEventListener('input', () => { m[k] = Number(inp.value); peindre(); act(); });
          inp._sync = () => { inp.value = st.sim[k]; peindre(); }; peindre();
          return h('label', null, h('span', null, t), out, inp);
        }), h('button', { type: 'button', class: 'dash-reset', k: 'raz', do: () => { Object.assign(m, sim0()); act(); } }, 'Remettre à zéro'), h('p', { class: 'dash-hint' }, 'Calcul simplifié pour l\'exemple. L\'embauche compte seulement ce qu\'elle coûte.'));

        const tran = [['Moins de 30 jours', 0, 30], ['De 30 à 60 jours', 30, 60], ['Plus de 60 jours', 60, 999]];
        const mI = Math.max(...imp.map((x) => x[2]));
        const relance = h('table', { class: 'dash-matrix' }, h('thead', null, h('tr', null, ['Client', 'Montant', 'Retard'].map((x) => h('th', { scope: 'col' }, x)))), h('tbody', null, imp.slice().sort((x, y) => y[3] - x[3]).map((x) => h('tr', null, h('th', { scope: 'row' }, x[0]),
          h('td', null, h('span', { class: 'dash-data' }, grandir(h('i'), '--w', x[2] / mI * 100, 'imp' + x[0]), h('b', null, euros(x[2])))), h('td', null, h('span', { class: 'dash-flag is-' + (x[3] > 30 ? 'warn' : 'ok') }, x[3] + ' jours'))))));
        const ages = h('div', { class: 'dash-bars dash-bars--fix' }, tran.map(([n, x, y], i) => { const v = sum(imp.filter((z) => z[3] >= x && z[3] < y).map((z) => z[2])); return h('div', { class: 'dash-bar' }, h('span', { class: 'dash-bar__n' }, n), h('span', { class: 'dash-bar__v' }, euros(v)), h('span', { class: 'dash-bar__t' }, grandir(h('i'), '--w', v / du * 100, 'age' + i))); }));
        const vieux = imp.filter((x) => x[3] > 30);
        tableau(['Mois', 'Sans rien changer', 'Avec vos choix'], MOIS.map((x, i) => [x, euros(tr[i]), '']).concat(base.map((v, i) => [MOIS[i] + ', prévision', euros(v), euros(plan[i])])));
        return [...K, carte('Et si… ?', { cls: 'w4', keep: 'sim', sous: 'Bougez un curseur, la courbe suit' }, curseurs),
          carte('Argent en banque, fin de mois', { cls: 'w8', cles: [['l', 'Réel'], ['n', 'Sans rien changer'], bouge ? ['b', 'Avec vos choix'] : null].filter(Boolean) }, g),
          carte('Qui relancer en premier', { cls: 'w8' }, relance), carte('Depuis combien de temps', { cls: 'w4' }, ages, vieux.length > 0 && h('p', { class: 'dash-hint dash-hint--box' }, 'Relancer ' + (vieux.length > 1 ? 'ces ' + vieux.length + ' clients' : 'ce client') + ' de plus de 30 jours peut faire rentrer ' + euros(sum(vieux.map((x) => x[2]))) + '.'))];
      },

      rh() {
        const I = idx(); const der = I[I.length - 1]; const ef = serie('effectif'); const ab = serie('absence'); const hs = serie('heures'); const ca = serie('ca');
        const tx = MOIS.map((_, i) => ab[i] / (ef[i] * JOURS) * 100); const T = sum(I.map((i) => ab[i])) / sum(I.map((i) => ef[i] * JOURS)) * 100;
        const H = sum(I.map((i) => hs[i])); const ms = MOIS.map((_, i) => ef[i] * SALAIRE / ca[i] * 100); const M = sum(I.map((i) => ef[i] * SALAIRE)) / sum(I.map((i) => ca[i])) * 100;
        const K = [
          kpi({ label: 'Effectif', n: ef[der], f: (x) => nf.format(x) + ' personnes', note: 'à la fin de ' + min(MOIS[der]), serie: ef }),
          kpi({ label: 'Absences', n: T, f: pct, etat: T > 5 ? 'warn' : 'ok', pill: T > 5 ? 'Au-dessus de 5\u00a0%' : 'Sous 5\u00a0%', note: 'votre repère', serie: tx }),
          kpi({ label: 'Heures supplémentaires', n: H, f: (x) => nf.format(x) + ' h', note: 'soit ' + nf.format(H / I.length) + ' h par mois', serie: hs }),
          kpi({ label: 'Salaires sur les ventes', n: M, f: pct, note: 'la part qui paie l\'équipe', serie: ms })
        ];
        if (T > 5) phrase('les absences montent à ' + pct(T) + ' ' + quand() + ', et les heures supplémentaires suivent : ' + nf.format(H) + ' heures.', "vérifier si l'équipe est trop courte. Une embauche coûte parfois moins cher.", 'Puis-je embaucher ?', () => { st.tab = 'treso'; Object.assign(st.sim, sim0(), { emb: 1 }); act(); });
        else if (st.site === 'all') phrase("l'ensemble paraît stable : " + pct(T) + " d'absences " + quand() + '. Une ligne du calendrier est pourtant plus foncée que les autres.', 'regarder cette équipe à part. La moyenne cache un problème.', 'Voir le Sud', () => { st.site = 'sud'; act(); });
        else phrase("l'équipe est stable : " + pct(T) + " d'absences " + quand() + '.', "demander à cette agence ce qui marche, et l'essayer ailleurs.");

        /* Jours d'absence répartis par équipe, en gardant le total exact de l'agence */
        const E = EQUIPES.filter((e) => sites().includes(e[1])).map((e) => ({ nom: e[0], s: e[1], v: [] }));
        MOIS.forEach((_, i) => sites().forEach((s) => {
          const G = E.filter((e) => e.s === s); const w = EQUIPES.filter((e) => e[1] === s).map((e, n) => e[2] * (1 + 0.25 * Math.sin(i * 1.4 + n * 2))); const W = sum(w);
          const x = w.map((y) => y / W * D[s].absence[i]); const r = x.map(Math.floor); let reste = D[s].absence[i] - sum(r);
          x.map((y, n) => [y - r[n], n]).sort((a, b) => b[0] - a[0]).forEach(([, n]) => { if (reste > 0) { r[n]++; reste--; } });
          G.forEach((e, n) => { e.v[i] = r[n]; });
        }));
        const mx = 9; const ton = (v) => Math.min(5, 1 + Math.floor(v / mx * 4.999));
        const chaleur = h('div', { class: 'dash-heat', tabindex: '0', role: 'region', 'aria-label': "Jours d'absence par équipe et par mois" }, h('table', null, h('thead', null, h('tr', null, h('td'), MOIS.map((m, i) => h('th', { scope: 'col', 'aria-label': m, class: st.month === i ? 'is-on' : null }, h('span', { class: 'dash-month__l' }, COURT[i]), h('span', { class: 'dash-month__s' }, m[0]))))),
          h('tbody', null, E.map((e) => h('tr', null, h('th', { scope: 'row' }, e.nom, h('small', null, AGENCES[e.s])), e.v.map((v, i) => h('td', { class: 'q' + ton(v) + (I.includes(i) ? '' : ' is-off'), tip: () => ({ t: e.nom + ', ' + AGENCES[e.s], r: [[v + (v > 1 ? ' jours' : ' jour'), "d'absence en " + min(MOIS[i])]] }) }, String(v))))))));
        tableau(['Mois', 'Effectif', "Jours d'absence", "Taux d'absence", 'Heures supplémentaires'], MOIS.map((m, i) => [m, nf.format(ef[i]), nf.format(ab[i]), pct(tx[i]), nf.format(hs[i]) + ' h']));
        return [...K, carte("Le calendrier des absences", { cls: 'w7', sous: 'Jours par mois. Plus c\'est foncé, plus il y en a' }, chaleur),
          carte('Heures supplémentaires', { cls: 'w5' }, colonnes({ id: 'hs', vals: hs, axe: (x) => nf.format(x) + ' h', dire: (i) => MOIS[i] + ' : ' + hs[i] + ' heures supplémentaires',
            bulle: (i) => ({ t: MOIS[i], r: [[hs[i] + ' h', 'supplémentaires', 'a'], [ab[i] + ' jours', "d'absence"]], n: 'Cliquez pour filtrer toute la page.' }) }))];
      },

      chantier() {
        const mal = (c) => c.estimee < c.prevue * 0.8; const heures = (c) => c.hp / c.ht * 100;
        const L = CHANTIERS.filter((c) => (st.site === 'all' || agenceDe(c.dep) === st.site) && (st.act === null || c.act === st.act) && (st.dep === null || c.dep === st.dep));
        const bad = L.filter(mal); const pv = sum(L.map((c) => c.prevue)); const es = sum(L.map((c) => c.estimee)); const fini = L.filter((c) => c.avance === 100).length;
        const J = L.find((c) => c.nom === st.job) || bad[0] || L[0];
        const K = [
          kpi({ label: 'Chantiers suivis', n: L.length, f: nf.format, note: fini ? 'dont ' + fini + ' terminé' : 'tous en cours' }),
          kpi({ label: 'Marge prévue', n: pv / 1000, f: euros, note: 'au moment des devis' }),
          kpi({ label: 'Marge estimée à la fin', n: es / 1000, f: euros, etat: es < pv * 0.95 ? 'warn' : 'ok', pill: signe((es - pv) / 1000, euros), note: 'sur les devis' }),
          kpi({ label: 'À surveiller', n: bad.length, f: nf.format, etat: bad.length ? 'warn' : 'ok', pill: bad.length ? 'La marge fond' : 'Rien à signaler', note: '' })
        ];
        if (!J) { phrase('aucun chantier ne correspond à ces filtres.', 'enlever un filtre.'); tableau(['Chantier'], []); return [...K, carte('Chantiers', { cls: 'w12' }, h('p', { class: 'dash-empty' }, 'Aucun chantier avec ces filtres.'))]; }
        if (bad.length) phrase(bad[0].nom + ' a déjà pris ' + pc0(heures(bad[0])) + ' des heures prévues pour ' + pc0(bad[0].avance) + ' du travail. La marge passe de ' + eur(bad[0].prevue) + ' à ' + eur(bad[0].estimee) + '.', 'faire chiffrer le travail en plus, tant que le chantier est ouvert.');
        else phrase('les chantiers affichés tiennent leurs devis.', 'reprendre ces temps de travail pour vos prochains devis.');
        const ouvrir = (c) => () => { st.job = c.nom; act(); };
        const bulle = (c) => () => ({ t: c.nom, r: [[pc0(c.avance), 'du travail est fait'], [pc0(heures(c)), 'des heures sont prises'], [eur(c.devis), 'de devis']], n: 'Cliquez pour ouvrir la fiche.' });
        const nuage = h('div', { class: 'dash-plot dash-plot--xy' }, axe([0, 40, 80, 120], pc0), h('div', { class: 'dash-xy' },
          h('svg', { viewBox: '0 0 100 100', preserveAspectRatio: 'none', 'aria-hidden': 'true' }, h('path', { class: 'dash-zone', d: 'M4 100L100 11.1L100 0L0 0L0 100Z' }), h('path', { class: 'dash-diag', d: 'M4 100L100 11.1' })),
          h('span', { class: 'dash-xy__z' }, 'Trop d\'heures'), h('span', { class: 'dash-xy__o' }, 'Dans les temps'),
          L.slice().sort((a, b) => b.devis - a.devis).map((c) => h('button', { type: 'button', class: 'dash-bub' + (mal(c) ? ' is-warn' : '') + (c === J ? ' is-on' : ''), k: 'bub' + c.nom, 'aria-pressed': String(c === J), 'aria-label': c.nom + ' : ' + pc0(c.avance) + ' du travail, ' + pc0(heures(c)) + ' des heures', tip: bulle(c), do: ouvrir(c),
            css: { left: (4 + c.avance * 0.9) + '%', bottom: (heures(c) / 1.2) + '%', '--r': Math.round(14 + Math.sqrt(c.devis / 1000) * 3.2) + 'px' } }, h('i'), mal(c) && h('span', null, c.nom)))),
        h('p', { class: 'dash-xy__x' }, 'Travail fait, de 0 à 100\u00a0%'));
        const jauge = (nom, v, w) => h('div', { class: 'dash-gauge' }, h('span', null, nom), h('b', null, pc0(v)), h('span', { class: 'dash-bar__t' }, grandir(h('i', { class: w ? 'is-neg' : null }), '--w', Math.min(100, v), 'jg' + nom)));
        const trop = heures(J) - J.avance;
        const fiche = h('div', { class: 'dash-file' }, h('p', { class: 'dash-file__h' }, h('strong', null, J.nom), h('span', { class: 'dash-flag is-' + (mal(J) ? 'warn' : 'ok') }, mal(J) ? 'À surveiller' : 'Dans les clous')),
          h('p', { class: 'dash-file__s' }, ACTIVITES[J.act] + ', ' + nomDep(J.dep) + '. Devis de ' + eur(J.devis) + '.'), jauge('Travail fait', J.avance), jauge('Heures prises', heures(J), mal(J)),
          h('p', { class: 'dash-file__m' }, h('span', null, 'Marge prévue', h('b', null, eur(J.prevue))), h('span', null, 'Marge estimée', h('b', null, eur(J.estimee)))),
          h('p', { class: 'dash-hint dash-hint--box' }, J.hp + ' heures passées sur ' + J.ht + ' prévues. ' + (mal(J) ? 'Elles ont pris ' + nf.format(trop) + ' points d\'avance sur le travail.' : J.avance === 100 ? 'Chantier terminé, marge proche du devis.' : 'Le travail et les heures avancent au même rythme.')));
        const liste = h('div', { class: 'dash-scroll', tabindex: '0', role: 'region', 'aria-label': 'Liste des chantiers' }, h('table', { class: 'dash-matrix dash-matrix--w' }, h('thead', null, h('tr', null, ['Chantier', 'État', 'Travail fait', 'Heures prises', 'Marge prévue', 'Marge estimée'].map((x) => h('th', { scope: 'col' }, x)))),
          h('tbody', null, L.slice().sort((a, b) => a.estimee / a.prevue - b.estimee / b.prevue).map((c) => h('tr', { class: c === J ? 'is-on' : null }, h('th', { scope: 'row' }, h('button', { type: 'button', k: 'row' + c.nom, do: ouvrir(c) }, c.nom)),
            h('td', null, h('span', { class: 'dash-flag is-' + (mal(c) ? 'warn' : 'ok') }, mal(c) ? 'À surveiller' : 'Dans les clous')),
            [c.avance, heures(c)].map((v, n) => h('td', null, h('span', { class: 'dash-data' + (n && mal(c) ? ' is-neg' : '') }, grandir(h('i'), '--w', Math.min(100, v), 'l' + n + c.nom), h('b', null, pc0(v))))), h('td', null, eur(c.prevue)), h('td', null, eur(c.estimee)))))));
        tableau(['Chantier', 'Devis', 'Marge prévue', 'Marge estimée', 'Travail fait', 'Heures passées', 'Heures prévues'], L.map((c) => [c.nom, eur(c.devis), eur(c.prevue), eur(c.estimee), pc0(c.avance), c.hp + ' h', c.ht + ' h']));
        return [...K, carte('Le travail avance-t-il aussi vite que les heures ?', { cls: 'w8', sous: 'Un rond par chantier. Plus il est gros, plus le devis est élevé' }, nuage), carte('La fiche du chantier', { cls: 'w4' }, fiche), carte('Tous les chantiers', { cls: 'w12' }, liste)];
      }
    };
    const TITRES = { finance: ['Où en est l\'entreprise ?', 'Ventes, marge et retards'], marge: ['Pourquoi la marge bouge-t-elle ?', 'Du total jusqu\'à la cause'], treso: ['Que se passe-t-il si… ?', 'Les six prochains mois en banque'], rh: ['L\'équipe tient-elle le rythme ?', 'Effectif, absences et heures'], chantier: ['Quel chantier est en train de déraper ?', 'Heures, avancement et marge'] };

    /* Suit la plus grosse perte, niveau par niveau */
    function suivre() {
      const t = ++tour; st.path = [];
      const pas = () => {
        if (t !== tour || st.tab !== 'marge') return;
        act();
        if (st.path.length < 3 && pages.pire && (pages.pire.e < 0 || !st.path.length)) { st.path = st.path.concat([pages.pire.v]); setTimeout(pas, calme.matches ? 0 : 650); }
      };
      pas();
    }

    /* ── Bulle ── */
    const bul = h('div', { class: 'dash-tip', hidden: true, 'aria-hidden': 'true' }); root.append(bul);
    function montrer(o, x, y) {
      bul.replaceChildren(h('p', { class: 'dash-tip__t' }, o.t), ...o.r.map(([v, l, c]) => h('p', { class: 'dash-tip__r' }, c && h('i', { class: 'dash-tip__k dash-tip__k--' + c }), h('b', null, v), h('span', null, l))), o.n ? h('p', { class: 'dash-tip__n' }, o.n) : '');
      bul.hidden = false;
      const R = root.getBoundingClientRect(); const w = bul.offsetWidth; const H2 = bul.offsetHeight;
      const haut = y - R.top + root.scrollTop - H2 - 12;
      bul.style.left = Math.max(8, Math.min(R.width - w - 8, x - R.left - w / 2)) + 'px';
      bul.style.top = (haut < root.scrollTop + 8 ? y - R.top + root.scrollTop + 26 : haut) + 'px';
    }
    function cacher() { bul.hidden = true; }
    const surTip = (e) => {
      if (muet) return; const n = e.target.closest && e.target.closest('[data-tip]');
      if (!n) { if (!(e.target.closest && e.target.closest('.dash-lines'))) cacher(); return; }
      const m = n.querySelector(':scope > .dash-mark') || n; const r = m.getBoundingClientRect(); montrer(n._tip(), r.left + r.width / 2, r.top);
    };
    root.addEventListener('pointerover', surTip); root.addEventListener('focusin', surTip);
    root.addEventListener('pointerleave', cacher); root.addEventListener('focusout', cacher);
    root.addEventListener('keydown', (e) => { if (e.key === 'Escape') cacher(); });

    /* Liens entre les cases de l'arbre */
    function relier() {
      const a = q('.dash-tree'); if (!a) return; const svg = a.querySelector('.dash-links'); const C = [...a.querySelectorAll('.dash-tree__c')];
      svg.replaceChildren(); if (C.length > 1 && C[0].offsetTop !== C[1].offsetTop) return;
      svg.setAttribute('viewBox', '0 0 ' + a.scrollWidth + ' ' + a.scrollHeight); svg.style.width = a.scrollWidth + 'px';
      C.slice(0, -1).forEach((c, n) => {
        const d = c.querySelector('.is-on'); if (!d) return; const s = C[n + 1]; const x = c.offsetLeft + d.offsetLeft + d.offsetWidth; const y = c.offsetTop + d.offsetTop + d.offsetHeight / 2;
        s.querySelectorAll('.dash-node').forEach((f) => { const X = s.offsetLeft + f.offsetLeft; const Y = s.offsetTop + f.offsetTop + f.offsetHeight / 2; const m = (x + X) / 2; svg.append(h('path', { class: f.classList.contains('is-on') ? 'is-on' : null, d: 'M' + x + ' ' + y + 'C' + m + ' ' + y + ' ' + m + ' ' + Y + ' ' + X + ' ' + Y })); });
      });
    }

    /* ── Dessin ── */
    function etiquettes() {
      const b = q('[data-dash-chips]'); const L = [];
      const sur = (t, f) => L.push(h('button', { type: 'button', class: 'dash-chip', do: f, k: 'chip' + t, 'aria-label': 'Enlever le filtre ' + t }, t, h('i', { 'aria-hidden': 'true' }, '×')));
      const dates = ['finance', 'marge', 'rh'].includes(st.tab); const lieux = ['finance', 'marge', 'chantier'].includes(st.tab);
      if (dates && st.month !== null) sur(MOIS[st.month], () => { st.month = null; act(); });
      if (lieux && st.act !== null) sur(ACTIVITES[st.act], () => { st.act = null; act(); });
      if (lieux && st.dep !== null) sur(nomDep(st.dep), () => { st.dep = null; act(); });
      q('[data-dash-when]').hidden = !dates;
      b.replaceChildren(...(L.length ? [h('span', null, 'Filtré par'), ...L] : [h('span', { class: 'dash-chips__h' }, st.tab === 'treso' ? 'Bougez un curseur, tout se recalcule.' : 'Cliquez sur un graphique, tout se filtre.')]));
    }
    function render() {
      const foc = root.contains(document.activeElement) ? document.activeElement.dataset.k : null;
      attente = []; cacher(); root.dataset.page = st.tab;
      root.querySelectorAll('[data-dash-tab]').forEach((b) => { const on = b.dataset.dashTab === st.tab; b.setAttribute('aria-selected', String(on)); b.tabIndex = on ? 0 : -1; });
      q('.dash__page').setAttribute('aria-labelledby', 'dash-t-' + st.tab);
      q('[data-dash-title]').textContent = fin(TITRES[st.tab][0]); q('[data-dash-sub]').textContent = TITRES[st.tab][1];
      root.querySelectorAll('[data-period]').forEach((b) => b.setAttribute('aria-pressed', String(st.month === null && b.dataset.period === st.period)));
      root.querySelectorAll('[data-site]').forEach((b) => { b.setAttribute('aria-pressed', String(b.dataset.site === st.site)); b.disabled = st.role !== 'all' && b.dataset.site !== st.role; });
      q('[data-dash-role]').value = st.role; etiquettes();
      const neuf = pages[st.tab](); const vue = q('[data-dash-view]'); const vieux = [...vue.children];
      /* Une carte « keep » (les curseurs) reste en place : on peut la faire glisser pendant que le reste change */
      if (vieux.length === neuf.length && neuf.some((n, i) => n.dataset.keep && vieux[i].dataset.keep === n.dataset.keep)) neuf.forEach((n, i) => { if (n.dataset.keep && vieux[i].dataset.keep === n.dataset.keep) vieux[i].querySelectorAll('input').forEach((x) => x._sync()); else vieux[i].replaceWith(n); });
      else vue.replaceChildren(...neuf);
      /* Animation : on part de la valeur précédente */
      attente.forEach((a) => { if (a[1]) a[0].style.setProperty(a[1], (avant.get(a[3]) || 0) + '%'); });
      void vue.offsetWidth;
      attente.forEach(([n, prop, val, id, f]) => {
        if (prop) n.style.setProperty(prop, val.toFixed(2) + '%');
        else {
          const de = avant.has(id) && !calme.matches ? avant.get(id) : val; const t0 = performance.now(); n.textContent = f(de);
          if (de !== val) { const pas = (t) => { const x = Math.min(1, (t - t0) / 420); n.textContent = f(de + (val - de) * (1 - Math.pow(1 - x, 3))); if (x < 1 && n.isConnected) requestAnimationFrame(pas); else n.textContent = f(val); }; requestAnimationFrame(pas); }
        }
        avant.set(id, val);
      });
      relier();
      if (foc && !(root.contains(document.activeElement) && document.activeElement.dataset.k === foc)) { const x = root.querySelector('[data-k="' + CSS.escape(foc) + '"]'); if (x) { muet = true; x.focus({ preventScroll: true }); muet = false; } }
    }
    function act() {
      render();
      if (!used) { used = true; document.dispatchEvent(new CustomEvent('bmdata:demo-used')); }
    }
    const vider = () => { st.period = 'all'; st.month = null; st.act = null; st.dep = null; st.site = st.role; st.path = []; st.job = null; Object.assign(st.sim, sim0()); };
    const QUESTIONS = {
      etat() { st.tab = 'finance'; act(); },
      marge() { st.tab = 'marge'; suivre(); },
      embauche() { st.tab = 'treso'; st.sim.emb = 1; act(); },
      chantier() { st.tab = 'chantier'; act(); },
      gironde() { st.tab = 'finance'; if (st.role === 'nord') st.role = st.site = 'all'; st.dep = '33'; act(); },
      sud() { st.tab = 'finance'; st.role = st.site = 'sud'; act(); },
      equipe() { st.tab = 'rh'; if (st.role === 'all') st.site = 'sud'; act(); }
    };

    root.addEventListener('click', (e) => {
      const n = e.target.closest('[data-do]'); if (n && root.contains(n)) { if (n.dataset.k !== 'suite') tour++; n._do(); return; }
      const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
      if (d.dashTab) { tour++; st.tab = d.dashTab; act(); if (st.tab === 'marge' && !st.path.length) { st.path = [pages.pire.v]; act(); } }
      else if (d.period) { st.period = d.period; st.month = null; act(); }
      else if (d.site) { st.site = d.site; if (st.dep && st.site !== 'all' && agenceDe(st.dep) !== st.site) st.dep = null; st.path = []; act(); }
      else if (d.question) { tour++; vider(); QUESTIONS[d.question](); }
      else if (d.dashTheme !== undefined) { const on = root.dataset.theme !== 'dark'; root.dataset.theme = on ? 'dark' : 'light'; b.setAttribute('aria-pressed', String(on)); }
      else if (d.dashFull !== undefined) { if (document.fullscreenElement) document.exitFullscreen(); else root.requestFullscreen().catch(() => {}); }
    });
    root.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('path[data-do]')) { e.preventDefault(); e.target._do(); } });
    q('[data-dash-role]').addEventListener('change', (e) => { tour++; st.role = e.target.value; vider(); act(); });
    q('.dash__nav').addEventListener('keydown', (e) => {
      const s = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!s) return;
      const t = [...root.querySelectorAll('[data-dash-tab]')]; const n = t[(t.indexOf(document.activeElement) + s + t.length) % t.length]; n.focus(); n.click(); e.preventDefault();
    });
    /* Boutons « Essayer » placés ailleurs dans la page */
    document.querySelectorAll('[data-dash-go]').forEach((b) => b.addEventListener('click', () => {
      tour++; vider(); QUESTIONS[b.dataset.dashGo]();
      root.scrollIntoView({ behavior: calme.matches ? 'auto' : 'smooth', block: 'start' });
      q('[aria-selected=true]').focus({ preventScroll: true });
    }));
    const plein = q('[data-dash-full]');
    if (!root.requestFullscreen) plein.hidden = true;
    root.addEventListener('fullscreenchange', () => { const on = document.fullscreenElement === root; plein.setAttribute('aria-pressed', String(on)); relier(); });
    if (window.ResizeObserver) { let r; new ResizeObserver(() => { cancelAnimationFrame(r); r = requestAnimationFrame(relier); }).observe(root); }

    const hash = { '#finance': 'finance', '#rh': 'rh', '#chantier': 'chantier', '#comprendre': 'marge', '#prevoir': 'treso' }[location.hash];
    if (hash) st.tab = hash;
    render();
    root.classList.add('is-ready');
  }

  document.querySelectorAll('[data-dash]').forEach(init);
}());

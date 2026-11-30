/* =========================================================
   Vertex SME Scorecard — questionnaire engine (FR / EN)
   - 5 pillars × 4 questions, each answer scored 0–3
   - Saves progress in this browser (localStorage)
   - Optional: set SCORECARD_ENDPOINT to receive results
   ========================================================= */
(function () {
  'use strict';

  // Where finished results are sent (e.g. a Formspree form URL). Leave '' to keep results on the device only.
  var SCORECARD_ENDPOINT = '';
  var STORE = 'vx-scorecard-v1';

  var T = {
    en: {
      introTitle: 'Tell us about your business',
      introText: 'Takes about 15 minutes. Your answers are saved on this device as you go.',
      bizName: 'Business name', bizPh: 'e.g. Kin Agro SARL',
      city: 'City', sector: 'Sector', size: 'Number of employees',
      cities: ['Kinshasa', 'Lubumbashi', 'Goma', 'Matadi', 'Kisangani', 'Mbuji-Mayi', 'Other city in the DRC', 'Outside the DRC'],
      sectors: ['Agriculture & food', 'Trade & distribution', 'Manufacturing', 'Services', 'Technology', 'Construction', 'Transport & logistics', 'Health & education', 'Other'],
      sizes: ['Just me', '2–5', '6–20', '21–50', '51–200', 'More than 200'],
      consent: 'I agree that my answers may be anonymised and grouped with at least nine other businesses for Vertex benchmarks. (Optional)',
      outside: 'The Scorecard is open to SMEs based in the DRC for now. Please join the waitlist below — we’ll tell you when it opens in your country.',
      begin: 'Begin', next: 'Continue', back: '← Back', finish: 'See my results',
      step: 'Step', of: 'of', left: 'min left', required: 'Please answer every question to continue.',
      nameReq: 'Please enter your business name.',
      resumeTitle: 'Welcome back', resumeText: 'You have a Scorecard in progress.', resume: 'Continue where I left off', restart: 'Start again',
      resultFor: 'Scorecard report', overall: 'Overall score', of100: 'of 100',
      pillarScores: 'Pillar scores', swot: 'SWOT matrix', S: 'Strengths', W: 'Weaknesses', O: 'Opportunities', Tt: 'Threats',
      recs: 'Your three priority next steps', print: 'Download / print report', book: 'Book a free review call', retake: 'Retake the Scorecard',
      emailTitle: 'Get your report by email and a call from an analyst', emailPh: 'you@business.com', send: 'Send', sent: 'Thank you — a Vertex analyst will be in touch.',
      sending: 'Sending…', sendErr: 'Something went wrong. Please try again or email info@vertexgroup.africa.',
      bands: ['Getting started', 'Building', 'Growing', 'Ready to scale'],
      bandText: [
        'The basics are not yet in place. The steps below will make the biggest difference.',
        'Foundations exist, with clear gaps. Fixing your weakest pillar first will move your score fastest.',
        'A solid business with room to grow. Your next steps are about structure and finance.',
        'Strong across the board. You are ready for conversations with lenders, buyers and investors.'
      ],
      weakest: 'Priority pillar', strongest: 'Strongest pillar',
      date: 'Date', disclaimer: 'This self-assessment reflects your own answers. It is a starting point, not an audit.'
    },
    fr: {
      introTitle: 'Parlez-nous de votre entreprise',
      introText: 'Environ 15 minutes. Vos réponses sont enregistrées sur cet appareil au fur et à mesure.',
      bizName: 'Nom de l’entreprise', bizPh: 'ex. Kin Agro SARL',
      city: 'Ville', sector: 'Secteur', size: 'Nombre d’employés',
      cities: ['Kinshasa', 'Lubumbashi', 'Goma', 'Matadi', 'Kisangani', 'Mbuji-Mayi', 'Autre ville en RDC', 'Hors de la RDC'],
      sectors: ['Agriculture et agroalimentaire', 'Commerce et distribution', 'Industrie', 'Services', 'Technologie', 'Construction', 'Transport et logistique', 'Santé et éducation', 'Autre'],
      sizes: ['Moi seul(e)', '2 à 5', '6 à 20', '21 à 50', '51 à 200', 'Plus de 200'],
      consent: 'J’accepte que mes réponses soient anonymisées et regroupées avec au moins neuf autres entreprises pour les études Vertex. (Facultatif)',
      outside: 'Le Scorecard est ouvert aux PME basées en RDC pour le moment. Inscrivez-vous sur la liste d’attente ci-dessous — nous vous préviendrons dès son ouverture dans votre pays.',
      begin: 'Commencer', next: 'Continuer', back: '← Retour', finish: 'Voir mes résultats',
      step: 'Étape', of: 'sur', left: 'min restantes', required: 'Veuillez répondre à toutes les questions pour continuer.',
      nameReq: 'Veuillez indiquer le nom de votre entreprise.',
      resumeTitle: 'Bon retour', resumeText: 'Vous avez un Scorecard en cours.', resume: 'Reprendre là où je me suis arrêté', restart: 'Recommencer',
      resultFor: 'Rapport Scorecard', overall: 'Score global', of100: 'sur 100',
      pillarScores: 'Score par pilier', swot: 'Matrice SWOT', S: 'Forces', W: 'Faiblesses', O: 'Opportunités', Tt: 'Menaces',
      recs: 'Vos trois prochaines étapes prioritaires', print: 'Télécharger / imprimer le rapport', book: 'Réserver un appel gratuit', retake: 'Refaire le Scorecard',
      emailTitle: 'Recevez votre rapport par e-mail et l’appel d’un analyste', emailPh: 'vous@entreprise.cd', send: 'Envoyer', sent: 'Merci — un analyste Vertex vous contactera.',
      sending: 'Envoi…', sendErr: 'Une erreur est survenue. Réessayez ou écrivez à info@vertexgroup.africa.',
      bands: ['Démarrage', 'Consolidation', 'Croissance', 'Prête à changer d’échelle'],
      bandText: [
        'Les bases ne sont pas encore en place. Les étapes ci-dessous feront la plus grande différence.',
        'Des fondations existent, avec des lacunes claires. Renforcez d’abord votre pilier le plus faible.',
        'Une entreprise solide avec de la marge de progression. Vos prochaines étapes portent sur la structure et la finance.',
        'Solide sur tous les plans. Vous êtes prête pour échanger avec banques, acheteurs et investisseurs.'
      ],
      weakest: 'Pilier prioritaire', strongest: 'Pilier le plus fort',
      date: 'Date', disclaimer: 'Cette auto-évaluation reflète vos propres réponses. C’est un point de départ, pas un audit.'
    }
  };

  // Pillars: name, short name, description, measure tags, SWOT texts, questions [text, options(0..3), recommendation]
  var P = [
    {
      id: 'commercial',
      en: { name: 'Commercial & sales', short: 'Commercial', what: 'Who buys from you, how often, and how you reach new customers.', tags: ['Repeat customers', 'Sales channels', 'Sales records', 'Customer concentration'], O: 'Grow share with existing buyers and add new channels', T: 'Losing a key customer or channel' },
      fr: { name: 'Commercial et ventes', short: 'Commercial', what: 'Qui achète chez vous, à quelle fréquence, et comment vous trouvez de nouveaux clients.', tags: ['Clients fidèles', 'Canaux de vente', 'Suivi des ventes', 'Dépendance client'], O: 'Vendre davantage aux clients actuels et ouvrir de nouveaux canaux', T: 'Perte d’un client ou d’un canal clé' },
      q: [
        { en: ['How many of your customers bought from you more than once in the last 12 months?', ['Almost none', 'Fewer than half', 'About half', 'Most of them'], 'Keep a simple customer list and follow up with past buyers every month.'],
          fr: ['Combien de vos clients ont acheté plus d’une fois au cours des 12 derniers mois ?', ['Presque aucun', 'Moins de la moitié', 'Environ la moitié', 'La plupart'], 'Tenez une liste de clients et relancez vos anciens acheteurs chaque mois.'] },
        { en: ['How do you find new customers?', ['Only word of mouth', 'Occasional promotion', 'Regular channels (social media, resellers)', 'A planned sales approach with targets'], 'Choose one or two sales channels and set a monthly target for new customers.'],
          fr: ['Comment trouvez-vous de nouveaux clients ?', ['Uniquement le bouche-à-oreille', 'Promotion occasionnelle', 'Canaux réguliers (réseaux sociaux, revendeurs)', 'Une démarche commerciale planifiée avec objectifs'], 'Choisissez un ou deux canaux de vente et fixez un objectif mensuel de nouveaux clients.'] },
        { en: ['Do you keep a record of your sales?', ['No', 'Sometimes, in a notebook', 'Written records every day', 'Spreadsheet or software with monthly totals'], 'Record every sale daily and total your sales at the end of each month.'],
          fr: ['Enregistrez-vous vos ventes ?', ['Non', 'Parfois, dans un cahier', 'Chaque jour, par écrit', 'Tableur ou logiciel avec totaux mensuels'], 'Enregistrez chaque vente au quotidien et faites le total à la fin de chaque mois.'] },
        { en: ['What share of your sales comes from your largest customer?', ['More than half', '30–50%', '10–30%', 'Less than 10%'], 'Reduce reliance on your largest buyer by adding two or three mid-size customers.'],
          fr: ['Quelle part de vos ventes provient de votre plus gros client ?', ['Plus de la moitié', '30 à 50 %', '10 à 30 %', 'Moins de 10 %'], 'Réduisez la dépendance à votre plus gros client en gagnant deux ou trois clients moyens.'] }
      ]
    },
    {
      id: 'finance',
      en: { name: 'Financial health & credit readiness', short: 'Finance', what: 'Records, cash flow, and how ready you are to borrow or raise capital.', tags: ['Separate accounts', 'Profit tracking', 'Cash reserve', 'Credit history'], O: 'Access credit or investment on better terms', T: 'Cash shortfalls in slow months' },
      fr: { name: 'Santé financière et accès au crédit', short: 'Finance', what: 'Comptabilité, trésorerie et capacité à emprunter ou lever des fonds.', tags: ['Comptes séparés', 'Suivi du bénéfice', 'Réserve de trésorerie', 'Historique de crédit'], O: 'Accéder au crédit ou à l’investissement à de meilleures conditions', T: 'Manque de trésorerie pendant les mois creux' },
      q: [
        { en: ['Do you keep separate accounts for the business?', ['No, mixed with personal money', 'Partly — some costs are mixed', 'Yes, a separate mobile-money or bank account', 'Yes, a business bank account with monthly statements'], 'Open a separate business account and pay yourself a fixed amount each month.'],
          fr: ['Avez-vous des comptes séparés pour l’entreprise ?', ['Non, mélangés avec mon argent personnel', 'En partie — certaines dépenses sont mélangées', 'Oui, un compte mobile money ou bancaire séparé', 'Oui, un compte bancaire professionnel avec relevés mensuels'], 'Ouvrez un compte dédié à l’entreprise et versez-vous un montant fixe chaque mois.'] },
        { en: ['Do you know your monthly profit?', ['No idea', 'A rough estimate', 'Yes, calculated most months', 'Yes, with written financial statements'], 'Calculate your profit every month: total sales minus all costs.'],
          fr: ['Connaissez-vous votre bénéfice mensuel ?', ['Aucune idée', 'Une estimation approximative', 'Oui, calculé la plupart des mois', 'Oui, avec des états financiers écrits'], 'Calculez votre bénéfice chaque mois : total des ventes moins toutes les dépenses.'] },
        { en: ['If sales stopped, how many months of costs could you cover?', ['Less than one month', '1–2 months', '3–5 months', '6 months or more'], 'Build a cash reserve that covers at least three months of fixed costs.'],
          fr: ['Si les ventes s’arrêtaient, combien de mois de charges pourriez-vous couvrir ?', ['Moins d’un mois', '1 à 2 mois', '3 à 5 mois', '6 mois ou plus'], 'Constituez une réserve couvrant au moins trois mois de charges fixes.'] },
        { en: ['What is your experience with formal loans (bank or microfinance)?', ['Applied, but was refused', 'Never applied', 'Borrowed, with some late repayments', 'Borrowed and repaid on time'], 'Prepare 12 months of sales and cost records before approaching a lender — it is the first thing they ask for.'],
          fr: ['Quelle est votre expérience des prêts formels (banque ou microfinance) ?', ['J’ai demandé, mais refusé', 'Jamais demandé', 'Emprunté, avec quelques retards', 'Emprunté et remboursé à temps'], 'Préparez 12 mois de ventes et de dépenses avant de solliciter un prêteur — c’est la première chose demandée.'] }
      ]
    },
    {
      id: 'operations',
      en: { name: 'Supply chain & operations', short: 'Operations', what: 'Suppliers, stock, costs and the routines that keep the business running.', tags: ['Supplier base', 'Stock control', 'Written processes', 'Cost per product'], O: 'Lower costs and serve more customers with the same team', T: 'Supply disruptions and stock-outs' },
      fr: { name: 'Approvisionnement et opérations', short: 'Opérations', what: 'Fournisseurs, stocks, coûts et routines qui font tourner l’entreprise.', tags: ['Base fournisseurs', 'Gestion des stocks', 'Procédures écrites', 'Coût par produit'], O: 'Réduire les coûts et servir plus de clients avec la même équipe', T: 'Ruptures d’approvisionnement et de stock' },
      q: [
        { en: ['How many reliable suppliers do you have for your main input?', ['None I fully trust', 'One', 'Two', 'Three or more'], 'Qualify a second supplier for your main input so one failure does not stop you.'],
          fr: ['Combien de fournisseurs fiables avez-vous pour votre intrant principal ?', ['Aucun en qui j’ai pleine confiance', 'Un', 'Deux', 'Trois ou plus'], 'Trouvez un deuxième fournisseur pour votre intrant principal afin qu’une défaillance ne vous arrête pas.'] },
        { en: ['How often do you run out of stock of your main products?', ['Every week', 'Every month', 'A few times a year', 'Rarely or never'], 'Set a minimum stock level for your top products and reorder when you reach it.'],
          fr: ['À quelle fréquence êtes-vous en rupture de stock sur vos produits principaux ?', ['Chaque semaine', 'Chaque mois', 'Quelques fois par an', 'Rarement ou jamais'], 'Fixez un stock minimum pour vos produits phares et recommandez dès qu’il est atteint.'] },
        { en: ['Are your key tasks written down so someone else could do them?', ['No', 'Some, informally', 'Most key tasks', 'Yes, with clear roles'], 'Write simple step-by-step guides for your five most important tasks.'],
          fr: ['Vos tâches clés sont-elles écrites pour qu’une autre personne puisse les faire ?', ['Non', 'Quelques-unes, de manière informelle', 'La plupart des tâches clés', 'Oui, avec des rôles clairs'], 'Rédigez des fiches simples, étape par étape, pour vos cinq tâches les plus importantes.'] },
        { en: ['Do you know the full cost of each product or service you sell?', ['No', 'Roughly', 'For my main products', 'For everything I sell'], 'Work out the full cost of each main product so you can price with confidence.'],
          fr: ['Connaissez-vous le coût complet de chaque produit ou service vendu ?', ['Non', 'Approximativement', 'Pour mes produits principaux', 'Pour tout ce que je vends'], 'Calculez le coût complet de chaque produit principal pour fixer vos prix en confiance.'] }
      ]
    },
    {
      id: 'market',
      en: { name: 'Market positioning', short: 'Market', what: 'Your prices, competitors and what makes buyers choose you.', tags: ['Pricing', 'Value proposition', 'Market knowledge', 'Reach'], O: 'Enter new cities or sell through distributors', T: 'Price competition from new entrants or imports' },
      fr: { name: 'Positionnement sur le marché', short: 'Marché', what: 'Vos prix, vos concurrents et ce qui pousse les clients à vous choisir.', tags: ['Prix', 'Proposition de valeur', 'Connaissance du marché', 'Couverture'], O: 'Conquérir de nouvelles villes ou vendre via des distributeurs', T: 'Concurrence par les prix de nouveaux acteurs ou des importations' },
      q: [
        { en: ['How do your prices compare with your closest competitors?', ['I don’t know', 'Lower, to win customers', 'About the same', 'Higher, and customers accept it'], 'Check competitor prices every month and price on the value you offer, not only on cost.'],
          fr: ['Comment vos prix se comparent-ils à ceux de vos concurrents directs ?', ['Je ne sais pas', 'Plus bas, pour gagner des clients', 'À peu près pareils', 'Plus élevés, et les clients l’acceptent'], 'Relevez les prix des concurrents chaque mois et fixez vos prix selon la valeur offerte, pas seulement selon les coûts.'] },
        { en: ['Can you say in one sentence why customers choose you?', ['No', 'Not clearly', 'Yes', 'Yes — and customers say the same'], 'Ask ten customers why they buy from you, and use their words in your selling.'],
          fr: ['Pouvez-vous dire en une phrase pourquoi les clients vous choisissent ?', ['Non', 'Pas clairement', 'Oui', 'Oui — et les clients disent la même chose'], 'Demandez à dix clients pourquoi ils achètent chez vous et utilisez leurs mots pour vendre.'] },
        { en: ['How well do you know your market and your competitors?', ['Not at all', 'A little', 'Fairly well', 'Well, with figures'], 'Map your five main competitors and estimate the size of your local market.'],
          fr: ['Connaissez-vous bien votre marché et vos concurrents ?', ['Pas du tout', 'Un peu', 'Assez bien', 'Bien, chiffres à l’appui'], 'Listez vos cinq principaux concurrents et estimez la taille de votre marché local.'] },
        { en: ['Do you sell outside your city?', ['No', 'Planned, not yet', 'Occasionally', 'Regularly'], 'Test one new city or one distributor before investing in a full expansion.'],
          fr: ['Vendez-vous en dehors de votre ville ?', ['Non', 'C’est prévu', 'Occasionnellement', 'Régulièrement'], 'Testez une nouvelle ville ou un distributeur avant d’investir dans une expansion complète.'] }
      ]
    },
    {
      id: 'governance',
      en: { name: 'Governance', short: 'Governance', what: 'Registration, contracts, decision-making and planning.', tags: ['Registration & tax', 'Decision-making', 'Contracts', 'Planning'], O: 'Win larger contracts with formal buyers and public tenders', T: 'Penalties, disputes or blocked financing' },
      fr: { name: 'Gouvernance', short: 'Gouvernance', what: 'Enregistrement, contrats, prise de décision et planification.', tags: ['Enregistrement et fiscalité', 'Prise de décision', 'Contrats', 'Planification'], O: 'Remporter de plus gros contrats auprès d’acheteurs formels et d’appels d’offres', T: 'Pénalités, litiges ou financement bloqué' },
      q: [
        { en: ['Is your business registered (RCCM, national ID number)?', ['Not registered', 'Registration in progress', 'Registered', 'Registered, with taxes up to date'], 'Complete your RCCM registration and keep tax filings current — lenders and large buyers check both.'],
          fr: ['Votre entreprise est-elle enregistrée (RCCM, numéro d’identification nationale) ?', ['Non enregistrée', 'Enregistrement en cours', 'Enregistrée', 'Enregistrée, impôts à jour'], 'Finalisez votre enregistrement au RCCM et tenez vos déclarations fiscales à jour — prêteurs et grands acheteurs vérifient les deux.'] },
        { en: ['Who takes the key decisions?', ['Only me, nothing written', 'Me, with family input', 'A small team, informally', 'A team or board, with written notes'], 'Hold a short monthly management meeting and keep notes of key decisions.'],
          fr: ['Qui prend les décisions importantes ?', ['Moi seul(e), rien d’écrit', 'Moi, avec l’avis de la famille', 'Une petite équipe, de façon informelle', 'Une équipe ou un conseil, avec des comptes rendus'], 'Tenez une courte réunion de gestion mensuelle et notez les décisions clés.'] },
        { en: ['Do you have written contracts with your main clients and suppliers?', ['None', 'A few', 'Most of them', 'All key ones'], 'Put your agreements with your main clients and suppliers in writing.'],
          fr: ['Avez-vous des contrats écrits avec vos principaux clients et fournisseurs ?', ['Aucun', 'Quelques-uns', 'La plupart', 'Tous les principaux'], 'Mettez par écrit vos accords avec vos principaux clients et fournisseurs.'] },
        { en: ['Do you have a written plan for the next 12 months?', ['No', 'Only in my head', 'Written goals', 'A written plan with budget and targets'], 'Write a one-page 12-month plan with three goals and a simple budget.'],
          fr: ['Avez-vous un plan écrit pour les 12 prochains mois ?', ['Non', 'Seulement dans ma tête', 'Des objectifs écrits', 'Un plan écrit avec budget et objectifs'], 'Rédigez un plan d’une page sur 12 mois avec trois objectifs et un budget simple.'] }
      ]
    }
  ];

  // ---------- State ----------
  var lang = (function () { try { return localStorage.getItem('vx-lang') || 'fr'; } catch (e) { return 'fr'; } })();
  var state = load() || fresh();
  function fresh() { return { step: 0, profile: { name: '', city: 0, sector: 0, size: 1, consent: false }, answers: {}, done: false, started: false }; }
  function load() { try { return JSON.parse(localStorage.getItem(STORE)); } catch (e) { return null; } }
  function save() { try { localStorage.setItem(STORE, JSON.stringify(state)); } catch (e) {} }
  function t(k) { return T[lang][k]; }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  var app = document.getElementById('scApp');
  var resumeShown = false;

  // ---------- Scoring ----------
  function pillarScore(i) {
    var s = 0;
    for (var q = 0; q < 4; q++) s += (state.answers[i + '-' + q] || 0);
    return Math.round((s / 12) * 100);
  }
  function scores() { return P.map(function (_, i) { return pillarScore(i); }); }
  function overall(sc) { return Math.round(sc.reduce(function (a, b) { return a + b; }, 0) / sc.length); }
  function band(o) { return o < 40 ? 0 : o < 60 ? 1 : o < 80 ? 2 : 3; }

  // ---------- Render ----------
  function render() {
    if (!app) return;
    if (!resumeShown && state.started && !state.done && state.step > 0) { resumeShown = true; return renderResume(); }
    resumeShown = true;
    if (state.done) return renderResult();
    if (state.step === 0) return renderIntro();
    return renderStep(state.step - 1);
  }

  function bar(stepIdx) {
    var html = '<div class="app__bar"><span>' + esc(t('resultFor')) + ' · Vertex</span><div class="lang" role="group" aria-label="Language">' +
      '<button type="button" data-l="fr" aria-pressed="' + (lang === 'fr') + '">FR</button><button type="button" data-l="en" aria-pressed="' + (lang === 'en') + '">EN</button></div></div>';
    return html;
  }

  function renderResume() {
    app.innerHTML = bar() + '<div class="app__body stack gap-20"><p class="eyebrow">' + esc(t('resumeTitle')) + '</p><h3 class="title title--sm">' + esc(state.profile.name || '') + '</h3><p class="muted">' + esc(t('resumeText')) + '</p>' +
      '<div class="row"><button class="btn btn--primary" type="button" id="scResume">' + esc(t('resume')) + ' →</button><button class="btn btn--ghost" type="button" id="scRestart">' + esc(t('restart')) + '</button></div></div>';
    wireLang();
    on('scResume', function () { render(); });
    on('scRestart', function () { state = fresh(); save(); render(); });
  }

  function opts(list, sel) { return list.map(function (o, i) { return '<option value="' + i + '"' + (i === sel ? ' selected' : '') + '>' + esc(o) + '</option>'; }).join(''); }

  function renderIntro() {
    var p = state.profile;
    app.innerHTML = bar() +
      '<div class="app__body"><div class="app__progress" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>' +
      '<div class="app__meta"><span>' + esc(t('introText')) + '</span><span>≈ 15 min</span></div>' +
      '<h3 class="serif" style="font-size:clamp(28px,3vw,40px);line-height:1.1;margin-bottom:24px">' + esc(t('introTitle')) + '</h3>' +
      '<div class="app__intro-grid">' +
      '<div class="field" style="grid-column:1/-1"><label class="label" for="scName">' + esc(t('bizName')) + '</label><input class="input" id="scName" type="text" autocomplete="organization" placeholder="' + esc(t('bizPh')) + '" value="' + esc(p.name) + '"></div>' +
      '<div class="field"><label class="label" for="scCity">' + esc(t('city')) + '</label><select class="select" id="scCity">' + opts(t('cities'), p.city) + '</select></div>' +
      '<div class="field"><label class="label" for="scSector">' + esc(t('sector')) + '</label><select class="select" id="scSector">' + opts(t('sectors'), p.sector) + '</select></div>' +
      '<div class="field"><label class="label" for="scSize">' + esc(t('size')) + '</label><select class="select" id="scSize">' + opts(t('sizes'), p.size) + '</select></div>' +
      '</div>' +
      '<label class="check" style="margin-top:20px"><input type="checkbox" id="scConsent"' + (p.consent ? ' checked' : '') + '> <span>' + esc(t('consent')) + '</span></label>' +
      '<p class="app__err" id="scErr" role="alert"></p>' +
      '<div class="app__nav"><span></span><button class="btn btn--primary" type="button" id="scBegin">' + esc(t('begin')) + ' →</button></div></div>';
    wireLang();
    on('scBegin', function () {
      var name = document.getElementById('scName').value.trim();
      var city = +document.getElementById('scCity').value;
      state.profile = { name: name, city: city, sector: +document.getElementById('scSector').value, size: +document.getElementById('scSize').value, consent: document.getElementById('scConsent').checked };
      save();
      if (!name) { document.getElementById('scErr').textContent = t('nameReq'); document.getElementById('scName').focus(); return; }
      if (city === t('cities').length - 1) { document.getElementById('scErr').textContent = t('outside'); return; }
      state.started = true; state.step = 1; save(); render(); scrollTop();
    });
  }

  function renderStep(pi) {
    var pl = P[pi], L = pl[lang];
    var prog = '';
    for (var i = 0; i < 5; i++) prog += '<i class="' + (i < pi ? 'done' : i === pi ? 'now' : '') + '"></i>';
    var qs = pl.q.map(function (q, qi) {
      var Q = q[lang], key = pi + '-' + qi, cur = state.answers[key];
      var o = Q[1].map(function (txt, oi) {
        return '<label class="opt"><input type="radio" name="q' + key + '" value="' + oi + '"' + (cur === oi ? ' checked' : '') + '> <span>' + esc(txt) + '</span></label>';
      }).join('');
      return '<fieldset class="q"><legend><span class="num">' + (pi * 4 + qi + 1 < 10 ? '0' : '') + (pi * 4 + qi + 1) + ' / 20</span>' + esc(Q[0]) + '</legend><div class="opts">' + o + '</div></fieldset>';
    }).join('');
    var mins = (5 - pi) * 3;
    app.innerHTML = bar() +
      '<div class="app__body"><div class="app__progress" aria-hidden="true">' + prog + '</div>' +
      '<div class="app__meta"><span>' + esc(t('step')) + ' ' + (pi + 1) + ' ' + esc(t('of')) + ' 5 · ' + esc(L.name) + '</span><span>≈ ' + mins + ' ' + esc(t('left')) + '</span></div>' +
      '<p class="muted small" style="margin-bottom:24px">' + esc(L.what) + '</p>' + qs +
      '<p class="app__err" id="scErr" role="alert"></p>' +
      '<div class="app__nav"><button class="app__back" type="button" id="scBack">' + esc(t('back')) + '</button>' +
      '<button class="btn btn--primary" type="button" id="scNext">' + esc(pi === 4 ? t('finish') : t('next')) + ' →</button></div></div>';
    wireLang();
    app.querySelectorAll('input[type=radio]').forEach(function (r) {
      r.addEventListener('change', function () { state.answers[r.name.slice(1)] = +r.value; save(); });
    });
    on('scBack', function () { state.step--; save(); render(); scrollTop(); });
    on('scNext', function () {
      for (var qi = 0; qi < 4; qi++) if (state.answers[pi + '-' + qi] === undefined) { document.getElementById('scErr').textContent = t('required'); return; }
      if (pi === 4) { state.done = true; save(); submit(); } else { state.step++; save(); }
      render(); scrollTop();
    });
  }

  function radarSVG(sc) {
    var c = 160, R = 110, n = 5, pts = [], rings = '', axes = '', labels = '', dots = '';
    function pt(i, r) { var a = (-90 + i * 72) * Math.PI / 180; return [c + r * Math.cos(a), c + r * Math.sin(a)]; }
    [1, 0.66, 0.33].forEach(function (k) {
      var p = []; for (var i = 0; i < n; i++) p.push(pt(i, R * k).map(function (v) { return v.toFixed(1); }).join(','));
      rings += '<polygon points="' + p.join(' ') + '" fill="none" stroke="' + (k === 1 ? '#333' : '#262626') + '"/>';
    });
    for (var i = 0; i < n; i++) {
      var e = pt(i, R), l = pt(i, R + 22), d = pt(i, R * sc[i] / 100);
      axes += '<line x1="' + c + '" y1="' + c + '" x2="' + e[0].toFixed(1) + '" y2="' + e[1].toFixed(1) + '" stroke="#262626"/>';
      labels += '<text x="' + l[0].toFixed(1) + '" y="' + (l[1] + 4).toFixed(1) + '" text-anchor="middle">' + esc(P[i][lang].short) + ' · ' + sc[i] + '</text>';
      pts.push(d[0].toFixed(1) + ',' + d[1].toFixed(1));
      dots += '<circle cx="' + d[0].toFixed(1) + '" cy="' + d[1].toFixed(1) + '" r="4" fill="#04AEEF"/>';
    }
    return '<svg class="radar" viewBox="-50 -6 420 336" role="img" aria-label="' + esc(t('pillarScores')) + '" style="width:100%;max-width:440px;height:auto;margin:0 auto">' + rings + axes +
      '<polygon points="' + pts.join(' ') + '" fill="rgba(4,174,239,0.18)" stroke="#04AEEF" stroke-width="2" stroke-linejoin="round"/>' + dots + labels + '</svg>';
  }

  function renderResult() {
    var sc = scores(), o = overall(sc), b = band(o);
    var order = sc.map(function (s, i) { return i; }).sort(function (a, z) { return sc[a] - sc[z]; });
    var weak = order[0], strong = order[order.length - 1];
    var S = order.slice().reverse().filter(function (i) { return sc[i] >= 60; }).slice(0, 2);
    if (!S.length) S = [strong];
    var W = order.filter(function (i) { return sc[i] < 60 && S.indexOf(i) === -1; }).slice(0, 2);
    if (!W.length) W = [weak];
    // Recommendations: lowest-scoring answers, weakest pillars first
    var cands = [];
    P.forEach(function (pl, pi) { pl.q.forEach(function (q, qi) { var a = state.answers[pi + '-' + qi]; if (a !== undefined && a < 3) cands.push({ a: a, p: sc[pi], txt: q[lang][2] }); }); });
    cands.sort(function (x, y) { return x.a - y.a || x.p - y.p; });
    var recs = cands.slice(0, 3).map(function (c) { return c.txt; });
    if (!recs.length) recs = [P[weak].q[3][lang][2], P[1].q[3][lang][2], P[3].q[2][lang][2]];

    var circ = 2 * Math.PI * 60, off = circ * (1 - o / 100);
    var bars = sc.map(function (s, i) {
      var col = i === weak ? 'var(--amber)' : (i === strong ? 'var(--sky)' : 'var(--blue)');
      return '<div class="bar-row" style="grid-template-columns:minmax(0,150px) 1fr 32px"><span class="muted">' + esc(P[i][lang].short) + '</span><div class="bar-track"><div class="bar-fill" data-w="' + s + '" style="width:0;background:' + col + '"></div></div><span' + (i === weak ? ' class="text-amber"' : '') + '>' + s + '</span></div>';
    }).join('');
    var li = function (arr, fn) { return '<ul>' + arr.map(function (i) { return '<li>' + esc(fn(i)) + '</li>'; }).join('') + '</ul>'; };
    var prof = state.profile;
    var today = new Date().toLocaleDateString(lang === 'fr' ? 'fr-FR' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' });

    app.innerHTML = bar() +
      '<div class="app__body">' +
      '<div class="result-head"><div class="stack gap-8"><span class="label">' + esc(t('resultFor')) + ' · ' + esc(t('date')) + ' ' + esc(today) + '</span>' +
      '<h3 class="serif" style="font-size:clamp(32px,4vw,52px);line-height:1">' + esc(prof.name) + '</h3>' +
      '<span class="small muted">' + esc(t('cities')[prof.city]) + ' · ' + esc(t('sectors')[prof.sector]) + ' · ' + esc(t('sizes')[prof.size]) + '</span></div>' +
      '<div class="report__score" style="grid-template-columns:140px auto"><div class="ring"><svg viewBox="0 0 140 140" aria-hidden="true"><circle cx="70" cy="70" r="60" fill="none" stroke="#1F1F1F" stroke-width="10"/><circle id="resRing" cx="70" cy="70" r="60" fill="none" stroke="#04AEEF" stroke-width="10" stroke-linecap="round" stroke-dasharray="' + circ.toFixed(1) + '" stroke-dashoffset="' + circ.toFixed(1) + '" data-off="' + off.toFixed(1) + '" style="filter:drop-shadow(0 0 8px rgba(4,174,239,.6))"/></svg><div class="ring__val"><b>' + o + '</b><small>' + esc(t('of100')) + '</small></div></div>' +
      '<div class="stack gap-8" style="max-width:300px"><span class="label">' + esc(t('overall')) + '</span><span class="band" style="align-self:flex-start"><i style="width:8px;height:8px;border-radius:50%;background:var(--sky)"></i>' + esc(t('bands')[b]) + '</span><span class="small muted">' + esc(t('bandText')[b]) + '</span></div></div></div>' +
      '<div class="result-grid">' +
      '<div class="stack gap-16"><span class="label">' + esc(t('pillarScores')) + '</span>' + radarSVG(sc) + '<div class="stack gap-12">' + bars + '</div>' +
      '<div class="row xs" style="gap:16px;color:var(--muted-2)"><span><span class="text-sky">●</span> ' + esc(t('strongest')) + ': ' + esc(P[strong][lang].short) + '</span><span><span class="text-amber">●</span> ' + esc(t('weakest')) + ': ' + esc(P[weak][lang].short) + '</span></div></div>' +
      '<div class="stack gap-24"><div class="stack gap-12"><span class="label">' + esc(t('swot')) + '</span><div class="swot">' +
      '<div><b class="text-sky">' + esc(t('S')) + '</b>' + li(S, function (i) { return P[i][lang].name + ' — ' + sc[i] + '/100'; }) + '</div>' +
      '<div><b class="text-amber">' + esc(t('W')) + '</b>' + li(W, function (i) { return P[i][lang].name + ' — ' + sc[i] + '/100'; }) + '</div>' +
      '<div><b class="text-sky">' + esc(t('O')) + '</b>' + li(S, function (i) { return P[i][lang].O; }) + '</div>' +
      '<div><b class="text-amber">' + esc(t('Tt')) + '</b>' + li(W, function (i) { return P[i][lang].T; }) + '</div></div></div>' +
      '<div class="stack gap-12"><span class="label">' + esc(t('recs')) + '</span><ol class="recs">' + recs.map(function (r) { return '<li>' + esc(r) + '</li>'; }).join('') + '</ol></div></div>' +
      '</div>' +
      '<p class="xs" style="color:var(--muted-2);margin-top:24px">' + esc(t('disclaimer')) + '</p>' +
      '<div class="app__nav no-print" style="margin-top:24px"><div class="row"><button class="btn btn--primary" type="button" id="scPrint">' + esc(t('print')) + '</button><a class="btn btn--ghost" href="about.html#contact">' + esc(t('book')) + '</a></div><button class="app__back" type="button" id="scRetake">' + esc(t('retake')) + '</button></div>' +
      '<form class="stack gap-12 no-print" id="scEmail" style="margin-top:28px;border-top:1px solid var(--line);padding-top:24px"><label class="label" for="scEm">' + esc(t('emailTitle')) + '</label>' +
      '<div class="row" style="gap:10px"><input class="input input--round" id="scEm" type="email" required placeholder="' + esc(t('emailPh')) + '" style="flex:1 1 240px;width:auto"><button class="btn btn--light" type="submit">' + esc(t('send')) + '</button></div><p class="form-success" id="scSent" role="status">' + esc(t('sent')) + '</p></form>' +
      '</div>';
    wireLang();
    requestAnimationFrame(function () {
      setTimeout(function () {
        var r = document.getElementById('resRing'); if (r) r.style.strokeDashoffset = r.dataset.off;
        app.querySelectorAll('.bar-fill[data-w]').forEach(function (el) { el.style.width = el.dataset.w + '%'; });
      }, 60);
    });
    on('scPrint', function () { window.print(); });
    on('scRetake', function () { state = fresh(); save(); render(); scrollTop(); });
    var f = document.getElementById('scEmail');
    if (f) f.addEventListener('submit', function (e) {
      e.preventDefault();
      var email = document.getElementById('scEm').value;
      var sent = document.getElementById('scSent');
      var btn = f.querySelector('[type=submit]');
      submit(email);
      sent.classList.remove('is-visible');
      if (btn) { btn.disabled = true; btn.textContent = t('sending'); }
      requestReport(email).then(function () { sent.textContent = t('sent'); }, function () { sent.textContent = t('sendErr'); })
        .then(function () {
          sent.classList.add('is-visible');
          if (btn) { btn.disabled = false; btn.textContent = t('send'); }
        });
    });
  }

  // ---------- Report request: sent to the Vertex API, lands in the dashboard as a lead ----------
  // Only sent when the business asks for its report and an analyst call by entering an email.
  var API_BASE = window.VERTEX_API_BASE || 'https://vertex-africa-api.onrender.com';
  function requestReport(email) {
    var sc = scores(), o = overall(sc), p = state.profile;
    var lines = [
      'SME Scorecard: ' + o + '/100 (' + T.en.bands[band(o)] + '). Report and analyst call requested.',
      'Business: ' + p.name,
      'City: ' + T.en.cities[p.city],
      'Sector: ' + T.en.sectors[p.sector],
      'Employees: ' + T.en.sizes[p.size]
    ];
    P.forEach(function (pl, i) { lines.push(pl.en.name + ': ' + sc[i] + '/100'); });
    lines.push('Benchmark consent: ' + (p.consent ? 'yes' : 'no'));
    if (p.consent) lines.push('Answers (pillar-question = points 0-3): ' + Object.keys(state.answers).sort().map(function (k) { return k + '=' + state.answers[k]; }).join(', '));
    return fetch(API_BASE + '/api/leads/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ name: p.name || email, email: email, company: p.name, country: 'DRC', service: 'SME Scorecard', message: lines.join('\n'), language: lang })
    }).then(function (res) { if (!res.ok) throw new Error('HTTP ' + res.status); });
  }

  // ---------- Submit (optional endpoint) ----------
  function submit(email) {
    if (!SCORECARD_ENDPOINT) return;
    var sc = scores();
    var payload = { _subject: 'Scorecard — ' + state.profile.name, business: state.profile.name, city: T.en.cities[state.profile.city], sector: T.en.sectors[state.profile.sector], employees: T.en.sizes[state.profile.size], consent_benchmark: state.profile.consent ? 'yes' : 'no', language: lang, overall: overall(sc), email: email || '' };
    P.forEach(function (pl, i) { payload['score_' + pl.id] = sc[i]; });
    if (state.profile.consent) Object.keys(state.answers).forEach(function (k) { payload['q' + k] = state.answers[k]; });
    try { fetch(SCORECARD_ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(payload) }); } catch (e) {}
  }

  // ---------- Helpers ----------
  function on(id, fn) { var el = document.getElementById(id); if (el) el.addEventListener('click', fn); }
  function scrollTop() { var s = document.getElementById('start'); if (s) s.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
  function setLang(l) {
    lang = l; try { localStorage.setItem('vx-lang', l); } catch (e) {}
    document.querySelectorAll('.site-header .lang button').forEach(function (x) { x.setAttribute('aria-pressed', x.dataset.lang === l ? 'true' : 'false'); });
    render(); renderPillars();
  }
  function wireLang() { app.querySelectorAll('[data-l]').forEach(function (b) { b.addEventListener('click', function () { setLang(b.dataset.l); }); }); }
  document.addEventListener('vx:lang', function (e) { if (e.detail !== lang) { lang = e.detail; render(); renderPillars(); } });
  document.querySelectorAll('[data-start-lang]').forEach(function (a) { a.addEventListener('click', function () { setLang(a.dataset.startLang); }); });

  // ---------- Pillar explorer (marketing section) ----------
  var curP = 0;
  function renderPillars() {
    var tabs = document.getElementById('pillarTabs'), panel = document.getElementById('pillarPanel');
    if (!tabs || !panel) return;
    tabs.innerHTML = P.map(function (pl, i) {
      return '<button class="pillar-tab" type="button" role="tab" id="pt' + i + '" aria-controls="pillarPanel" aria-selected="' + (i === curP) + '" tabindex="' + (i === curP ? 0 : -1) + '"><span class="num">0' + (i + 1) + '</span><span>' + esc(pl.en.name) + '</span><span class="arr" aria-hidden="true">→</span></button>';
    }).join('');
    var L = P[curP].en;
    panel.setAttribute('aria-labelledby', 'pt' + curP);
    panel.innerHTML = '<p class="label text-sky">' + 'Pillar' + ' 0' + (curP + 1) + ' / 05</p>' +
      '<h3 class="serif" style="font-size:clamp(32px,3.4vw,44px);line-height:1">' + esc(L.name) + '</h3><p style="color:var(--soft)">' + esc(L.what) + '</p>' +
      '<div class="measure">' + L.tags.map(function (x) { return '<span>' + esc(x) + '</span>'; }).join('') + '</div>' +
      '<div style="border-top:1px solid var(--line);padding-top:20px"><p class="label" style="margin-bottom:8px">' + 'A question you might see' + '</p><p class="pillar-panel__q">“' + esc(P[curP].q[0].en[0]) + '”</p></div>';
    tabs.querySelectorAll('.pillar-tab').forEach(function (b, i) {
      b.addEventListener('click', function () { curP = i; renderPillars(); document.getElementById('pt' + i).focus(); });
      b.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); curP = (i + (e.key === 'ArrowDown' ? 1 : 4)) % 5; renderPillars(); document.getElementById('pt' + curP).focus(); }
      });
    });
  }

  // ---------- Hero animation ----------
  function animateHero() {
    var r = document.getElementById('heroRing'); if (r) r.style.strokeDashoffset = String(377 * (1 - 0.64));
    document.querySelectorAll('.hero-bar').forEach(function (el) { el.style.width = el.dataset.w + '%'; });
  }

  renderPillars();
  render();
  setTimeout(animateHero, 300);
})();

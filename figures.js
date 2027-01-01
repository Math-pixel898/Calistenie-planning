/* =====================================================================
   FIGURES.JS — l'onglet « Figures » (apprendre une figure, étape par étape)
   ---------------------------------------------------------------------
   Le contenu (figures, étapes, astuces) est dans figures-programme.js,
   les dessins dans figures-dessins.js. Ici, seulement le fonctionnement.

   Tes essais sont rangés à part :  donnees.figures.poirier
     { journal: [ { date: "2026-12-29", etape: "monter",
                    valeurs: [15, 20, null] } ],
       validees: { pike: true },             // validé (ou retiré) à la main
       niveau: { poignets: true } }          // cases cochées de « ai-je le niveau ? »
   Ça ne touche PAS à ton journal d'exercices ni à ta progression.

   (Ce fichier utilise les outils de app.js : il est chargé avant lui,
   mais ses fonctions ne s'exécutent qu'une fois toute l'app chargée.)
   ===================================================================== */

/* ---------- Les règles ---------- */

// Lecture seule : ne crée rien dans les données tant qu'on n'a rien noté
const etatFigure = idFig => donnees.figures?.[idFig] || { journal: [] };

// Pour écrire : crée la case de la figure si elle n'existe pas encore
function figureModifiable(idFig) {
  if (!donnees.figures) donnees.figures = {};
  if (!donnees.figures[idFig]) donnees.figures[idFig] = { journal: [] };
  return donnees.figures[idFig];
}

// Objectif atteint ? Il faut "series" valeurs au moins égales à "objectif"
function etapeReussie(etape, valeurs) {
  return (valeurs || []).filter(v => v !== null && v >= etape.objectif).length >= etape.series;
}

const essaisEtape = (idFig, idEtape) => etatFigure(idFig).journal.filter(e => e.etape === idEtape)
  .sort((a, b) => a.date.localeCompare(b.date));

const essaiDuJour = (idFig, idEtape) => essaisEtape(idFig, idEtape).find(e => e.date === aujourdhuiISO());

function recordEtape(idFig, idEtape) {
  const tout = essaisEtape(idFig, idEtape).flatMap(e => e.valeurs).filter(v => v !== null);
  return tout.length ? Math.max(...tout) : null;
}

// Une seule ligne par étape et par jour : enregistrer à nouveau la remplace.
// Des cases toutes vides = on efface la ligne du jour.
function enregistrerFigure(idFig, idEtape, valeurs) {
  const f = figureModifiable(idFig);
  const jour = aujourdhuiISO();
  const i = f.journal.findIndex(e => e.date === jour && e.etape === idEtape);
  const vide = valeurs.every(v => v === null);
  const essai = { date: jour, etape: idEtape, valeurs };
  if (i >= 0) {
    if (vide) f.journal.splice(i, 1); else f.journal[i] = essai;
  } else if (!vide) f.journal.push(essai);
  // Objectif réussi : une validation retirée avant redevient possible
  const etape = PROGRAMME.figures[idFig].etapes.find(e => e.id === idEtape);
  if (f.validees?.[idEtape] === false && etapeReussie(etape, valeurs)) delete f.validees[idEtape];
  sauverDonnees();
  return vide ? null : essai;
}

// « Est-ce que j'ai le niveau ? » : une condition est cochée à la main, ou
// toute seule quand c'est une autre figure de l'app et qu'elle est réussie
const conditionAuto = cond => !!cond.figure && figureReussie(cond.figure);
const conditionCochee = (idFig, cond) => conditionAuto(cond) || !!etatFigure(idFig).niveau?.[cond.id];

function cocherCondition(idFig, idCond, oui) {
  const f = figureModifiable(idFig);
  if (!f.niveau) f.niveau = {};
  if (oui) f.niveau[idCond] = true; else delete f.niveau[idCond];
  sauverDonnees();
}

// Une étape est validée quand son objectif a été réussi au moins une fois
// (ou quand tu l'as validée / retirée toi-même avec le bouton)
function etapeValidee(idFig, etape) {
  if (etape.type === "niveau") return etape.conditions.every(c => conditionCochee(idFig, c));
  const choix = etatFigure(idFig).validees?.[etape.id];
  if (choix !== undefined) return choix;
  return essaisEtape(idFig, etape.id).some(e => etapeReussie(etape, e.valeurs));
}

function validerEtape(idFig, idEtape, oui) {
  const f = figureModifiable(idFig);
  if (!f.validees) f.validees = {};
  f.validees[idEtape] = oui;
  sauverDonnees();
}

const nbValidees = idFig => PROGRAMME.figures[idFig].etapes.filter(e => etapeValidee(idFig, e)).length;
// La première étape pas encore validée (celle qu'on met en évidence)
const prochaineEtape = idFig => PROGRAMME.figures[idFig].etapes.find(e => !etapeValidee(idFig, e)) || null;
// La figure est réussie quand la dernière étape est validée
const figureReussie = idFig => etapeValidee(idFig, PROGRAMME.figures[idFig].etapes.at(-1));

// Commencée = au moins un essai noté, une étape validée ou une case cochée
function figureCommencee(idFig) {
  const f = etatFigure(idFig);
  return f.journal.length > 0 || [f.validees, f.niveau].some(o => Object.values(o || {}).some(Boolean));
}

function texteObjectifEtape(etape) {
  if (etape.type === "niveau") return `${etape.conditions.length} choses à vérifier`;
  if (etape.type === "reps") return `${etape.objectif} ${etape.mesure}`;
  const cote = etape.cote ? ` par ${etape.cote}` : "";
  return `${etape.series} tenue${etape.series > 1 ? "s" : ""} de ${etape.objectif} s${cote}`;
}

const texteValeurs = (etape, valeurs) =>
  valeurs.filter(v => v !== null).join(" · ") + (etape.type === "temps" ? " s" : "");

const aDesEssaisFigures = () => Object.values(donnees.figures || {}).some(f => f.journal?.length);

/* ---------- Le chrono (pour les tenues) ----------
   15 s pour se placer, puis le compte à rebours. La tenue est notée toute
   seule. Si tu redescends avant, appuie sur « Je suis redescendu » (ou
   « Passer ») : c'est le temps réellement tenu qui est noté. */
const PLACEMENT_SECONDES = 15;
let chronoFigure = null; // { idFig, idEtape, debut, suite }

const chronoFigureActif = () => !!chronoFigure && minuteur.ensuite === chronoFigure.suite
  && (minuteur.fin !== null || minuteur.restant !== null);

function lancerChronoFigure(idFig, etape) {
  chronoEnCours = null; // arrête proprement le chrono d'un exercice, s'il tournait
  chronoFigure = { idFig, idEtape: etape.id, debut: null };
  const tenir = () => {
    chronoFigure.debut = Date.now();
    chronoFigure.suite = () => finirTenue();
    preparerMinuteur({ titre: "Tiens !", secondes: etape.objectif, genre: "travail", lancer: true, ensuite: chronoFigure.suite });
    rafraichirFigure(idFig);
  };
  chronoFigure.suite = tenir;
  preparerMinuteur({ titre: "Place-toi", secondes: PLACEMENT_SECONDES, genre: "prep", lancer: true, ensuite: tenir });
  rafraichirFigure(idFig);
}

// Secondes réellement tenues (le temps passé en pause ne compte pas)
function secondesTenues() {
  const ms = minuteur.ecoule + (minuteur.depart ? Date.now() - minuteur.depart : 0);
  return Math.max(0, Math.floor(ms / 1000));
}

// Fin de la tenue : au bout du compte à rebours, ou avec « Passer » / « Je suis redescendu »
function finirTenue() {
  if (!chronoFigure || chronoFigure.debut === null) return;
  const { idFig, idEtape } = chronoFigure;
  const etape = PROGRAMME.figures[idFig].etapes.find(e => e.id === idEtape);
  const tenu = secondesTenues();
  chronoFigure = null;
  fermerMinuteur();
  if (tenu > 0) noterTenue(idFig, etape, tenu);
  rafraichirFigure(idFig);
}

// Range une tenue dans la première case libre du jour (sinon remplace la moins bonne)
function noterTenue(idFig, etape, secondes) {
  const valeurs = [...(essaiDuJour(idFig, etape.id)?.valeurs || Array(etape.series).fill(null))];
  let i = valeurs.indexOf(null);
  if (i < 0) {
    i = valeurs.indexOf(Math.min(...valeurs));
    if (valeurs[i] >= secondes) { toast(`${secondes} s : tes essais du jour sont déjà meilleurs.`); return; }
  }
  valeurs[i] = secondes;
  const dejaValidee = etapeValidee(idFig, etape);
  enregistrerFigure(idFig, etape.id, valeurs);
  toast(!dejaValidee && etapeValidee(idFig, etape) ? "✅ Étape validée !"
    : `Noté : ${secondes} s (essai ${i + 1}). Tu peux corriger le chiffre.`);
}

// Réaffiche la page de la figure (liste ou étape) seulement si on est dessus
function rafraichirFigure(idFig) {
  if (location.hash.startsWith("#/figure/" + idFig)) afficher({ garderDefilement: true });
}

/* ---------- Les pages ---------- */

function barreProgres(idFig) {
  const fig = PROGRAMME.figures[idFig];
  const suivante = prochaineEtape(idFig);
  return `<div class="progres" role="img" aria-label="${nbValidees(idFig)} étapes validées sur ${fig.etapes.length}">
      ${fig.etapes.map(e => `<span class="${etapeValidee(idFig, e) ? "acquis" : e === suivante ? "courant" : ""}"></span>`).join("")}
    </div>`;
}

const texteProgres = idFig => figureReussie(idFig) ? "Figure réussie 🎉"
  : `${nbValidees(idFig)} étape${nbValidees(idFig) > 1 ? "s" : ""} validée${nbValidees(idFig) > 1 ? "s" : ""} sur ${PROGRAMME.figures[idFig].etapes.length}`;

// Le niveau de difficulté : 1 à 4 barres (lisible même sans les couleurs)
function jaugeNiveau(niveau) {
  const n = Object.keys(NIVEAUX_FIGURES).indexOf(niveau) + 1;
  return `<span class="jauge" aria-hidden="true">${[1, 2, 3, 4].map(i => `<i class="${i <= n ? "plein" : ""}"></i>`).join("")}</span>`;
}

// Le dessin d'une figure = celui de sa dernière étape illustrée (ou « dessin » s'il est précisé)
const dessinFigure = fig => fig.dessin || fig.etapes.filter(e => e.illustration).at(-1).illustration;

// Petite image fixe : la pose la plus parlante du mouvement
function vignette(nom) {
  const spec = ILLUSTRATIONS[nom];
  const k = spec.vedette ?? spec.poses.length - 1;
  return `<svg class="illustration" viewBox="${cadreDessin(spec, k).join(" ")}" aria-hidden="true">
      ${dessinDecor(spec)}<g class="bonhomme">${dessinBonhomme(spec, normaliserPose(spec.poses[k]))}</g></svg>`;
}

// Dessin animé, cadré tout seul sur le mouvement
function dessinAnime(nom, legende) {
  const spec = ILLUSTRATIONS[nom];
  const cadre = nom.startsWith("f-") ? cadreDessin(spec).join(" ") : `0 0 200 ${spec.hauteur || 125}`;
  return `<svg class="illustration figure-dessin" viewBox="${cadre}" data-illustration="${nom}" role="img" aria-label="Animation : ${esc(legende)}">
      ${dessinDecor(spec)}<g class="bonhomme">${dessinBonhomme(spec, poseA(spec, 0))}</g></svg>`;
}

/* ----- La liste des figures, triée par difficulté ----- */
let filtreFigures = "tout";  // "tout", "facile", "moyen", "dur" ou "tres-dur"
let filtreType = null;       // null (les deux), "equilibre" ou "force"
let defilementFigures = 0;   // pour revenir au même endroit de la liste

// Le repère « Équilibre » ou « Force »
const pastilleType = fig => `<span class="type-fig type-${fig.type}">${TYPES_FIGURES[fig.type].nom}</span>`;

function carteFigure(id) {
  const fig = PROGRAMME.figures[id];
  const reussie = figureReussie(id);
  return `<a class="carte-fig niv-${fig.niveau}" href="#/figure/${id}">
      <span class="fig-image">${vignette(dessinFigure(fig))}${reussie ? `<span class="fig-reussie">✓ Réussie</span>` : ""}</span>
      <span class="fig-texte"><strong>${esc(fig.nom)}</strong><span class="doux">${esc(fig.materiel.split(" (")[0])}</span>${pastilleType(fig)}</span>
      ${!reussie && figureCommencee(id) ? barreProgres(id) : ""}
    </a>`;
}

// Les figures que tu travailles en ce moment, tout en haut
function figuresEnCours() {
  const ids = Object.keys(PROGRAMME.figures).filter(id => figureCommencee(id) && !figureReussie(id));
  if (!ids.length) return "";
  return `<h2 class="section">En cours</h2>` + ids.map(id => {
    const fig = PROGRAMME.figures[id];
    return `<a class="carte fig-en-cours niv-${fig.niveau}" href="#/figure/${id}">
        <span class="fig-image">${vignette(dessinFigure(fig))}</span>
        <span class="infos"><strong>${esc(fig.nom)}</strong>
          <span class="doux">La suite : ${esc(prochaineEtape(id).nom)}</span>${barreProgres(id)}</span>
        <span class="fleche doux">›</span>
      </a>`;
  }).join("");
}

function pageFigures() {
  const niveaux = Object.entries(NIVEAUX_FIGURES);
  const boutons = [["tout", { nom: "Tout" }], ...niveaux].map(([cle, n]) =>
    `<button class="niv-${cle}" data-niveau="${cle}" aria-pressed="${filtreFigures === cle}">${n.nom}</button>`).join("");
  const boutonsType = Object.entries(TYPES_FIGURES).map(([cle, t]) =>
    `<button class="type-${cle}" data-type="${cle}" aria-pressed="${filtreType === cle}">${t.nom}</button>`).join("");

  const sections = niveaux.filter(([cle]) => filtreFigures === "tout" || filtreFigures === cle).map(([cle, n]) => {
    const ids = Object.keys(PROGRAMME.figures).filter(id => PROGRAMME.figures[id].niveau === cle && (!filtreType || PROGRAMME.figures[id].type === filtreType));
    return `<section class="niv-${cle}">
        <h2 class="niveau-titre">${jaugeNiveau(cle)} ${n.nom} <span class="doux">${ids.length} figure${ids.length > 1 ? "s" : ""} · ${n.temps}</span></h2>
        <div class="grille-figures">${ids.map(carteFigure).join("")}</div>
      </section>`;
  }).join("");

  const html = `<div class="filtre"><div class="filtre-niveaux" role="group" aria-label="Trier par difficulté">${boutons}</div>
      <div class="filtre-types" role="group" aria-label="Trier par type">${boutonsType}</div></div>
    ${carteChronoSeance()}
    ${filtreFigures === "tout" && !filtreType ? figuresEnCours() : ""}
    ${sections}
    <p class="doux centre figures-note">Choisis-en une ou deux à la fois. Les durées sont des ordres de grandeur : chacun son rythme. Rien ici ne change ton planning ni ta progression.</p>`;

  const defilement = defilementFigures;
  defilementFigures = 0;
  return { titre: "Figures", html, defilement, apres: brancherFigures };
}

function brancherFigures() {
  brancherChronoSeance();
  document.querySelectorAll("[data-niveau]").forEach(b => b.onclick = () => {
    filtreFigures = b.dataset.niveau;
    afficher();
  });
  // Équilibre ou Force : toucher une 2e fois pour tout revoir
  document.querySelectorAll("[data-type]").forEach(b => b.onclick = () => {
    filtreType = filtreType === b.dataset.type ? null : b.dataset.type;
    afficher();
  });
  // On retient où tu en étais dans la liste, pour y revenir après
  document.querySelectorAll('#contenu a[href^="#/figure/"]').forEach(a =>
    a.addEventListener("click", () => { defilementFigures = window.scrollY; }));
}

// L'essentiel d'une étape : une phrase et l'animation
function apercuEtape(etape) {
  const spec = etape.illustration && ILLUSTRATIONS[etape.illustration];
  return `<p>${esc(etape.resume)}</p>
    ${spec ? `<div class="scene">${dessinAnime(etape.illustration, etape.nom)}</div>
      <p class="doux petit-texte">${esc(spec.legende || "")} Dessin simplifié.</p>` : ""}`;
}

/* ----- Les muscles à contracter (les consignes sont dans figures-muscles.js) ----- */

// Une consigne ou une figure oubliée dans le fichier : on l'ignore, la page marche quand même
const musclesDe = idFig => MUSCLES_DES_FIGURES[idFig] || { surtout: [], aussi: [], sources: [] };
const consignes = cles => cles.map(cle => CONTRACTIONS[cle]).filter(Boolean);

// Ceux de l'étape si elle est différente, sinon ceux de la figure finie
function contractions(idFig, idEtape) {
  const m = musclesDe(idFig);
  return consignes(m.etapes?.[idEtape] || [...m.surtout, ...m.aussi]);
}

// Les zones à colorer sur le corps : les mêmes que dans la liste
function musclesDuSchema(idFig) {
  const m = musclesDe(idFig);
  const zones = cles => [...new Set(consignes(cles).flatMap(c => c.zones))];
  const principaux = zones(m.surtout);
  return { principaux, secondaires: zones(m.aussi).filter(z => !principaux.includes(z)) };
}

// La liste « muscle + comment le contracter » (couleur : principal ou secondaire, comme le schéma)
const listeMuscles = (liste, couleur) => `<ul class="contracter">${liste.map(c =>
  `<li class="${couleur}"><strong>${esc(c.nom)}</strong> <span>${esc(c.comment)}</span></li>`).join("")}</ul>`;

// Sur la page d'une figure : le corps en couleur, puis comment contracter chaque muscle
function carteContracter(idFig) {
  const m = musclesDe(idFig);
  const { principaux, secondaires } = musclesDuSchema(idFig);
  if (!principaux.length) return "";
  return `<div class="carte schema-muscles">
      <h3>💪 Muscles à contracter</h3>
      ${silhouette(principaux, secondaires)}
      <h4>Surtout</h4>${listeMuscles(consignes(m.surtout), "principal")}
      <h4>Aident aussi</h4>${listeMuscles(consignes(m.aussi), "secondaire")}
      <p class="doux">Entraîne-toi d'abord sans la figure : debout ou allongé, serre chaque muscle 3 secondes, un par un. Quand tu sais le sentir, tu sauras le serrer au bon moment.</p>
      ${m.avis ? `<p class="doux">🤔 ${esc(m.avis)}</p>` : ""}
      <p class="doux">C'est pour la figure finie, sur un schéma simplifié. Chaque étape a sa propre liste.</p>
    </div>`;
}

// Le détail : comment faire, muscles, astuces, erreurs à éviter, vidéos
function detailsEtape(idFig, etape) {
  const lien = `https://www.youtube.com/results?search_query=${encodeURIComponent(etape.recherche)}`;
  const liste = (balise, classe, lignes) => `<${balise} class="${classe}">${lignes.map(l => `<li>${esc(l)}</li>`).join("")}</${balise}>`;
  return `<h4>Comment faire</h4>${liste("ol", "figure-liste", etape.comment)}
    <h4>💪 Muscles à contracter</h4>${listeMuscles(contractions(idFig, etape.id), "principal")}
    <p class="doux petit-texte">Le plus important est en premier. Serre-les dès le départ, sans rester en apnée.</p>
    <h4>💡 Astuces</h4>${liste("ul", "figure-liste", etape.astuces)}
    <h4>⚠️ À éviter</h4>${liste("ul", "figure-liste", etape.erreurs)}
    <a class="bouton secondaire petit lien-video" href="${lien}" target="_blank" rel="noopener noreferrer">▶ Voir des vidéos sur YouTube</a>
    <p class="doux petit-texte">Vidéos non vérifiées, préfère celles d'un coach.</p>`;
}

// Une étape qui se fait d'un côté puis de l'autre ?
const deuxCotes = etape => !!etape.cote || /par (jambe|bras|main|côté|pied)/.test(etape.mesure || "");

// La partie « noter mes essais » d'une étape
function formulaireEtape(idFig, etape) {
  const valeurs = essaiDuJour(idFig, etape.id)?.valeurs || Array(etape.series).fill(null);
  const actif = chronoFigureActif() && chronoFigure.idFig === idFig && chronoFigure.idEtape === etape.id;
  const champ = (v, k) => `<label>${etape.type === "temps" ? `Essai ${k + 1} (s)` : "Réussis d'affilée"}
      <input type="number" class="essai" inputmode="numeric" min="0" max="999" value="${v ?? ""}"></label>`;
  return `<h4>📝 Aujourd'hui</h4>
    ${etape.type === "temps" ? (actif
      ? `<button class="bouton" id="fig-descendu">✋ Je suis redescendu</button>`
      : `<button class="bouton" id="fig-chrono">▶ Chrono de ${etape.objectif} s</button>
         <p class="doux petit-texte">D'abord ${PLACEMENT_SECONDES} s pour monter et te placer (« +15 s » s'il t'en faut plus). Ensuite le chrono compte ta tenue et la note tout seul. Redescends au signal.</p>`) : ""}
    <div class="essais">${valeurs.map(champ).join("")}</div>
    ${deuxCotes(etape) ? `<p class="doux petit-texte">Fais-le des deux côtés et note le moins bon des deux.</p>` : ""}
    <details class="figure-douleur"><summary>J'ai eu une douleur</summary>
      <fieldset class="douleur">
        <legend>Où ?</legend>
        ${Object.entries(REGLES.zonesDouleur).map(([cle, z]) =>
          `<label class="case-a-cocher"><input type="checkbox" name="douleur" value="${cle}"> ${esc(z.nom)}</label>`).join("")}
        <input type="text" id="douleur-note" placeholder="Précise si tu veux (ex. épaule droite)">
      </fieldset>
    </details>
    <button class="bouton secondaire" id="fig-enregistrer">Enregistrer</button>`;
}

// La page d'une figure : toutes les étapes en petit, on touche celle qu'on veut
function pageFigure(idFig) {
  const fig = PROGRAMME.figures[idFig];
  if (!fig) return pageIntrouvable();
  const suivante = prochaineEtape(idFig);
  const neuf = etatFigure(idFig).journal.length === 0;
  const niveau = NIVEAUX_FIGURES[fig.niveau];
  // Figure réussie : celles qui la demandent deviennent possibles
  const apresElle = figureReussie(idFig) ? Object.entries(PROGRAMME.figures)
    .filter(([id, f]) => f.etapes[0].conditions.some(c => c.figure === idFig) && !figureReussie(id)) : [];

  const html = `${cartesDouleur()}
    <div class="carte figure-hero niv-${fig.niveau}">
      <div class="fig-image">${dessinAnime(dessinFigure(fig), fig.nom)}</div>
      <div class="figure-infos"><span class="pastille-niveau">${jaugeNiveau(fig.niveau)} ${niveau.nom}</span> ${pastilleType(fig)}
        <p>${esc(fig.but)}</p><p class="doux">${esc(fig.materiel)}</p></div>
    </div>
    ${apresElle.length ? `<div class="carte succes"><h3>Figure réussie 🎉</h3>
      <p>Elle t'aide pour : ${apresElle.map(([id, f]) => `<a href="#/figure/${id}">${esc(f.nom)}</a>`).join(", ")}.</p></div>` : ""}
    <div class="doux">${texteProgres(idFig)}</div>
    ${barreProgres(idFig)}
    <div class="carte liste-etapes niv-${fig.niveau}">${fig.etapes.map((e, k) => {
      const ok = etapeValidee(idFig, e);
      return `<a class="ligne-etape ${ok ? "validee" : ""} ${e === suivante ? "suivante" : ""}" href="#/figure/${idFig}/${e.id}">
          <span class="num">${ok ? "✓" : k + 1}</span>
          <span class="infos"><strong>${esc(e.nom)}</strong><span class="doux">${ok ? "Validée" : esc(texteObjectifEtape(e))}</span></span>
          ${e.illustration ? `<span class="mini">${vignette(e.illustration)}</span>` : ""}
          <span class="fleche doux">›</span>
        </a>`;
    }).join("")}</div>
    ${carteContracter(idFig)}
    ${carteEchauffement({ echauffement: fig.echauffement })}
    <details class="carte securite" ${neuf ? "open" : ""}><summary>🛟 Avant de commencer (sécurité)</summary>
      <ul class="figure-liste">${fig.securite.map(s => `<li>${esc(s)}</li>`).join("")}</ul>
      <p class="doux petit-texte">Cette app ne remplace pas un avis médical.</p>
    </details>
    <details class="carte"><summary>⏱️ Combien de temps, et d'où ça vient</summary>
      <p>${esc(fig.duree)}</p>
      <p>${esc(fig.frequence || FREQUENCE_FIGURES[fig.type])}</p>
      <p>${esc(FIABILITE_FIGURES[fig.fiabilite])}</p>
      <ul class="figure-liste">${fig.sources.map(cle => SOURCES_FIGURES[cle]).map(([nom, url]) =>
        `<li><a href="${url}" target="_blank" rel="noopener noreferrer">${esc(nom)}</a></li>`).join("")}</ul>
      <p>Pour les muscles à contracter, ce sont des conseils de coachs et de guides. On a trouvé très peu d'études qui mesurent les muscles pendant ces figures.</p>
      <ul class="figure-liste">${musclesDe(idFig).sources.map(cle => SOURCES_MUSCLES[cle]).map(([nom, url]) =>
        `<li><a href="${url}" target="_blank" rel="noopener noreferrer">${esc(nom)}</a></li>`).join("")}</ul>
      ${fig.autreNom ? `<p class="doux">Autre nom, utile pour chercher des vidéos : ${esc(fig.autreNom)}.</p>` : ""}
    </details>`;

  return { titre: fig.nom, html, retour: "#/figures",
    apres: () => { brancherDouleurs(); brancherEchauffement({ echauffement: fig.echauffement }); } };
}

// La première étape : la liste de ce qu'il faut savoir faire avant
function pageNiveau(idFig, etape) {
  const fig = PROGRAMME.figures[idFig];
  const manque = etape.conditions.filter(c => !conditionCochee(idFig, c)).length;
  const html = `<div class="carte">
      <h3 class="titre-etape">${esc(etape.nom)}</h3>
      <p>${esc(etape.resume)}</p>
      <div class="conditions">${etape.conditions.map(c => {
        const ok = conditionCochee(idFig, c), auto = conditionAuto(c);
        const aide = auto ? "Coché tout seul : tu as réussi cette figure."
          : ok ? "" : c.figure ? `Pas encore ? <a href="#/figure/${c.figure}">Apprendre « ${esc(PROGRAMME.figures[c.figure].nom)} »</a>`
          : `Pas encore ? ${esc(c.sinon)}`;
        return `<div class="condition ${ok ? "ok" : ""}">
            <label><input type="checkbox" data-condition="${c.id}" ${ok ? "checked" : ""} ${auto ? "disabled" : ""}> <span>${esc(c.texte)}</span></label>
            ${aide ? `<p class="doux">${aide}</p>` : ""}
          </div>`;
      }).join("")}</div>
      ${manque ? `<p class="doux">Encore ${manque} à cocher. Tu peux déjà regarder les autres étapes, mais travaille d'abord ce qui manque.</p>
          <a class="bouton secondaire" href="#/figure/${idFig}">‹ Retour aux étapes</a>`
        : `<div class="carte succes figure-validee"><h3>✅ Tu as le niveau !</h3>
          <a class="bouton" href="#/figure/${idFig}/${fig.etapes[1].id}">Étape 2 : ${esc(fig.etapes[1].nom)}</a>
          <a class="lien" href="#/figure/${idFig}">‹ Retour aux étapes</a></div>`}
    </div>`;
  return { titre: `Étape 1 sur ${fig.etapes.length}`, html, retour: "#/figure/" + idFig, apres: () => {
    document.querySelectorAll("[data-condition]").forEach(c => c.onchange = () => {
      cocherCondition(idFig, c.dataset.condition, c.checked);
      afficher({ garderDefilement: true });
    });
  } };
}

// La page d'une seule étape : explications, chrono et essais
function pageEtape(idFig, idEtape) {
  const fig = PROGRAMME.figures[idFig];
  const k = fig ? fig.etapes.findIndex(e => e.id === idEtape) : -1;
  if (k < 0) return pageIntrouvable();
  const etape = fig.etapes[k];
  if (etape.type === "niveau") return pageNiveau(idFig, etape);
  const validee = etapeValidee(idFig, etape);
  const avantManquantes = fig.etapes.slice(0, k).some(e => !etapeValidee(idFig, e));
  const record = recordEtape(idFig, etape.id);
  const passes = essaisEtape(idFig, etape.id).slice(-5).reverse();

  const html = `${cartesDouleur()}
    <div class="carte">
      <h3 class="titre-etape">${esc(etape.nom)}</h3>
      <p class="figure-objectif">🎯 Objectif : <strong>${esc(texteObjectifEtape(etape))}</strong>${record !== null ? `<br><span class="doux">Ton record : ${record}${etape.type === "temps" ? " s" : ""}</span>` : ""}</p>
      ${etape.type === "temps" ? `<p class="doux">Le temps compte seulement quand tu es <strong>en position</strong> : ni la montée, ni la descente.${etape.series > 1 ? ` Ce sont ${etape.series} essais séparés, avec 1 à 2 min de repos entre chaque.` : ""}</p>` : ""}
      ${!validee && avantManquantes ? `<p class="avertissement">Les étapes d'avant ne sont pas toutes validées : elles te préparent en sécurité.</p>` : ""}
      ${apercuEtape(etape)}
      ${formulaireEtape(idFig, etape)}
      ${validee ? `<div class="carte succes figure-validee">
          <h3>✅ Étape validée !</h3>
          <a class="bouton" href="#/figure/${idFig}">‹ Retour aux étapes</a>
          <button class="lien" id="fig-retirer">Retirer la validation</button>
        </div>`
        : `<button class="lien" id="fig-valider">Je sais déjà le faire : valider cette étape</button>`}
      ${detailsEtape(idFig, etape)}
      ${passes.length ? `<h4>Derniers essais</h4>${passes.map(e =>
        `<div class="ligne-histo">${etapeReussie(etape, e.valeurs) ? "✅ " : ""}${dateCourte(e.date + "T12:00")} — ${texteValeurs(etape, e.valeurs)}</div>`).join("")}` : ""}
    </div>`;

  return { titre: `Étape ${k + 1} sur ${fig.etapes.length}`, html, retour: "#/figure/" + idFig,
    apres: () => brancherEtape(idFig, etape) };
}

function brancherEtape(idFig, etape) {
  brancherDouleurs();

  if ($("#fig-chrono")) $("#fig-chrono").onclick = () => lancerChronoFigure(idFig, etape);
  if ($("#fig-descendu")) $("#fig-descendu").onclick = () => {
    if (chronoFigure.debut === null) { chronoFigure = null; fermerMinuteur(); rafraichirFigure(idFig); }
    else finirTenue();
  };

  const lire = () => [...document.querySelectorAll(".essai")].map(c => {
    const n = parseInt(c.value, 10);
    return Number.isFinite(n) && n >= 0 ? Math.min(n, 999) : null;
  });
  // Chaque chiffre tapé est gardé tout de suite (rien de perdu si le chrono réaffiche la page)
  document.querySelectorAll(".essai").forEach(c => c.onchange = () => {
    enregistrerFigure(idFig, etape.id, lire());
  });

  $("#fig-enregistrer").onclick = () => {
    const zones = [...document.querySelectorAll('input[name="douleur"]:checked')].map(c => c.value);
    const valeurs = lire();
    if (!zones.length && valeurs.every(v => v === null) && !essaiDuJour(idFig, etape.id)) {
      toast("Écris d'abord ce que tu as fait."); afficher({ garderDefilement: true }); return;
    }
    if (zones.length) noterDouleurs(zones, $("#douleur-note").value.trim());
    enregistrerFigure(idFig, etape.id, valeurs);
    sauverDonnees();
    toast(etapeValidee(idFig, etape) ? "✅ Étape validée !" : "Enregistré 👍");
    afficher({ garderDefilement: true });
  };

  if ($("#fig-valider")) $("#fig-valider").onclick = () => {
    validerEtape(idFig, etape.id, true);
    toast("✅ Étape validée !");
    afficher({ garderDefilement: true });
  };
  if ($("#fig-retirer")) $("#fig-retirer").onclick = () => {
    validerEtape(idFig, etape.id, false);
    afficher({ garderDefilement: true });
  };
}

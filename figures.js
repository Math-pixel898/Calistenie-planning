/* =====================================================================
   FIGURES.JS — l'onglet « Figures » (apprendre le poirier, étape par étape)
   ---------------------------------------------------------------------
   Le contenu (étapes, astuces, objectifs) est dans programme.js,
   partie « figures ». Ici, il n'y a que le fonctionnement.

   Tes essais sont rangés à part :  donnees.figures.poirier
     { journal: [ { date: "2026-12-29", etape: "monter",
                    valeurs: [15, 20, null] } ],
       validees: { pike: true } }            // validé (ou retiré) à la main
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

// Une étape est validée quand son objectif a été réussi au moins une fois
// (ou quand tu l'as validée / retirée toi-même avec le bouton)
function etapeValidee(idFig, etape) {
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

function texteObjectifEtape(etape) {
  if (etape.type === "reps") return `${etape.objectif} ${etape.mesure}`;
  return etape.series > 1 ? `${etape.series} tenues de ${etape.objectif} s` : `1 tenue de ${etape.objectif} s`;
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

function pageFigures() {
  const html = Object.entries(PROGRAMME.figures).map(([id, fig]) =>
    `<a class="carte carte-figure" href="#/figure/${id}">
        <div class="figure-tete"><span class="figure-emoji">${fig.emoji}</span>
          <span><strong>${esc(fig.nom)}</strong><br><span class="doux">${esc(fig.but)}</span></span>
          <span class="fleche doux">›</span></div>
        ${barreProgres(id)}
        <div class="doux">${texteProgres(id)}</div>
      </a>`).join("") + `<p class="doux centre">D'autres figures pourront être ajoutées plus tard.</p>`;
  return { titre: "Figures", html };
}

// L'essentiel d'une étape : une phrase et l'animation
function apercuEtape(etape) {
  const spec = etape.illustration && ILLUSTRATIONS[etape.illustration];
  return `<p>${esc(etape.resume)}</p>
    ${spec ? `<div class="scene"><svg class="illustration figure-dessin" viewBox="0 0 200 ${spec.hauteur || 125}" data-illustration="${etape.illustration}" role="img" aria-label="Animation : ${esc(etape.nom)}">
        ${dessinDecor(spec)}<g class="bonhomme">${dessinBonhomme(spec, poseA(spec, 0))}</g></svg></div>
      <p class="doux petit-texte">${esc(spec.legende)} Dessin simplifié.</p>` : ""}`;
}

// Le détail : comment faire, astuces, erreurs à éviter, vidéos
function detailsEtape(etape) {
  const lien = `https://www.youtube.com/results?search_query=${encodeURIComponent(etape.recherche)}`;
  const liste = (balise, classe, lignes) => `<${balise} class="${classe}">${lignes.map(l => `<li>${esc(l)}</li>`).join("")}</${balise}>`;
  return `<h4>Comment faire</h4>${liste("ol", "figure-liste", etape.comment)}
    <h4>💡 Astuces</h4>${liste("ul", "figure-liste", etape.astuces)}
    <h4>⚠️ À éviter</h4>${liste("ul", "figure-liste", etape.erreurs)}
    <a class="bouton secondaire petit lien-video" href="${lien}" target="_blank" rel="noopener noreferrer">▶ Voir des vidéos sur YouTube</a>
    <p class="doux petit-texte">Vidéos non vérifiées, préfère celles d'un coach.</p>`;
}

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

  const html = `${cartesDouleur()}
    <div class="doux">${texteProgres(idFig)}</div>
    ${barreProgres(idFig)}
    <div class="carte liste-etapes">${fig.etapes.map((e, k) => {
      const ok = etapeValidee(idFig, e);
      return `<a class="ligne-etape ${ok ? "validee" : ""} ${e === suivante ? "suivante" : ""}" href="#/figure/${idFig}/${e.id}">
          <span class="num">${ok ? "✓" : k + 1}</span>
          <span class="infos"><strong>${esc(e.nom)}</strong><span class="doux">${ok ? "Validée" : esc(texteObjectifEtape(e))}</span></span>
          <span class="fleche doux">›</span>
        </a>`;
    }).join("")}</div>
    ${carteEchauffement({ echauffement: fig.echauffement })}
    <details class="carte securite" ${neuf ? "open" : ""}><summary>🛟 Avant de commencer (sécurité)</summary>
      <ul class="figure-liste">${fig.securite.map(s => `<li>${esc(s)}</li>`).join("")}</ul>
      <p class="doux petit-texte">Cette app ne remplace pas un avis médical.</p>
    </details>
    <p class="doux">⏱️ ${esc(fig.frequence)} ${esc(fig.duree)}</p>`;

  return { titre: fig.nom, html, retour: "#/figures",
    apres: () => { brancherDouleurs(); brancherEchauffement({ echauffement: fig.echauffement }); } };
}

// La page d'une seule étape : explications, chrono et essais
function pageEtape(idFig, idEtape) {
  const fig = PROGRAMME.figures[idFig];
  const k = fig ? fig.etapes.findIndex(e => e.id === idEtape) : -1;
  if (k < 0) return pageIntrouvable();
  const etape = fig.etapes[k];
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
      ${detailsEtape(etape)}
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

/* =====================================================================
   FIGURES.JS — l'onglet « Figures » (apprendre le poirier, étape par étape)
   ---------------------------------------------------------------------
   Le contenu (étapes, astuces, objectifs) est dans programme.js,
   partie « figures ». Ici, il n'y a que le fonctionnement.

   Tes essais sont rangés à part :  donnees.figures.poirier
     { etape: "monter",                      // étape en cours
       journal: [ { date: "2026-12-29", etape: "monter",
                    valeurs: [15, 20, null] } ] }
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

// Numéro (0, 1, 2...) de l'étape en cours
function indexEtape(idFig) {
  const fig = PROGRAMME.figures[idFig];
  const chercher = id => fig.etapes.findIndex(e => e.id === id);
  const choisi = chercher(etatFigure(idFig).etape);
  return choisi >= 0 ? choisi : Math.max(0, chercher(fig.etapeDepart));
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
  // « Rester encore ici » reste valable tant que les chiffres ne changent pas
  if (i >= 0 && f.journal[i].reste && String(f.journal[i].valeurs) === String(valeurs)) essai.reste = true;
  if (i >= 0) {
    if (vide) f.journal.splice(i, 1); else f.journal[i] = essai;
  } else if (!vide) f.journal.push(essai);
  sauverDonnees();
  return vide ? null : essai;
}

// Faut-il proposer de passer à la suite ? (le dernier essai de l'étape en cours est réussi)
function propositionFigure(idFig) {
  const fig = PROGRAMME.figures[idFig];
  const i = indexEtape(idFig);
  const etape = fig.etapes[i];
  const dernier = essaisEtape(idFig, etape.id).at(-1);
  if (!dernier || dernier.reste || !etapeReussie(etape, dernier.valeurs)) return null;
  return { essai: dernier, suivante: fig.etapes[i + 1] || null, numero: i + 2 };
}

function choisirEtape(idFig, idEtape) {
  figureModifiable(idFig).etape = idEtape;
  sauverDonnees();
}

// La figure est finie quand la dernière étape a été réussie au moins une fois
function figureReussie(idFig) {
  const derniere = PROGRAMME.figures[idFig].etapes.at(-1);
  return essaisEtape(idFig, derniere.id).some(e => etapeReussie(derniere, e.valeurs));
}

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
  enregistrerFigure(idFig, etape.id, valeurs);
  toast(`Noté : ${secondes} s (essai ${i + 1}). Tu peux corriger le chiffre.`);
}

function rafraichirFigure(idFig) {
  if (location.hash.split("?")[0] === "#/figure/" + idFig) afficher({ garderDefilement: true });
}

/* ---------- Les pages ---------- */

function barreProgres(idFig) {
  const fig = PROGRAMME.figures[idFig];
  const fait = figureReussie(idFig) ? fig.etapes.length : indexEtape(idFig);
  return `<div class="progres" role="img" aria-label="${fait} étapes acquises sur ${fig.etapes.length}">
      ${fig.etapes.map((e, k) => `<span class="${k < fait ? "acquis" : k === indexEtape(idFig) ? "courant" : ""}"></span>`).join("")}
    </div>`;
}

function pageFigures() {
  const html = Object.entries(PROGRAMME.figures).map(([id, fig]) => {
    const i = indexEtape(id);
    return `<a class="carte carte-figure" href="#/figure/${id}">
        <div class="figure-tete"><span class="figure-emoji">${fig.emoji}</span>
          <span><strong>${esc(fig.nom)}</strong><br><span class="doux">${esc(fig.but)}</span></span>
          <span class="fleche doux">›</span></div>
        ${barreProgres(id)}
        <div class="doux">${figureReussie(id) ? "Figure réussie 🎉" : `Étape ${i + 1} sur ${fig.etapes.length} · ${esc(fig.etapes[i].nom)}`}</div>
      </a>`;
  }).join("") + `<p class="doux centre">D'autres figures pourront être ajoutées plus tard.</p>`;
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

// La partie « noter mes essais » de l'étape en cours
function formulaireEtape(idFig, etape) {
  const valeurs = essaiDuJour(idFig, etape.id)?.valeurs || Array(etape.series).fill(null);
  const actif = chronoFigureActif() && chronoFigure.idFig === idFig && chronoFigure.idEtape === etape.id;
  const champ = (v, k) => `<label>${etape.type === "temps" ? `Essai ${k + 1} (s)` : "Réussis d'affilée"}
      <input type="number" class="essai" inputmode="numeric" min="0" max="999" value="${v ?? ""}"></label>`;
  return `<h4>📝 Aujourd'hui</h4>
    ${etape.type === "temps" ? (actif
      ? `<button class="bouton" id="fig-descendu">✋ Je suis redescendu</button>`
      : `<button class="bouton" id="fig-chrono">▶ Chrono de ${etape.objectif} s</button>
         <p class="doux petit-texte">${PLACEMENT_SECONDES} s pour te placer, puis la tenue est notée toute seule.</p>`) : ""}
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

function pageFigure(idFig) {
  const fig = PROGRAMME.figures[idFig];
  if (!fig) return pageIntrouvable();
  const i = indexEtape(idFig);
  const etape = fig.etapes[i];
  const prop = propositionFigure(idFig);
  const record = recordEtape(idFig, etape.id);
  const passes = essaisEtape(idFig, etape.id).slice(-5).reverse();
  const neuf = etatFigure(idFig).journal.length === 0;

  let html = `<div class="carte">
      <div class="doux">${figureReussie(idFig) ? "Figure réussie 🎉" : `Étape ${i + 1} sur ${fig.etapes.length}`}</div>
      ${barreProgres(idFig)}
      <p>⏱️ ${esc(fig.frequence)}</p>
      <p class="doux">${esc(fig.duree)}</p>
    </div>
    <details class="carte securite" ${neuf ? "open" : ""}><summary>🛟 Avant de commencer (sécurité)</summary>
      <ul class="figure-liste">${fig.securite.map(s => `<li>${esc(s)}</li>`).join("")}</ul>
      <p class="doux petit-texte">Cette app ne remplace pas un avis médical.</p>
    </details>
    ${cartesDouleur()}
    ${carteEchauffement({ echauffement: fig.echauffement })}

    <div class="carte etape-actuelle">
      <div class="doux">Étape ${i + 1} · en cours</div>
      <h3>${esc(etape.nom)}</h3>
      <p class="figure-objectif">🎯 Objectif : <strong>${esc(texteObjectifEtape(etape))}</strong>${record !== null ? ` <span class="doux sans-coupure">· record : ${record}${etape.type === "temps" ? " s" : ""}</span>` : ""}</p>
      ${apercuEtape(etape)}
      ${formulaireEtape(idFig, etape)}
      ${prop ? `<div class="carte succes figure-proposition">
          <h3>${prop.suivante ? "Objectif atteint 🎉" : "Tu tiens le poirier 🎉"}</h3>
          ${prop.suivante ? `<p>Prêt pour l'étape ${prop.numero} : <strong>${esc(prop.suivante.nom)}</strong> ?</p>
            <div class="rangee"><button class="bouton petit" id="fig-suivante">Passer à l'étape ${prop.numero}</button>
              <button class="bouton petit secondaire" id="fig-rester">Rester encore ici</button></div>`
            : `<p>Bravo, tu as réussi toute la figure.</p>`}
        </div>` : ""}
      ${detailsEtape(etape)}
      ${passes.length ? `<h4>Derniers essais</h4>${passes.map(e =>
        `<div class="ligne-histo">${etapeReussie(etape, e.valeurs) ? "✅ " : ""}${dateCourte(e.date + "T12:00")} — ${texteValeurs(etape, e.valeurs)}</div>`).join("")}` : ""}
    </div>

    <h3 class="titre-etapes">Toutes les étapes</h3>
    ${fig.etapes.map((e, k) => {
      if (k === i) return `<div class="carte etape-ligne courante"><span class="num">${k + 1}</span><span><strong>${esc(e.nom)}</strong><br><span class="doux">En cours (détails ci-dessus)</span></span></div>`;
      return `<details class="carte etape-liste">
          <summary class="etape-ligne"><span class="num">${k < i ? "✓" : k + 1}</span>
            <span><strong>${esc(e.nom)}</strong><br><span class="doux">${k < i ? "Déjà passée" : "Plus tard"} · ${esc(texteObjectifEtape(e))}</span></span></summary>
          ${apercuEtape(e)}${detailsEtape(e)}
          <button class="bouton petit secondaire" data-choisir="${e.id}">${k < i ? "Revenir à cette étape" : "Travailler cette étape"}</button>
        </details>`;
    }).join("")}`;

  return { titre: fig.nom, html, retour: "#/figures", apres: () => brancherFigure(idFig) };
}

function brancherFigure(idFig) {
  const fig = PROGRAMME.figures[idFig];
  const i = indexEtape(idFig);
  const etape = fig.etapes[i];
  brancherDouleurs();
  brancherEchauffement({ echauffement: fig.echauffement });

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
      toast("Écris d'abord ce que tu as fait."); return;
    }
    if (zones.length) noterDouleurs(zones, $("#douleur-note").value.trim());
    enregistrerFigure(idFig, etape.id, valeurs);
    sauverDonnees();
    toast(etapeReussie(etape, valeurs) ? "🎉 Objectif atteint !" : "Enregistré 👍");
    afficher({ garderDefilement: true });
  };

  if ($("#fig-suivante")) $("#fig-suivante").onclick = () => {
    const prop = propositionFigure(idFig);
    prop.essai.reste = true; // déjà répondu : on ne repropose pas si tu reviens ici
    choisirEtape(idFig, prop.suivante.id);
    afficher();
  };
  if ($("#fig-rester")) $("#fig-rester").onclick = () => {
    propositionFigure(idFig).essai.reste = true;
    sauverDonnees();
    afficher({ garderDefilement: true });
  };

  document.querySelectorAll("[data-choisir]").forEach(b => b.onclick = () => {
    const k = fig.etapes.findIndex(e => e.id === b.dataset.choisir);
    if (k > i && !confirm(`Les étapes avant te préparent en sécurité. Passer quand même à « ${fig.etapes[k].nom} » ?`)) return;
    choisirEtape(idFig, b.dataset.choisir);
    afficher();
  });
}

/* =====================================================================
   SEMAINE-FIGURES.JS — la case « Figures » de chaque jour du planning
   ---------------------------------------------------------------------
   Chaque jour, tu choisis Équilibre, Force ou rien. L'app s'occupe du
   repos et te prévient, mais ne bloque jamais.

   Tes choix sont rangés à part, un par date :
     donnees.figuresSemaine = { "2027-01-05": "force" }
   Ça ne touche NI à tes séances, NI à ton journal, NI à ta progression.

   (Ce fichier utilise les outils de app.js et de figures.js.)
   ===================================================================== */

/* ---------- Les règles ---------- */
const MAX_EQUILIBRE = 5; // à partir de 5 fois dans la semaine, l'app prévient

const choixFigures = date => donnees.figuresSemaine?.[date] || null;

function choisirFigures(date, type) {
  if (!donnees.figuresSemaine) donnees.figuresSemaine = {};
  if (type) donnees.figuresSemaine[date] = type;
  else delete donnees.figuresSemaine[date];
  sauverDonnees();
}

// As-tu noté au moins un essai d'une figure de ce type ce jour-là ?
const typeNote = (date, type) => Object.entries(donnees.figures || {}).some(([id, f]) =>
  PROGRAMME.figures[id]?.type === type && f.journal?.some(e => e.date === date));

// Ce qui compte pour le repos : ce que tu as choisi OU ce que tu as vraiment noté
const typeCompte = (date, type) => choixFigures(date) === type || typeNote(date, type);

// Force hier = repos de la force aujourd'hui
const forceAuRepos = date => typeCompte(decalerDate(date, -1), "force");

const lundiDeDate = date => lundiDe(new Date(date + "T12:00:00"));

// Combien de fois équilibre dans la semaine, du lundi jusqu'à ce jour compris
function nbEquilibre(date) {
  const lundi = lundiDeDate(date);
  return JOURS.map(j => dateDuJour(lundi, j)).filter(d => d <= date && typeCompte(d, "equilibre")).length;
}

// Les avertissements d'un jour (liste vide = tout va bien)
function alertesFigures(date) {
  const messages = [];
  if (typeCompte(date, "force") && forceAuRepos(date)) {
    messages.push("Force 2 jours d'affilée : ça peut être dangereux, tes muscles et tes articulations n'ont pas le temps de récupérer. Laisse plutôt un jour de repos entre les deux.");
  }
  const n = nbEquilibre(date);
  if (typeCompte(date, "equilibre") && n >= MAX_EQUILIBRE) {
    messages.push(`Équilibre ${n} fois cette semaine : ça peut être dangereux pour tes poignets et tes épaules. Fais plutôt une pause.`);
  }
  return messages;
}

/* ---------- Quelles figures vont bien ce jour-là ? ---------- */

// Les séances prévues à une date (décalages compris). Dans le passé, seulement celles qui ont été faites.
function categoriesDuJour(date) {
  const lundi = lundiDeDate(date);
  const jour = JOURS.find(j => dateDuJour(lundi, j) === date);
  return planSemaine(lundi)[jour]
    .filter(el => date >= aujourdhuiISO() || elementFait(el, lundi))
    .flatMap(el => el.seances.map(id => PROGRAMME.seances[id]?.categorie));
}

// "fatigue" = une séance qui prend ces muscles la veille ou le lendemain
// "avant"   = la séance de ces muscles est le même jour : la figure se fait juste avant
// "libre"   = rien autour
function etatMuscle(muscle, date) {
  const categories = MUSCLES_FIGURES[muscle].seances;
  const pris = d => categoriesDuJour(d).some(c => categories.includes(c));
  if (pris(decalerDate(date, -1)) || pris(decalerDate(date, 1))) return "fatigue";
  return pris(date) ? "avant" : "libre";
}

// Nom de la séance du jour qui fait travailler ces muscles
function seanceDuMuscle(muscles, date) {
  const lundi = lundiDeDate(date);
  const categories = muscles.flatMap(m => MUSCLES_FIGURES[m].seances);
  const el = Object.values(planSemaine(lundi)).flat()
    .find(x => dateDuJour(lundi, x.jour) === date && x.seances.some(id => categories.includes(PROGRAMME.seances[id]?.categorie)));
  return PROGRAMME.categories[PROGRAMME.seances[el.seances[0]].categorie].nom;
}

// Jusqu'à 3 idées : d'abord celles que tu travailles déjà, puis celles qui vont avec la séance du jour, puis les plus faciles
function ideesFigures(date, type) {
  const rang = f => Object.keys(NIVEAUX_FIGURES).indexOf(f.niveau);
  const liste = [];
  for (const [id, f] of Object.entries(PROGRAMME.figures)) {
    if (f.type !== type || figureReussie(id)) continue;
    const commencee = figureCommencee(id);
    // Une figure qui en demande une autre, pas encore réussie : trop tôt
    if (!commencee && f.etapes[0].conditions.some(c => c.figure && !figureReussie(c.figure))) continue;
    const etats = (f.muscles || []).map(m => etatMuscle(m, date));
    if (etats.includes("fatigue")) continue;
    const avant = etats.includes("avant") ? seanceDuMuscle(f.muscles, date) : null;
    liste.push({ id, commencee, avant, rang: rang(f) });
  }
  // Pas de figure « dur » tant qu'il reste des figures faciles ou moyennes
  const plafond = Math.max(1, Math.min(...liste.map(i => i.rang)));
  return liste.filter(i => i.commencee || i.rang <= plafond)
    .sort((a, b) => b.commencee - a.commencee || !!b.avant - !!a.avant || a.rang - b.rang)
    .slice(0, 3);
}

/* ---------- L'affichage ---------- */

// Les deux boutons d'un jour. Toucher le bouton déjà choisi l'enlève.
function boutonsFigures(date) {
  return `<div class="choix-figures" role="group" aria-label="Figures le ${dateCourte(date + "T12:00:00")}">${
    Object.entries(TYPES_FIGURES).map(([type, t]) => {
      const note = typeNote(date, type), actif = note || choixFigures(date) === type;
      return `<button class="type-${type}" data-figures-jour="${date}" data-type-figures="${type}" aria-pressed="${actif}">
          ${note ? "✓ " : ""}${t.nom}${actif && !note ? ` <small>${t.minutes} min</small>` : ""}</button>`;
    }).join("")}</div>`;
}

const messagesFigures = date => alertesFigures(date).map(m => `<p class="avertissement petit-texte">⚠️ ${m}</p>`).join("");

const lienIdee = i => `<a href="#/figure/${i.id}">${esc(PROGRAMME.figures[i.id].nom)}</a>${i.avant ? `, avant «&nbsp;${esc(i.avant)}&nbsp;»` : ""}`;

// La ligne « Figures » d'un jour de la semaine
function ligneFigures(date) {
  const force = typeCompte(date, "force");
  const idee = force && date > aujourdhuiISO() ? ideesFigures(date, "force")[0] : null;
  return `<div class="figures-jour"><span class="figures-titre">Figures</span>${boutonsFigures(date)}
      ${idee ? `<p class="doux petit-texte">Idée : ${lienIdee(idee)}</p>` : ""}
      ${forceAuRepos(date) && !force ? `<p class="doux petit-texte">Force au repos ce jour-là.</p>` : ""}
      ${messagesFigures(date)}</div>`;
}

// Le bloc « Figures » dans la carte du jour : le choix, puis des idées
function figuresDuJour(date) {
  const type = Object.keys(TYPES_FIGURES).find(t => choixFigures(date) === t) || Object.keys(TYPES_FIGURES).find(t => typeNote(date, t));
  const idees = type ? ideesFigures(date, type) : [];
  const repos = forceAuRepos(date) && type !== "force"
    ? `<p class="doux petit-texte">Force au repos aujourd'hui. L'équilibre reste possible, sauf si tes poignets ou tes épaules sont fatigués.</p>` : "";
  return `<div class="figures-jour du-jour"><span class="figures-titre">Figures</span>${boutonsFigures(date)}
      ${repos}${messagesFigures(date)}
      ${type ? `${idees.length ? `<ul class="idees-figures">${idees.map(i => `<li>${lienIdee(i)}</li>`).join("")}</ul>`
          : `<p class="doux petit-texte">Aujourd'hui, tes muscles sont déjà pris par tes séances d'hier ou de demain : l'équilibre est un meilleur choix.</p>`}
        <p class="doux petit-texte">${TYPES_FIGURES[type].minutes} min, sans compter l'échauffement${idees.some(i => i.avant) ? ". Si tes répétitions baissent dans la séance qui suit, raccourcis la figure" : ""}.
          <button class="lien" data-voir-type="${type}">Toutes les figures ${type === "force" ? "de force" : "d'équilibre"}</button></p>
        <div class="lancer-chrono">${boutonChrono(type, "Lancer le chrono", "secondaire")}</div>` : ""}
    </div>`;
}

function brancherFiguresSemaine() {
  document.querySelectorAll("[data-figures-jour]").forEach(b => b.onclick = () => {
    const date = b.dataset.figuresJour, type = b.dataset.typeFigures;
    const enlever = choixFigures(date) === type;
    const surveiller = [date, decalerDate(date, 1), dateDuJour(lundiDeDate(date), "dimanche")];
    const avant = surveiller.flatMap(alertesFigures);
    choisirFigures(date, enlever ? null : type);
    const nouvelle = enlever ? null : surveiller.flatMap(alertesFigures).find(m => !avant.includes(m));
    if (nouvelle) toast("⚠️ " + nouvelle.split(" : ")[0]);
    afficher({ garderDefilement: true });
  });
  document.querySelectorAll("[data-voir-type]").forEach(b => b.onclick = () => {
    filtreFigures = "tout"; filtreType = b.dataset.voirType;
    location.hash = "#/figures";
  });
}

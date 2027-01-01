/* =====================================================================
   CHRONO-FIGURES.JS — le chrono de ta séance de figures (20 ou 30 min).

   Il reste affiché en haut de l'écran pendant que tu changes de figure,
   et il sonne à la fin. Les durées sont dans figures-programme.js
   (TYPES_FIGURES : 20 min pour l'équilibre, 30 min pour la force).

   Il est séparé du minuteur des tenues et des repos (app.js) : les deux
   peuvent tourner en même temps. Il est gardé dans une petite mémoire à
   part, jamais avec tes données d'entraînement.
   ===================================================================== */
"use strict";

const OUBLI_CHRONO = 3 * 60 * 60 * 1000; // un chrono laissé plus de 3 h est oublié
const cleChrono = () => CLE_STOCKAGE + "-chrono";

// { type, duree, fin, restant, maj } (en millisecondes), ou null s'il n'y a pas de chrono.
// Il tourne : "fin" est l'heure de fin. En pause : "restant" est le temps qui reste.
// Fini : "fin" est vide et "restant" vaut 0.
let chronoSeance = null;
let ticSeance = null, ecranSeance = null;

const chronoTourne = () => !!chronoSeance && chronoSeance.fin !== null;
const resteChronoSeance = () => !chronoSeance ? 0
  : Math.max(0, chronoTourne() ? chronoSeance.fin - Date.now() : chronoSeance.restant);

// Tout changement passe ici : on le retient, puis on met l'écran à jour
function changerChronoSeance(etat) {
  chronoSeance = etat && { ...etat, maj: Date.now() };
  try {
    if (chronoSeance) localStorage.setItem(cleChrono(), JSON.stringify(chronoSeance));
    else localStorage.removeItem(cleChrono());
  } catch {}
  suivreChronoSeance();
}

function suivreChronoSeance() {
  clearInterval(ticSeance);
  ticSeance = chronoTourne() ? setInterval(ticChronoSeance, 500) : null;
  garderEcranAllume();
  dessinerChronoSeance();
}

function lancerChronoSeance(type) {
  debloquerSon(); // le son doit être "débloqué" par un appui
  const duree = TYPES_FIGURES[type].minutes * 60000;
  changerChronoSeance({ type, duree, fin: Date.now() + duree, restant: null });
}

function pauseChronoSeance() {
  if (!chronoTourne()) return;
  if (!resteChronoSeance()) finirChronoSeance();
  else changerChronoSeance({ ...chronoSeance, restant: resteChronoSeance(), fin: null });
}

function reprendreChronoSeance() {
  if (!chronoSeance || chronoTourne() || !chronoSeance.restant) return;
  debloquerSon();
  changerChronoSeance({ ...chronoSeance, fin: Date.now() + chronoSeance.restant, restant: null });
}

const arreterChronoSeance = () => changerChronoSeance(null);

function finirChronoSeance() {
  changerChronoSeance({ ...chronoSeance, fin: null, restant: 0 });
  sonnerFinSeance();
}

// En pleine tenue, on attend que tu redescendes avant de sonner
const enPleineTenue = () => minuteur.fin !== null && minuteur.genre === "travail";

function ticChronoSeance() {
  if (!chronoTourne()) return;
  if (!resteChronoSeance() && !enPleineTenue()) finirChronoSeance();
  else dessinerChronoSeance();
}

// Trois fois la sonnerie habituelle, pour ne pas la confondre avec la fin d'une tenue
function sonnerFinSeance() {
  debloquerSon();
  [0, 900, 1800].forEach(ms => setTimeout(signalFin, ms));
}

// Un téléphone verrouillé met l'app en pause et ne sonne pas : on garde l'écran allumé
function garderEcranAllume() {
  try {
    if (!chronoTourne()) { ecranSeance?.release().catch(() => {}); ecranSeance = null; return; }
    if (ecranSeance && !ecranSeance.released) return;
    navigator.wakeLock?.request("screen").then(verrou => {
      if (chronoTourne() && (!ecranSeance || ecranSeance.released)) ecranSeance = verrou;
      else verrou.release();
    }).catch(() => {});
  } catch {}
}

// À l'ouverture de l'app : reprend le chrono là où il en est
function restaurerChronoSeance() {
  let lu = null;
  try { lu = JSON.parse(localStorage.getItem(cleChrono())); } catch {}
  const nombre = Number.isFinite;
  const valable = lu && Object.hasOwn(TYPES_FIGURES, lu.type) && nombre(lu.duree) && nombre(lu.maj)
    && (nombre(lu.fin) || (lu.fin === null && nombre(lu.restant)))
    && Date.now() - lu.maj < OUBLI_CHRONO;
  if (!valable) { arreterChronoSeance(); return; }
  chronoSeance = lu;
  suivreChronoSeance();
  ticChronoSeance();
  // Le son a besoin d'un appui après chaque ouverture : le premier appui suffit
  document.addEventListener("pointerdown", debloquerSon, { once: true });
}

/* ---------- L'affichage ---------- */

// La barre en haut de l'écran. Les boutons ne sont refaits que quand l'état change.
function dessinerChronoSeance() {
  const zone = $("#chrono-seance");
  if (!zone) return;
  zone.hidden = !chronoSeance;
  document.body.classList.toggle("avec-chrono", !!chronoSeance);
  if (!chronoSeance) { zone.innerHTML = ""; delete zone.dataset.etat; return; }

  const { type, duree } = chronoSeance, t = TYPES_FIGURES[type], reste = resteChronoSeance();
  const etat = chronoTourne() ? "tourne" : reste ? "pause" : "fini";
  if (zone.dataset.etat !== etat + type) {
    zone.dataset.etat = etat + type;
    zone.className = `chrono-seance type-${type} ${etat}`;
    const bouton = (action, texte, classe = "") => `<button data-chrono="${action}" class="${classe}">${texte}</button>`;
    zone.innerHTML = etat === "fini"
      ? `<strong class="chrono-nom" role="status">👏 Séance finie : ${Math.round(duree / 60000)} min</strong>${bouton("arreter", "OK", "principal")}`
      : `<span class="chrono-nom">${t.nom}</span><span class="chrono-temps" role="timer"></span>
        ${etat === "tourne" ? bouton("pause", "⏸ Pause") : bouton("arreter", "Arrêter") + bouton("reprendre", "▶ Reprendre", "principal")}
        <span class="chrono-avance"></span>`;
    const actions = { pause: pauseChronoSeance, reprendre: reprendreChronoSeance, arreter: arreterChronoSeance };
    zone.querySelectorAll("[data-chrono]").forEach(b => b.onclick = () => actions[b.dataset.chrono]());
  }
  if (etat === "fini") return;
  zone.querySelector(".chrono-temps").textContent = mmss(Math.ceil(reste / 1000));
  zone.querySelector(".chrono-avance").style.width = `${100 * (1 - reste / duree)}%`;
}

const boutonChrono = (type, texte, classe = "") =>
  `<button class="bouton petit type-${type} ${classe}" data-lancer-chrono="${type}">▶ ${texte} <small>${TYPES_FIGURES[type].minutes} min</small></button>`;

// En haut de l'onglet Figures : le type choisi aujourd'hui passe en premier
function carteChronoSeance() {
  const choisi = choixFigures(aujourdhuiISO());
  const types = Object.keys(TYPES_FIGURES).sort((a, b) => (b === choisi) - (a === choisi));
  return `<section class="carte lancer-chrono">
      <h2>⏱️ Chrono de ta séance</h2>
      <div class="rangee">${types.map(t => boutonChrono(t, TYPES_FIGURES[t].nom, choisi && t !== choisi ? "secondaire" : "")).join("")}</div>
      <p class="doux petit-texte">Échauffe-toi d'abord. Ensuite, change de figure quand tu veux : le chrono continue. Garde l'app ouverte pour entendre la sonnerie.</p>
    </section>`;
}

function brancherChronoSeance() {
  document.querySelectorAll("[data-lancer-chrono]").forEach(b => b.onclick = () => lancerChronoSeance(b.dataset.lancerChrono));
}

// Quand tu reviens sur l'app : l'heure, l'écran et le son se remettent à jour tout de suite
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState !== "visible" || !chronoTourne()) return;
  if (audio) debloquerSon();
  garderEcranAllume();
  ticChronoSeance();
});

/* =====================================================================
   TESTS.JS — simule plusieurs semaines de séances fictives et montre
   ce que l'app propose à chaque fois. Ouvre tests.html pour les voir.
   Rien ici ne touche à tes vraies données (mode test).
   ===================================================================== */
"use strict";

const DEBUT = new Date("2026-01-05T18:00:00"); // un lundi fictif
let verifs = [];   // { ok, texte }
let html = "";

function verifier(condition, texte) { verifs.push({ ok: !!condition, texte }); return condition; }

// Remet l'app à zéro (données de test vides, phase "complète" : séries pleines)
function reinitialiser() {
  donnees = donneesVides();
  donnees.dateDebut = "2025-01-01";
}

// Ajoute une séance fictive au journal, "jour" jours après DEBUT.
// series = "ok" -> toutes les séries à l'objectif ; "moins1" -> une rep de moins sur la dernière série
function seanceFictive(idExo, jour, { series = "ok", resultat = null } = {}) {
  const p = prevu(idExo);
  if (series === "ok") series = Array(p.series).fill(p.objectif);
  if (series === "moins1") series = Array(p.series).fill(p.objectif).map((r, i, t) => i === t.length - 1 ? r - 1 : r);
  const e = {
    id: "test" + jour + Math.random(), date: new Date(DEBUT.getTime() + jour * UN_JOUR).toISOString(),
    seance: "test", exo: idExo,
    resultat: resultat || (series ? resultatDepuisSeries(series, p.objectif, p.series) : "dur"),
    series, chargeKg: p.chargeKg, objectif: p.objectif, seriesPrevues: p.series, version: p.version, douleur: []
  };
  donnees.journal.push(e);
  return e;
}

// Joue un scénario : liste de séances, l'app analyse après chacune.
// On accepte les propositions (comme si tu appuyais sur "Accepter").
function scenario(titre, explication, idExo, seances, { accepter = true, preparer = null } = {}) {
  reinitialiser();
  if (preparer) preparer();
  const exo = PROGRAMME.exercices[idExo];
  const lignes = [];
  for (const s of seances) {
    const e = seanceFictive(idExo, s.jour, s);
    const a = analyser(idExo);
    lignes.push({ jour: s.jour, e, a });
    verifier(a && a.raison && a.raison.length > 30, `${titre} — jour ${s.jour} : l'app explique pourquoi`);
    if (accepter && a && a.changement && !a.traitee) accepterProposition(idExo);
  }
  html += `<section class="carte"><h2>${titre}</h2><p class="doux">${explication}</p>
    <p class="doux">Exercice : <strong>${exo.nom}</strong> (objectif de départ ${exo.objectif} ${unite(exo)}${avecCharge(exo) ? ", " + kg(exo.chargeKg) + ", plafond " + exo.max : ""})</p>
    <div class="defile"><table><tr><th>Jour</th><th>Ce que tu as fait</th><th>Ce que l'app propose</th><th class="raison">Pourquoi</th></tr>
    ${lignes.map(l => `<tr>
      <td>S${Math.floor(l.jour / 7) + 1} · j${l.jour}</td>
      <td>${l.e.series ? l.e.series.join("/") : "« Trop dur »"}${avecCharge(exo) ? " à " + kg(l.e.chargeKg) : ""}<br><span class="doux">objectif ${l.e.objectif}${l.e.version === "facile" ? " (facile)" : ""}</span></td>
      <td><strong>${l.a.titre}</strong>${l.a.changement && accepter ? " → accepté" : ""}</td>
      <td class="raison doux">${l.a.raison}</td></tr>`).join("")}
    </table></div></section>`;
  return lignes;
}

const monte = l => l.a.sens === "monter";
const baisse = l => l.a.sens === "baisser";

/* ---------- 1. Gripper : les reps montent une par une, puis +1 kg avec prudence ---------- */
{
  const jours = [0, 3, 7, 10, 14, 17, 21, 24, 28, 31, 35];
  const l = scenario("1. Gripper : tout réussi",
    "Tu réussis l'objectif à chaque séance (2 par semaine). Les reps montent d'1 toutes les 2 séances réussies jusqu'au plafond (7), puis il faut 2 semaines et 4 séances au plafond avant +1 kg.",
    "grip-normale", jours.map(j => ({ jour: j })));
  verifier(!monte(l[0]) && monte(l[1]) && l[1].a.changement.objectif === 6, "1 — +1 rep seulement après 2 séances réussies (5 → 6)");
  verifier(l.every(x => !x.a.changement || !x.a.changement.objectif || x.a.changement.chargeKg !== undefined || x.a.changement.objectif - x.e.objectif === 1), "1 — les reps montent toujours d'1 seule rep");
  const montees = l.filter(x => x.a.changement?.chargeKg !== undefined);
  verifier(montees.length === 1 && montees[0].jour === 28, "1 — +1 kg seulement au jour 28 (2 semaines et 4 séances au plafond de 7)");
  verifier(montees[0]?.a.changement.chargeKg === 11 && montees[0]?.a.changement.objectif === 5, "1 — un seul cran (10 → 11 kg) et l'objectif revient à 5");
}

/* ---------- 2. Pompes : progression régulière, une séance ratée remet le compteur ---------- */
{
  const l = scenario("2. Pompes : une séance moins bonne au milieu",
    "2 séances réussies → +1 rep. Une séance un peu en dessous : on garde l'objectif et le compteur repart.",
    "pompes-classiques", [
      { jour: 0 }, { jour: 4 },                  // -> 11
      { jour: 7 }, { jour: 11, series: "moins1" }, // presque : on garde 11
      { jour: 14 }, { jour: 18 }                 // -> 12
    ]);
  verifier(monte(l[1]) && l[1].a.changement.objectif === 11, "2 — 10 → 11 après 2 séances réussies");
  verifier(l[3].a.sens === "rester" && !l[3].a.changement, "2 — une rep de moins : on garde l'objectif, rien ne change");
  verifier(!monte(l[4]) && monte(l[5]) && l[5].a.changement.objectif === 12, "2 — le compteur repart : 11 → 12 seulement après 2 nouvelles réussites");
}

/* ---------- 3. Trop dur ---------- */
{
  const l = scenario("3. Trop dur",
    "En version normale : l'app propose d'abord la version facile. Déjà en facile : -1 rep.",
    "pompes-classiques", [
      { jour: 0, series: null, resultat: "dur" },  // normale -> facile
      { jour: 4, series: [4, 3, 3] }               // facile, loin de l'objectif -> -1 rep
    ]);
  verifier(baisse(l[0]) && l[0].a.changement.version === "facile", "3 — trop dur en version normale : passer en version facile");
  verifier(baisse(l[1]) && l[1].a.changement.objectif === 9, "3 — trop dur en facile : -1 rep (10 → 9)");
  const g = scenario("3 bis. Gripper trop dur",
    "Au minimum de reps (5) : on baisse d'un cran de charge.",
    "grip-normale", [{ jour: 0, series: [3, 3, 2, 2] }]);
  verifier(baisse(g[0]) && g[0].a.changement.chargeKg === 9, "3 bis — gripper au minimum de reps : -1 kg (10 → 9)");
}

/* ---------- 4. Version facile -> normale ---------- */
{
  const l = scenario("4. Version facile (pompes diamant)",
    "L'exercice commence en version facile (reprise). Il faut 2 semaines et 4 séances réussies avant de proposer la version normale.",
    "pompes-diamant", [0, 4, 7, 11, 14].map(j => ({ jour: j })));
  verifier(l[0].e.version === "facile", "4 — la séance est notée en version facile");
  verifier(l.slice(0, 4).every(x => !monte(x)), "4 — pas de changement avant 2 semaines");
  verifier(monte(l[4]) && l[4].a.changement.version === "normale", "4 — puis : passer en version normale, même objectif");
}

/* ---------- 5. Séances espacées (prudence gripper) ---------- */
{
  const l = scenario("5. Gripper : séances espacées au plafond",
    "Au plafond de reps, 2 séances à 14 jours d'écart ne suffisent pas : il en faut au moins 4.",
    "grip-normale", [{ jour: 0 }, { jour: 14 }, { jour: 17 }, { jour: 21 }],
    { preparer: () => { donnees.ajustements["grip-normale"] = { objectif: 7 }; } });
  verifier(l.slice(0, 3).every(x => !x.a.changement?.chargeKg), "5 — pas de +1 kg avec seulement 2 ou 3 séances au plafond");
  verifier(l[3].a.changement?.chargeKg === 11, "5 — +1 kg à la 4e séance au plafond (plus de 2 semaines)");
}

/* ---------- 6. Gripper au maximum ---------- */
{
  const max = REGLES.chargeMaxKg;
  const l = scenario(`6. Gripper au maximum (${max} kg = nouveau gripper à fond)`, "Au maximum du nouveau gripper, l'app ne propose plus de monter.",
    "grip-normale", [0, 3, 7, 10, 14].map(j => ({ jour: j })),
    { preparer: () => { donnees.ajustements["grip-normale"] = { chargeKg: max, objectif: 7 }; } });
  verifier(l.every(x => !x.a.changement || (x.a.changement.chargeKg ?? max) <= max), `6 — jamais au-dessus de ${max} kg`);
  verifier(/maximale/.test(l[4].a.titre), "6 — message « charge maximale atteinte »");
}

/* ---------- 6 bis. Passage de l'ancien au nouveau gripper ---------- */
{
  const l = scenario("6 bis. Gripper : passage au nouveau gripper",
    "À 11 kg (maximum de l'ancien gripper), au plafond de reps depuis 2 semaines : l'app propose le nouveau gripper (5 tours ½), puis continue par ½ tour.",
    "grip-normale", [0, 3, 7, 10, 14, 17, 21, 24, 28, 31, 35, 38, 42].map(j => ({ jour: j })),
    { preparer: () => { donnees.ajustements["grip-normale"] = { chargeKg: 11, objectif: 7 }; } });
  const passage = l.find(x => x.a.changement?.chargeKg === 12);
  verifier(passage && /nouveau gripper/.test(passage.a.titre) && /5 tours ½/.test(passage.a.titre), "6 bis — 11 → 12 kg : « Passer au nouveau gripper (5 tours ½) ? »");
  verifier(passage && /desserre la molette à fond/.test(passage.a.raison), "6 bis — l'app explique comment régler le nouveau gripper");
  verifier(passage && passage.a.changement.objectif === PROGRAMME.exercices["grip-normale"].objectif, "6 bis — l'objectif revient au départ, comme pour +1 kg");
  verifier(l.every(x => !x.a.changement?.chargeKg || x.a.changement.chargeKg <= 12 || x.jour > passage.jour), "6 bis — un seul cran à la fois");
}

/* ---------- 6 ter. Conversion kg <-> tours ---------- */
{
  verifier(!reglageGripper(2).nouveau && !reglageGripper(10).nouveau && !reglageGripper(11).nouveau, "6 ter — jusqu'à 11 kg : ancien gripper");
  verifier(reglageGripper(12).tours === 5.5 && reglageGripper(13).tours === 6 && reglageGripper(14).tours === 6.5, "6 ter — 12 kg = 5 tours ½, 13 kg = 6 tours, 14 kg = 6 tours ½ (calé sur ton essai)");
  verifier(reglageGripper(REGLES.chargeMaxKg).tours === REGLES.grippers.nouveauToursMax, "6 ter — le maximum = nouveau gripper à fond (24 tours)");
  verifier(chargeDepuisTours(5.5) === 12 && chargeDepuisTours(6) === 13, "6 ter — tours → kg : 5 tours ½ = 12 kg, 6 tours = 13 kg");
  verifier(texteTours(0.5) === "½ tour" && texteTours(1) === "1 tour" && texteTours(1.5) === "1 tour ½" && texteTours(3) === "3 tours", "6 ter — textes des tours");
  verifier(texteCharge(10) === "10 kg" && texteCharge(12) === "5 tours ½ (nouveau gripper)", "6 ter — texte de la charge selon le gripper");
  verifier(vraisKg(10) === 14 && vraisKg(11) === 15 && vraisKg(9) === 11 && vraisKg(8) === 9 && vraisKg(2) === 2 && vraisKg(3) === 3.2 && vraisKg(4) === 5,
    "6 ter — vrais kg de l'ancien gripper (mesurés) : 10 → 14, 11 → 15, 9 → 11, 8 → 9, 2 → 2, 3 → 3,2, 4 → 5");
  verifier(vraisKg(5) === null, "6 ter — réglage jamais mesuré : pas de vrais kg inventés");
  verifier(vraisKg(12) >= 16 && vraisKg(12) <= 17.5, "6 ter — nouveau gripper à 5 tours ½ : entre 16 et 17,5 kg réels");
  // Baisse : du nouveau gripper (12 kg) on repasse sur l'ancien (11 kg)
  reinitialiser();
  donnees.ajustements["grip-normale"] = { chargeKg: 12, objectif: PROGRAMME.exercices["grip-normale"].objectif };
  seanceFictive("grip-normale", 0, { series: null, resultat: "dur" });
  const b = analyser("grip-normale");
  verifier(b.changement?.chargeKg === 11 && /ancien gripper/.test(b.raison), "6 ter — « Trop dur » au nouveau gripper (12 kg) : retour à l'ancien à 11 kg");
}

/* ---------- 8. Plafond -> variante plus dure ---------- */
{
  const l = scenario("8. Squat : plafond puis variante plus dure",
    "Plafond du squat : 25. Au plafond, l'app propose la fente bulgare toutes les 2 séances réussies. Ici on refuse (Ignorer) : on reste au squat, puis elle le repropose.",
    "squat", [0, 3, 7, 10, 14, 17].map(j => ({ jour: j })),
    { accepter: false, preparer: () => { donnees.ajustements["squat"] = { objectif: 25 }; } });
  verifier(l[0].a.sens === "rester" && /Plafond/.test(l[0].a.titre), "8 — 1re séance au plafond : on n'ajoute plus de reps");
  verifier(l[1].a.changement?.remplacement === "fente-bulgare", "8 — 2e séance au plafond : proposition de la fente bulgare");
  verifier(!l[2].a.changement && l[3].a.changement?.remplacement === "fente-bulgare", "8 — refusée : on reste au squat, reproposée 2 séances plus tard");
  verifier(l.every(x => !x.a.changement?.objectif || x.a.changement.objectif <= 25), "8 — jamais au-dessus du plafond de 25");
  // On accepte maintenant
  donnees.propositionsTraitees = {};
  accepterProposition("squat");
  verifier(exercicesDe("jambes")[0] === "fente-bulgare", "8 — acceptée : la fente bulgare remplace le squat dans la séance Jambes");
  verifier(prevu("fente-bulgare").objectif === 6, "8 — la variante commence à son propre objectif (6 par jambe)");
  verifier(exercicePrecedent("fente-bulgare") === "squat", "8 — on peut revenir au squat");
  delete donnees.remplacements["squat"];
  verifier(exercicesDe("jambes")[0] === "squat", "8 — retour en arrière : le squat revient dans la séance");
}

/* ---------- 9. Plafond -> alourdir le sac ---------- */
{
  const l = scenario("9. Rowing avec sac : plafond puis sac plus lourd",
    "Plafond : 20. L'app propose d'alourdir le sac et de repartir à 10.",
    "rowing-sac", [{ jour: 0 }, { jour: 3 }],
    { preparer: () => { donnees.ajustements["rowing-sac"] = { objectif: 20 }; } });
  verifier(l[1].a.titre === "Alourdir le sac ?" && l[1].a.changement?.objectif === 10, "9 — au plafond : alourdir le sac et repartir à 10");
}

/* ---------- 10. Plafond sans variante ---------- */
{
  const l = scenario("10. Pompes au mur : plafond sans variante",
    "C'est l'échauffement : au plafond, l'app conseille simplement de garder ce niveau.",
    "pompes-mur", [0, 3, 7, 10].map(j => ({ jour: j })),
    { preparer: () => { donnees.ajustements["pompes-mur"] = { objectif: 25 }; } });
  verifier(l.every(x => !x.a.changement) && /échauffement/.test(l[3].a.raison), "10 — aucun changement proposé, juste un conseil");
}

/* ---------- 7. Douleur ---------- */
{
  reinitialiser();
  const H = 3600000;
  const cas = [
    ["Signalée il y a 12 h", 12, "surveiller"],
    ["Toujours là après 30 h", 30, "reduire"],
    ["Toujours là après 6 jours", 6 * 24, "reduire"],
    ["Toujours là après 8 jours", 8 * 24, "medecin"]
  ];
  html += `<section class="carte"><h2>7. Douleur (coude)</h2>
    <p class="doux">L'app compte la durée entre le moment où tu signales la douleur et la dernière fois où tu confirmes qu'elle est toujours là.</p>
    <div class="defile"><table><tr><th>Situation</th><th>Ce que l'app propose</th></tr>`;
  for (const [texte, heures, attendu] of cas) {
    const d = { zone: "coude", debut: DEBUT.toISOString(), derniereConfirmation: new Date(DEBUT.getTime() + heures * H).toISOString() };
    const e = etatDouleur(d);
    verifier(e.niveau === attendu, `7 — ${texte} : niveau « ${attendu} »`);
    verifier(e.raison.length > 30, `7 — ${texte} : l'app explique pourquoi`);
    html += `<tr><td>${texte}</td><td>${e.raison}</td></tr>`;
  }
  html += `</table></div></section>`;
}

/* ---------- 8. Figures : à part, ne touche jamais aux exercices ---------- */
{
  donnees = donneesVides();
  const fig = PROGRAMME.figures.poirier;
  const etape = id => fig.etapes.find(e => e.id === id);
  const avant = JSON.stringify([donnees.journal, donnees.ajustements, donnees.remplacements]);

  verifier(nbValidees("poirier") === 0 && prochaineEtape("poirier").id === "niveau", "8 — poirier : au départ, rien de validé, on commence par « ai-je le niveau ? »");
  verifier(new Set(fig.etapes.map(e => e.id)).size === fig.etapes.length, "8 — chaque étape a un identifiant différent");
  verifier(fig.etapes.slice(1).every(e => e.comment.length && e.astuces.length && e.erreurs.length && e.objectif > 0), "8 — chaque étape a ses explications et un objectif");
  verifier(!etapeReussie(etape("monter"), [20, 20, null]), "8 — 2 tenues sur 3 : pas réussi");
  verifier(!etapeReussie(etape("monter"), [20, 20, 19]), "8 — 19 s au lieu de 20 : pas réussi");
  verifier(etapeReussie(etape("monter"), [20, 25, 20]), "8 — 3 tenues de 20 s : réussi");
  verifier(etapeReussie(etape("sortie"), [10]) && !etapeReussie(etape("sortie"), [9]), "8 — sorties : 10 d'affilée");

  enregistrerFigure("poirier", "monter", [20, 20, null]);
  verifier(!etapeValidee("poirier", etape("monter")), "8 — objectif pas atteint : étape pas validée");
  enregistrerFigure("poirier", "monter", [20, 20, 22]);
  verifier(donnees.figures.poirier.journal.length === 1, "8 — une seule ligne par étape et par jour");
  verifier(recordEtape("poirier", "monter") === 22, "8 — record");
  verifier(etapeValidee("poirier", etape("monter")) && nbValidees("poirier") === 1, "8 — objectif atteint : étape validée");
  verifier(prochaineEtape("poirier").id === "niveau", "8 — la suite à faire reste la première étape pas validée");
  fig.etapes[0].conditions.forEach((c, i) => {
    verifier(!etapeValidee("poirier", etape("niveau")), `8 — « ai-je le niveau ? » : pas validé avec ${i} case(s) sur ${fig.etapes[0].conditions.length}`);
    cocherCondition("poirier", c.id, true);
  });
  verifier(etapeValidee("poirier", etape("niveau")) && prochaineEtape("poirier").id === "pike", "8 — toutes les cases cochées : étape 1 validée, on passe à la suite");
  validerEtape("poirier", "pike", true);
  verifier(prochaineEtape("poirier").id === "face-mur", "8 — « Je sais déjà le faire » : validée, on passe à la suivante");
  validerEtape("poirier", "monter", false);
  verifier(!etapeValidee("poirier", etape("monter")), "8 — « Retirer la validation » fonctionne");
  enregistrerFigure("poirier", "monter", [20, 21, 22]);
  verifier(etapeValidee("poirier", etape("monter")), "8 — réussir à nouveau revalide l'étape");
  verifier(!figureReussie("poirier"), "8 — figure pas encore réussie");
  enregistrerFigure("poirier", "tenir", [30]);
  verifier(figureReussie("poirier"), "8 — 30 s sans mur : figure réussie");
  enregistrerFigure("poirier", "tenir", [null]);
  verifier(essaisEtape("poirier", "tenir").length === 0 && !figureReussie("poirier"), "8 — des cases vides effacent l'essai et la validation");
  verifier(JSON.stringify([donnees.journal, donnees.ajustements, donnees.remplacements]) === avant,
    "8 — tes exercices et ta progression ne changent pas");

  // Une case qui dépend d'une autre figure se coche toute seule quand elle est réussie
  donnees = donneesVides();
  const grenouille = PROGRAMME.figures.planche.etapes[0].conditions.find(c => c.figure === "grenouille");
  verifier(!conditionCochee("planche", grenouille), "8 — la planche demande la grenouille : pas cochée au départ");
  enregistrerFigure("grenouille", "tenir", [20]);
  verifier(conditionCochee("planche", grenouille) && !donnees.figures.planche, "8 — grenouille réussie : case cochée toute seule");
  cocherCondition("planche", "poignets", true); cocherCondition("planche", "poignets", false);
  verifier(!donnees.figures.planche.niveau.poignets, "8 — une case se décoche");
  verifier(figureCommencee("grenouille") && !figureCommencee("planche"), "8 — « en cours » seulement si quelque chose est fait");

  // Toutes les figures : rien ne manque, et chaque page s'affiche
  donnees = donneesVides();
  const figures = Object.entries(PROGRAMME.figures);
  verifier(figures.length >= 40, `8 — ${figures.length} figures`);
  Object.keys(NIVEAUX_FIGURES).forEach(n => verifier(figures.some(([, f]) => f.niveau === n), `8 — il y a des figures « ${NIVEAUX_FIGURES[n].nom} »`));
  const faux = (texte, test) => {
    const ko = figures.filter(([id, f]) => !test(f, id)).map(([id]) => id);
    verifier(ko.length === 0, `8 — ${texte}${ko.length ? " — à revoir : " + ko.join(", ") : ""}`);
  };
  faux("chaque figure a un niveau, un matériel, un but, une durée et de la sécurité", f => NIVEAUX_FIGURES[f.niveau] && f.materiel && f.but && f.duree && f.securite.length >= 3);
  faux("chaque échauffement existe", f => PROGRAMME.echauffements[f.echauffement]?.mouvements.length > 0);
  faux("chaque figure dit d'où elle vient", f => f.sources.length && f.sources.every(s => SOURCES_FIGURES[s]) && FIABILITE_FIGURES[f.fiabilite]);
  faux("la 1re étape vérifie toujours le niveau", f => f.etapes[0].type === "niveau" && f.etapes[0].conditions.length >= 2 && f.etapes.slice(1).every(e => e.type !== "niveau"));
  faux("chaque case dit quoi faire si on n'y arrive pas", f => f.etapes[0].conditions.every(c => c.texte && (c.figure ? PROGRAMME.figures[c.figure] : c.sinon)));
  faux("une figure n'en demande jamais une plus dure qu'elle", f => {
    const rang = n => Object.keys(NIVEAUX_FIGURES).indexOf(n);
    return f.etapes[0].conditions.every(c => !c.figure || rang(PROGRAMME.figures[c.figure].niveau) <= rang(f.niveau));
  });
  faux("identifiants tous différents", f => new Set(f.etapes.map(e => e.id)).size === f.etapes.length && new Set(f.etapes[0].conditions.map(c => c.id)).size === f.etapes[0].conditions.length);
  faux("chaque étape est complète", f => f.etapes.slice(1).every(e => e.nom && e.resume && e.comment.length && e.astuces.length && e.erreurs.length && e.recherche && e.objectif > 0 && e.series > 0 && (e.type === "temps" || e.mesure)));
  faux("chaque étape a son dessin", f => ILLUSTRATIONS[dessinFigure(f)]?.poses && f.etapes.slice(1).every(e => ILLUSTRATIONS[e.illustration]?.poses));
  faux("toutes les pages s'affichent (sans « undefined » ni « NaN »)", (f, id) =>
    [pageFigure(id), ...f.etapes.map(e => pageEtape(id, e.id))].every(p => p.html.length > 200 && !/undefined|NaN|\[object/.test(p.html)));
  // Aucune boucle du genre « A demande B qui demande A »
  const boucle = (id, vus = []) => vus.includes(id) || PROGRAMME.figures[id].etapes[0].conditions.some(c => c.figure && boucle(c.figure, [...vus, id]));
  faux("pas de boucle entre les figures", (f, id) => !boucle(id));
  const combien = html => (html.match(/class="carte-fig /g) || []).length;
  filtreFigures = "tout"; const tout = combien(pageFigures().html);
  const parNiveau = Object.keys(NIVEAUX_FIGURES).map(n => { filtreFigures = n; return combien(pageFigures().html); });
  filtreFigures = "tout";
  verifier(tout === figures.length && parNiveau.reduce((a, b) => a + b, 0) === figures.length, `8 — le tri montre tout : ${parNiveau.join(" + ")} = ${tout}`);
  verifier(JSON.stringify(donnees) === JSON.stringify(donneesVides()), "8 — regarder les figures n'écrit rien dans tes données");
  donnees = donneesVides();
}

/* ---------- 9. La case « Figures » de chaque jour : équilibre ou force ----------
   Les bonnes réponses sont écrites à la main ici, sans utiliser les calculs de
   l'app : si l'app se trompe, les deux ne sont plus d'accord et c'est signalé. */
{
  const essai = (texte, test) => {
    let ok = false, erreur = "";
    try { ok = test(); } catch (e) { erreur = ` — erreur : ${e.message}`; }
    verifier(ok, `9 — ${texte}${erreur}`);
  };
  // n jours après une date (calcul à part, exprès différent de celui de l'app)
  const plus = (iso, n) => { const [a, m, j] = iso.split("-").map(Number); return new Date(Date.UTC(a, m - 1, j + n)).toISOString().slice(0, 10); };
  const LUNDI = "2030-01-07"; // un lundi dans le futur
  const remettre = () => { donnees = donneesVides(); donnees.dateDebut = "2025-01-01"; };
  // "F.E...." = lundi force, mercredi équilibre
  const remplir = (lettres, lundi = LUNDI) => { remettre(); [...lettres].forEach((l, i) => { if (l !== ".") choisirFigures(plus(lundi, i), l === "F" ? "force" : "equilibre"); }); };
  const surSemaine = (fn, n = 7, lundi = LUNDI) => Array.from({ length: n }, (_, i) => fn(plus(lundi, i)) ? "1" : "0").join("");
  const alertes = (n, lundi) => surSemaine(d => alertesFigures(d).length > 0, n, lundi);
  const repos = (n, lundi) => surSemaine(forceAuRepos, n, lundi);

  // Le classement
  const parType = t => Object.keys(PROGRAMME.figures).filter(id => PROGRAMME.figures[id].type === t);
  essai("chaque figure est classée équilibre ou force", () => parType("equilibre").length + parType("force").length === Object.keys(PROGRAMME.figures).length);
  essai("équilibre : poirier, grenouille, trépied, marcher sur les mains", () => ["poirier", "grenouille", "trepied", "marche-mains"].every(id => parType("equilibre").includes(id)));
  essai("force : pistol squat, L-sit, front lever, muscle-up, planche", () => ["pistol-squat", "l-sit", "front-lever", "muscle-up", "planche"].every(id => parType("force").includes(id)));
  essai("chaque figure de force dit quels muscles elle fatigue", () => parType("force").every(id => PROGRAMME.figures[id].muscles?.length && PROGRAMME.figures[id].muscles.every(m => ["pousser", "tirer", "jambes", "abdos"].includes(m))));

  // Choisir, changer, enlever
  essai("au départ, rien n'est choisi et aucun message", () => { remettre(); return choixFigures(LUNDI) === null && alertes() === "0000000" && repos() === "0000000"; });
  essai("équilibre = 20 min, force = 30 min", () => {
    remplir("EF"); const [e, f] = [ligneFigures(LUNDI), ligneFigures(plus(LUNDI, 1))];
    return /20 min/.test(e) && !/30 min/.test(e) && /30 min/.test(f) && !/20 min/.test(f);
  });
  essai("les durées ne comptent jamais l'échauffement, comme tes autres séances", () => ["equilibre", "force"].every(t => {
    remettre(); choisirFigures(aujourdhuiISO(), t);
    const textes = [figuresDuJour(aujourdhuiISO()), ...parType(t).map(id => pageFigure(id).html)].map(h => { const d = document.createElement("div"); d.innerHTML = h; return d.textContent; });
    return textes.every(h => h.includes("sans compter l'échauffement") && !/avec l'échauffement|échauffement compris/.test(h));
  }));
  essai("le choix va au bon jour, et seulement à lui", () => { remplir("..F"); return surSemaine(d => choixFigures(d) === "force") === "0010000"; });
  essai("changer d'avis remplace le choix", () => { remplir("F"); choisirFigures(LUNDI, "equilibre"); return choixFigures(LUNDI) === "equilibre" && repos() === "0000000"; });
  essai("enlever le choix ne laisse rien", () => { remplir("F"); choisirFigures(LUNDI, null); return choixFigures(LUNDI) === null && JSON.stringify(donnees.figuresSemaine) === "{}"; });

  // Force : un jour de repos
  essai("force le mardi : repos de la force le mercredi, et seulement le mercredi", () => { remplir(".F"); return repos() === "0010000"; });
  essai("force un jour sur deux : aucun avertissement", () => { remplir("F.F.F.F"); return alertes() === "0000000"; });
  essai("force 2 jours d'affilée : avertissement le 2e jour", () => { remplir(".FF"); return alertes() === "0010000" && /dangereux/.test(alertesFigures(plus(LUNDI, 2))[0]); });
  essai("force 2 jours d'affilée : rien n'est bloqué", () => { remplir(".FF"); return choixFigures(plus(LUNDI, 1)) === "force" && choixFigures(plus(LUNDI, 2)) === "force"; });
  essai("force 3 jours d'affilée : avertissement le 2e et le 3e jour", () => { remplir("FFF"); return alertes() === "0110000"; });
  essai("force le dimanche : repos le lundi de la semaine d'après", () => { remplir("......F"); return repos(9) === "000000010"; });
  essai("force le dimanche puis le lundi : avertissement le lundi", () => { remplir("......FF"); return alertes(9) === "000000010"; });
  essai("le lendemain d'une force, l'équilibre ne déclenche rien", () => { remplir("FE.FE"); return alertes() === "0000000"; });

  // Équilibre : à partir de 5 fois dans la semaine
  essai("équilibre 4 fois dans la semaine, même d'affilée : aucun avertissement", () => { remplir("EEEE"); return alertes() === "0000000"; });
  essai("équilibre 5 fois : avertissement à la 5e", () => { remplir("EEEEE"); return alertes() === "0000100" && /dangereux/.test(alertesFigures(plus(LUNDI, 4))[0]); });
  essai("5 fois, mais pas d'affilée : avertissement aussi", () => { remplir("EE.EE.E"); return alertes() === "0000001"; });
  essai("équilibre 7 fois : avertissement à la 5e, 6e et 7e, rien n'est bloqué", () => { remplir("EEEEEEE"); return alertes() === "0000111" && surSemaine(d => choixFigures(d) === "equilibre") === "1111111"; });
  essai("le compte repart à zéro le lundi", () => { remplir("...EEEEEEE"); return alertes(10) === "0000000000"; });
  essai("la force ne compte pas dans les 5 fois équilibre", () => { remplir("EEEEF.F"); return alertes() === "0000000"; });

  // Ce qui est vraiment noté compte, même sans l'avoir choisi dans le planning
  const noter = (fig, date) => { figureModifiable(fig).journal.push({ date, etape: PROGRAMME.figures[fig].etapes[1].id, valeurs: [1] }); };
  essai("une figure de force notée sans être choisie compte : repos le lendemain", () => { remettre(); noter("pistol-squat", LUNDI); return repos() === "0100000"; });
  essai("une figure d'équilibre notée sans être choisie compte dans les 5 fois", () => { remplir("EEEE"); noter("poirier", plus(LUNDI, 5)); return alertes() === "0000010"; });
  essai("noter ce qu'on a choisi ne compte pas double", () => { remplir("EEEE"); [0, 1, 2, 3].forEach(n => { noter("poirier", plus(LUNDI, n)); noter("grenouille", plus(LUNDI, n)); }); return alertes() === "0000000"; });

  // Force : ce qui va bien chaque jour, selon les vraies séances (v = juste avant la séance, l = libre, x = trop proche)
  const ATTENDU = { pousser: "vxlxvxx", tirer: "xllxvxv", jambes: "lxvxxvx", abdos: "vxllxvx" };
  const lettres = m => Array.from({ length: 7 }, (_, i) => ({ avant: "v", libre: "l", fatigue: "x" })[etatMuscle(m, plus(LUNDI, i))]).join("");
  for (const [m, attendu] of Object.entries(ATTENDU)) essai(`force « ${m} » : les bons jours de la semaine (${attendu})`, () => { remettre(); return lettres(m) === attendu; });
  essai("séance jambes décalée au jeudi : le mercredi devient trop proche, le jeudi devient bon", () => {
    remettre(); decaler(planSemaine(LUNDI).mercredi.find(e => e.cle === "jambes"), "jeudi", LUNDI);
    return lettres("jambes") === "llxvxvx";
  });
  essai("la veille, une séance ratée ne compte pas ; une séance faite compte", () => {
    remettre(); const mardi = "2026-01-06"; // dans le passé
    const ratee = etatMuscle("pousser", mardi);
    exercicesDe("pousser").forEach(exo => donnees.journal.push({ id: "t" + exo, date: new Date("2026-01-05T18:00:00").toISOString(), seance: "pousser", exo }));
    return ratee === "libre" && etatMuscle("pousser", mardi) === "fatigue";
  });

  // Les idées de figures
  const idees = (date, type) => ideesFigures(date, type).map(i => i.id);
  essai("les idées sont du bon type, 3 au plus, et jamais « dur » au début", () => { remettre(); return [0, 1, 2, 3, 4, 5, 6].every(n => ["force", "equilibre"].every(t => {
    const l = idees(plus(LUNDI, n), t);
    return l.length > 0 && l.length <= 3 && l.every(id => PROGRAMME.figures[id].type === t && ["facile", "moyen"].includes(PROGRAMME.figures[id].niveau));
  })); });
  essai("force le mercredi : le pistol squat, juste avant les jambes", () => { remettre(); return ideesFigures(plus(LUNDI, 2), "force").some(i => i.id === "pistol-squat" && /Jambes/.test(i.avant)); });
  essai("force le mardi : rien pour les pompes, les abdos ni les jambes", () => { remettre(); return idees(plus(LUNDI, 1), "force").every(id => PROGRAMME.figures[id].muscles.join() === "tirer"); });
  essai("la figure que tu travailles déjà passe en premier", () => { remettre(); noter("poirier", "2029-12-01"); return idees(LUNDI, "equilibre")[0] === "poirier"; });
  essai("une figure réussie n'est plus proposée", () => { remettre(); validerEtape("grenouille", PROGRAMME.figures.grenouille.etapes.at(-1).id, true); return !idees(LUNDI, "equilibre").includes("grenouille"); });

  // Rien ne se décale : deux ans de choix au hasard, comparés à un calcul à part
  essai("2 ans de semaines au hasard : messages justes, planning et progression identiques", () => {
    remettre();
    seanceFictive("pompes-classiques", 0); seanceFictive("squat", 2);
    const DEPART = "2028-01-03", SEMAINES = 104; // un lundi ; avec un 29 février et les changements d'heure
    decaler(planSemaine(DEPART).lundi[0], "mardi", DEPART);
    decaler(planSemaine(plus(DEPART, 70)).dimanche[0], "jeudi", plus(DEPART, 70));
    const photo = () => JSON.stringify([
      Array.from({ length: SEMAINES }, (_, s) => plus(DEPART, 7 * s)).concat(lundiDe()).map(l => [planSemaine(l), bilanSemaine(l), seancesRatees(l)]),
      Object.keys(PROGRAMME.exercices).map(id => prevu(id)), propositionsEnAttente(), { ...donnees, figuresSemaine: 0 }]);
    const avant = photo();
    let graine = 7; const hasard = () => (graine = (graine * 16807) % 2147483647) / 2147483647;
    const choix = Array.from({ length: SEMAINES * 7 }, () => { const x = hasard(); return x < 0.45 ? "equilibre" : x < 0.75 ? "force" : null; });
    choix.forEach((c, i) => { if (c) choisirFigures(plus(DEPART, i), c); });
    let faux = 0, nbForce = 0, nbEquilibre = 0;
    choix.forEach((c, i) => {
      const date = plus(DEPART, i);
      const deSuite = c === "force" && choix[i - 1] === "force";
      const trop = c === "equilibre" && choix.slice(i - (i % 7), i + 1).filter(x => x === "equilibre").length >= 5;
      if (deSuite) nbForce++;
      if (trop) nbEquilibre++;
      if (choixFigures(date) !== c || alertesFigures(date).length !== (deSuite || trop ? 1 : 0) || forceAuRepos(date) !== (choix[i - 1] === "force")) faux++;
    });
    return faux === 0 && nbForce > 20 && nbEquilibre > 20 && photo() === avant;
  });
  essai("une ancienne sauvegarde sans cette case marche toujours", () => {
    remettre(); delete donnees.figuresSemaine;
    const lu = choixFigures(LUNDI) === null && alertesFigures(LUNDI).length === 0;
    choisirFigures(LUNDI, "force");
    return lu && choixFigures(LUNDI) === "force";
  });
  essai("le planning affiche la case Figures 7 jours sur 7, sans « undefined »", () => {
    remettre(); const lundi = lundiDe();
    [..."FFEEEEE"].forEach((l, i) => choisirFigures(plus(lundi, i), l === "F" ? "force" : "equilibre"));
    const h = pagePlanning().html;
    return Array.from({ length: 7 }, (_, i) => plus(lundi, i)).every(d => h.split(`data-figures-jour="${d}"`).length >= 3) && !/undefined|NaN|\[object/.test(h);
  });
  // On appuie pour de vrai sur les boutons, et on lit ce qui s'affiche
  {
    const zone = document.createElement("div"); zone.hidden = true; document.body.appendChild(zone);
    const garde = [afficher, toast]; let bulles = [];
    afficher = () => { zone.innerHTML = pagePlanning().html; brancherFiguresSemaine(); };
    toast = t => bulles.push(t);
    const jour = n => plus(lundiDe(), n);
    const bouton = (n, type, ou = ".semaine") => zone.querySelector(`${ou} [data-figures-jour="${jour(n)}"][data-type-figures="${type}"]`);
    const texteJour = n => bouton(n, "force").closest(".figures-jour").textContent;
    const allumes = () => [...zone.querySelectorAll('.semaine [data-figures-jour][aria-pressed="true"]')].map(b => b.dataset.figuresJour + " " + b.dataset.typeFigures).join();
    const debut = () => { remettre(); bulles = []; afficher(); };

    essai("bouton Force d'un jour : enregistre Force, ce jour-là, et s'allume tout seul", () => [0, 1, 2, 3, 4, 5, 6].every(n => {
      debut(); bouton(n, "force").click();
      return JSON.stringify(donnees.figuresSemaine) === JSON.stringify({ [jour(n)]: "force" }) && allumes() === jour(n) + " force";
    }));
    essai("bouton Équilibre d'un jour : enregistre Équilibre, et remplace Force", () => {
      debut(); bouton(3, "force").click(); bouton(3, "equilibre").click();
      return JSON.stringify(donnees.figuresSemaine) === JSON.stringify({ [jour(3)]: "equilibre" }) && allumes() === jour(3) + " equilibre";
    });
    essai("toucher une 2e fois le même bouton l'enlève", () => { debut(); bouton(2, "force").click(); bouton(2, "force").click(); return allumes() === "" && choixFigures(jour(2)) === null; });
    essai("après Force, le lendemain affiche « Force au repos », pas les autres jours", () => {
      debut(); bouton(1, "force").click();
      return [0, 1, 2, 3, 4, 5, 6].filter(n => /Force au repos/.test(texteJour(n))).join() === "2";
    });
    essai("Force 2 jours d'affilée : l'avertissement s'affiche, avec une bulle", () => {
      debut(); bouton(1, "force").click(); const avant = zone.textContent.includes("dangereux") || bulles.length > 0;
      bouton(2, "force").click();
      return !avant && /Force 2 jours d'affilée.*dangereux/.test(texteJour(2)) && bulles.length === 1;
    });
    essai("la bulle vient aussi si on choisit le 1er des 2 jours en dernier", () => { debut(); bouton(2, "force").click(); bouton(1, "force").click(); return bulles.length === 1; });
    essai("5e Équilibre : l'avertissement s'affiche, pas avant", () => {
      debut(); [0, 1, 2, 4].forEach(n => bouton(n, "equilibre").click()); const avant = zone.textContent.includes("dangereux") || bulles.length > 0;
      bouton(6, "equilibre").click();
      return !avant && /Équilibre 5 fois.*dangereux/.test(texteJour(6)) && bulles.length === 1;
    });
    essai("la carte du jour a sa case Figures, qui suit le même choix", () => {
      debut(); const n = JOURS.indexOf(jourDuJour());
      bouton(n, "equilibre", ".jour-hero").click();
      return bouton(n, "equilibre", ".jour-hero").getAttribute("aria-pressed") === "true" && allumes() === jour(n) + " equilibre" && zone.querySelectorAll(".jour-hero .idees-figures a").length > 0;
    });
    [afficher, toast] = garde;
    zone.remove();
  }

  // Le repère Équilibre / Force dans l'onglet Figures
  const cartes = html => [...html.matchAll(/class="carte-fig [^"]*" href="#\/figure\/([^"]+)"/g)].map(m => m[1]);
  essai("le tri Équilibre / Force montre seulement les bonnes figures, et toutes", () => {
    remettre(); filtreFigures = "tout";
    const [e, f] = ["equilibre", "force"].map(t => { filtreType = t; return cartes(pageFigures().html); });
    filtreType = null;
    return e.length === 10 && f.length === 38 && e.includes("poirier") && f.includes("front-lever") && !e.some(id => f.includes(id)) && cartes(pageFigures().html).length === 48;
  });
  essai("les deux tris marchent ensemble (moyen + équilibre)", () => {
    filtreFigures = "moyen"; filtreType = "equilibre";
    const l = cartes(pageFigures().html); filtreFigures = "tout"; filtreType = null;
    return l.sort().join() === "equilibre-avant-bras,marche-mains,poirier";
  });
  essai("chaque figure affiche son type, sur sa carte et sur sa page", () => {
    remettre(); const liste = pageFigures().html;
    return liste.split('class="type-fig type-equilibre"').length === 11 && liste.split('class="type-fig type-force"').length === 39
      && /type-fig type-equilibre/.test(pageFigure("poirier").html) && /type-fig type-force/.test(pageFigure("l-sit").html);
  });
  essai("un jour sans séance avec des figures n'affiche plus « Repos »", () => {
    remettre(); const jour = jourDuJour(), seances = PROGRAMME.planning[jour], hero = () => pagePlanning().html.split("</section>")[0];
    PROGRAMME.planning[jour] = [];
    const avant = /Repos 😴/.test(hero()); choisirFigures(aujourdhuiISO(), "force"); const apres = /Repos 😴/.test(hero());
    PROGRAMME.planning[jour] = seances;
    return avant && !apres;
  });
  donnees = donneesVides();
}

/* ---------- 10. Les muscles à contracter dans les figures (et comment) ---------- */
{
  const figures = Object.entries(PROGRAMME.figures);
  const etapes = figures.flatMap(([id, f]) => f.etapes.slice(1).map(e => [id, e]));
  // Le texte de la page, comme tu le lis (sans les balises)
  const lu = html => { const d = document.createElement("div"); d.innerHTML = html; return d; };
  const propre = t => t.replace(/\s+/g, " ").trim();
  const zones = liste => liste.flatMap(c => c.zones);
  // Le 1er qui ne va pas est écrit dans le vérificateur, pour le retrouver tout de suite
  const aucun = (texte, mauvais) => verifier(mauvais.length === 0, "10 — " + texte + (mauvais.length ? ` — à revoir : ${mauvais.slice(0, 4).join(", ")}` : ""));
  const essai = (texte, test) => { let ok = false; try { ok = test(); } catch (e) { texte += ` (erreur : ${e.message})`; } verifier(ok, "10 — " + texte); };
  const quiRatent = (liste, bon) => liste.filter(x => { try { return !bon(...x); } catch (e) { return true; } });
  const nomEtape = ([id, e]) => `${id}/${e.id}`;

  donnees = donneesVides();
  const avant = JSON.stringify(donnees);

  aucun("les 48 figures disent quels muscles contracter (de 3 à 5)",
    figures.length === 48 ? quiRatent(figures, id => { const n = contractions(id).length; return n >= 3 && n <= 5; }).map(x => x[0]) : ["il n'y a pas 48 figures"]);
  aucun("chaque étape dit quels muscles contracter (de 2 à 5)",
    quiRatent(etapes, (id, e) => { const n = contractions(id, e.id).length; return n >= 2 && n <= 5; }).map(nomEtape));
  aucun("chaque muscle dit COMMENT le contracter, avec une vraie phrase",
    quiRatent([...etapes, ...figures.map(([id]) => [id, {}])], (id, e) => contractions(id, e.id).every(c => c.nom && c.comment.length >= 40 && c.comment.length <= 170 && /^[A-ZÀÉÊ].*\.$/.test(c.comment))).map(nomEtape));
  aucun("les muscles existent tous dans le schéma du corps",
    quiRatent(Object.entries(CONTRACTIONS), (id, c) => c.zones.every(z => PROGRAMME.nomsMuscles[z] && [...SILHOUETTE.devant, ...SILHOUETTE.derriere].some(([nom]) => nom === z))).map(x => x[0]));
  aucun("le même muscle n'est pas écrit deux fois dans une liste",
    quiRatent([...etapes, ...figures.map(([id]) => [id, {}])], (id, e) => { const n = contractions(id, e.id).map(c => c.nom); return new Set(n).size === n.length; }).map(nomEtape));
  aucun("aucune consigne oubliée ou mal écrite dans le fichier", (() => {
    const utilises = new Set(Object.values(MUSCLES_DES_FIGURES).flatMap(m => [...m.surtout, ...m.aussi, ...Object.values(m.etapes || {}).flat()]));
    return [...Object.keys(CONTRACTIONS).filter(c => !utilises.has(c)), ...[...utilises].filter(c => !CONTRACTIONS[c]),
      ...Object.entries(MUSCLES_DES_FIGURES).flatMap(([id, m]) => Object.keys(m.etapes || {}).filter(e => !PROGRAMME.figures[id]?.etapes.some(x => x.id === e)).map(e => id + "/" + e))];
  })());

  // Les muscles colorés vont avec le groupe déjà choisi pour la semaine (pousser, tirer, jambes, abdos)
  const DU_GROUPE = { pousser: ["epaules", "pectoraux", "triceps"], tirer: ["dorsaux", "biceps"], jambes: ["quadriceps", "fessiers"], abdos: ["abdos", "obliques"] };
  aucun("les muscles principaux vont avec le type de la figure (tirer = dos ou biceps…)",
    quiRatent(figures.filter(([, f]) => f.muscles), (id, f) => f.muscles.every(g => musclesDuSchema(id).principaux.some(z => DU_GROUPE[g].includes(z)))).map(x => x[0]));
  aucun("le schéma colore exactement les muscles de la liste",
    quiRatent(figures, id => { const s = musclesDuSchema(id), tous = new Set(zones(contractions(id)));
      return s.principaux.length > 0 && !s.principaux.some(z => s.secondaires.includes(z)) && [...tous].sort().join() === [...s.principaux, ...s.secondaires].sort().join(); }).map(x => x[0]));

  // Les muscles ne contredisent jamais le texte de l'étape
  const texteEtape = e => [e.resume, ...e.comment, ...e.astuces].join(" ");
  aucun("si l'étape dit « serre les fesses », les fessiers sont dans la liste",
    quiRatent(etapes.filter(([, e]) => /serre (bien |fort )?(le ventre et )?les fesses/i.test(texteEtape(e))), (id, e) => zones(contractions(id, e.id)).includes("fessiers")).map(nomEtape));
  aucun("si l'étape dit « serre le ventre », les abdos sont dans la liste",
    quiRatent(etapes.filter(([, e]) => /(serre|rentre) (les fesses et )?le ventre/i.test(texteEtape(e))), (id, e) => zones(contractions(id, e.id)).some(z => z === "abdos" || z === "obliques")).map(nomEtape));
  aucun("épaules vers les oreilles ou loin des oreilles : jamais les deux à la fois",
    quiRatent(etapes, (id, e) => { const t = contractions(id, e.id).map(c => c.comment).join(" ") + texteEtape(e);
      return !(/vers (les|l')\s?oreilles?/.test(t) && /loin (des|de l')\s?oreilles?|épaules basses|épaules vers le bas/i.test(t)); }).map(nomEtape));
  aucun("jambes écartées : on ne demande pas de serrer les jambes",
    quiRatent(etapes.filter(([, e]) => /cart[ée]/.test(e.id + e.nom)), (id, e) => !contractions(id, e.id).some(c => /jambes l'une contre l'autre/.test(c.comment))).map(nomEtape));
  aucun("genoux pliés : on ne demande pas de bloquer les genoux",
    quiRatent(etapes.filter(([, e]) => /^groupe/.test(e.id) || /genoux pliés|^groupé/i.test(e.nom)), (id, e) => !contractions(id, e.id).some(c => /bloquer les genoux/.test(c.comment))).map(nomEtape));

  aucun("une consigne ne parle pas de barre, d'anneaux ou de banc si la figure n'en a pas",
    quiRatent(etapes, (id, e) => { const t = contractions(id, e.id).map(c => c.comment).join(" "), m = PROGRAMME.figures[id].materiel + " " + texteEtape(e);
      return [[/la barre/, /barre/i], [/anneau/, /anneau/i], [/le banc/, /banc/i]].every(([mot, objet]) => !mot.test(t) || objet.test(m)); }).map(nomEtape));

  // Réponses écrites à la main, pour les figures les plus connues
  const premiers = (id, e) => contractions(id, e).slice(0, 2).flatMap(c => c.zones);
  essai("poirier : épaules qui poussent, ventre, fesses, cuisses, doigts", () => {
    const z = zones(contractions("poirier", "tenir")), t = contractions("poirier", "tenir").map(c => c.comment).join(" ");
    return ["epaules", "abdos", "fessiers", "quadriceps", "mains"].every(m => z.includes(m)) && /vers les oreilles/.test(t);
  });
  essai("poirier, fesses en l'air (ton étape) : pas de « serre les fesses », les hanches sont pliées", () => !zones(contractions("poirier", "pike")).includes("fessiers") && premiers("poirier", "pike").includes("epaules"));
  essai("premiers équilibres : les doigts passent en premier", () => contractions("poirier", "equilibre")[0].zones.includes("mains"));
  essai("L-sit : épaules vers le bas, loin des oreilles (le contraire du poirier)", () => /loin des oreilles/.test(contractions("l-sit", "tenir")[0].comment));
  essai("front lever : grand dorsal d'abord, bras tendus", () => contractions("front-lever", "complet")[0].zones.join() === "dorsaux" && /^Bras tendus/.test(contractions("front-lever", "complet")[0].comment));
  essai("back lever : pectoraux, avant des épaules et biceps d'abord", () => ["pectoraux", "epaules", "biceps"].every(z => musclesDuSchema("back-lever").principaux.includes(z)));
  essai("planche : épaules et omoplates d'abord, coudes bloqués", () => premiers("planche", "complet").every(z => z === "epaules") && zones(contractions("planche", "complet")).includes("triceps"));
  essai("drapeau : un bras pousse, l'autre tire, et les obliques tiennent", () => ["epaules", "triceps", "dorsaux", "obliques"].every(z => musclesDuSchema("drapeau").principaux.includes(z)));
  essai("pistol squat : cuisse et fesse d'abord, pied qui agrippe", () => musclesDuSchema("pistol-squat").principaux.sort().join() === "fessiers,quadriceps" && zones(contractions("pistol-squat", "complet")).includes("mollets"));
  essai("pont : les fesses poussent, sans écraser le bas du dos", () => /pas dans le bas du dos/.test(contractions("pont", "complet").find(c => c.zones.includes("fessiers")).comment));

  // Ce qui est vraiment affiché à l'écran
  const lignes = zone => [...zone.querySelectorAll(".contracter li")].map(l => propre(l.textContent));
  const attendu = liste => liste.map(c => propre(`${c.nom} ${c.comment}`));
  aucun("la page de chaque figure montre le schéma et la bonne liste",
    quiRatent(figures, id => { const p = lu(pageFigure(id).html); return p.querySelectorAll(".schema-muscles svg").length === 1 && p.querySelectorAll(".schema-muscles .muscle.principal").length > 0 && lignes(p).join("|") === attendu(contractions(id)).join("|"); }).map(x => x[0]));
  aucun("la page de chaque étape montre ses muscles à elle, dans l'ordre",
    quiRatent(etapes, (id, e) => { const p = lu(pageEtape(id, e.id).html); return /Muscles à contracter/.test(p.textContent) && p.querySelectorAll(".contracter").length === 1 && lignes(p).join("|") === attendu(contractions(id, e.id)).join("|"); }).map(nomEtape));
  essai("les exercices normaux gardent leur schéma « Muscles travaillés »", () => /Muscles travaillés/.test(carteMuscles({ muscles: { principaux: ["abdos"], secondaires: [] } })));
  aucun("quand les coachs ne sont pas d'accord, ou quand rien n'est écrit, la page le dit",
    quiRatent(["front-lever", "back-lever", "pont", "poirier", "chandelle", "kip-up", "victorian", "maltese", "hefesto"].map(id => [id]), id => MUSCLES_DES_FIGURES[id].avis.length > 40 && propre(lu(pageFigure(id).html).textContent).includes(propre(MUSCLES_DES_FIGURES[id].avis))).map(x => x[0]));
  aucun("chaque figure dit d'où viennent les consignes (vrais liens)",
    quiRatent(figures, id => MUSCLES_DES_FIGURES[id].sources.length > 0 && MUSCLES_DES_FIGURES[id].sources.every(s => SOURCES_MUSCLES[s][0] && /^https:\/\//.test(SOURCES_MUSCLES[s][1]) && lu(pageFigure(id).html).querySelector(`a[href="${SOURCES_MUSCLES[s][1]}"]`))).map(x => x[0]));
  verifier(JSON.stringify(donnees) === avant, "10 — regarder les muscles de toutes les figures ne change RIEN à ta progression");
  donnees = donneesVides();
}

/* ---------- 11. Le chrono de la séance de figures (20 ou 30 min) ----------
   On avance l'heure à la main, pour jouer 30 minutes en un instant. */
{
  reinitialiser();
  seanceFictive("pompes-classiques", 0);
  sauverDonnees();
  const essai = (texte, f) => { let ok = false, err = ""; try { ok = f(); } catch (e) { err = " — erreur : " + e.message; } verifier(ok, "11 — " + texte + err); };
  const avant = JSON.stringify(donnees), rangeAvant = localStorage.getItem(CLE_STOCKAGE);

  const vraieHeure = Date.now, vraieSonnerie = window.sonnerFinSeance;
  let heure = new Date("2026-03-04T18:00:00").getTime(), sonneries = 0;
  Date.now = () => heure;
  sonnerFinSeance = () => { sonneries++; };
  const MIN = 60000, passe = ms => { heure += ms; };
  const zone = document.createElement("div"); zone.id = "chrono-seance"; zone.hidden = true; document.body.appendChild(zone);
  const barre = document.createElement("div"); barre.id = "minuteur"; barre.hidden = true; document.body.appendChild(barre);
  const neuf = () => { arreterChronoSeance(); fermerMinuteur(); sonneries = 0; };
  const temps = () => zone.querySelector(".chrono-temps")?.textContent;
  const appuyer = action => zone.querySelector(`[data-chrono="${action}"]`).click();
  // Comme si tu fermais l'app puis la rouvrais : il ne reste que la mémoire du téléphone
  const rouvrir = () => { const memoire = localStorage.getItem(cleChrono()); arreterChronoSeance(); if (memoire !== null) localStorage.setItem(cleChrono(), memoire); restaurerChronoSeance(); };

  essai("Équilibre lance 20:00 et Force lance 30:00", () => {
    neuf(); lancerChronoSeance("equilibre"); const a = temps(); neuf(); lancerChronoSeance("force"); return a === "20:00" && temps() === "30:00"; });
  essai("après 5 min il reste 15:00, même si le téléphone s'est endormi entre-temps", () => {
    neuf(); lancerChronoSeance("equilibre"); passe(5 * MIN); ticChronoSeance(); return temps() === "15:00"; });
  for (const [type, minutes] of [["equilibre", 20], ["force", 30]])
    essai(`${TYPES_FIGURES[type].nom} : rien ne sonne 1 s avant ${minutes} min, puis ça sonne une seule fois`, () => {
      neuf(); lancerChronoSeance(type);
      for (let i = 0; i < minutes * 60 - 1; i++) { passe(1000); ticChronoSeance(); }
      const tot = sonneries, dernier = temps(); passe(1000);
      for (let i = 0; i < 50; i++) { ticChronoSeance(); passe(1000); }
      return tot === 0 && dernier === "0:01" && sonneries === 1; });
  essai("à la fin, l'app l'écrit et le message reste jusqu'à ce que tu appuies sur OK", () => {
    neuf(); lancerChronoSeance("equilibre"); passe(20 * MIN); ticChronoSeance(); passe(10 * MIN); ticChronoSeance();
    const ecrit = !zone.hidden && /20 min/.test(zone.textContent) && /finie/.test(zone.textContent);
    appuyer("arreter"); return ecrit && zone.hidden && chronoSeance === null; });
  essai("téléphone endormi pendant la fin : ça sonne une fois au réveil", () => {
    neuf(); lancerChronoSeance("force"); passe(45 * MIN); ticChronoSeance(); ticChronoSeance(); return sonneries === 1; });

  essai("Pause arrête le temps, Reprendre repart du même endroit", () => {
    neuf(); lancerChronoSeance("force"); passe(10 * MIN); appuyer("pause"); passe(7 * MIN); ticChronoSeance(); const a = temps();
    appuyer("reprendre"); const b = temps(); passe(MIN); ticChronoSeance(); return a === "20:00" && b === "20:00" && temps() === "19:00" && sonneries === 0; });
  essai("200 pauses de suite : pas une seconde de perdue", () => {
    neuf(); lancerChronoSeance("equilibre"); let travail = 0;
    for (let i = 0; i < 200; i++) { const t = 1000 + (i * 137) % 4000; travail += t; passe(t); pauseChronoSeance(); passe(5000 + i); reprendreChronoSeance(); }
    return resteChronoSeance() === 20 * MIN - travail; });
  essai("« Arrêter » n'apparaît qu'en pause : pas d'arrêt par erreur", () => {
    neuf(); lancerChronoSeance("equilibre"); const a = !zone.querySelector('[data-chrono="arreter"]'); appuyer("pause");
    const b = !!zone.querySelector('[data-chrono="arreter"]'); appuyer("arreter"); return a && b && zone.hidden && localStorage.getItem(cleChrono()) === null; });

  const figure = "poirier", etape = PROGRAMME.figures.poirier.etapes.find(e => e.type === "temps");
  essai("le chrono d'une tenue tourne en même temps, sans toucher à celui de la séance", () => {
    neuf(); lancerChronoSeance("equilibre"); passe(3 * MIN);
    lancerChronoFigure(figure, etape); passe(5000); pauseMinuteur(); passe(5000); lancerMinuteur(); passe(5000); fermerMinuteur(); chronoFigure = null;
    ticChronoSeance(); return temps() === "16:45"; });
  essai("mettre la séance en pause ou l'arrêter ne touche pas au chrono de la tenue", () => {
    neuf(); lancerChronoSeance("equilibre"); lancerChronoFigure(figure, etape); const fin = minuteur.fin;
    appuyer("pause"); appuyer("reprendre"); appuyer("pause"); appuyer("arreter"); const ok = minuteur.fin === fin && chronoFigureActif(); fermerMinuteur(); chronoFigure = null; return ok; });
  essai("les 20 min finissent pendant une tenue : ça sonne après, pas quand tu es la tête en bas", () => {
    neuf(); lancerChronoSeance("equilibre"); passe(20 * MIN - 5000);
    preparerMinuteur({ titre: "Tiens !", secondes: 20, genre: "travail", lancer: true }); passe(10000); ticChronoSeance();
    const pendant = sonneries; fermerMinuteur(); ticChronoSeance(); return pendant === 0 && sonneries === 1; });
  essai("une tenue laissée en pause n'empêche pas de sonner", () => {
    neuf(); lancerChronoSeance("equilibre"); preparerMinuteur({ titre: "Tiens !", secondes: 20, genre: "travail", lancer: true }); pauseMinuteur();
    passe(20 * MIN); ticChronoSeance(); fermerMinuteur(); return sonneries === 1; });

  essai("l'app fermée puis rouverte : le temps a continué", () => {
    neuf(); lancerChronoSeance("force"); passe(12 * MIN); rouvrir(); return temps() === "18:00" && chronoSeance.type === "force"; });
  essai("fermée pendant une pause : toujours en pause, au même temps", () => {
    neuf(); lancerChronoSeance("force"); passe(12 * MIN); pauseChronoSeance(); passe(30 * MIN); rouvrir(); return temps() === "18:00" && chronoSeance.fin === null; });
  essai("fermée avant la fin, rouverte après : l'app dit que c'est fini", () => {
    neuf(); lancerChronoSeance("equilibre"); passe(25 * MIN); rouvrir(); return /finie/.test(zone.textContent) && sonneries === 1; });
  essai("rouverte le lendemain : le vieux chrono est oublié, sans sonner", () => {
    neuf(); lancerChronoSeance("equilibre"); passe(14 * 60 * MIN); rouvrir(); return chronoSeance === null && zone.hidden && sonneries === 0; });
  essai("une mémoire abîmée ne bloque pas l'app", () => {
    for (const abime of ["", "{", "null", "3", "{}", '{"type":"yoga","duree":1,"fin":2,"maj":3}', `{"type":"force","duree":1800000,"fin":"x","restant":null,"maj":${heure}}`]) {
      neuf(); localStorage.setItem(cleChrono(), abime); restaurerChronoSeance(); if (chronoSeance !== null || !zone.hidden) return false; }
    return true; });

  // Les boutons pour le lancer
  const boutons = h => { const d = document.createElement("div"); d.innerHTML = h; return [...d.querySelectorAll("[data-lancer-chrono]")]; };
  const aujourdhui = (() => { Date.now = vraieHeure; const j = aujourdhuiISO(); Date.now = () => heure; return j; })();
  neuf();
  essai("rien de choisi aujourd'hui : l'onglet Figures propose les deux chronos", () => boutons(pageFigures().html).map(b => b.dataset.lancerChrono).join() === "equilibre,force" && boutons(figuresDuJour(aujourdhui)).length === 0);
  for (const type of ["equilibre", "force"])
    essai(`${TYPES_FIGURES[type].nom} choisi aujourd'hui : son chrono est proposé en premier, avec la bonne durée`, () => {
      donnees.figuresSemaine[aujourdhui] = type;
      const jour = boutons(figuresDuJour(aujourdhui)), onglet = boutons(pageFigures().html);
      delete donnees.figuresSemaine[aujourdhui];
      return jour.length === 1 && [jour[0], onglet[0]].every(b => b.dataset.lancerChrono === type && b.textContent.includes(TYPES_FIGURES[type].minutes + " min"))
        && !onglet[0].classList.contains("secondaire") && onglet[1].classList.contains("secondaire"); });
  essai("le bouton lance bien le chrono", () => {
    neuf(); const page = document.createElement("div"); page.hidden = true; page.innerHTML = pageFigures().html; document.body.appendChild(page);
    brancherChronoSeance(); page.querySelector('[data-lancer-chrono="force"]').click(); page.remove(); return temps() === "30:00"; });

  neuf();
  verifier(JSON.stringify(donnees) === avant && localStorage.getItem(CLE_STOCKAGE) === rangeAvant, "11 — le chrono ne change RIEN à tes données ni à ta progression");
  Date.now = vraieHeure; sonnerFinSeance = vraieSonnerie; zone.remove(); barre.remove();
  donnees = donneesVides();
}

/* ---------- Résumé ---------- */
const nbOk = verifs.filter(v => v.ok).length;
document.getElementById("resultats").innerHTML =
  `<div class="carte ${nbOk === verifs.length ? "succes" : "alerte"}">
     <h2>${nbOk === verifs.length ? "✅" : "❌"} ${nbOk} / ${verifs.length} vérifications réussies</h2>
     <details><summary>Voir la liste</summary><ul>${verifs.map(v =>
       `<li class="${v.ok ? "ok" : "ko"}">${v.ok ? "✔" : "✘"} <span>${v.texte}</span></li>`).join("")}</ul></details>
   </div>` + html;

// On efface la mémoire de test
localStorage.removeItem(CLE_STOCKAGE);

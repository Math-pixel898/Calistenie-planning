/* =====================================================================
   FIGURES-DESSINS.JS — les dessins de l'onglet « Figures »
   ---------------------------------------------------------------------
   Même bonhomme que dans illustrations.js, mais décrit autrement, pour
   que la main reste bien sur la barre ou au sol :

     pos(ancre, tronc, { e, c, h, g, n })

   - ancre = le point du corps qui ne bouge pas : ["main", x, y]
     (ou "coude", "epaule", "tete", "pied", "genou", "hanche")
   - tronc = direction de la hanche vers l'épaule, en degrés
     (-90 = debout · 0 = à plat ventre, tête à droite ·
       90 = tête en bas · 180 = sur le dos, tête à gauche)
   - e = bras levé devant (0 le long du corps, 90 devant, 180 au-dessus
         de la tête, négatif = derrière)
   - c = coude plié · h = hanche pliée · g = genou plié · n = nuque
     Deux valeurs [a, b] = côté proche et côté éloigné.

   Le petit rond sur la tête, c'est le nez : il montre où on regarde.
   ===================================================================== */

(() => {
  const S = 139;                 // hauteur des mains et des pieds (sol à 140)
  const B = [100, 40];           // la barre, vue de côté
  const deux = v => Array.isArray(v) ? v : [v, v];

  function pos(ancre, tronc, o = {}) {
    const [e, c, h, g] = [o.e, o.c, o.h, o.g].map(v => deux(v ?? 0));
    const bras = [0, 1].map(i => [tronc + 180 - e[i], tronc + 180 - e[i] - c[i]]);
    const jambes = [0, 1].map(i => [tronc + 180 - h[i], tronc + 180 - h[i] + g[i]]);
    return {
      ancre, tronc, tete: tronc + (o.n ?? 0),
      bras: o.bras ? [0, 1].map(i => o.bras[i] || bras[i]) : bras,
      jambes: o.jambes ? [0, 1].map(i => o.jambes[i] || jambes[i]) : jambes,
      tailles: o.tailles, dos: o.dos, largeur: o.largeur, pied: o.pied
    };
  }

  // Les formes de jambes qui reviennent tout le temps
  const GROUPE = { h: 128, g: 128 };                                  // genoux contre la poitrine
  const AVANCE = { h: 90, g: 90 };                                    // dos plat, cuisses à angle droit
  const UNE = { h: [0, 125], g: [0, 125] };                           // une jambe tendue, l'autre pliée
  const ECART = { h: [9, -9], tailles: { jambes: 0.72 } };            // jambes écartées (elles viennent vers nous)

  // Les décors
  const barre = { t: "barreCote", x: B[0], y: B[1], bas: 128 };
  const barreSol = { t: "barreCote", x: B[0], y: B[1] };
  const barreFace = { t: "barre", x1: 44, x2: 156, y: 30 };
  const cales = { t: "cale", x1: 92, x2: 108, y: 127 };

  const sol = (legende, poses, plus = {}) => ({ sol: 140, nez: true, legende, poses: [].concat(poses), ...plus });
  const air = (legende, poses, plus = {}) => ({ sol: null, nez: true, legende, poses: [].concat(poses), accessoires: [barre], ...plus });
  const face = (legende, poses, plus = {}) => ({ sol: null, vue: "face", legende, poses: [].concat(poses), accessoires: [barreFace], ...plus });

  /* ----- Positions réutilisées ----- */
  const main = ["main", 100, S], mainCale = ["main", 100, 126], aLaBarre = ["main", ...B];

  // Grenouille : coudes pliés, genoux posés sur les bras
  const grenouille = (h = 148, g = 136) => pos(main, 12, { e: 62, c: 36, h, g, n: -28 });
  // Trépied : la tête et les deux mains au sol
  const trepied = (t, o) => pos(["tete", 100, 132], t, { e: 90 + (t - 90), c: 90, n: 90 - t, ...o });
  // Chandelle : sur les épaules, la tête à plat
  const chandelle = (t, o = {}) => pos(["epaule", 92, 133], t, { e: -90 + (t - 90), n: 180 - t, ...o });
  // Planche sur les coudes
  const coudes = (o = {}) => pos(main, 0, { e: 24, c: 62, n: -12, ...o });
  // Suspendu, puis tête en bas : les bras restent à la verticale
  const pendu = (t, o = {}) => pos(aLaBarre, t, { e: t + 270, ...o });
  // Front lever (tête à gauche, ventre vers le haut) et back lever (ventre vers le bas)
  const front = (o = {}) => pos(aLaBarre, 180, { e: 58, ...o });
  const back = (o = {}) => pos(aLaBarre, 0, { e: -56, ...o });
  // Planche, bras tendus
  const planche = (o = {}) => pos(main, 0, { e: 60, n: -10, ...o });
  // Poirier bras tendus (les mains restent en place)
  const poirier = (o = {}) => pos(main, 90, { e: 180, ...o });
  // L-sit, V-sit, manna : le corps part de plus en plus en arrière
  const assis = (t, legs, o = {}) => pos(mainCale, t, { e: t + 90, h: t + 180 - legs, ...o });
  // Dragon flag : sur les épaules, mains accrochées derrière la tête
  const dragon = (angle, o = {}) => pos(["epaule", 70, 108], 180 - angle, { n: angle, bras: [{ c: [45, 109], s: 1 }, { c: [45, 109], s: 1 }], ...o });
  // Traction vue de côté : pendu, puis menton au-dessus de la barre
  const enBas = (o = {}) => pos(aLaBarre, -90, { e: 180, ...o });
  const enHaut = (o = {}) => pos(aLaBarre, -90, { e: 30, c: 158, ...o });
  const appui = (o = {}) => pos(aLaBarre, -90, { e: 0, ...o });

  // Vu de face : bonhomme pendu à la barre
  const pendFace = (y, x = 100, mains = [72, 128], o = {}) => ({
    hanche: [x, y], tronc: -90, largeur: 9,
    bras: [{ c: [mains[0], 30], s: -1 }, { c: [mains[1], 30], s: 1 }], jambes: [[93, 93], [87, 87]], ...o
  });
  // Vu de face : drapeau sur un poteau à droite
  const poteau = { t: "mat", x: 152, y1: 24, y2: 142 };
  const drapeau = (jambes, t = 0, hanche = [91, 82], o = {}) => ({
    hanche, tronc: t, largeur: 9, jambes,
    bras: [{ c: [152, 56], tendu: true }, { c: [152, 108], tendu: true }], ...o
  });

  Object.assign(ILLUSTRATIONS, {
    /* ===================== FACILE ===================== */
    "f-grenouille-appui": sol("Genoux sur les coudes, on penche le poids vers les mains. Les orteils restent au sol.", [
      pos(main, -24, { e: 48, c: 22, n: -4, jambes: [{ c: [70, S], s: -1 }, { c: [70, S], s: -1 }] }),
      pos(main, -6, { e: 56, c: 32, n: -16, jambes: [{ c: [72, S], s: -1 }, { c: [72, S], s: -1 }] })], { duree: 1.4, pauses: [0.5, 1.6] }),
    "f-grenouille-un-pied": sol("Un seul pied décolle, l'autre reste prêt.", [
      pos(main, -6, { e: 56, c: 32, n: -16, h: [137, 137], g: [118, 118] }), pos(main, 0, { e: 58, c: 34, h: [146, 140], g: [150, 112], n: -22 })], { duree: 0.9, pauses: [0.6, 1.8] }),
    "f-grenouille": sol("Les deux pieds en l'air, le regard un peu devant les mains.", grenouille()),

    "f-trepied-base": sol("La tête et les deux mains forment un triangle. Les pieds marchent vers le visage.", trepied(60, { jambes: [{ c: [59, S], s: -1 }, { c: [59, S], s: -1 }] })),
    "f-trepied-genoux": sol("Les genoux se posent sur l'arrière des bras.", trepied(80, { h: 141, g: 134 })),
    "f-trepied-groupe": sol("Les genoux quittent les bras, le dos est droit.", trepied(90, { h: 104, g: 122 })),
    "f-trepied-monte": sol("De groupé à tendu, sans lancer les jambes.", [trepied(86, { h: 116, g: 128 }), trepied(90)], { duree: 1.8, pauses: [0.6, 1.6], accessoires: [{ t: "mur", x: 116 }] }),
    "f-trepied": sol("Corps droit, le poids surtout dans les mains.", trepied(90)),

    "f-roulade-dos": sol("On roule du bassin aux épaules, puis on revient.", [
      pos(["hanche", 122, 132], 214, { e: 62, c: 0, h: 138, g: 118, n: 26 }), chandelle(112, { h: 118, g: 118, e: 20 })], { duree: 1, pause: 0.2 }),
    "f-chandelle-groupe": sol("Genoux pliés, les mains tiennent le dos.", chandelle(100, { h: 95, g: 110, c: 118 })),
    "f-chandelle-mains": sol("Jambes tendues, les mains tiennent le dos.", chandelle(94, { c: 118 })),
    "f-chandelle-descente": sol("Les jambes descendent lentement vers l'arrière, puis remontent.", [
      chandelle(94, { c: 118 }), chandelle(96, { c: 118, h: 78 })], { duree: 2, pauses: [1, 0.5] }),
    "f-chandelle": sol("Les bras à plat au sol, le corps à la verticale.", chandelle(90)),

    "f-table": sol("Ventre vers le plafond, corps à plat comme une table.", pos(["main", 76, S], 180, { e: -90, h: -16, g: 76, n: -14 })),
    "f-pont-tete": sol("Le haut du crâne posé, les mains près des oreilles.", pos(["tete", 78, 132], 142, { n: -44, dos: 5, bras: [{ c: [93, S], s: -1 }, { c: [93, S], s: -1 }], jambes: [{ c: [128, S], s: -1 }, { c: [128, S], s: -1 }] })),
    "f-pont": sol("Bras tendus, la poitrine ouverte, le ventre vers le plafond.", pos(["main", 62, S], 156, { e: 232, n: -52, dos: 7, jambes: [{ c: [116, S], s: -1 }, { c: [116, S], s: -1 }] })),
    "f-pont-tendu": sol("Jambes presque tendues, la poitrine poussée au-dessus des mains.", pos(["main", 62, S], 153, { e: 240, n: -50, dos: 8, jambes: [{ c: [124, S], s: -1 }, { c: [124, S], s: -1 }] })),
    "f-pont-mur": sol("Dos au mur : les mains descendent le long du mur, puis remontent.", [
      pos(["pied", 116, S], -98, { e: 190, n: -12 }),
      pos(["pied", 116, S], -142, { e: 200, h: -24, g: 34, n: -30, dos: 5 }),
      pos(["pied", 116, S], -196, { e: 210, h: -38, g: 62, n: -38, dos: 7 }),
      pos(["pied", 116, S], -142, { e: 200, h: -24, g: 34, n: -30, dos: 5 })],
      { accessoires: [{ t: "mur", x: 40 }], duree: 1.5, pauses: [0.5, 0, 1, 0], vedette: 2 }),

    "f-coudes-appui": sol("Les coudes calés près du nombril, les orteils touchent encore.", pos(main, -15.5, { e: 8, c: 63, n: -2 })),
    "f-coudes-un-pied": sol("Une jambe se lève, l'autre reste en appui.", [
      pos(main, -15.5, { e: 8, c: 63, n: -2 }), pos(main, -14, { e: 9, c: 63, h: [-16, 1.5], n: -2 })], { duree: 1, pauses: [0.5, 1.8] }),
    "f-coudes-groupe": sol("Les genoux pliés : c'est plus court, donc plus facile.", coudes({ h: 36, g: 100 })),
    "f-coudes-ecart": sol("Jambes tendues et écartées.", coudes(ECART)),
    "f-coudes": sol("Corps droit comme une planche, en équilibre sur les coudes.", coudes()),

    "f-suspendu-genoux": air("Pendu à la barre, les genoux montent à la poitrine sans élan.", [enBas(), enBas({ h: 112, g: 112 })], { duree: 1.1, pauses: [0.4, 0.8] }),
    "f-inverse-groupe": air("Groupé, la tête en bas, le dos vers le sol.", pendu(-250, { h: 125, g: 125 })),
    "f-german-appui": air("Les pieds passent derrière et se posent sur un support.", pendu(-378, { h: 46, g: 20 }), { accessoires: [barre, { t: "cale", x1: 34, x2: 64, y: 119 }], sol: 134 }),
    "f-skin": air("Groupé, on passe entre les bras, puis on revient.", [
      enBas(), pendu(-150, { h: 118, g: 118 }), pendu(-250, { h: 130, g: 125 }), pendu(-345, { h: 118, g: 118 }), pendu(-250, { h: 130, g: 125 }), pendu(-150, { h: 118, g: 118 })],
      { duree: 1, pauses: [0.5, 0, 0.2, 0.9, 0.2, 0] }),
    "f-german": air("Les bras derrière le dos, les pieds vers le sol.", pendu(-385, { h: 20, g: 8 })),
    "f-skin-tendu": air("Le même tour, avec les jambes presque tendues.", [
      enBas(), pendu(-160, { h: 105 }), pendu(-250, { h: 112 }), pendu(-340, { h: 84 }), pendu(-388, { h: 14 }), pendu(-340, { h: 84 }), pendu(-250, { h: 112 }), pendu(-160, { h: 105 })],
      { duree: 1, pauses: [0.4, 0, 0, 0, 0.9, 0, 0, 0], vedette: 4 }),

    "f-laterale-tendu": { sol: 140, vue: "face", legende: "Appui sur une main, bras tendu, le corps en ligne.", poses: [
      { hanche: [96, 118], tronc: -23, bras: [[-112, -112], { c: [129, S], tendu: true }], jambes: [{ c: [47, S], tendu: true }, { c: [47, S], tendu: true }] }] },
    "f-etoile": { sol: 140, vue: "face", legende: "Le bras et la jambe du dessus montent : une étoile.", poses: [
      { hanche: [96, 118], tronc: -23, bras: [[-112, -112], { c: [129, S], tendu: true }], jambes: [[157, 157], { c: [47, S], tendu: true }] },
      { hanche: [96, 117], tronc: -23, bras: [[-100, -100], { c: [129, S], tendu: true }], jambes: [[204, 204], { c: [47, S], tendu: true }] }], duree: 1, pauses: [0.5, 2.2] },

    "f-claquee-haute": sol("Mains sur un support : on pousse assez fort pour les décoller.", [
      { corps: [52, S, -35], tronc: -35, bras: { c: [142, 110], s: 1 }, jambes: { c: [52, S], s: -1 } },
      { corps: [52, S, -25], tronc: -25, bras: { c: [142, 110], s: 1 }, jambes: { c: [52, S], s: -1 } },
      { corps: [52, S, -35], tronc: -35, bras: { c: [142, 110], s: 1 }, jambes: { c: [52, S], s: -1 } },
      { corps: [52, S, -42], tronc: -42, bras: { c: [138, 98], s: 1 }, jambes: { c: [52, S], s: -1 } }],
      { accessoires: [{ t: "banc", x1: 128, x2: 172, y: 112 }], durees: [0.9, 0.25, 0.25, 0.3], pauses: [0.2, 0.05, 0, 0.05] }),
    "f-pompe-saut": sol("On explose vers le haut : les mains quittent le sol.", [
      { corps: [56, S, -23], tronc: -23, bras: { c: [134, S], s: 1 }, jambes: { c: [56, S], s: -1 } },
      { corps: [56, S, -8], tronc: -8, bras: { c: [134, S], s: 1 }, jambes: { c: [56, S], s: -1 } },
      { corps: [56, S, -23], tronc: -23, bras: { c: [134, S], s: 1 }, jambes: { c: [56, S], s: -1 } },
      { corps: [56, S, -30], tronc: -30, bras: { c: [132, 124], s: 1 }, jambes: { c: [56, S], s: -1 } }],
      { durees: [0.9, 0.25, 0.25, 0.3], pauses: [0.2, 0.05, 0, 0.05], vedette: 3 }),
    "f-claquee": sol("En l'air, les mains se touchent, puis reviennent au sol.", [
      { corps: [56, S, -23], tronc: -23, bras: { c: [134, S], s: 1 }, jambes: { c: [56, S], s: -1 } },
      { corps: [56, S, -8], tronc: -8, bras: { c: [134, S], s: 1 }, jambes: { c: [56, S], s: -1 } },
      { corps: [56, S, -24], tronc: -24, bras: { c: [134, S], s: 1 }, jambes: { c: [56, S], s: -1 } },
      { corps: [56, S, -33], tronc: -33, bras: [{ c: [127, 116], s: 1 }, { c: [127, 114], s: 1 }], jambes: { c: [56, S], s: -1 } }],
      { durees: [0.9, 0.22, 0.25, 0.3], pauses: [0.2, 0.05, 0, 0.12], vedette: 3 }),

    /* ===================== MOYEN ===================== */
    "f-appui": sol("Bras tendus, épaules basses, les pieds ne touchent plus le sol.", pos(["main", 100, 84], -90, { h: 8, g: 22 }), { accessoires: [{ t: "banc", x1: 74, x2: 126, y: 86 }] }),
    "f-l-groupe": sol("Les pieds décollent, genoux pliés.", assis(-90, -24, { g: 158 }), { accessoires: [cales] }),
    "f-l-une-jambe": sol("Une jambe tendue devant, l'autre pliée.", pos(mainCale, -90, { h: [88, 112], g: [0, 112] }), { accessoires: [cales] }),
    "f-l-sit": sol("Jambes tendues devant, à la hauteur des hanches.", assis(-92, 0), { accessoires: [cales] }),

    "f-pistol-boite": sol("On s'assoit sur la boîte sans se laisser tomber, puis on remonte.", [
      pos(["pied", 112, S], -88, { e: 80, h: [2, 26], pied: [0, 50] }),
      pos(["pied", 112, S], -62, { e: 96, h: [112, 100], g: [84, 12], pied: [0, -20] })],
      { accessoires: [{ t: "banc", x1: 58, x2: 96, y: 118 }], duree: 1.6 }),
    "f-pistol-basse": sol("Une marche basse : il ne reste presque plus rien à descendre.", [
      pos(["pied", 110, S], -88, { e: 80, h: [2, 26], pied: [0, 50] }),
      pos(["pied", 110, S], -57, { e: 104, h: [132, 118], g: [112, 4], pied: [0, -40] })],
      { accessoires: [{ t: "cale", x1: 66, x2: 100, y: 130 }], duree: 1.8 }),
    "f-pistol": sol("Descente complète sur une jambe, l'autre tendue devant.", [
      pos(["pied", 104, S], -88, { e: 80, h: [2, 26], pied: [0, 50] }),
      pos(["pied", 104, S], -55, { e: 118, h: [140, 128], g: [130, 0], pied: [0, -60] })], { duree: 1.8 }),

    "f-shrimp-assiste": sol("On tient un support et le genou arrière descend doucement.", [
      pos(["pied", 104, S], -88, { h: [2, -6], g: [0, 62], bras: [{ c: [140, 92], s: -1 }, { c: [140, 92], s: -1 }], pied: [0, 130] }),
      pos(["pied", 104, S], -66, { h: [96, 18], g: [70, 82], bras: [{ c: [140, 100], s: -1 }, { c: [140, 100], s: -1 }], pied: [0, 200] })],
      { accessoires: [{ t: "poteau", x: 142, y: 66 }], duree: 1.6 }),
    "f-shrimp-coussin": sol("Le genou arrière touche un coussin, les bras devant pour l'équilibre.", [
      pos(["pied", 104, S], -88, { e: 80, h: [2, -6], g: [0, 62], pied: [0, 130] }),
      pos(["pied", 104, S], -58, { e: 112, h: [112, 32], g: [84, 92], pied: [0, 200] })],
      { accessoires: [{ t: "cale", x1: 62, x2: 92, y: 133 }], duree: 1.6 }),
    "f-shrimp": sol("Une main tient le pied arrière ; le genou frôle le sol.", [
      pos(["pied", 104, S], -86, { h: [4, 0], g: [0, 118], e: [-32, 84], c: [0, 0], pied: [0, 210] }),
      pos(["pied", 104, S], -52, { h: [122, 46], g: [94, 124], e: [-22, 118], c: [0, 0], pied: [0, 250] })], { duree: 1.8 }),

    "f-traction-tenue": air("Bras pliés, le menton à la hauteur de la barre : on tient.", enHaut({ h: 8, g: 20 })),
    "f-traction-jambes": air("Bras pliés, les jambes montent devant.", [enHaut(), pos(aLaBarre, -108, { e: 44, c: 140, h: 104 })], { duree: 1.1, pauses: [0.4, 1] }),
    "f-tour-barre-pied": sol("Barre basse : un pied pousse au sol pour aider le tour.", [
      pos(["main", 100, 69], -118, { e: 62, c: 96, h: [48, 74], g: [35, 30] }),
      pos(["main", 100, 69], -196, { e: 62, c: 96, h: 112, g: 20 }),
      pos(["main", 100, 69], -282, { e: 30, c: 70, h: 88 }),
      pos(["main", 100, 69], -450, { e: 0 })],
      { accessoires: [{ t: "barreCote", x: 100, y: 69 }], vedette: 1, durees: [0.9, 0.9, 1.4, 1.2], pauses: [0.5, 0, 0.1, 1] }),
    "f-tour-barre": air("On tire, les jambes passent par-dessus la barre, on finit en appui.", [
      enBas(), pos(aLaBarre, -130, { e: 62, c: 120, h: 84 }), pos(aLaBarre, -215, { e: 52, c: 92, h: 112 }), pos(aLaBarre, -300, { e: 28, c: 66, h: 80 }), pos(aLaBarre, -450, { e: 0 })],
      { durees: [1, 0.8, 0.9, 1.3, 1], pauses: [0.5, 0, 0, 0, 1.1], vedette: 2 }),

    "f-dauphin": sol("Avant-bras au sol, fesses hautes, bras qui poussent.", pos(["coude", 118, S], 52, { e: 142, c: 90, n: -24, jambes: [{ c: [69, S], s: -1 }, { c: [69, S], s: -1 }] })),
    "f-avantbras-mur": sol("Les talons contre le mur, les avant-bras poussent le sol.", pos(["coude", 100, S], 88, { e: 178, c: 90, n: -46 }), { accessoires: [{ t: "mur", x: 112 }] }),
    "f-avantbras-decolle": sol("Un pied quitte le mur, puis l'autre.", [
      pos(["coude", 100, S], 87, { e: 177, c: 90, n: -46 }), pos(["coude", 100, S], 90, { e: 180, c: 90, h: [22, 0], n: -46 })], { accessoires: [{ t: "mur", x: 112 }], duree: 0.9, pauses: [0.8, 1.6] }),
    "f-avantbras": sol("En équilibre sur les avant-bras, sans mur.", pos(["coude", 100, S], 90, { e: 180, c: 90, n: -50 })),

    "f-kip-roule": sol("On roule sur le haut du dos, mains au sol près des oreilles.", [
      pos(["epaule", 92, 133], 180, { h: 4, g: 4, bras: [{ c: [82, S], s: 1 }, { c: [82, S], s: 1 }] }), pos(["epaule", 92, 133], 118, { n: 62, h: 126, bras: [{ c: [82, S], s: 1 }, { c: [82, S], s: 1 }] })], { duree: 1, pauses: [0.3, 0.6] }),
    "f-kip-pont": sol("Le coup de jambes part vers le haut et l'avant, les pieds se posent.", [
      pos(["epaule", 92, 133], 118, { n: 62, h: 126, bras: [{ c: [82, S], s: 1 }, { c: [82, S], s: 1 }] }), pos(["epaule", 92, 133], 112, { n: 68, h: 20, bras: [{ c: [82, S], s: 1 }, { c: [82, S], s: 1 }] }),
      pos(["epaule", 92, 127], 146, { h: -44, g: 86, dos: 5, bras: [{ c: [82, S], s: 1 }, { c: [82, S], s: 1 }] })],
      { durees: [0.4, 0.45, 1], pauses: [0.7, 0, 1] }),
    "f-kip": sol("Rouler, fouetter avec les jambes, pousser avec les mains, atterrir accroupi.", [
      pos(["epaule", 92, 133], 118, { n: 62, h: 126, bras: [{ c: [82, S], s: 1 }, { c: [82, S], s: 1 }] }), pos(["epaule", 92, 133], 112, { n: 68, h: 14, bras: [{ c: [82, S], s: 1 }, { c: [82, S], s: 1 }] }),
      pos(["hanche", 128, 92], 210, { h: -20, g: 62, e: 150, c: 40 }),
      pos(["pied", 150, S], 300, { e: 96, h: 112, g: 92 }),
      pos(["pied", 150, S], 271, { e: 6, h: 2 })],
      { durees: [0.35, 0.3, 0.35, 0.8, 1], pauses: [0.6, 0, 0, 0.5, 0.8], vedette: 2 }),

    "f-touches": sol("Face au mur : une main touche l'épaule, puis l'autre.", [
      { hanche: [100, 74], tronc: 90, bras: [{ c: [100, S], tendu: true }, { c: [100, S], tendu: true }], jambes: [-96, -96] },
      { hanche: [100, 74], tronc: 90, bras: [{ c: [90, 110], s: 1 }, { c: [100, S], tendu: true }], jambes: [-96, -96] },
      { hanche: [100, 74], tronc: 90, bras: [{ c: [100, S], tendu: true }, { c: [100, S], tendu: true }], jambes: [-96, -96] },
      { hanche: [100, 74], tronc: 90, bras: [{ c: [100, S], tendu: true }, { c: [90, 110], s: 1 }], jambes: [-96, -96] }],
      { accessoires: [{ t: "mur", x: 90 }], duree: 0.5, pauses: [0.2, 0.7, 0.2, 0.7] }),
    "f-marche": sol("De petits pas avec les mains, les épaules un peu devant.", [
      { hanche: [88, 74], tronc: 86, bras: [{ c: [86, S], tendu: true }, { c: [98, S], tendu: true }], jambes: [[-98, -92], [-82, -70]] },
      { hanche: [100, 74], tronc: 86, bras: [{ c: [110, S], tendu: true }, { c: [98, S], tendu: true }], jambes: [[-84, -72], [-98, -92]] },
      { hanche: [112, 74], tronc: 86, bras: [{ c: [110, S], tendu: true }, { c: [122, S], tendu: true }], jambes: [[-98, -92], [-82, -70]] },
      { hanche: [100, 74], tronc: 86, bras: [{ c: [110, S], tendu: true }, { c: [98, S], tendu: true }], jambes: [[-84, -72], [-98, -92]] }],
      { duree: 0.7, pause: 0.1, vedette: 1 }),

    "f-genoux-coudes": air("Les genoux montent jusqu'aux coudes, le bassin se retourne.", [enBas(), pendu(-165, { h: 150, g: 115 })], { duree: 1.2, pauses: [0.4, 0.7] }),
    "f-equerre-groupe": air("Pendu, les genoux pliés à la hauteur des hanches.", enBas({ h: 90, g: 90 })),
    "f-equerre-suspendue": air("Pendu, les jambes tendues à l'horizontale.", enBas({ h: 90 })),
    "f-pieds-barre": air("Les pieds touchent la barre, puis redescendent sans balancer.", [enBas(), pendu(-134, { h: 152 })], { duree: 1.4, pauses: [0.4, 0.6] }),

    "f-traction-haute": air("On tire vite et haut : la barre arrive à la poitrine.", [enBas(), pos(aLaBarre, -96, { e: -8, c: 128 })], { durees: [0.6, 1.3], pauses: [0.4, 0.3] }),
    "f-traction-lacher": face("Tout en haut, les deux mains lâchent la barre une fraction de seconde.", [
      pendFace(95), pendFace(62), pendFace(54, 100, [74, 126], { bras: [{ c: [78, 20], s: -1 }, { c: [122, 20], s: 1 }] }), pendFace(62)],
      { durees: [0.6, 0.25, 0.25, 1.1], pauses: [0.4, 0, 0.1, 0], vedette: 2 }),
    "f-180": face("En haut, on lâche, le corps fait un demi-tour, on reprend la barre.", [
      pendFace(95), pendFace(62), pendFace(56, 100, [96, 104], { largeur: 0, bras: [{ c: [94, 22], s: -1 }, { c: [106, 22], s: 1 }], jambes: [[96, 120], [90, 114]] }), pendFace(70), pendFace(95)],
      { durees: [0.6, 0.3, 0.3, 0.6, 0.1], pauses: [0.5, 0, 0.05, 0.1, 0.6], vedette: 2 }),

    "f-traction-equerre-groupe": air("Traction avec les genoux pliés devant.", [enBas({ h: 90, g: 90 }), enHaut({ h: 90, g: 90 })], { durees: [1.1, 1.5], pauses: [0.3, 0.4] }),
    "f-traction-equerre": air("Les jambes restent à l'horizontale pendant toute la traction.", [enBas({ h: 90 }), enHaut({ h: 90 })], { durees: [1.1, 1.5], pauses: [0.3, 0.4] }),

    /* ===================== DUR ===================== */
    "f-dips-barre": air("En appui sur la barre, on descend la poitrine puis on repousse.", [
      appui(), pos(aLaBarre, -58, { e: -52, c: 74, h: 30 })], { duree: 1.3 }),
    "f-transition": sol("Barre basse, pieds au sol : on passe les coudes au-dessus.", [
      pos(["main", 104, 92], -104, { e: 64, c: 118, jambes: [{ c: [122, S], s: -1 }, { c: [122, S], s: -1 }] }),
      pos(["main", 104, 92], -62, { e: -52, c: 74, jambes: [{ c: [112, S], s: -1 }, { c: [112, S], s: -1 }] }),
      pos(["main", 104, 92], -86, { e: 2, jambes: [{ c: [106, S], s: -1 }, { c: [106, S], s: -1 }] })],
      { accessoires: [{ t: "barreCote", x: 104, y: 92 }], durees: [1, 1, 1.4], pauses: [0.6, 0.3, 0.8] }),
    "f-muscle-up-saut": air("On part en haut, en appui, et on redescend très lentement.", [
      appui(), pos(aLaBarre, -60, { e: -52, c: 74, h: 26 }), pos(aLaBarre, -98, { e: 24, c: 146, h: 16 }), enBas()], { durees: [1.2, 1.2, 1.5, 0.6], pauses: [0.6, 0.2, 0.2, 0.5], vedette: 1 }),
    "f-muscle-up": air("Traction puissante, on bascule au-dessus, on pousse.", [
      enBas(), pos(aLaBarre, -102, { e: 24, c: 146, h: 24 }), pos(aLaBarre, -60, { e: -52, c: 74, h: 30 }), appui()],
      { durees: [0.7, 0.5, 0.8, 1.6], pauses: [0.5, 0, 0.1, 1], vedette: 2 }),

    "f-anneaux-prise": air("Les poignets cassés posés sur les anneaux : la « fausse prise ».", enBas({ h: 12, g: 30 }), { accessoires: [{ t: "anneau", x: 100, y: 40, haut: 6 }] }),
    "f-anneaux-appui": air("Bras tendus, les anneaux collés au corps.", appui(), { accessoires: [{ t: "anneau", x: 100, y: 40, haut: -24 }] }),
    "f-anneaux-dips": air("Les anneaux restent près du corps pendant toute la descente.", [appui(), pos(aLaBarre, -70, { e: -50, c: 88, h: 14 })], { accessoires: [{ t: "anneau", x: 100, y: 40, haut: -24 }], duree: 1.4 }),
    "f-anneaux-transition": sol("Anneaux bas, pieds au sol : on apprend le passage.", [
      pos(["main", 104, 92], -112, { e: 72, c: 124, jambes: [{ c: [124, S], s: -1 }, { c: [124, S], s: -1 }] }),
      pos(["main", 104, 92], -70, { e: -50, c: 88, jambes: [{ c: [114, S], s: -1 }, { c: [114, S], s: -1 }] }),
      pos(["main", 104, 92], -88, { jambes: [{ c: [106, S], s: -1 }, { c: [106, S], s: -1 }] })],
      { accessoires: [{ t: "anneau", x: 104, y: 92, haut: 30 }], durees: [1, 1, 1.4], pauses: [0.6, 0.3, 0.8] }),
    "f-anneaux-muscle-up": air("On tire les anneaux à la poitrine, on passe dessus, on pousse.", [
      enBas(), pos(aLaBarre, -106, { e: 34, c: 144, h: 30 }), pos(aLaBarre, -68, { e: -50, c: 88, h: 22 }), appui()],
      { accessoires: [{ t: "anneau", x: 100, y: 40, haut: -24 }], durees: [0.9, 0.7, 1, 1.6], pauses: [0.5, 0, 0.1, 1], vedette: 3 }),

    "f-back-groupe": air("Ventre vers le sol, genoux à la poitrine.", back(GROUPE)),
    "f-back-avance": air("Le dos plat, les cuisses vers le sol.", back(AVANCE)),
    "f-back-ecart": air("Corps droit, jambes écartées.", back(ECART)),
    "f-back": air("Ventre vers le sol, corps droit, bras tendus derrière.", back()),

    "f-front-groupe": air("Dos vers le sol, genoux à la poitrine.", front(GROUPE)),
    "f-front-avance": air("Le dos plat, les cuisses à la verticale.", front(AVANCE)),
    "f-front-une-jambe": air("Une jambe tendue, l'autre pliée.", front(UNE)),
    "f-front-ecart": air("Corps droit, jambes écartées.", front(ECART)),
    "f-front": air("Dos vers le sol, corps droit, bras tendus.", front()),

    "f-drapeau-vertical": { sol: 140, vue: "face", legende: "Presque à la verticale, le corps le long du poteau.", accessoires: [poteau], poses: [
      drapeau([[252, 252], [250, 250]], 66, [112, 54])] },
    "f-drapeau-neg": { sol: 140, vue: "face", legende: "Genoux pliés, on descend lentement de la verticale vers l'horizontale.", accessoires: [poteau], poses: [
      drapeau([[252, 130], [250, 128]], 66, [112, 54]), drapeau([[198, 84], [196, 82]])], durees: [2.6, 0.8], pauses: [0.5, 0.4], vedette: 1 },
    "f-drapeau-groupe": { sol: 140, vue: "face", legende: "Une jambe tendue, un genou plié.", accessoires: [poteau], poses: [drapeau([[180, 180], [158, 40]])] },
    "f-drapeau-ecart": { sol: 140, vue: "face", legende: "Les jambes écartées, l'une en haut, l'autre en bas.", accessoires: [poteau], poses: [drapeau([[212, 212], [148, 148]])] },
    "f-drapeau": { sol: 140, vue: "face", legende: "Le corps à l'horizontale, comme un drapeau.", accessoires: [poteau], poses: [drapeau([[181, 181], [179, 179]])] },

    "f-df-epaules": sol("Genoux pliés, on décolle le bassin et le dos jusqu'aux omoplates.", [dragon(4, { h: 92, g: 92 }), dragon(52, { h: 92, g: 92 })], { accessoires: [{ t: "banc", x1: 40, x2: 132, y: 112 }], duree: 1.5 }),
    "f-df-groupe": sol("Groupé : on descend le dos lentement, sans poser le bassin.", [dragon(62, { h: 92, g: 110 }), dragon(14, { h: 92, g: 110 })], { accessoires: [{ t: "banc", x1: 40, x2: 132, y: 112 }], durees: [2.4, 1.1] }),
    "f-df-ouvert": sol("Hanches ouvertes, seuls les genoux sont pliés.", [dragon(64, { h: 14, g: 88 }), dragon(14, { h: 10, g: 88 })], { accessoires: [{ t: "banc", x1: 40, x2: 132, y: 112 }], durees: [2.4, 1.1] }),
    "f-df-une-jambe": sol("Une jambe tendue, l'autre pliée.", [dragon(66, { h: [0, 60], g: [0, 110] }), dragon(14, { h: [0, 60], g: [0, 110] })], { accessoires: [{ t: "banc", x1: 40, x2: 132, y: 112 }], durees: [2.4, 1.1] }),
    "f-dragon-flag": sol("Le corps droit descend d'un bloc et s'arrête juste au-dessus du banc.", [dragon(68), dragon(13)], { accessoires: [{ t: "banc", x1: 40, x2: 132, y: 112 }], durees: [2.6, 1.4], pauses: [0.3, 0.8] }),

    "f-pum-inclinee": sol("Une main sur un support haut, l'autre dans le dos.", [
      { corps: [56, S, -42], tronc: -42, bras: [{ c: [136, 100], s: 1 }, [150, 210]], jambes: { c: [56, S], s: -1 } },
      { corps: [56, S, -32], tronc: -32, bras: [{ c: [136, 100], s: 1 }, [150, 210]], jambes: { c: [56, S], s: -1 } }],
      { accessoires: [{ t: "banc", x1: 126, x2: 170, y: 102 }], duree: 1.4 }),
    "f-pum-assistee": sol("Une main travaille, l'autre aide un peu, posée sur un objet.", [
      { corps: [56, S, -23], tronc: -23, bras: [{ c: [134, S], s: 1 }, { c: [158, 126], tendu: true }], jambes: { c: [56, S], s: -1 } },
      { corps: [56, S, -8], tronc: -8, bras: [{ c: [134, S], s: 1 }, { c: [158, 126], tendu: true }], jambes: { c: [56, S], s: -1 } }],
      { accessoires: [{ t: "cale", x1: 148, x2: 170, y: 128 }], duree: 1.5 }),
    "f-pum": sol("Une seule main au sol, l'autre dans le dos, les épaules à plat.", [
      { corps: [56, S, -23], tronc: -23, bras: [{ c: [130, S], s: 1 }, [170, 250]], jambes: { c: [56, S], s: -1 } },
      { corps: [56, S, -8], tronc: -8, bras: [{ c: [130, S], s: 1 }, [184, 264]], jambes: { c: [56, S], s: -1 } }], { durees: [1.6, 1.1] }),

    "f-hspu-une-jambe": sol("Un seul pied sur le support, l'autre jambe vers le haut.", [
      pos(["main", 130, S], 82, { e: 172, h: [30, 88], g: [0, 0] }), pos(["main", 130, S], 80, { e: 84, c: 88, h: [30, 92], g: [0, 8] })],
      { accessoires: [{ t: "banc", x1: 60, x2: 88, y: 84 }], duree: 1.4 }),
    "f-hspu-mur": sol("Dos au mur : la tête descend doucement, un peu devant les mains, puis on repousse.", [
      pos(main, 103, { e: 193, n: -8 }), pos(main, 95, { e: 96, c: 90, n: -5 })], { accessoires: [{ t: "mur", x: 126 }], durees: [2, 1.2], pauses: [0.4, 0.2], vedette: 1 }),
    "f-hspu": sol("En équilibre, sans mur : on descend et on repousse.", [poirier(), pos(main, 86, { e: 90, c: 86 })], { durees: [1.8, 1.3], pauses: [0.4, 0.2], vedette: 1 }),

    "f-compression": sol("Assis, les mains près des genoux : on décolle les talons.", [
      pos(["hanche", 84, 134], -78, { h: 97, bras: [{ c: [112, S], s: -1 }, { c: [112, S], s: -1 }] }), pos(["hanche", 84, 134], -78, { h: 116, bras: [{ c: [112, S], s: -1 }, { c: [112, S], s: -1 }] })], { duree: 0.8, pauses: [0.3, 0.8] }),
    "f-v-groupe": sol("Groupé haut : les hanches devant les mains, les genoux hauts.", pos(mainCale, -112, { e: -22, h: 142, g: 110 }), { accessoires: [cales] }),
    "f-v-une-jambe": sol("Une jambe tendue vers le haut, l'autre pliée.", pos(mainCale, -114, { e: -24, h: [124, 144], g: [0, 112] }), { accessoires: [cales] }),
    "f-v-sit": sol("Jambes tendues, pointées vers le haut.", pos(mainCale, -116, { e: -26, h: 128 }), { accessoires: [cales] }),

    "f-press-penche": sol("Jambes écartées, mains au sol : les épaules passent devant les mains.", [
      pos(main, 42, { e: 130, h: 132 }), pos(main, 51, { e: 118, h: 144 })], { duree: 1.5, pauses: [0.5, 1.6] }),
    "f-press-neg": sol("Du poirier, les jambes s'ouvrent et descendent lentement.", [
      poirier(), pos(main, 84, { e: 160, h: 62, tailles: { jambes: 0.72 } }), pos(main, 50, { e: 125, h: 136 })], { vedette: 1, durees: [1.8, 1.8, 0.8], pauses: [0.6, 0, 0.4] }),
    "f-press-sureleve": sol("Pieds sur une marche : il y a moins de chemin à faire.", [
      pos(main, 66, { e: 141, h: 136, tailles: { jambes: 0.85 } }), pos(main, 84, { e: 158, h: 66, tailles: { jambes: 0.72 } }), poirier()],
      { accessoires: [{ t: "cale", x1: 62, x2: 90, y: 122 }], vedette: 1, durees: [1.4, 1.2, 1.4], pauses: [0.5, 0, 0.8] }),
    "f-press": sol("Sans élan : les hanches montent, les jambes s'ouvrent, puis se ferment en haut.", [
      pos(main, 50, { e: 125, h: 136 }), pos(main, 84, { e: 156, h: 92, tailles: { jambes: 0.72 } }), pos(main, 88, { e: 172, h: 36, tailles: { jambes: 0.7 } }), poirier()],
      { durees: [1.2, 1, 1, 1.4], pauses: [0.5, 0, 0, 1], vedette: 1 }),

    "f-pieds-barre-tenu": air("Le bassin haut, les jambes tendues près de la barre : on tient.", pendu(-148, { h: 138 })),
    "f-essuie-groupe": face("Genoux pliés, les jambes vont d'un côté puis de l'autre.", [
      essuie([[-120, -40], [-116, -36]]), essuie([[-60, -140], [-64, -144]])], { duree: 1.3, pause: 0.2 }),
    "f-essuie": face("Les jambes tendues balaient de gauche à droite, comme des essuie-glaces.", [
      essuie([[-172, -172], [-170, -170]]), essuie([[-90, -90], [-88, -88]]), essuie([[-10, -10], [-8, -8]]), essuie([[-90, -90], [-88, -88]])], { duree: 1, pauses: [0.25, 0, 0.25, 0], vedette: 0 }),

    "f-traction-claquee": face("Traction explosive : on lâche, on tape dans les mains, on reprend la barre.", [
      pendFace(95), pendFace(62), pendFace(52, 100, [74, 126], { bras: [{ c: [99, 12], s: -1 }, { c: [101, 12], s: 1 }] }), pendFace(62)],
      { durees: [0.6, 0.25, 0.25, 1.1], pauses: [0.5, 0, 0.12, 0], vedette: 2 }),
    "f-traction-archer": face("On tire vers une main, l'autre bras reste tendu.", [
      pendFace(92, 100, [60, 140]), pendFace(62, 78, [60, 140]), pendFace(92, 100, [60, 140]), pendFace(62, 122, [60, 140])], { duree: 1.1, pauses: [0.2, 0.4, 0.2, 0.4], vedette: 1 }),
    "f-menton": face("Le menton au-dessus de la barre, mains écartées : on tient.", pendFace(60, 100, [66, 134])),
    "f-typewriter": face("On reste en haut et on glisse d'une main à l'autre.", [
      pendFace(60, 78, [60, 140]), pendFace(60, 122, [60, 140])], { duree: 1.6, pause: 0.3 }),

    "f-coude-decale": sol("Une main sous le ventre, l'autre posée plus loin devant.", coudes({ ...ECART, bras: [null, { c: [136, S], tendu: true }] })),
    "f-coude-doigts": sol("L'autre main ne touche plus que du bout des doigts.", coudes({ ...ECART, bras: [null, { c: [142, S], tendu: true }] })),
    "f-coude-un-bras-ecart": sol("Un seul bras porte, les jambes écartées.", coudes({ ...ECART, bras: [null, [-14, -14]] })),
    "f-coude-un-bras": sol("Un seul bras porte, l'autre devant, le corps droit.", coudes({ bras: [null, [-14, -14]] })),

    "f-dragon-assiste": { sol: 140, vue: "face", legende: "Une main sur un support, la jambe libre passe derrière et de l'autre côté.", accessoires: [{ t: "poteau", x: 52, y: 62 }], poses: [
      { hanche: [96, 88], tronc: -90, largeur: 9, bras: [{ c: [54, 78], tendu: true }, [70, 70]], jambes: [{ c: [92, S], s: 1 }, { c: [110, 134], s: -1 }] },
      { hanche: [92, 112], tronc: -78, largeur: 9, bras: [{ c: [54, 92], tendu: true }, [20, 20]], jambes: [{ c: [96, S], s: 1 }, { c: [136, 134], tendu: true }] }], duree: 1.7, vedette: 1 },
    "f-dragon-squat": { sol: 140, vue: "face", legende: "Accroupi sur une jambe, l'autre passe derrière et se tend sur le côté.", poses: [
      { hanche: [96, 88], tronc: -90, largeur: 9, bras: [[120, 120], [60, 60]], jambes: [{ c: [92, S], s: 1 }, { c: [110, 134], s: -1 }] },
      { hanche: [92, 114], tronc: -76, largeur: 9, bras: [[172, 172], [14, 14]], jambes: [{ c: [98, S], s: 1 }, { c: [140, 133], tendu: true }] }], duree: 1.9, vedette: 1 },

    "f-ecart-levee": { sol: 140, vue: "face", legende: "Assis jambes écartées, mains devant : on lève les talons.", poses: [
      { hanche: [100, 130], tronc: -90, largeur: 9, bras: [{ c: [90, S], s: -1 }, { c: [110, S], s: 1 }], jambes: [[172, 172], [8, 8]] },
      { hanche: [100, 130], tronc: -90, largeur: 9, bras: [{ c: [90, S], s: -1 }, { c: [110, S], s: 1 }], jambes: [[190, 190], [-10, -10]] }], duree: 0.8, pauses: [0.3, 0.8] },
    "f-l-ecarte-haut": { sol: 140, vue: "face", legende: "Sur des supports : plus de place pour les jambes.", accessoires: [{ t: "cale", x1: 84, x2: 92, y: 124 }, { t: "cale", x1: 108, x2: 116, y: 124 }], poses: [
      { hanche: [100, 121], tronc: -90, largeur: 9, bras: [{ c: [88, 122], tendu: true }, { c: [112, 122], tendu: true }], jambes: [[184, 184], [-4, -4]] }] },
    "f-l-ecarte": { sol: 140, vue: "face", legende: "Mains entre les jambes, tout le corps décollé.", poses: [
      { hanche: [100, 129], tronc: -90, largeur: 9, bras: [{ c: [90, S], tendu: true }, { c: [110, S], tendu: true }], jambes: [[190, 190], [-10, -10]] }] },

    "f-bas-pompe": sol("Le bas de la pompe, coudes serrés : on tient, sans toucher le sol.", { corps: [56, S, -8], tronc: -8, bras: { c: [126, S], s: 1 }, jambes: { c: [56, S], s: -1 } }),
    "f-pompe-penchee": sol("Mains près du bassin, corps penché vers l'avant.", [
      { corps: [56, S, -21], tronc: -21, bras: { c: [120, S], s: 1 }, jambes: { c: [56, S], s: -1 } }, { corps: [60, S, -9], tronc: -9, bras: { c: [120, S], s: 1 }, jambes: { c: [60, S], s: -1 } }], { duree: 1.4 }),
    "f-bp-groupe": sol("Bras pliés, genoux à la poitrine, sans poser le ventre sur les coudes.", pos(main, 0, { e: 34, c: 74, n: -12, ...GROUPE })),
    "f-bp-ecart": sol("Bras pliés, jambes écartées, le corps à plat.", pos(main, 0, { e: 34, c: 74, n: -12, ...ECART })),
    "f-bp": sol("Bras pliés, corps droit : rien ne repose sur les coudes.", pos(main, 0, { e: 34, c: 74, n: -12 })),

    /* ===================== TRÈS DUR ===================== */
    "f-planche-pencher": sol("En position de pompe, les épaules avancent devant les mains.", [
      pos(main, -22.5, { e: 67.5, h: 2, n: -8 }), pos(main, -20, { e: 44, h: 2, n: -8 })], { duree: 1.4, pauses: [0.4, 1.8] }),
    "f-planche-groupe": sol("Bras tendus, genoux à la poitrine.", planche(GROUPE)),
    "f-planche-avance": sol("Le dos plat, les cuisses vers le sol.", planche({ h: 78, g: 96 })),
    "f-planche-ecart": sol("Corps à plat, jambes écartées.", planche({ e: 54, ...ECART })),
    "f-planche": sol("Tout le corps à l'horizontale, bras tendus.", planche({ e: 50 })),

    "f-oap-assiste": face("Une main sur la barre, l'autre tient une serviette plus bas.", [
      unBras(96, [[93, 93], [87, 87]], { c: [124, 62], s: 1 }), unBras(66, [[93, 93], [87, 87]], { c: [124, 62], s: 1 })],
      { accessoires: [barreFace, { t: "elastique", x1: 124, y1: 30, x2: 124, y2: 70 }], durees: [1.3, 1.6], vedette: 1 }),
    "f-oap-tenue": face("Menton au-dessus de la barre, un seul bras.", unBras(62)),
    "f-oap-neg": face("On part d'en haut et on descend sur un bras, le plus lentement possible.", [unBras(62), unBras(96)], { durees: [3, 0.9], pauses: [0.4, 0.3], vedette: 0 }),
    "f-oap": face("Une traction complète avec un seul bras.", [unBras(96), unBras(62)], { durees: [1.5, 1.8], pauses: [0.5, 0.5] }),

    "f-poirier-ecart": { sol: 140, vue: "face", legende: "Poirier jambes écartées : plus stable pour la suite.", poses: [mainFace(0)] },
    "f-oahs-poids": { sol: 140, vue: "face", legende: "Tout le corps se déplace au-dessus d'une main.", poses: [mainFace(0), mainFace(-10)], duree: 1.6, pauses: [0.5, 1.6] },
    "f-oahs-doigts": { sol: 140, vue: "face", legende: "La deuxième main ne touche plus que du bout des doigts.", poses: [mainFace(-12, { c: [122, S - 1], tendu: true })] },
    "f-oahs": { sol: 140, vue: "face", legende: "Une seule main au sol, l'autre bras ouvert pour l'équilibre.", poses: [mainFace(-13, [4, 4]), mainFace(-11, [-4, -4])], duree: 1.3, pause: 0.2 },

    "f-p90-neg": sol("Du poirier, on descend en planche bras pliés, lentement.", [poirier(), pos(main, 52, { e: 92, c: 78 }), pos(main, 0, { e: 34, c: 74, n: -12 })], { durees: [1.4, 1.4, 0.8], pauses: [0.5, 0, 0.5] }),
    "f-p90-groupe": sol("La même remontée, genoux pliés.", [pos(main, 0, { e: 34, c: 74, n: -12, ...GROUPE }), pos(main, 52, { e: 92, c: 78, h: 84, g: 104 }), poirier({ h: 20, g: 60 })], { durees: [1.1, 1.1, 1.6], pauses: [0.5, 0, 0.7], vedette: 1 }),
    "f-p90": sol("Poirier, planche bras pliés, puis retour au poirier.", [poirier(), pos(main, 46, { e: 86, c: 78 }), pos(main, 0, { e: 34, c: 74, n: -12 }), pos(main, 46, { e: 86, c: 78 })], { durees: [1.1, 1.1, 1, 1.1], pauses: [0.6, 0, 0.4, 0], vedette: 1 }),

    "f-ppu-groupe": sol("Groupé : on plie les bras et on repousse, sans poser les pieds.", [planche(GROUPE), pos(main, 0, { e: 30, c: 66, n: -10, ...GROUPE })], { duree: 1.2 }),
    "f-ppu-avance": sol("Dos plat : une pompe sans les pieds.", [planche({ h: 78, g: 96 }), pos(main, 0, { e: 30, c: 66, n: -10, h: 78, g: 96 })], { duree: 1.2 }),
    "f-ppu-ecart": sol("Jambes écartées, le corps reste à plat.", [planche({ e: 54, ...ECART }), pos(main, 0, { e: 30, c: 66, n: -10, ...ECART })], { duree: 1.3 }),
    "f-ppu": sol("Une pompe complète, en planche, jambes serrées.", [planche({ e: 50 }), pos(main, 0, { e: 30, c: 66, n: -10 })], { duree: 1.3 }),

    "f-manna-haut": sol("Mains derrière, hanches hautes, les jambes montent vers le visage.", pos(mainCale, -150, { e: -60, h: 150, g: 20 }), { accessoires: [cales] }),
    "f-v-haut": sol("Les jambes à la verticale.", pos(mainCale, -140, { e: -50, h: 130 }), { accessoires: [cales] }),
    "f-manna": sol("Les hanches très hautes, les jambes parallèles au sol, au-dessus du visage.", pos(mainCale, -196, { e: -106, h: 164 }), { accessoires: [cales] }),

    "f-croix-appui": face("Bras tendus le long du corps, anneaux tournés vers l'extérieur.", croix([82, 118], [69, 69], 62), { accessoires: anneauxFace([82, 118], 69) }),
    "f-croix-elastique": face("Un élastique sous les pieds porte une partie du poids.", croix([62, 138], [34, 34], 46, { jambes: [[92, 92], [88, 88]] }), { accessoires: [...anneauxFace([62, 138], 34), { t: "elastique", x1: 62, y1: 38, x2: 98, y2: 98 }, { t: "elastique", x1: 138, y1: 38, x2: 102, y2: 98 }] }),
    "f-croix-neg": face("De l'appui, les bras s'ouvrent lentement.", [croix([80, 120], [62, 62], 62), croix([60, 140], [42, 42], 58)], { accessoires: [], anneauxHaut: -4, durees: [2.4, 0.8], pauses: [0.5, 0.3], vedette: 1 }),
    "f-croix": face("Les bras à l'horizontale, le corps droit entre les anneaux.", croix([58, 142], [32, 32], 62), { accessoires: anneauxFace([58, 142], 32) }),

    "f-victorian-groupe": air("Dos vers le sol, bras près du corps, genoux pliés.", pos(aLaBarre, 180, { e: -12, ...AVANCE }), { accessoires: [{ t: "anneau", x: 100, y: 40, haut: -6 }] }),
    "f-victorian-elastique": air("Un élastique porte une partie du poids.", pos(aLaBarre, 180, { e: -12 }), { accessoires: [{ t: "anneau", x: 100, y: 40, haut: -14 }, { t: "elastique", x1: 128, y1: -14, x2: 128, y2: 33 }] }),
    "f-victorian": air("Corps à l'horizontale, dos vers le sol, les mains près des hanches.", pos(aLaBarre, 180, { e: -12 }), { accessoires: [{ t: "anneau", x: 100, y: 40, haut: -6 }] }),

    "f-maltese-pencher": sol("Mains larges et près des hanches, on penche très loin devant.", pos(mainCale, -20.9, { e: 9, n: -10 }), { accessoires: [cales] }),
    "f-maltese-elastique": sol("Un élastique sous les hanches porte une partie du poids.", pos(mainCale, 0, { e: 26, n: -8 }), { accessoires: [cales, { t: "elastique", x1: 92, y1: 60, x2: 92, y2: 114 }] }),
    "f-maltese-ecart": sol("Jambes écartées, le corps presque à la hauteur des mains.", pos(mainCale, 0, { e: 24, n: -8, ...ECART }), { accessoires: [cales] }),
    "f-maltese": sol("Le corps à plat, très bas, bras tendus sur les côtés.", pos(mainCale, 0, { e: 22, n: -8 }), { accessoires: [cales] }),

    "f-dips-coreens": air("La barre derrière le dos : on descend un peu, puis on repousse.", [
      pos(aLaBarre, -90, { e: -14 }), pos(aLaBarre, -104, { e: -64, c: 46, h: 26 })], { duree: 1.4 }),
    "f-hefesto-pieds": sol("Les pieds au sol portent une partie du poids.", [
      pos(["main", 92, 84], -84, { e: -70, c: 30, jambes: [{ c: [116, S], s: -1 }, { c: [116, S], s: -1 }] }), pos(["main", 92, 84], -88, { e: -18, jambes: [{ c: [102, S], s: -1 }, { c: [102, S], s: -1 }] })],
      { accessoires: [{ t: "barreCote", x: 92, y: 84 }], duree: 1.6 }),
    "f-hefesto": air("De pendu, la barre dans le dos, jusqu'à l'appui, avec la force des biceps.", [
      pos(aLaBarre, -78, { e: -108, h: 12, g: 30 }), pos(aLaBarre, -88, { e: -66, c: 60, h: 10, g: 20 }), pos(aLaBarre, -90, { e: -14 })], { durees: [1.2, 1.2, 1.8], pauses: [0.5, 0, 0.9], vedette: 1 }),
    "f-hefesto-neg": air("De l'appui, on redescend très lentement.", [
      pos(aLaBarre, -90, { e: -14 }), pos(aLaBarre, -88, { e: -66, c: 60, h: 10, g: 20 }), pos(aLaBarre, -78, { e: -108, h: 12, g: 30 })], { durees: [2, 2, 0.8], pauses: [0.5, 0, 0.4], vedette: 1 }),

    "f-fl1-aide": air("Une main sur la barre, l'autre ne tient qu'avec deux doigts.", front({ ...AVANCE })),
    "f-fl1-groupe": air("Un seul bras, genoux pliés, l'autre bras le long du corps.", front({ ...AVANCE, bras: [null, [8, 8]] })),
    "f-fl1-ecart": air("Un seul bras, jambes écartées.", front({ ...ECART, bras: [null, [8, 8]] })),
    "f-fl1": air("Corps droit, à l'horizontale, pendu par une seule main.", front({ bras: [null, [8, 8]] })),

    "f-360-groupe": face("Traction très haute, on lâche les deux mains et on groupe les jambes.", [
      pendFace(95), pendFace(60), pendFace(48, 100, [74, 126], { bras: [[130, 60], [50, 120]], jambes: [[150, 60], [30, 120]] }), pendFace(62)],
      { durees: [0.5, 0.25, 0.3, 1.1], pauses: [0.5, 0, 0.1, 0], vedette: 2 }),
    "f-360": face("Un tour complet en l'air, puis on reprend la barre.", [
      pendFace(95), pendFace(60), tour(48, 9), tour(44, 0), tour(42, 9), tour(44, 0), tour(50, 9), pendFace(64)],
      { durees: [0.5, 0.2, 0.13, 0.13, 0.13, 0.13, 0.2, 1], pauses: [0.5, 0, 0, 0, 0, 0, 0, 0], vedette: 4 }),

    /* ----- Les trois mouvements qui se comprennent seulement vus de face ----- */
    // Sortie du poirier en roue : le corps tombe sur le côté (vers la droite)
    "f-sortie": { sol: S, vue: "face", legende: "Vu de face : une main se déplace, le corps bascule sur le côté, un pied se pose, puis l'autre.", vedette: 2, poses: [
      roue(70, 76, 90, [80, S], [60, S], -90, -90),
      roue(78, 78, 97, [98, S], [60, S], -78, -97),
      roue(112, 78, 135, [98, S], [60, 118], 8, -75),
      roueAuSol(60, 200, [92, 119], [78, 56], -15),
      roueAuSol(80, 238, [108, 88], [122, 32], 35),
      roueAuSol(97, 270, [136, 44], [208, 44], 83)],
      largeurSol: [34, 226], durees: [0.5, 0.55, 0.5, 0.35, 0.35, 0.001], pauses: [0.9, 0.25, 0, 0.15, 0, 1.2] },
    "f-180-sol": { sol: S, vue: "face", legende: "Barre basse : un petit saut, on lâche, on se retourne, on reprend la barre.", vedette: 2, poses: [
      debout(88, 9, [82, 118]), debout(80, 9, [82, 118]), debout(74, 0, [95, 105], 66), debout(80, 9, [82, 118]), debout(88, 9, [82, 118])],
      accessoires: [{ t: "barre", x1: 44, x2: 156, y: 62 }], durees: [0.25, 0.25, 0.25, 0.25, 0.001], pauses: [0.8, 0, 0, 0, 0.5] },
    "f-360-sol": { sol: S, vue: "face", legende: "Un saut et un tour complet sur soi-même, puis on se stabilise.", vedette: 3, poses: [
      debout(94, 9, [72, 128], 92, [[128, 62], [52, 118]]), tour(74, 9), tour(68, 0), tour(66, 9), tour(68, 0), tour(74, 9),
      debout(93, 9, [72, 128], 90, [[124, 66], [56, 114]]), debout(88, 9, [80, 120], 88)],
      durees: [0.25, 0.14, 0.14, 0.14, 0.14, 0.2, 0.5, 0.4], pauses: [0.5, 0, 0, 0, 0, 0, 0.1, 0.7] }
  });

  /* ----- Petites aides pour les vues de face (déclarées ici, utilisées plus haut) ----- */
  // Essuie-glaces : le buste est couché vers nous, donc on le voit plus court
  function essuie(jambes) {
    return { hanche: [100, 46], tronc: 90, tete: 90, largeur: 9, tailles: { tronc: 0.55 },
      bras: [{ c: [122, 30], tendu: true }, { c: [78, 30], tendu: true }], jambes };
  }
  // Traction à un bras : la main gauche (à l'image) tient la barre
  function unBras(y, jambes = [[93, 93], [87, 87]], autre = [78, 62]) {
    return { hanche: [100, y], tronc: -90, largeur: 9, bras: [{ c: [93, 30], s: -1 }, autre], jambes };
  }
  // Poirier vu de face, jambes écartées ; "decale" penche le corps au-dessus d'une main
  function mainFace(decale, autre) {
    const t = 90 - decale * 0.35;
    return { hanche: [100 + decale * 1.15, 75], tronc: t, tete: 90, largeur: 9,
      bras: [autre || { c: [116, S], tendu: true }, { c: [84, S], tendu: true }], jambes: [[-46, -46], [-134, -134]] };
  }
  // Une image de la roue : x, y du bassin, angle du tronc, mains, angles des jambes
  function roue(x, y, t, main1, main2, jambe1, jambe2) {
    return { hanche: [x, y], tronc: t, largeur: 9, bras: [{ c: main1, tendu: true }, { c: main2, tendu: true }],
      jambes: [[jambe1, jambe1], [jambe2, jambe2]] };
  }
  // La fin de la roue : le premier pied posé (x = 160) ne bouge plus
  function roueAuSol(jambe1, t, main1, main2, jambe2) {
    const j = jambe1 * Math.PI / 180, a = t * Math.PI / 180;
    return roue(160 - 52 * Math.cos(j) - 5.4 * Math.sin(a), S - 52 * Math.sin(j) + 5.4 * Math.cos(a), t, main1, main2, jambe1, jambe2);
  }
  // Debout vu de face, les mains à la hauteur "yMains" (la barre basse par défaut)
  function debout(y, largeur, mains, yMains = 62, jambes = [[95, 93], [85, 87]]) {
    return { hanche: [100, y], tronc: -90, largeur, bras: [{ c: [mains[0], yMains], s: -1 }, { c: [mains[1], yMains], s: 1 }], jambes };
  }
  // Croix de fer, vue de face
  function croix(x, y, hanche, o = {}) {
    return { hanche: [100, hanche], tronc: -90, largeur: 9,
      bras: [{ c: [x[0], y[0]], tendu: true }, { c: [x[1], y[1]], tendu: true }], jambes: [[91, 91], [89, 89]], ...o };
  }
  function anneauxFace(x, y) { return x.map(a => ({ t: "anneau", x: a, y, haut: y - 46 })); }
  // Un tour sur soi-même vu de face : les épaules se resserrent puis s'élargissent
  function tour(y, largeur) {
    return { hanche: [100, y], tronc: -90, largeur, bras: [[130 - largeur * 2, 40], [50 + largeur * 2, 140]], jambes: [[115, 60], [65, 120]] };
  }
})();

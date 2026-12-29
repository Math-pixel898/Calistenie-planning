/* =====================================================================
   PROGRAMME.JS — TES EXERCICES, TES SÉANCES, TON PLANNING, TES RÈGLES
   ---------------------------------------------------------------------
   C'est le SEUL fichier à modifier pour changer ton entraînement.
   Tu n'as pas besoin de toucher à app.js.

   Règles d'écriture (sinon l'app ne se charge plus) :
   - Le texte va entre guillemets "comme ceci".
   - Chaque élément d'une liste est séparé par une virgule.
   - Un "id" ne contient ni espace ni accent (ex. "pompes-diamant").
   - Si l'app affiche une page blanche après une modif, c'est souvent
     une virgule ou un guillemet oublié : annule ta dernière modif.

   Signification des champs d'un exercice :
   - nom        : le nom affiché
   - type       : "reps" (répétitions) ou "temps" (secondes de maintien)
   - series     : { debut: séries des semaines 1-2, plein: séries ensuite }
   - objectif   : le nombre EXACT de reps (ou de secondes si type "temps") à faire
                  à chaque série. Il augmente au fil des semaines (proposé par l'app).
   - max        : (gripper) nombre de reps à atteindre avant de proposer +1 kg
   - plafond    : au-delà, on n'ajoute plus de reps (ou de secondes). À la place :
       · suite         : id d'une variante plus dure que l'app propose
       · alourdir      : texte -> l'app propose d'alourdir et de repartir à l'objectif de départ
       · conseilPlafond: texte affiché quand il n'y a pas de variante prévue
   - parCote    : true si la cible est à faire de CHAQUE côté / CHAQUE main
   - repos      : [minimum, maximum] de repos en secondes entre deux séries
   - niveau     : la difficulté / résistance, en texte
   - chargeKg   : (optionnel) la charge en kg, pour le gripper
   - etapes     : comment faire, en quelques étapes
   - facile     : version plus facile (sélectionnable sur la fiche)
   - versionDepart : "facile" pour commencer par la version facile (reprise)
   - muscles    : { principaux: [...], secondaires: [...] } pour le schéma.
                  Noms possibles : epaules, pectoraux, biceps, triceps, avantbras,
                  mains, abdos, obliques, trapezes, dorsaux, lombaires, fessiers,
                  quadriceps, ischios, mollets
   - difficile  : version plus difficile
   - note       : (optionnel) prudence, doute, conseil
   ===================================================================== */

const PROGRAMME = {

  /* ----- Catégories : ajoute-en une ici si tu veux (ex. "souplesse") ----- */
  categories: {
    pousser: { nom: "Pompes / pousser", emoji: "💪" },
    abdos:   { nom: "Abdos / gainage",  emoji: "🧱" },
    jambes:  { nom: "Jambes",           emoji: "🦵" },
    dos:     { nom: "Dos",              emoji: "🔙" },
    bras:    { nom: "Bras",             emoji: "🦾" },
    grip:    { nom: "Grip (avant-bras)", emoji: "✊" }
  },

  /* ----- Planning de la semaine -----
     Pour chaque jour : la liste des séances (leurs "id", voir plus bas).
     Une liste entre crochets dans la liste = "au choix" (ex. dos à la barre
     OU dos à la maison). Un jour vide [] = repos. */
  planning: {
    lundi:    ["pousser", "abdos", "grip-a"],
    mardi:    [],
    mercredi: ["jambes", "grip-b"],
    jeudi:    [],
    vendredi: ["bras", "grip-a"],
    samedi:   ["jambes", "abdos"],   // jour facultatif
    dimanche: [["dos-barre", "dos-maison"]]   // dos le dimanche (mercredi = cours, dur de sortir)
  },
  joursFacultatifs: ["samedi"],

  /* ----- Règles générales ----- */
  regles: {
    semainesPhaseDebut: 2,       // semaines 1-2 = séries "debut", ensuite "plein"
    joursAuTopAvantMonter: 14,   // gripper (+1 kg) et version facile -> normale : au moins 2 semaines au plafond...
    joursReposEntre: { grip: 1 }, // au moins 1 jour de repos entre deux séances de grip (vérifié quand tu décales)
    seancesAuTopAvantMonter: 4,  // ... ET au moins 4 séances réussies (sécurité si tu as sauté des séances)
    reposEntreExercices: 60,     // pause automatique (secondes) avant d'enchaîner sur l'exercice suivant
    plusPetitCranKg: 1,          // +1 kg à la fois (= ½ tour de molette sur le nouveau gripper)
    chargeMaxKg: 49,             // maximum du nouveau gripper (24 tours), en kg « de l'ancien »

    // DEUX GRIPPERS. Les kg de l'app sont ceux de l'ANCIEN gripper (il monte jusqu'à ~11 kg).
    // Au-delà, on prend le NOUVEAU (10-60 kg, environ 24 tours de molette du minimum au maximum).
    // Calé sur ton essai réel (négatifs, déc. 2026) : 1 tour ½ était beaucoup trop facile ;
    // il faut environ 5 tours ½ pour un effort un peu plus dur que l'ancien à 11 kg.
    // Donc 12 kg (le cran juste après 11) -> 5 tours ½, puis ½ tour par cran :
    // 13 kg -> 6 tours, 14 kg -> 6 tours ½...  (½ tour ≈ 1 kg sur l'échelle du nouveau)
    // ⚠️ Les « kg » de l'app ne sont donc plus de vrais kg au-delà de 11 : ce sont des crans.
    grippers: {
      ancienMaxKg: 11,           // jusqu'à 11 kg : ancien gripper
      nouveauDepartKg: 1,        // calage : 12 kg -> (12 - 1) / 2 = 5 tours ½
      nouveauKgParTour: 2,       // 1 tour de molette ≈ 2 kg
      nouveauToursMax: 24,       // tours du minimum (10 kg) au maximum (60 kg)

      // VRAIS KILOS, mesurés au pèse-personne (déc. 2026).
      // Ancien gripper : réglage écrit sur la réglette -> vrais kg (pas de logique régulière, c'est normal).
      vraisKgAncien: { "2": 2, "3": 3.2, "4": 5, "8": 9, "9": 11, "10": 14, "11": 15 },
      // Nouveau gripper : il dit vrai au minimum (10 kg), et 5 tours ½ ≈ 16 à 17,5 kg
      // -> environ 1,2 kg réel par tour.
      nouveauVraisKgDepart: 10,
      nouveauVraisKgParTour: 1.2
    },

    // Gripper : nom du niveau de résistance selon le réglage en kg
    niveauxResistance: {
      "2":  "Très basse résistance",
      "8":  "Basse résistance",
      "9":  "Résistance moyenne",
      "10": "Haute résistance",
      "11": "Haute+ résistance"
    },
    avertissementKg: "Les kg sont des points de départ à ajuster selon ton ressenti, pas des valeurs prouvées.",
    avertissementVariante: "Variante : il n'est pas démontré qu'elle soit plus efficace que la position normale.",
    pasReps: 1,                  // l'objectif monte (ou baisse) d'1 rep à la fois
    pasSecondes: 5,              // ... ou de 5 secondes pour les maintiens
    seancesReussiesAvantAugmenter: 2, // 2 séances réussies d'affilée -> proposer +1 rep / +5 s

    // Douleur : quelles catégories sont concernées par chaque zone
    // (sert à conseiller de réduire ou sauter les bonnes séances)
    zonesDouleur: {
      coude:   { nom: "Coude",   categories: ["pousser", "bras", "dos", "grip"] },
      poignet: { nom: "Poignet", categories: ["pousser", "bras", "grip", "abdos"] },
      autre:   { nom: "Autre",   categories: ["pousser", "abdos", "jambes", "dos", "bras", "grip"] }
    },
    douleurReduireApresHeures: 24,  // douleur qui dure plus de 24 h -> réduire / sauter
    douleurMedecinApresJours: 7,    // plus d'une semaine -> consulter
    rappels: [
      "Reprise après une pause : vas-y progressivement, même si ça paraît trop facile au début.",
      "Grip : au moins un jour de repos entre deux séances de grip.",
      "Les tendons s'adaptent plus lentement que les muscles : on monte la charge prudemment.",
      "Une douleur vive (différente de la fatigue musculaire) = on arrête l'exercice."
    ]
  },

  /* ----- Noms des muscles (pour le schéma des fiches) ----- */
  nomsMuscles: {
    epaules: "Épaules", pectoraux: "Pectoraux", biceps: "Biceps", triceps: "Triceps",
    avantbras: "Avant-bras", mains: "Doigts / prise", abdos: "Abdominaux", obliques: "Obliques",
    trapezes: "Haut du dos (trapèzes)", dorsaux: "Grand dorsal", lombaires: "Bas du dos",
    fessiers: "Fessiers", quadriceps: "Quadriceps (avant des cuisses)",
    ischios: "Ischio-jambiers (arrière des cuisses)", mollets: "Mollets"
  },

  /* ----- Échauffements -----
     Proposés en haut d'une séance qui a la ligne  echauffement: "poignets".
     Tu peux les passer. "secondes" = durée de chaque mouvement. */
  echauffements: {
    poirier: {
      nom: "Échauffement pour le poirier",
      mouvements: [
        { nom: "Cercles de poignets", secondes: 40,
          consigne: "Bras devant toi, cercles lents avec les poignets : 20 s dans un sens, 20 s dans l'autre." },
        { nom: "Appui progressif à quatre pattes", secondes: 50,
          consigne: "À genoux, mains à plat, doigts vers l'avant. Avance et recule doucement le poids au-dessus des mains, sans forcer." },
        { nom: "Étirer les avant-bras", secondes: 30,
          consigne: "Paume contre paume devant la poitrine, puis dos des mains l'un contre l'autre. En douceur." },
        { nom: "Cercles d'épaules", secondes: 30,
          consigne: "Grands cercles lents avec les bras : 15 s vers l'avant, 15 s vers l'arrière." },
        { nom: "Bras qui montent au mur", secondes: 40,
          consigne: "Dos contre un mur, coudes pliés : fais glisser les bras vers le haut sans décoller le bas du dos, puis redescends." },
        { nom: "Gainage « banane creuse »", secondes: 30,
          consigne: "Sur le dos, bas du dos collé au sol, bras et jambes tendus un peu au-dessus du sol (genoux pliés si c'est trop dur). C'est la position du poirier." },
        { nom: "Fesses en l'air (chien tête en bas)", secondes: 30,
          consigne: "Mains et pieds au sol, fesses en haut, bras tendus : pousse le sol avec les épaules." }
      ]
    },
    poignets: {
      nom: "Échauffement poignets et doigts",
      mouvements: [
        { nom: "Cercles de poignets", secondes: 40,
          consigne: "Bras devant toi, fais des cercles lents avec les poignets : 20 s dans un sens, 20 s dans l'autre." },
        { nom: "Ouvrir / fermer les mains", secondes: 40,
          consigne: "Ferme le poing doucement, puis ouvre grand la main en écartant les doigts. Rythme calme." },
        { nom: "Appui progressif à quatre pattes", secondes: 50,
          consigne: "À genoux, mains à plat sous les épaules, doigts vers l'avant. Avance et recule doucement le poids du corps au-dessus des mains, sans forcer." }
      ]
    },
    bras: {
      nom: "Échauffement bras, coudes et poignets",
      mouvements: [
        { nom: "Cercles de bras", secondes: 40,
          consigne: "Bras tendus sur les côtés, petits cercles qui grandissent peu à peu : 20 s vers l'avant, 20 s vers l'arrière." },
        { nom: "Cercles de poignets", secondes: 40,
          consigne: "Bras devant toi, cercles lents avec les poignets : 20 s dans un sens, 20 s dans l'autre." },
        { nom: "Coudes : plier / tendre", secondes: 30,
          consigne: "Bras le long du corps, plie et tends les coudes lentement, sans charge, comme un curl à vide." },
        { nom: "Ouvrir / fermer les mains", secondes: 30,
          consigne: "Ferme le poing doucement, puis ouvre grand la main en écartant les doigts. Rythme calme." }
      ]
    },
    jambes: {
      nom: "Échauffement jambes et hanches",
      mouvements: [
        { nom: "Marche sur place", secondes: 30,
          consigne: "Marche sur place en montant un peu les genoux, rythme tranquille, pour réchauffer le corps." },
        { nom: "Cercles de hanches", secondes: 30,
          consigne: "Mains sur les hanches, pieds écartés, grands cercles avec le bassin : 15 s dans chaque sens." },
        { nom: "Squats lents, sans effort", secondes: 40,
          consigne: "Descends doucement, comme pour t'asseoir sur une chaise, aussi bas que c'est confortable, puis remonte. Sans forcer." },
        { nom: "Chevilles", secondes: 40,
          consigne: "Une main au mur, sur une jambe : cercles avec le pied levé, 20 s, puis change de jambe." }
      ]
    },
    abdos: {
      nom: "Échauffement dos et bassin",
      mouvements: [
        { nom: "Marche sur place", secondes: 30,
          consigne: "Marche sur place tranquillement pour réchauffer le corps." },
        { nom: "Rotations du buste", secondes: 30,
          consigne: "Debout, pieds écartés, bras relâchés : tourne doucement le buste de gauche à droite." },
        { nom: "Chat-vache", secondes: 40,
          consigne: "À quatre pattes : arrondis le dos en rentrant le ventre, puis creuse doucement, au rythme de ta respiration." },
        { nom: "Bascule du bassin", secondes: 30,
          consigne: "Allongé sur le dos, genoux pliés : plaque le bas du dos au sol en rentrant le ventre, puis relâche, doucement." },
        { nom: "Tapotements de talons · série 1", secondes: 40,
          consigne: "Allongé sur le dos, genoux pliés à 90° en l'air, bas du dos écrasé au sol (glisse une main dessous pour vérifier). Descends lentement un talon toucher le sol, remonte, puis l'autre. Seul objectif : le dos ne décolle jamais." },
        { nom: "Tapotements de talons · série 2", secondes: 40,
          consigne: "Pareil : souffle en descendant le talon, côtes rentrées, bas du dos collé. Si le dos décolle, descends le talon moins loin." }
      ]
    },
    "dos-barre": {
      nom: "Échauffement épaules, dos et prise",
      mouvements: [
        { nom: "Cercles d'épaules et de bras", secondes: 40,
          consigne: "Bras tendus sur les côtés, cercles qui grandissent : 20 s vers l'avant, 20 s vers l'arrière." },
        { nom: "Rotations du buste", secondes: 30,
          consigne: "Debout, pieds écartés, bras relâchés : tourne doucement le buste de gauche à droite." },
        { nom: "Cercles de poignets", secondes: 30,
          consigne: "Cercles lents avec les poignets : 15 s dans un sens, 15 s dans l'autre." },
        { nom: "Suspensions légères, pieds au sol", secondes: 40,
          consigne: "Mains sur la barre, pieds au sol : laisse-toi pendre un peu en relâchant les épaules, 3 ou 4 fois 5 secondes. Si la barre est mouillée et glisse, passe ce mouvement." }
      ]
    },
    "dos-maison": {
      nom: "Échauffement épaules et dos",
      mouvements: [
        { nom: "Cercles d'épaules et de bras", secondes: 40,
          consigne: "Bras tendus sur les côtés, cercles qui grandissent : 20 s vers l'avant, 20 s vers l'arrière." },
        { nom: "Rotations du buste", secondes: 30,
          consigne: "Debout, pieds écartés, bras relâchés : tourne doucement le buste de gauche à droite." },
        { nom: "Chat-vache", secondes: 40,
          consigne: "À quatre pattes : arrondis le dos en rentrant le ventre, puis creuse doucement, au rythme de ta respiration." },
        { nom: "Bascule du bassin", secondes: 30,
          consigne: "Allongé sur le dos, genoux pliés : plaque le bas du dos au sol en rentrant le ventre, puis relâche, doucement." }
      ]
    }
  },

  /* ----- Figures (onglet « Figures ») -----
     Chaque figure = une suite d'étapes. On passe à l'étape suivante quand
     l'objectif est réussi dans une même journée (l'app le propose, tu choisis).
       type "temps" : "series" tenues de "objectif" secondes
       type "reps"  : "objectif" réussites d'affilée
     "etapeDepart" = l'étape proposée tant que tu n'as rien changé.
     Les figures sont à part : elles ne changent RIEN à tes exercices. */
  figures: {
    poirier: {
      nom: "Le poirier",
      emoji: "🤸",
      but: "Tenir en équilibre sur les mains, sans mur.",
      duree: "Compte plusieurs mois : souvent entre 3 mois et 1 an. Chacun son rythme.",
      frequence: "3 à 4 fois par semaine, 10 à 15 minutes, quand tu es frais (pas juste après des pompes).",
      echauffement: "poirier",
      etapeDepart: "monter",
      securite: [
        "Sol plat et non glissant, rien autour de toi sur 2 mètres (meubles, vitres).",
        "Échauffe toujours tes poignets et tes épaules avant.",
        "Apprends la sortie de secours (étape 4) avant de quitter le mur.",
        "Douleur vive au poignet, au coude, à l'épaule ou à la nuque : on arrête.",
        "La tête qui chauffe un peu, c'est normal. Vertige ou vue trouble : redescends tout de suite.",
        "Si tu as un problème de santé (tension, cœur, yeux, nuque…), demande à un médecin avant de te mettre la tête en bas.",
        "Au début, avoir quelqu'un à côté, c'est mieux."
      ],
      etapes: [
        {
          id: "pike", nom: "Fesses en l'air, pieds sur une table", type: "temps", series: 3, objectif: 20,
          illustration: "fig-pike", recherche: "pike hold pieds surélevés handstand débutant",
          resume: "La tête en bas sans le mur : tes épaules apprennent à porter ton poids.",
          comment: [
            "Pose les pieds sur une chaise ou une table basse bien stable, les mains au sol.",
            "Rapproche les mains jusqu'à ce que tes hanches soient au-dessus de tes épaules (en forme de « L » à l'envers).",
            "Garde les bras tendus et tiens."
          ],
          astuces: [
            "Pousse le sol : les épaules montent vers les oreilles.",
            "Regarde entre tes mains, sans casser la nuque.",
            "Écarte bien les doigts, à largeur d'épaules."
          ],
          erreurs: ["Plier les bras.", "Creuser le bas du dos.", "Un support qui bouge ou qui glisse."]
        },
        {
          id: "monter", nom: "Monter au mur", type: "temps", series: 3, objectif: 20,
          illustration: "fig-monter", recherche: "wall walk handstand débutant",
          resume: "Tu pars en position de pompe et tu montes les pieds sur le mur, petit à petit.",
          comment: [
            "Mets-toi en position de pompe, les pieds contre le bas du mur.",
            "Monte les pieds sur le mur en reculant les mains vers lui, petit pas par petit pas.",
            "Arrête-toi dès que tu te cambres, tiens, puis redescends en avançant les mains."
          ],
          astuces: [
            "Touche le mur avec le bout des orteils seulement, pieds tendus.",
            "Rentre le ventre et serre les fesses : ça évite de se cambrer.",
            "Garde un peu de force pour redescendre, aussi doucement que tu es monté.",
            "Chaque semaine, essaie de t'approcher un peu plus du mur. Le vertical vient petit à petit."
          ],
          erreurs: ["Le dos en banane.", "Vouloir monter trop haut trop tôt.", "Se laisser tomber au lieu de redescendre."]
        },
        {
          id: "face-mur", nom: "Poirier face au mur", type: "temps", series: 3, objectif: 30,
          illustration: "fig-face-mur", recherche: "chest to wall handstand débutant",
          resume: "Presque tout droit, le ventre vers le mur. C'est là que tu apprends à être bien aligné.",
          comment: [
            "Monte au mur comme à l'étape 2, jusqu'à avoir le ventre presque contre le mur.",
            "Tes mains sont à environ 10 à 30 cm du mur. Seuls les orteils touchent.",
            "Corps droit, bras tendus : tiens, puis redescends en marchant avec les mains."
          ],
          astuces: [
            "Pousse le sol pour te grandir, les oreilles entre les bras.",
            "Rentre les côtes (comme dans le gainage « banane creuse » de l'échauffement).",
            "Agrippe le sol avec les doigts, comme des griffes.",
            "Respire ! On a tendance à bloquer sa respiration.",
            "Filme-toi de côté pour voir si tu es droit."
          ],
          erreurs: ["Dos cambré.", "Épaules qui s'affaissent.", "Mains trop loin du mur."]
        },
        {
          id: "sortie", nom: "La sortie de secours (en roue)", type: "reps", series: 1, objectif: 10,
          mesure: "sorties propres d'affilée",
          illustration: null, recherche: "handstand bail out pirouette débutant",
          resume: "Savoir retomber sur ses pieds quand on perd l'équilibre. À apprendre AVANT de quitter le mur.",
          comment: [
            "D'abord au sol : entraîne-toi à faire des roues (ou des demi-roues).",
            "Puis face au mur : déplace une main d'un quart de tour sur le côté.",
            "Laisse ton corps pivoter et pose un pied, puis l'autre, à côté de toi. Comme une fin de roue."
          ],
          astuces: [
            "Choisis toujours le même côté : ça doit devenir un réflexe.",
            "Commence bas (pas encore tout en haut du mur), puis de plus en plus haut.",
            "Fais-le dans un endroit bien dégagé, sur les côtés aussi.",
            "Si tu pars en arrière, n'attends pas : tourne tout de suite."
          ],
          erreurs: ["Attendre d'être complètement déséquilibré.", "Plier les bras (risque de tomber sur la tête).",
            "Essayer une roulade sans l'avoir apprise : on ne roule jamais sur la nuque."]
        },
        {
          id: "decoller", nom: "Décoller les pieds du mur", type: "reps", series: 1, objectif: 5,
          mesure: "décollages tenus 2-3 secondes",
          illustration: "fig-decoller", recherche: "handstand toe pull chest to wall",
          resume: "Face au mur, tu enlèves les pieds quelques secondes : c'est ton premier équilibre.",
          comment: [
            "Mets-toi en poirier face au mur.",
            "Décolle doucement un pied, puis l'autre, et rassemble les jambes.",
            "Tiens 2 à 3 secondes, puis repose les orteils sur le mur."
          ],
          astuces: [
            "Ce sont tes mains qui font l'équilibre : si tu bascules du côté de tes doigts, appuie fort avec le bout des doigts.",
            "Si tu bascules du côté de tes poignets, pousse dans le talon de la main.",
            "Garde les bras tendus et le corps serré comme une planche.",
            "Si tu pars trop loin : sortie de secours (étape 4)."
          ],
          erreurs: ["Donner un grand coup dans le mur.", "Plier les bras pour se rattraper.", "Se cambrer pour chercher l'équilibre."]
        },
        {
          id: "lancer", nom: "Lancer les jambes (dos au mur)", type: "reps", series: 1, objectif: 10,
          mesure: "lancers propres d'affilée",
          illustration: "fig-lancer", recherche: "handstand kick up contre le mur",
          resume: "Apprendre à monter en lançant les jambes, avec le mur derrière pour te rattraper.",
          comment: [
            "Mains au sol à largeur d'épaules, à environ 15 à 30 cm du mur, une jambe devant et pliée.",
            "Lance la jambe arrière vers le haut, l'autre suit.",
            "Les talons touchent le mur ; redescends une jambe après l'autre."
          ],
          astuces: [
            "Lance juste assez fort : les talons doivent toucher le mur en douceur.",
            "Bras tendus et doigts écartés avant même de lancer.",
            "Une fois en haut, rentre le ventre : dos au mur, on a vite le dos creux."
          ],
          erreurs: ["Plier les bras.", "Lancer comme un fou et taper le mur.", "Regarder loin devant (ça cambre)."]
        },
        {
          id: "equilibre", nom: "Premiers équilibres sans le mur", type: "temps", series: 3, objectif: 5,
          illustration: "fig-libre", recherche: "apprendre équilibre handstand sans mur",
          resume: "Le grand moment : quelques secondes sans aucun appui.",
          comment: [
            "Place-toi comme à l'étape 6, ou dans un grand espace libre si ta sortie de secours est solide.",
            "Monte, cherche la verticale et laisse tes mains corriger.",
            "Quand tu perds l'équilibre, sors en roue."
          ],
          astuces: [
            "L'équilibre, c'est plein de petites corrections avec les doigts : c'est normal que ça bouge.",
            "Si tu bascules du côté de tes doigts, appuie avec les doigts ; du côté de tes poignets, pousse dans le talon de la main.",
            "Fais 5 à 10 essais de qualité plutôt que 30 chutes.",
            "Fixe un point au sol, entre tes mains."
          ],
          erreurs: ["Plier les bras.", "Bloquer sa respiration.", "Insister quand tu es fatigué."]
        },
        {
          id: "tenir", nom: "Tenir le poirier 30 secondes", type: "temps", series: 1, objectif: 30,
          illustration: "fig-libre", recherche: "handstand freestanding hold 30 secondes",
          resume: "L'objectif final : une tenue de 30 secondes, sans le mur.",
          comment: [
            "Même montée qu'à l'étape 7.",
            "Cherche à rester calme, corps serré, pointes de pieds tendues.",
            "Allonge petit à petit : 8, 10, 15, 20, puis 30 secondes."
          ],
          astuces: [
            "Filme-toi de côté : tu verras si tu te cambres.",
            "Continue les tenues face au mur : elles construisent ton endurance.",
            "Les jours « sans », c'est normal : l'équilibre varie d'un jour à l'autre."
          ],
          erreurs: ["Ne plus s'échauffer parce qu'on se sent fort.", "Vouloir battre son record à chaque séance."]
        }
      ]
    }
  },

  /* ----- Étirements de fin de séance -----
     Guidés par le chrono, ce ne sont pas des exercices (pas de plafond).
     Durée : dureeDepart, puis +plus secondes toutes les "progressionsParPalier"
     progressions acceptées dans la séance, sans dépasser dureeMax. */
  reglesEtirements: { dureeDepart: 30, plus: 5, progressionsParPalier: 4, dureeMax: 60 },
  etirements: {
    "pectoraux-porte": { nom: "Pectoraux contre un mur", parCote: true, recherche: "étirement pectoraux mur",
      consigne: "Avant-bras posé contre un mur ou un encadrement de porte, coude à hauteur d'épaule. Tourne doucement le buste de l'autre côté jusqu'à sentir l'étirement dans la poitrine." },
    "triceps-tete": { nom: "Triceps derrière la tête", parCote: true, recherche: "étirement triceps derrière la tête",
      consigne: "Lève un bras, plie le coude pour poser la main derrière la tête. Avec l'autre main, pousse doucement le coude vers l'arrière." },
    "biceps-mur": { nom: "Biceps et avant-bras au mur", parCote: true, recherche: "étirement biceps mur",
      consigne: "Main à plat sur un mur à hauteur d'épaule, doigts vers l'arrière, bras tendu. Tourne doucement le corps vers l'extérieur." },
    "epaules-bras-croise": { nom: "Épaule, bras croisé", parCote: true, recherche: "étirement épaule bras croisé",
      consigne: "Bras tendu devant toi, ramène-le contre la poitrine avec l'autre bras, au niveau du coude. Épaules basses." },
    "dorsaux-support": { nom: "Grand dorsal sur un support", parCote: false, recherche: "étirement grand dorsal chaise",
      consigne: "Mains posées sur une chaise ou une table, bras tendus. Recule les pieds et laisse descendre la poitrine vers le sol, dos droit." },
    "posture-enfant": { nom: "Posture de l'enfant", parCote: false, recherche: "posture de l'enfant étirement dos",
      consigne: "À genoux, assieds-toi sur les talons, puis allonge le buste vers l'avant, bras tendus au sol devant toi. Respire calmement." },
    "cobra": { nom: "Cobra (abdominaux)", parCote: false, recherche: "étirement cobra abdominaux",
      consigne: "Allongé sur le ventre, mains sous les épaules. Pousse doucement pour lever la poitrine, bassin au sol. Arrête si le bas du dos pince." },
    "quadriceps-debout": { nom: "Quadriceps debout", parCote: true, recherche: "étirement quadriceps debout",
      consigne: "Debout, une main au mur. Attrape ta cheville et ramène le talon vers les fesses, genoux côte à côte, bassin droit." },
    "ischios-assis": { nom: "Arrière des cuisses, assis", parCote: true, recherche: "étirement ischio jambiers assis",
      consigne: "Assis, une jambe tendue devant, l'autre pliée. Penche-toi en avant, dos droit, vers le pied de la jambe tendue." },
    "mollets-mur": { nom: "Mollets au mur", parCote: true, recherche: "étirement mollet mur",
      consigne: "Mains au mur, une jambe derrière, tendue, talon au sol. Plie la jambe avant jusqu'à sentir l'étirement dans le mollet arrière." },
    "avant-bras-paume": { nom: "Avant-bras, paume vers l'avant", parCote: true, recherche: "étirement fléchisseurs avant bras",
      consigne: "Bras tendu devant toi, paume vers l'avant, doigts vers le bas. Avec l'autre main, tire doucement les doigts vers toi." },
    "avant-bras-dos-main": { nom: "Avant-bras, dos de la main", parCote: true, recherche: "étirement extenseurs avant bras",
      consigne: "Bras tendu devant toi, poing fermé ou main relâchée, doigts vers le bas. Avec l'autre main, pousse doucement le dos de la main vers toi." }
  },

  /* ----- Séances : une séance = une liste d'exercices, dans l'ordre ----- */
  seances: {
    "pousser": {
      nom: "Pompes / pousser", categorie: "pousser", etirements: ["pectoraux-porte", "triceps-tete", "epaules-bras-croise"], echauffement: "poignets",
      exercices: ["pompes-mur", "pompes-classiques", "pompes-ecartees",
                  "pompes-diamant", "chenille", "pompes-piquees"]
    },
    "abdos": {
      nom: "Abdos / gainage", categorie: "abdos", echauffement: "abdos", etirements: ["cobra", "posture-enfant"],
      exercices: ["dead-bug", "planche", "planche-laterale",
                  "releves-jambes", "position-creuse", "grimpeurs-lents"]
    },
    "jambes": {
      nom: "Jambes", categorie: "jambes", echauffement: "jambes", etirements: ["quadriceps-debout", "ischios-assis"],
      exercices: ["squat", "fentes-arriere", "pont-fessier",
                  "chaise-mur", "fentes-laterales", "mollets"]
    },
    "dos-barre": {
      nom: "Dos — à la barre (dehors)", categorie: "dos", echauffement: "dos-barre", etirements: ["dorsaux-support", "epaules-bras-croise"],
      exercices: ["suspension-passive", "tirages-omoplates", "tractions-negatives",
                  "tractions-australiennes", "superman"]
    },
    "dos-maison": {
      nom: "Dos — à la maison", categorie: "dos", echauffement: "dos-maison", etirements: ["posture-enfant", "epaules-bras-croise"],
      exercices: ["superman", "rowing-sac", "ytw", "anges-inverses", "ecartement-serviette"]
    },
    "bras": {
      nom: "Bras", categorie: "bras", echauffement: "bras", etirements: ["triceps-tete", "biceps-mur"],
      exercices: ["pompes-serrees", "dips-chaise", "curl-sac",
                  "curl-serviette", "pompes-sphinx", "pompes-doigts"]
    },
    "grip-a": {
      nom: "Grip — Séance A", categorie: "grip", etirements: ["avant-bras-paume", "avant-bras-dos-main"], echauffement: "poignets",
      exercices: ["grip-normale", "grip-inversee", "grip-negatifs"]
    },
    "grip-b": {
      nom: "Grip — Séance B", categorie: "grip", etirements: ["avant-bras-paume", "avant-bras-dos-main"], echauffement: "poignets",
      exercices: ["grip-90", "grip-maintien", "grip-lente-inversee"]
    }
  },

  /* ----- Exercices ----- */
  exercices: {

    /* ===================== POUSSER ===================== */
    "pompes-mur": {
      nom: "Pompes au mur (échauffement)", type: "reps",
      muscles: { principaux: ["pectoraux"], secondaires: ["epaules", "triceps"] },
      series: { debut: 1, plein: 2 }, objectif: 15, plafond: 25, conseilPlafond: "C'est l'échauffement : on reste à 25, pas besoin de plus.", repos: [30, 45],
      niveau: "Très facile — sert à chauffer épaules et poignets",
      etapes: [
        "Debout face au mur, mains à hauteur d'épaules, un peu plus écartées qu'elles.",
        "Recule les pieds d'un grand pas, corps bien droit.",
        "Descends la poitrine vers le mur, coudes à environ 45° du corps.",
        "Pousse pour revenir, sans cambrer le dos."
      ],
      facile: "Pieds plus proches du mur.",
      difficile: "Pompes inclinées, mains sur une table ou un plan de travail stable."
    },
    "pompes-classiques": {
      nom: "Pompes classiques", type: "reps",
      muscles: { principaux: ["pectoraux", "triceps"], secondaires: ["epaules", "abdos"] },
      series: { debut: 2, plein: 3 }, objectif: 10, plafond: 25, suite: "pompes-pieds-sureleves", repos: [60, 90],
      niveau: "Moyen — environ la moitié de ton max (30) pour la reprise",
      etapes: [
        "Mains sous les épaules, corps gainé de la tête aux talons.",
        "Descends en 2 secondes jusqu'à frôler le sol avec la poitrine.",
        "Coudes à environ 45° du corps (pas en croix).",
        "Remonte en poussant fort, sans laisser tomber les hanches."
      ],
      facile: "Mains surélevées sur une table ou un lit stable (plus c'est haut, plus c'est facile).",
      difficile: "Descente lente en 3-4 secondes + pause 1 s en bas."
    },
    "pompes-ecartees": {
      nom: "Pompes écartées", type: "reps",
      muscles: { principaux: ["pectoraux"], secondaires: ["epaules", "triceps"] },
      series: { debut: 2, plein: 3 }, objectif: 8, plafond: 20, suite: "pompes-archer", repos: [60, 90],
      niveau: "Moyen — insiste sur les pectoraux",
      etapes: [
        "Mains nettement plus écartées que les épaules, doigts vers l'avant.",
        "Corps gainé, descends la poitrine entre tes mains.",
        "Ne descends pas plus bas que ce qui est confortable pour les épaules.",
        "Remonte en contrôlant."
      ],
      facile: "Mains surélevées sur une table ou un lit stable, ou sur les genoux.",
      difficile: "Pieds surélevés sur une chaise ou un lit.",
      note: "Si les épaules tirent de façon désagréable, réduis l'écartement."
    },
    "pompes-diamant": {
      nom: "Pompes diamant", type: "reps", versionDepart: "facile",
      muscles: { principaux: ["triceps"], secondaires: ["pectoraux", "epaules"] },
      series: { debut: 2, plein: 2 }, objectif: 6, plafond: 20, conseilPlafond: "Garde 20 et descends en 3 secondes, ou mets les pieds sur une chaise si tu te sens prêt.", repos: [60, 90],
      niveau: "Difficile — insiste sur les triceps",
      etapes: [
        "Mains rapprochées sous la poitrine, pouces et index qui forment un losange.",
        "Corps gainé, coudes qui restent près du corps.",
        "Descends jusqu'à ce que la poitrine approche des mains.",
        "Remonte en poussant."
      ],
      facile: "Mains rapprochées mais surélevées sur une table ou un lit stable (ou sur les genoux).",
      difficile: "Pieds surélevés.",
      note: "Cet exercice peut charger les poignets et les coudes : si ça gêne, prends la version facile."
    },
    "chenille": {
      nom: "Chenille (inchworm) + pompe", type: "reps",
      muscles: { principaux: ["epaules", "abdos"], secondaires: ["pectoraux", "triceps", "ischios"] },
      series: { debut: 2, plein: 2 }, objectif: 5, plafond: 12, conseilPlafond: "Garde 12 et avance les mains plus loin que la position de pompe.", repos: [45, 60],
      niveau: "Moyen — mobilité + gainage + pousser",
      etapes: [
        "Debout, penche-toi et pose les mains au sol (plie les genoux si besoin).",
        "Avance les mains une à une jusqu'à la position de pompe.",
        "Fais une pompe.",
        "Ramène les mains vers les pieds en marchant, puis redresse-toi. = 1 rep."
      ],
      facile: "Sans la pompe au milieu : juste avancer et reculer les mains.",
      difficile: "Avance les mains plus loin que la position de pompe avant de faire la pompe."
    },
    "pompes-piquees": {
      nom: "Pompes piquées (prépa poirier)", type: "reps", versionDepart: "facile",
      muscles: { principaux: ["epaules"], secondaires: ["triceps", "trapezes"] },
      series: { debut: 2, plein: 2 }, objectif: 6, plafond: 15, suite: "pompes-piquees-surelevees", repos: [60, 90],
      niveau: "Moyen à difficile — épaules, prépare au poirier",
      etapes: [
        "Position de pompe, puis monte les hanches : le corps forme un V à l'envers.",
        "Mains largeur d'épaules, regarde entre tes mains.",
        "Plie les coudes pour amener le haut de la tête vers le sol, devant les mains.",
        "Pousse pour revenir en haut."
      ],
      facile: "Pieds plus loin des mains (V moins pointu) et ne descendre qu'à mi-chemin.",
      difficile: "Pieds surélevés sur une chaise ou un lit."
    },

    /* ===================== ABDOS ===================== */
    "dead-bug": {
      nom: "Dead bug", type: "reps", parCote: true,
      muscles: { principaux: ["abdos"], secondaires: ["obliques"] },
      series: { debut: 2, plein: 3 }, objectif: 8, plafond: 15, suite: "dead-bug-tendu", repos: [30, 45],
      niveau: "Facile — apprend à gainer sans cambrer",
      etapes: [
        "Allongé sur le dos, bras tendus vers le plafond, genoux pliés à 90° en l'air.",
        "Plaque le bas du dos contre le tapis.",
        "Tends lentement un bras derrière toi et la jambe opposée vers l'avant.",
        "Reviens et change de côté. Le dos ne doit pas décoller."
      ],
      facile: "Bouge seulement les jambes, une à la fois, bras immobiles.",
      difficile: "Mouvement très lent (3 s pour tendre)."
    },
    "planche": {
      nom: "Gainage planche", type: "temps",
      muscles: { principaux: ["abdos"], secondaires: ["obliques", "epaules", "fessiers"] },
      series: { debut: 2, plein: 3 }, objectif: 20, plafond: 60, suite: "planche-alternee", repos: [30, 45],
      niveau: "Moyen",
      etapes: [
        "Sur les avant-bras, coudes sous les épaules.",
        "Corps aligné de la tête aux talons, fesses serrées.",
        "Rentre légèrement le nombril, respire normalement.",
        "Arrête dès que le bas du dos se creuse."
      ],
      facile: "Sur les genoux (corps aligné des genoux à la tête).",
      difficile: "Lever un pied ou un bras en alternance."
    },
    "planche-laterale": {
      nom: "Gainage latéral", type: "temps", parCote: true,
      muscles: { principaux: ["obliques"], secondaires: ["abdos", "epaules", "fessiers"] },
      series: { debut: 2, plein: 2 }, objectif: 15, plafond: 45, suite: "planche-laterale-jambe", repos: [30, 45],
      niveau: "Moyen",
      etapes: [
        "Sur le côté, coude sous l'épaule.",
        "Jambes tendues l'une sur l'autre (ou pieds décalés).",
        "Monte les hanches pour aligner le corps.",
        "Tiens, puis change de côté."
      ],
      facile: "Genou du dessous plié au sol.",
      difficile: "Lever la jambe du dessus."
    },
    "releves-jambes": {
      nom: "Relevés de jambes allongé", type: "reps", versionDepart: "facile",
      muscles: { principaux: ["abdos"], secondaires: ["quadriceps"] },
      series: { debut: 2, plein: 3 }, objectif: 8, plafond: 15, suite: "releves-bassin", repos: [45, 60],
      niveau: "Moyen",
      etapes: [
        "Allongé sur le dos, mains sous les fesses ou le long du corps.",
        "Bas du dos plaqué au sol.",
        "Monte les jambes jusqu'à la verticale.",
        "Redescends lentement sans toucher le sol si possible."
      ],
      facile: "Genoux pliés à 90° : monter les genoux vers la poitrine puis redescendre les pieds près du sol.",
      difficile: "Descente en 4 secondes, ou relevés suspendu à la barre (genoux)."
    },
    "position-creuse": {
      nom: "Position creuse (hollow hold)", type: "temps", versionDepart: "facile",
      muscles: { principaux: ["abdos"], secondaires: ["obliques", "quadriceps"] },
      series: { debut: 2, plein: 2 }, objectif: 15, plafond: 45, suite: "hollow-rocks", repos: [30, 45],
      niveau: "Difficile — base de la gym au sol",
      etapes: [
        "Allongé sur le dos, bas du dos plaqué au sol.",
        "Décolle les épaules et les jambes tendues du sol.",
        "Bras tendus le long des oreilles (ou vers les pieds, plus facile).",
        "Tiens sans que le bas du dos décolle."
      ],
      facile: "Genoux pliés au-dessus des hanches et bras tendus vers les pieds.",
      difficile: "Jambes plus basses, bras derrière la tête."
    },
    "grimpeurs-lents": {
      nom: "Grimpeurs lents (mountain climbers)", type: "reps", parCote: true,
      muscles: { principaux: ["abdos"], secondaires: ["obliques", "epaules", "quadriceps"] },
      series: { debut: 2, plein: 2 }, objectif: 8, plafond: 15, conseilPlafond: "Garde 15 par côté et va plus lentement, ou genou vers le coude opposé.", repos: [30, 45],
      niveau: "Facile à moyen",
      etapes: [
        "Position de pompe, bras tendus.",
        "Amène un genou vers la poitrine lentement, sans monter les fesses.",
        "Repose le pied et change de jambe.",
        "Garde le dos plat tout le long."
      ],
      facile: "Mains sur une chaise calée contre un mur ou sur un lit.",
      difficile: "Genou vers le coude opposé."
    },

    /* ===================== JAMBES ===================== */
    "squat": {
      nom: "Squat au poids du corps", type: "reps",
      muscles: { principaux: ["quadriceps", "fessiers"], secondaires: ["ischios", "abdos"] },
      series: { debut: 2, plein: 3 }, objectif: 12, plafond: 25, suite: "fente-bulgare", repos: [45, 60],
      niveau: "Facile à moyen",
      etapes: [
        "Pieds un peu plus larges que les hanches, pointes légèrement ouvertes.",
        "Descends en poussant les fesses en arrière, comme pour t'asseoir.",
        "Genoux dans l'axe des pieds, talons au sol, dos droit.",
        "Remonte en poussant dans tout le pied."
      ],
      facile: "S'asseoir sur une chaise et se relever sans t'aider des mains.",
      difficile: "Pause de 2 s en bas, ou descente en 3 s."
    },
    "fentes-arriere": {
      nom: "Fentes arrière alternées", type: "reps", parCote: true,
      muscles: { principaux: ["quadriceps", "fessiers"], secondaires: ["ischios", "mollets"] },
      series: { debut: 2, plein: 3 }, objectif: 8, plafond: 15, suite: "montees-chaise", repos: [45, 60],
      niveau: "Moyen",
      etapes: [
        "Debout, fais un grand pas en arrière.",
        "Descends le genou arrière vers le sol sans le cogner.",
        "Le genou avant reste au-dessus du pied.",
        "Pousse sur la jambe avant pour revenir, puis change de jambe."
      ],
      facile: "Une main au mur pour l'équilibre et descendre seulement à mi-chemin.",
      difficile: "Fente bulgare : pied arrière posé sur une chaise ou un lit."
    },
    "pont-fessier": {
      nom: "Pont fessier", type: "reps",
      muscles: { principaux: ["fessiers"], secondaires: ["ischios", "lombaires"] },
      series: { debut: 2, plein: 3 }, objectif: 12, plafond: 25, suite: "pont-une-jambe", repos: [45, 60],
      niveau: "Facile",
      etapes: [
        "Allongé sur le dos, genoux pliés, pieds à plat près des fesses.",
        "Pousse dans les talons pour monter le bassin.",
        "Serre les fesses 1 seconde en haut, sans cambrer.",
        "Redescends lentement."
      ],
      facile: "Monter le bassin moins haut, pause au sol entre chaque rep.",
      difficile: "Sur une seule jambe."
    },
    "chaise-mur": {
      nom: "Chaise contre le mur", type: "temps",
      muscles: { principaux: ["quadriceps"], secondaires: ["fessiers"] },
      series: { debut: 2, plein: 2 }, objectif: 20, plafond: 60, suite: "chaise-mur-une-jambe", repos: [45, 60],
      niveau: "Moyen",
      etapes: [
        "Dos contre le mur, descends comme pour t'asseoir.",
        "Cuisses vers l'horizontale (ou moins bas au début).",
        "Genoux au-dessus des chevilles.",
        "Tiens en respirant normalement."
      ],
      facile: "Descendre moins bas (genoux à environ 120° au lieu de 90°).",
      difficile: "Cuisses à l'horizontale, ou un pied décollé."
    },
    "fentes-laterales": {
      nom: "Fentes latérales", type: "reps", parCote: true,
      muscles: { principaux: ["quadriceps", "fessiers"], secondaires: ["ischios"] },
      series: { debut: 1, plein: 2 }, objectif: 6, plafond: 15, suite: "squat-cosaque", repos: [30, 45],
      niveau: "Moyen",
      etapes: [
        "Pieds écartés largement.",
        "Pousse les fesses en arrière et plie une jambe, l'autre reste tendue.",
        "Talons au sol, dos droit.",
        "Reviens au centre et change de côté."
      ],
      facile: "Petite flexion seulement, une main sur une chaise pour l'équilibre.",
      difficile: "Descendre plus bas, pause de 2 s."
    },
    "mollets": {
      nom: "Mollets debout", type: "reps",
      muscles: { principaux: ["mollets"], secondaires: [] },
      series: { debut: 2, plein: 2 }, objectif: 15, plafond: 30, suite: "mollets-une-jambe", repos: [30, 45],
      niveau: "Facile",
      etapes: [
        "Debout, une main au mur pour l'équilibre.",
        "Monte sur la pointe des pieds le plus haut possible.",
        "Tiens 1 seconde en haut.",
        "Redescends lentement."
      ],
      facile: "Sur les deux pieds au sol, en montant moins haut.",
      difficile: "Sur une jambe, avant du pied sur une marche (talon dans le vide)."
    },

    /* ===================== DOS ===================== */
    "suspension-passive": {
      nom: "Suspension à la barre", type: "temps",
      muscles: { principaux: ["avantbras", "mains"], secondaires: ["dorsaux", "epaules"] },
      series: { debut: 2, plein: 3 }, objectif: 15, plafond: 60, conseilPlafond: "Garde 60 s ; tu peux tenir en gardant les épaules engagées (tirées vers le bas).", repos: [60, 90],
      niveau: "Facile à moyen — sollicite aussi le grip",
      etapes: [
        "Attrape la barre, mains largeur d'épaules, paumes vers l'avant.",
        "Laisse-toi pendre, bras tendus.",
        "Respire calmement.",
        "Lâche avant de glisser, en reposant les pieds."
      ],
      facile: "Garder les pieds au sol (ou sur un banc) pour porter une partie du poids.",
      difficile: "Suspension plus longue."
    },
    "tirages-omoplates": {
      nom: "Tirages d'omoplates (scapula pull-ups)", type: "reps",
      muscles: { principaux: ["trapezes", "dorsaux"], secondaires: ["avantbras"] },
      series: { debut: 2, plein: 3 }, objectif: 6, plafond: 15, conseilPlafond: "Garde 15 et tiens 2 s en haut.", repos: [60, 75],
      niveau: "Facile à moyen",
      etapes: [
        "Suspendu, bras tendus.",
        "Sans plier les coudes, tire les épaules vers le bas (loin des oreilles).",
        "Le corps monte de quelques centimètres.",
        "Relâche lentement."
      ],
      facile: "Pieds au sol pour porter une partie du poids.",
      difficile: "Tenir 2 secondes en position haute."
    },
    "tractions-negatives": {
      nom: "Tractions négatives", type: "reps", versionDepart: "facile",
      muscles: { principaux: ["dorsaux", "biceps"], secondaires: ["trapezes", "avantbras", "epaules"] },
      series: { debut: 2, plein: 3 }, objectif: 3, plafond: 8, suite: "tractions", repos: [90, 120],
      niveau: "Difficile",
      etapes: [
        "Monte en haut de la barre en sautant (ou avec un banc), menton au-dessus.",
        "Descends le plus lentement possible : vise 3 à 5 secondes.",
        "Contrôle jusqu'aux bras tendus.",
        "Repose les pieds, remonte, recommence."
      ],
      facile: "Descente en 2 secondes, ou rester suspendu bras pliés quelques secondes (pieds sur un banc pour monter).",
      difficile: "Vraies tractions complètes.",
      note: "Ça fatigue beaucoup : peu de reps, beaucoup de repos."
    },
    "tractions-australiennes": {
      nom: "Tractions australiennes (barre basse)", type: "reps",
      muscles: { principaux: ["dorsaux", "trapezes"], secondaires: ["biceps", "epaules", "avantbras"] },
      series: { debut: 2, plein: 3 }, objectif: 6, plafond: 20, suite: "australiennes-pieds-sureleves", repos: [60, 90],
      niveau: "Moyen",
      etapes: [
        "Barre à hauteur de taille environ, allonge-toi dessous.",
        "Attrape la barre, corps droit, talons au sol.",
        "Tire la poitrine vers la barre en serrant les omoplates.",
        "Redescends lentement."
      ],
      facile: "Barre plus haute (corps plus vertical), genoux pliés, pieds au sol.",
      difficile: "Pieds surélevés.",
      note: "Je ne sais pas si ta barre extérieure a une hauteur basse : si non, saute cet exercice."
    },
    "superman": {
      nom: "Superman au sol", type: "reps",
      muscles: { principaux: ["lombaires"], secondaires: ["fessiers", "trapezes"] },
      series: { debut: 2, plein: 3 }, objectif: 10, plafond: 20, suite: "nageur", repos: [30, 45],
      niveau: "Facile",
      etapes: [
        "Allongé sur le ventre, bras tendus devant.",
        "Décolle doucement bras, poitrine et jambes.",
        "Tiens 2 secondes, regard vers le sol.",
        "Redescends lentement."
      ],
      facile: "Lever seulement les bras, puis seulement les jambes, en alternance.",
      difficile: "Tenir 5 secondes en haut."
    },
    "rowing-sac": {
      nom: "Rowing avec sac à dos", type: "reps", parCote: true,
      muscles: { principaux: ["dorsaux", "trapezes"], secondaires: ["biceps", "epaules"] },
      series: { debut: 2, plein: 3 }, objectif: 10, plafond: 20, alourdir: "Ajoute des livres ou des bouteilles d'eau dans le sac.", repos: [45, 60],
      niveau: "Moyen — le poids dépend de ce que tu mets dans le sac",
      etapes: [
        "Remplis un sac à dos (livres, bouteilles d'eau).",
        "Une main et un genou sur une chaise ou un lit, dos plat.",
        "Tire le sac vers la hanche en serrant l'omoplate.",
        "Redescends lentement, puis change de bras."
      ],
      facile: "Sac plus léger (quelques livres seulement).",
      difficile: "Sac plus lourd, ou pause de 2 s en haut.",
      note: "Vérifie que les bretelles du sac sont solides."
    },
    "ytw": {
      nom: "Y-T-W allongé", type: "reps",
      muscles: { principaux: ["trapezes", "epaules"], secondaires: ["lombaires"] },
      series: { debut: 2, plein: 2 }, objectif: 6, plafond: 12, conseilPlafond: "Garde 12 et tiens 2 s dans chaque position.", repos: [30, 45],
      niveau: "Facile — haut du dos et épaules",
      etapes: [
        "Allongé sur le ventre, front sur une serviette.",
        "Bras en Y, pouces vers le haut : décolle les bras, redescends.",
        "Même chose bras en T, puis en W (coudes pliés).",
        "Y + T + W = 1 rep."
      ],
      facile: "Seulement Y et T, sans tenir.",
      difficile: "Tenir 2 secondes chaque position."
    },
    "anges-inverses": {
      nom: "Anges inversés (au sol)", type: "reps",
      muscles: { principaux: ["trapezes", "epaules"], secondaires: ["lombaires"] },
      series: { debut: 2, plein: 2 }, objectif: 8, plafond: 15, conseilPlafond: "Garde 15 et fais le mouvement en 4 s par trajet.", repos: [30, 45],
      niveau: "Facile",
      etapes: [
        "Allongé sur le ventre, bras le long du corps, décollés du sol.",
        "Fais glisser les bras en arc de cercle jusqu'au-dessus de la tête.",
        "Reviens le long du corps sans toucher le sol.",
        "Mouvement lent et contrôlé."
      ],
      facile: "Reposer les bras au sol entre chaque rep.",
      difficile: "Mouvement très lent (4 s par trajet)."
    },
    "ecartement-serviette": {
      nom: "Écartement de serviette (isométrique)", type: "temps",
      muscles: { principaux: ["trapezes", "epaules"], secondaires: [] },
      series: { debut: 2, plein: 2 }, objectif: 15, plafond: 45, conseilPlafond: "Garde 45 s en tirant plus fort.", repos: [30, 45],
      niveau: "Facile",
      etapes: [
        "Debout, tiens une serviette tendue devant toi, bras tendus.",
        "Tire comme pour l'écarter, en serrant les omoplates.",
        "Garde les épaules basses.",
        "Tiens en respirant."
      ],
      facile: "Tirer à moitié de ta force.",
      difficile: "Tirer plus fort et tenir plus longtemps."
    },

    /* ===================== BRAS ===================== */
    "pompes-serrees": {
      nom: "Pompes serrées (triceps)", type: "reps",
      muscles: { principaux: ["triceps"], secondaires: ["pectoraux", "epaules"] },
      series: { debut: 2, plein: 3 }, objectif: 8, plafond: 20, suite: "pompes-serrees-surelevees", repos: [60, 90],
      niveau: "Moyen",
      etapes: [
        "Mains largeur d'épaules (ou un peu moins), sous les épaules.",
        "Coudes qui frôlent les côtes en descendant.",
        "Descends en 2 secondes.",
        "Remonte en tendant complètement les bras."
      ],
      facile: "Mains surélevées sur une table ou un lit stable, coudes près du corps.",
      difficile: "Pompes diamant, ou pieds surélevés."
    },
    "dips-chaise": {
      nom: "Dips sur chaise", type: "reps", versionDepart: "facile",
      muscles: { principaux: ["triceps"], secondaires: ["epaules", "pectoraux"] },
      series: { debut: 2, plein: 3 }, objectif: 8, plafond: 20, suite: "dips-pieds-sureleves", repos: [60, 90],
      niveau: "Moyen",
      etapes: [
        "Chaise stable calée contre un mur. Dos à la chaise, mains sur le bord.",
        "Jambes devant toi, genoux pliés.",
        "Plie les coudes vers l'arrière pour descendre, sans aller trop bas.",
        "Pousse pour remonter."
      ],
      facile: "Pieds proches de la chaise, genoux pliés, descendre seulement de quelques centimètres.",
      difficile: "Jambes tendues.",
      note: "Ça peut gêner l'avant des épaules : reste sur une petite amplitude, arrête si ça pince."
    },
    "curl-sac": {
      nom: "Curl biceps avec sac à dos", type: "reps", parCote: true,
      muscles: { principaux: ["biceps"], secondaires: ["avantbras"] },
      series: { debut: 2, plein: 3 }, objectif: 10, plafond: 20, alourdir: "Ajoute des livres ou des bouteilles d'eau dans le sac.", repos: [45, 60],
      niveau: "Moyen — dépend du poids du sac",
      etapes: [
        "Debout, tiens le sac par la poignée du haut, bras tendu.",
        "Plie le coude pour monter le sac, coude collé au corps.",
        "Descends lentement en 2-3 secondes.",
        "Change de bras après la série."
      ],
      facile: "Sac plus léger, ou les deux mains sur le sac.",
      difficile: "Sac plus lourd, ou à deux mains à la barre : tractions paumes vers toi.",
      note: "Sans haltères, les biceps sont difficiles à charger : la barre (tractions supination) sera plus efficace plus tard."
    },
    "curl-serviette": {
      nom: "Curl isométrique serviette", type: "temps", parCote: true,
      muscles: { principaux: ["biceps"], secondaires: ["avantbras"] },
      series: { debut: 2, plein: 2 }, objectif: 15, plafond: 45, conseilPlafond: "Garde 45 s en tirant plus fort.", repos: [30, 45],
      niveau: "Facile à moyen",
      etapes: [
        "Mets un pied sur une extrémité de la serviette, tiens l'autre bout d'une main.",
        "Coude plié à 90°, collé au corps.",
        "Tire vers le haut le plus fort possible, sans bouger.",
        "Tiens en respirant (ne bloque pas la respiration), puis change de bras."
      ],
      facile: "Tirer à moitié de ta force.",
      difficile: "Changer d'angle (coudes à 45°, puis 120°)."
    },
    "pompes-sphinx": {
      nom: "Pompes sphinx (triceps)", type: "reps", versionDepart: "facile",
      muscles: { principaux: ["triceps"], secondaires: ["abdos", "epaules"] },
      series: { debut: 2, plein: 2 }, objectif: 6, plafond: 15, suite: "pompes-sphinx-sureleves", repos: [60, 75],
      niveau: "Difficile",
      etapes: [
        "Position de planche sur les avant-bras.",
        "Pousse dans les paumes pour décoller les coudes et tendre les bras.",
        "Redescends sur les avant-bras en contrôlant.",
        "Corps gainé tout le long."
      ],
      facile: "Extensions triceps sur table : mains sur le bord d'une table très stable, corps incliné et gainé ; plie seulement les coudes (ils pointent vers le sol) puis tends les bras.",
      difficile: "Mains un peu plus en avant."
    },
    "pompes-doigts": {
      nom: "Pompes inclinées bout des doigts", type: "reps", versionDepart: "facile",
      muscles: { principaux: ["mains", "avantbras"], secondaires: ["pectoraux", "triceps"] },
      series: { debut: 2, plein: 2 }, objectif: 5, plafond: 12, suite: "pompes-doigts-genoux", repos: [60, 90],
      niveau: "Moyen — le gripper ne travaille pas l'appui au sol",
      etapes: [
        "Mains sur un plan de travail ou une table stable, sur le bout des doigts écartés.",
        "Doigts légèrement pliés, en « tente ».",
        "Fais des pompes inclinées lentes.",
        "Arrête si les doigts s'écrasent à plat."
      ],
      facile: "Debout contre le mur, bout des doigts sur le mur.",
      difficile: "Plus bas (chaise), puis au sol sur les genoux.",
      note: "À faire de temps en temps, sans forcer : les doigts sont fragiles."
    },

    /* ===================== VARIANTES PLUS DURES =====================
       Proposées par l'app quand l'exercice de base atteint son plafond
       (champ "suite" de l'exercice de base). Elles remplacent alors
       l'exercice de base dans la séance (bouton pour revenir en arrière). */

    // ----- Pousser -----
    "pompes-pieds-sureleves": {
      nom: "Pompes pieds surélevés", type: "reps",
      muscles: { principaux: ["pectoraux", "epaules"], secondaires: ["triceps", "abdos"] },
      series: { debut: 2, plein: 3 }, objectif: 8, plafond: 20, suite: "pompes-sac", repos: [60, 90],
      niveau: "Difficile — plus de poids sur les bras et le haut des pectoraux",
      etapes: [
        "Pieds posés sur une chaise ou un lit stable, mains au sol sous les épaules.",
        "Corps gainé, bien droit des talons à la tête.",
        "Descends la poitrine vers le sol en 2 secondes.",
        "Remonte en poussant, sans creuser le dos."
      ],
      facile: "Pieds sur un support plus bas (une marche, un gros livre).",
      difficile: "Support plus haut, ou descente en 3-4 secondes."
    },
    "pompes-sac": {
      nom: "Pompes avec sac à dos lesté", type: "reps",
      muscles: { principaux: ["pectoraux", "triceps"], secondaires: ["epaules", "abdos"] },
      series: { debut: 2, plein: 3 }, objectif: 8, plafond: 20, repos: [60, 90],
      alourdir: "Ajoute des livres ou des bouteilles d'eau dans le sac.",
      niveau: "Difficile — on ajoute du poids",
      etapes: [
        "Mets un sac à dos rempli (livres, bouteilles d'eau), bien serré sur le dos.",
        "Position de pompe classique, mains sous les épaules.",
        "Descends en 2 secondes, corps gainé.",
        "Remonte en poussant fort."
      ],
      facile: "Sac moins rempli.",
      difficile: "Sac plus lourd.",
      note: "Vérifie que le sac ne glisse pas vers la tête pendant la descente."
    },
    "pompes-archer": {
      nom: "Pompes archer", type: "reps", parCote: true,
      muscles: { principaux: ["pectoraux", "triceps"], secondaires: ["epaules", "abdos"] },
      series: { debut: 2, plein: 3 }, objectif: 4, plafond: 10, repos: [60, 90],
      conseilPlafond: "Garde 10 par côté et ralentis la descente : c'est déjà un exercice avancé.",
      niveau: "Très difficile — un bras travaille presque seul",
      etapes: [
        "Mains très écartées (bien plus que les épaules), doigts vers l'avant.",
        "Descends vers une main en pliant ce bras ; l'autre bras reste presque tendu sur le côté.",
        "Remonte au centre.",
        "Alterne : une fois à gauche, une fois à droite."
      ],
      facile: "Mains surélevées sur une table ou un lit stable.",
      difficile: "Descente en 3 secondes, pause en bas."
    },
    "pompes-piquees-surelevees": {
      nom: "Pompes piquées pieds surélevés", type: "reps",
      muscles: { principaux: ["epaules"], secondaires: ["triceps", "trapezes"] },
      series: { debut: 2, plein: 3 }, objectif: 5, plafond: 12, suite: "poirier-mur", repos: [60, 90],
      niveau: "Difficile — préparation directe au poirier",
      etapes: [
        "Pieds sur une chaise ou un lit stable, mains au sol.",
        "Monte les hanches le plus haut possible : le corps forme un V à l'envers.",
        "Plie les coudes pour amener le haut de la tête vers le sol, devant les mains.",
        "Pousse pour remonter."
      ],
      facile: "Support plus bas, ou mains plus loin du support.",
      difficile: "Mains plus proches du support (plus vertical)."
    },
    "poirier-mur": {
      nom: "Poirier contre le mur", type: "temps",
      muscles: { principaux: ["epaules"], secondaires: ["triceps", "trapezes", "abdos", "avantbras"] },
      series: { debut: 2, plein: 3 }, objectif: 15, plafond: 60, repos: [60, 90],
      conseilPlafond: "Garde 60 s. Pour aller plus loin : décoller un pied du mur quelques secondes, puis les deux.",
      niveau: "Très difficile — ton objectif poirier !",
      etapes: [
        "Mains au sol à environ 20 cm du mur, largeur d'épaules, doigts écartés.",
        "Monte les jambes contre le mur, une à la fois (en marchant ou d'un petit élan).",
        "Bras tendus, gainage, regard entre les mains.",
        "Redescends une jambe après l'autre, en contrôlant."
      ],
      facile: "Ventre face au mur en remontant les pieds le long du mur, seulement à mi-hauteur.",
      difficile: "Mains plus loin du mur, ou un pied décollé.",
      note: "Dégage l'espace autour de toi et redescends dès que les bras tremblent fort."
    },

    // ----- Abdos -----
    "dead-bug-tendu": {
      nom: "Dead bug jambes tendues", type: "reps", parCote: true,
      muscles: { principaux: ["abdos"], secondaires: ["obliques"] },
      series: { debut: 2, plein: 3 }, objectif: 6, plafond: 15, repos: [30, 45],
      conseilPlafond: "Garde 15 par côté et fais le mouvement très lentement (4 s pour tendre).",
      niveau: "Moyen à difficile",
      etapes: [
        "Allongé sur le dos, bras tendus vers le plafond, jambes tendues vers le plafond.",
        "Plaque le bas du dos contre le tapis.",
        "Descends lentement un bras derrière toi et la jambe opposée tendue vers le sol.",
        "Reviens et change de côté. Le dos ne doit pas décoller."
      ],
      facile: "Le dead bug classique, genoux pliés.",
      difficile: "Plus lent, ou descendre la jambe plus près du sol."
    },
    "planche-alternee": {
      nom: "Planche bras et jambe levés", type: "reps", parCote: true,
      muscles: { principaux: ["abdos"], secondaires: ["obliques", "fessiers", "epaules", "lombaires"] },
      series: { debut: 2, plein: 3 }, objectif: 6, plafond: 15, repos: [30, 45],
      conseilPlafond: "Garde 15 par côté et tiens 2 s chaque levée.",
      niveau: "Difficile — gainage sur 2 appuis",
      etapes: [
        "Position de planche sur les avant-bras, corps aligné.",
        "Lève un bras devant toi et la jambe opposée, sans tourner le bassin.",
        "Tiens 1 seconde, repose.",
        "Change de côté."
      ],
      facile: "Lever seulement un bras, ou seulement une jambe.",
      difficile: "Tenir 2-3 secondes chaque levée."
    },
    "planche-laterale-jambe": {
      nom: "Gainage latéral jambe levée", type: "temps", parCote: true,
      muscles: { principaux: ["obliques"], secondaires: ["abdos", "fessiers", "epaules"] },
      series: { debut: 2, plein: 2 }, objectif: 15, plafond: 40, repos: [30, 45],
      conseilPlafond: "Garde 40 s par côté : c'est déjà très solide.",
      niveau: "Difficile",
      etapes: [
        "Gainage latéral sur l'avant-bras, corps aligné.",
        "Lève la jambe du dessus, tendue, à environ 30 cm.",
        "Garde les hanches hautes.",
        "Tiens, puis change de côté."
      ],
      facile: "Gainage latéral classique, jambes l'une sur l'autre.",
      difficile: "Lever aussi le bras du dessus vers le plafond."
    },
    "releves-bassin": {
      nom: "Relevés de bassin (reverse crunch)", type: "reps",
      muscles: { principaux: ["abdos"], secondaires: ["obliques"] },
      series: { debut: 2, plein: 3 }, objectif: 8, plafond: 15, repos: [45, 60],
      conseilPlafond: "Garde 15 et redescends en 3 secondes.",
      niveau: "Difficile",
      etapes: [
        "Allongé sur le dos, bras le long du corps, genoux pliés au-dessus des hanches.",
        "Enroule le bassin pour décoller les fesses du sol, genoux vers la poitrine.",
        "Ne te lance pas avec les jambes : c'est le ventre qui travaille.",
        "Redescends lentement."
      ],
      facile: "Relevés de jambes classiques, genoux pliés.",
      difficile: "Jambes plus tendues, descente plus lente."
    },
    "hollow-rocks": {
      nom: "Balancier en position creuse", type: "reps",
      muscles: { principaux: ["abdos"], secondaires: ["obliques", "quadriceps"] },
      series: { debut: 2, plein: 3 }, objectif: 10, plafond: 25, repos: [45, 60],
      conseilPlafond: "Garde 25 en gardant une forme parfaite.",
      niveau: "Difficile",
      etapes: [
        "Mets-toi en position creuse : bas du dos plaqué, épaules et jambes décollées.",
        "Sans bouger la forme du corps, bascule doucement vers l'avant puis vers l'arrière.",
        "Comme une coque de bateau qui se balance.",
        "Arrête dès que le bas du dos se creuse."
      ],
      facile: "Genoux pliés et bras vers les pieds.",
      difficile: "Bras derrière la tête, jambes plus basses."
    },

    // ----- Jambes -----
    "fente-bulgare": {
      nom: "Fente bulgare", type: "reps", parCote: true,
      muscles: { principaux: ["quadriceps", "fessiers"], secondaires: ["ischios", "mollets"] },
      series: { debut: 2, plein: 3 }, objectif: 6, plafond: 15, suite: "squat-une-jambe-assiste", repos: [60, 75],
      niveau: "Difficile — presque tout le poids sur une jambe",
      etapes: [
        "Dos à une chaise ou un lit stable, pose le dessus du pied arrière dessus.",
        "Le pied avant est assez loin devant (un grand pas).",
        "Descends en pliant la jambe avant, genou avant au-dessus du pied.",
        "Pousse dans le talon avant pour remonter. Toutes les reps, puis l'autre jambe."
      ],
      facile: "Fentes arrière classiques, pied arrière au sol.",
      difficile: "Descente en 3 secondes, ou sac à dos lesté.",
      note: "Vérifie que le support ne glisse pas."
    },
    "squat-une-jambe-assiste": {
      nom: "Squat sur une jambe avec appui", type: "reps", parCote: true,
      muscles: { principaux: ["quadriceps", "fessiers"], secondaires: ["ischios", "mollets", "abdos"] },
      series: { debut: 2, plein: 3 }, objectif: 4, plafond: 12, repos: [60, 90],
      conseilPlafond: "Garde 12 par jambe et aide-toi de moins en moins avec les mains (vers le « pistol squat »).",
      niveau: "Très difficile",
      etapes: [
        "Debout sur une jambe, tiens un encadrement de porte ou un meuble solide.",
        "L'autre jambe tendue devant toi, un peu décollée.",
        "Descends en poussant les fesses en arrière, aussi bas que tu contrôles.",
        "Remonte en t'aidant le moins possible des mains."
      ],
      facile: "Descendre seulement jusqu'à une chaise derrière toi, puis te relever sur une jambe.",
      difficile: "Moins d'aide des mains, descente plus basse."
    },
    "montees-chaise": {
      nom: "Montées sur chaise (step-up)", type: "reps", parCote: true,
      muscles: { principaux: ["quadriceps", "fessiers"], secondaires: ["ischios", "mollets"] },
      series: { debut: 2, plein: 3 }, objectif: 8, plafond: 15, repos: [60, 75],
      conseilPlafond: "Garde 15 par jambe et redescends en 3 secondes.",
      niveau: "Moyen à difficile",
      etapes: [
        "Face à une chaise très stable (calée contre un mur) ou une marche haute.",
        "Pose un pied entier dessus.",
        "Monte en poussant sur cette jambe, sans te donner d'élan avec l'autre.",
        "Redescends lentement. Toutes les reps, puis l'autre jambe."
      ],
      facile: "Support plus bas (une marche d'escalier).",
      difficile: "Support plus haut, ou descente très lente.",
      note: "La chaise doit être solide et ne pas pouvoir basculer ou glisser."
    },
    "pont-une-jambe": {
      nom: "Pont fessier sur une jambe", type: "reps", parCote: true,
      muscles: { principaux: ["fessiers"], secondaires: ["ischios", "lombaires"] },
      series: { debut: 2, plein: 3 }, objectif: 8, plafond: 20, repos: [45, 60],
      conseilPlafond: "Garde 20 par jambe et tiens 2 s en haut.",
      niveau: "Moyen à difficile",
      etapes: [
        "Allongé sur le dos, un pied à plat près des fesses, l'autre jambe tendue.",
        "Pousse dans le talon au sol pour monter le bassin.",
        "Garde le bassin bien horizontal, serre les fesses en haut.",
        "Redescends lentement. Toutes les reps, puis l'autre jambe."
      ],
      facile: "Pont fessier classique, deux pieds au sol.",
      difficile: "Pause de 2 secondes en haut."
    },
    "chaise-mur-une-jambe": {
      nom: "Chaise contre le mur sur une jambe", type: "temps", parCote: true,
      muscles: { principaux: ["quadriceps"], secondaires: ["fessiers"] },
      series: { debut: 2, plein: 2 }, objectif: 15, plafond: 40, repos: [45, 60],
      conseilPlafond: "Garde 40 s par jambe.",
      niveau: "Difficile",
      etapes: [
        "Mets-toi en position de chaise contre le mur.",
        "Tends une jambe devant toi.",
        "Tiens sur l'autre jambe, dos collé au mur.",
        "Repose le pied, puis change de jambe."
      ],
      facile: "Chaise classique sur deux jambes.",
      difficile: "Descendre un peu plus bas."
    },
    "squat-cosaque": {
      nom: "Squat cosaque", type: "reps", parCote: true,
      muscles: { principaux: ["quadriceps", "fessiers"], secondaires: ["ischios"] },
      series: { debut: 2, plein: 3 }, objectif: 4, plafond: 12, repos: [45, 60],
      conseilPlafond: "Garde 12 par côté et descends plus bas.",
      niveau: "Difficile — force et souplesse",
      etapes: [
        "Pieds très écartés.",
        "Descends sur une jambe le plus bas possible, l'autre reste tendue, pointe vers le haut.",
        "Talon de la jambe pliée au sol, dos droit.",
        "Remonte, puis descends de l'autre côté."
      ],
      facile: "Fentes latérales classiques, moins bas, une main sur une chaise.",
      difficile: "Descendre jusqu'en bas, pause de 2 s."
    },
    "mollets-une-jambe": {
      nom: "Mollets sur une jambe", type: "reps", parCote: true,
      muscles: { principaux: ["mollets"], secondaires: [] },
      series: { debut: 2, plein: 3 }, objectif: 10, plafond: 25, repos: [30, 45],
      conseilPlafond: "Garde 25 et fais-le sur une marche, talon dans le vide.",
      niveau: "Moyen",
      etapes: [
        "Debout sur une jambe, une main au mur pour l'équilibre.",
        "Monte sur la pointe du pied le plus haut possible.",
        "Tiens 1 seconde en haut.",
        "Redescends lentement. Toutes les reps, puis l'autre jambe."
      ],
      facile: "Mollets sur deux pieds.",
      difficile: "Sur une marche, talon dans le vide."
    },

    // ----- Dos -----
    "tractions": {
      nom: "Tractions", type: "reps",
      muscles: { principaux: ["dorsaux", "biceps"], secondaires: ["trapezes", "avantbras", "epaules"] },
      series: { debut: 2, plein: 3 }, objectif: 2, plafond: 12, repos: [90, 120],
      conseilPlafond: "12 tractions, c'est très solide : garde ce niveau ou ralentis la descente.",
      niveau: "Très difficile",
      etapes: [
        "Suspendu à la barre, mains largeur d'épaules, paumes vers l'avant.",
        "Tire les épaules vers le bas, puis tire jusqu'à passer le menton au-dessus de la barre.",
        "Pas d'élan avec les jambes.",
        "Redescends en contrôlant jusqu'aux bras tendus."
      ],
      facile: "Tractions négatives (descente lente seulement).",
      difficile: "Pause d'1 s en haut, descente en 3 s."
    },
    "australiennes-pieds-sureleves": {
      nom: "Tractions australiennes pieds surélevés", type: "reps",
      muscles: { principaux: ["dorsaux", "trapezes"], secondaires: ["biceps", "epaules", "avantbras"] },
      series: { debut: 2, plein: 3 }, objectif: 6, plafond: 15, repos: [60, 90],
      conseilPlafond: "Garde 15 et tiens 1 s poitrine contre la barre.",
      niveau: "Difficile — corps presque horizontal",
      etapes: [
        "Barre basse, talons posés sur un banc ou une marche à la même hauteur.",
        "Corps droit et horizontal sous la barre, bras tendus.",
        "Tire la poitrine vers la barre en serrant les omoplates.",
        "Redescends lentement."
      ],
      facile: "Tractions australiennes classiques, talons au sol.",
      difficile: "Pause d'1 s en haut.",
      note: "Je ne sais pas si ta barre extérieure le permet : si non, garde la version précédente."
    },
    "nageur": {
      nom: "Nageur au sol", type: "reps", parCote: true,
      muscles: { principaux: ["lombaires", "trapezes"], secondaires: ["fessiers", "epaules"] },
      series: { debut: 2, plein: 3 }, objectif: 8, plafond: 20, repos: [30, 45],
      conseilPlafond: "Garde 20 par côté et ralentis le mouvement.",
      niveau: "Moyen",
      etapes: [
        "Allongé sur le ventre, bras tendus devant, regard vers le sol.",
        "Décolle un bras et la jambe opposée.",
        "Repose, puis l'autre bras et l'autre jambe, comme en nageant.",
        "Mouvement lent et contrôlé."
      ],
      facile: "Superman classique.",
      difficile: "Garder poitrine et jambes décollées pendant toute la série."
    },

    // ----- Bras -----
    "pompes-serrees-surelevees": {
      nom: "Pompes serrées pieds surélevés", type: "reps",
      muscles: { principaux: ["triceps"], secondaires: ["pectoraux", "epaules"] },
      series: { debut: 2, plein: 3 }, objectif: 8, plafond: 20, repos: [60, 90],
      conseilPlafond: "Garde 20 et descends en 3 secondes.",
      niveau: "Difficile",
      etapes: [
        "Pieds sur une chaise ou un lit stable, mains largeur d'épaules (ou un peu moins).",
        "Coudes qui frôlent les côtes en descendant.",
        "Descends en 2 secondes.",
        "Remonte en tendant complètement les bras."
      ],
      facile: "Pompes serrées classiques, pieds au sol.",
      difficile: "Mains en losange (diamant), pieds surélevés."
    },
    "dips-pieds-sureleves": {
      nom: "Dips pieds surélevés", type: "reps",
      muscles: { principaux: ["triceps"], secondaires: ["epaules", "pectoraux"] },
      series: { debut: 2, plein: 3 }, objectif: 8, plafond: 15, repos: [60, 90],
      conseilPlafond: "Garde 15 et ralentis la descente.",
      niveau: "Difficile",
      etapes: [
        "Deux chaises stables : mains sur le bord de l'une (derrière toi), talons sur l'autre (devant).",
        "Jambes tendues.",
        "Plie les coudes vers l'arrière pour descendre, sans aller trop bas.",
        "Pousse pour remonter."
      ],
      facile: "Dips sur chaise classiques, pieds au sol.",
      difficile: "Descente en 3 secondes.",
      note: "Ça peut gêner l'avant des épaules : petite amplitude, arrête si ça pince."
    },

    "pompes-doigts-genoux": {
      nom: "Pompes bout des doigts sur les genoux", type: "reps",
      muscles: { principaux: ["mains", "avantbras"], secondaires: ["pectoraux", "triceps"] },
      series: { debut: 2, plein: 2 }, objectif: 4, plafond: 12, suite: "pompes-doigts-sol", repos: [60, 90],
      niveau: "Difficile — doigts très sollicités",
      etapes: [
        "À genoux, mains au sol sur le bout des doigts écartés, en « tente ».",
        "Corps aligné des genoux à la tête.",
        "Fais des pompes lentes.",
        "Arrête si les doigts s'écrasent à plat."
      ],
      facile: "Pompes inclinées bout des doigts sur une table.",
      difficile: "Plus lent, ou plus de reps.",
      note: "Les doigts sont fragiles : vas-y très progressivement."
    },

    "pompes-sphinx-sureleves": {
      nom: "Pompes sphinx pieds surélevés", type: "reps",
      muscles: { principaux: ["triceps"], secondaires: ["abdos", "epaules"] },
      series: { debut: 2, plein: 3 }, objectif: 5, plafond: 12, repos: [60, 75],
      conseilPlafond: "Garde 12 et descends en 3 secondes : c'est déjà très exigeant pour les triceps.",
      niveau: "Très difficile",
      etapes: [
        "Pieds posés sur une chaise ou un lit stable, avant-bras au sol (comme une planche).",
        "Pousse dans les paumes pour décoller les coudes et tendre les bras.",
        "Redescends sur les avant-bras en contrôlant.",
        "Corps gainé tout le long."
      ],
      facile: "Pompes sphinx classiques, pieds au sol.",
      difficile: "Support plus haut, ou mains un peu plus en avant.",
      note: "Ça charge beaucoup les coudes : commence doucement, arrête si ça tire dans le coude."
    },
    "pompes-doigts-sol": {
      nom: "Pompes bout des doigts au sol", type: "reps",
      muscles: { principaux: ["mains", "avantbras"], secondaires: ["pectoraux", "triceps", "epaules"] },
      series: { debut: 2, plein: 2 }, objectif: 3, plafond: 10, repos: [90, 120],
      conseilPlafond: "Garde 10 : c'est déjà un niveau avancé pour les doigts, pas besoin d'aller plus loin.",
      avertissement: "⚠️ Exercice exigeant pour les doigts et les tendons. Doigts écartés et pliés en « tente », jamais écrasés à plat. Échauffe bien tes doigts avant, et arrête au moindre craquement ou douleur dans les doigts. Si tu as un doute, reste à l'étape précédente.",
      niveau: "Très difficile — tout le poids du corps sur le bout des doigts",
      etapes: [
        "Position de pompe classique, sur les pieds, mais en appui sur le bout des doigts écartés.",
        "Doigts légèrement pliés, en « tente » : la paume ne touche pas le sol.",
        "Fais des pompes lentes, corps gainé.",
        "Arrête la série dès que les doigts commencent à s'écraser."
      ],
      facile: "Pompes bout des doigts sur les genoux.",
      difficile: "Plus lent, ou pause d'1 s en bas.",
      note: "Exercice exigeant : échauffe tes doigts avant et arrête au moindre craquement ou douleur dans les doigts."
    },
    /* ===================== GRIP (gripper réglable, 12 kg max) =====================
       Les kg sont des points de départ à ajuster, pas des valeurs prouvées.
       Positions inversée et 90° = variantes, sans preuve qu'elles soient
       meilleures que la position normale.
       Résistances : haute ≈ 10 kg, haute+ ≈ 11 kg, moyenne ≈ 9 kg, basse ≈ 8 kg */
    "grip-normale": {
      nom: "Gripper — position normale", type: "reps", parCote: true,
      muscles: { principaux: ["avantbras", "mains"], secondaires: [] },
      series: { debut: 2, plein: 4 }, objectif: 5, max: 7, repos: [60, 120],
      niveau: "Haute résistance", chargeKg: 10,
      etapes: [
        "Doigts le plus bas possible sur la poignée du haut, serrés.",
        "Ferme à fond.",
        "Ouvre lentement.",
        "Fais la série avec une main, puis avec l'autre."
      ],
      facile: "Résistance moyenne (≈ 9 kg).",
      difficile: "Monter d'un cran — seulement après 2-3 semaines au plafond de reps."
    },
    "grip-inversee": {
      nom: "Gripper — position inversée", type: "reps", parCote: true, variante: true,
      muscles: { principaux: ["avantbras", "mains"], secondaires: [] },
      series: { debut: 2, plein: 3 }, objectif: 6, max: 9, repos: [60, 120],
      niveau: "Basse résistance", chargeKg: 8,
      etapes: [
        "Retourne le gripper dans la main (à l'envers par rapport à la position normale).",
        "Place les doigts serrés sur la poignée.",
        "Ferme à fond.",
        "Ouvre lentement, sans lâcher d'un coup.",
        "Fais la série avec une main, puis avec l'autre."
      ],
      facile: "Un cran plus bas.",
      difficile: "Un cran plus haut, après 2-3 semaines au plafond de reps."
    },
    "grip-negatifs": {
      nom: "Gripper — négatifs (position normale)", type: "reps", parCote: true,
      muscles: { principaux: ["avantbras", "mains"], secondaires: [] },
      series: { debut: 2, plein: 2 }, objectif: 4, max: 5, repos: [120, 120],
      niveau: "Haute+ résistance", chargeKg: 11,
      etapes: [
        "Position normale.",
        "Ferme le gripper avec les deux mains.",
        "Lâche une main : garde-le fermé avec la main d'entraînement.",
        "Ouvre lentement avec cette seule main, en 4 à 5 secondes.",
        "Fais la série avec une main, puis avec l'autre."
      ],
      facile: "Haute résistance (≈ 10 kg).",
      difficile: "Descente plus lente (6 s) avant d'augmenter la charge."
    },
    "grip-90": {
      nom: "Gripper — position à 90°", type: "reps", parCote: true, variante: true,
      muscles: { principaux: ["avantbras", "mains"], secondaires: [] },
      series: { debut: 2, plein: 3 }, objectif: 6, max: 12, repos: [60, 120],
      niveau: "Très basse résistance", chargeKg: 2,
      etapes: [
        "Tiens le gripper tourné à 90° par rapport à la position normale.",
        "Place les doigts serrés sur la poignée.",
        "Ferme à fond.",
        "Ouvre lentement.",
        "Fais la série avec une main, puis avec l'autre."
      ],
      facile: "Le réglage le plus bas de ton gripper, ou moins de reps.",
      difficile: "Un cran plus haut, seulement après 2-3 semaines au plafond de reps.",
      note: "Position très dure pour les tendons (ils travaillent en étirement) : on part très léger, ≈ 2 kg, et on monte très doucement. Monter d'1 kg à ce niveau, c'est déjà une grosse marche (+50 %) : c'est pour ça que les reps montent jusqu'à 12 avant de proposer +1 kg."
    },
    "grip-maintien": {
      nom: "Gripper — maintien fermé", type: "temps", parCote: true,
      muscles: { principaux: ["avantbras", "mains"], secondaires: [] },
      series: { debut: 2, plein: 3 }, objectif: 10, max: 20, repos: [60, 120],
      niveau: "Résistance moyenne", chargeKg: 9,
      etapes: [
        "Position normale.",
        "Ferme le gripper (aide-toi de l'autre main si besoin).",
        "Tiens-le fermé avec la main d'entraînement seule, pendant le temps indiqué.",
        "Ouvre lentement.",
        "Fais la série avec une main, puis avec l'autre."
      ],
      facile: "Basse résistance (≈ 8 kg).",
      difficile: "Maintien plus long avant de monter de charge."
    },
    "grip-lente-inversee": {
      nom: "Gripper — série lente inversée", type: "reps", parCote: true, variante: true,
      muscles: { principaux: ["avantbras", "mains"], secondaires: [] },
      series: { debut: 2, plein: 2 }, objectif: 10, max: 12, repos: [60, 120],
      niveau: "Basse résistance", chargeKg: 8,
      etapes: [
        "Gripper retourné dans la main (comme la position inversée).",
        "Ferme à fond.",
        "Ouvre lentement en 3 secondes.",
        "Fais la série avec une main, puis avec l'autre."
      ],
      facile: "Un cran plus bas.",
      difficile: "Ouverture en 4 secondes."
    }
  }
};

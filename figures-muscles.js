/* =====================================================================
   FIGURES-MUSCLES.JS — quels muscles contracter, et COMMENT
   ---------------------------------------------------------------------
   C'est le fichier à modifier pour changer une consigne. Il ne touche
   RIEN à tes exercices ni à ta progression.

   1) CONTRACTIONS : toutes les consignes, écrites une seule fois.
        nom     = ce qui s'affiche
        zones   = les parties colorées sur le schéma du corps
                  (les noms sont dans programme.js, « nomsMuscles » ;
                  vide = le schéma n'a pas cette partie)
        comment = comment contracter ce muscle, en mots simples

   2) MUSCLES_DES_FIGURES : pour chaque figure
        surtout = les muscles principaux (le plus important en premier)
        aussi   = ceux qui aident
        etapes  = seulement les étapes qui ne demandent pas la même
                  chose que la figure finie (les autres prennent
                  « surtout » + « aussi »)
        avis    = quand les coachs ne sont pas d'accord entre eux
        sources = les pages lues (voir SOURCES_MUSCLES en bas)
   ===================================================================== */

const CONTRACTIONS = {
  /* ----- Épaules : pousser le sol ----- */
  grandir: { nom: "Épaules et haut du dos", zones: ["epaules", "trapezes"], comment: "Pousse le sol loin de toi, comme pour te grandir : les épaules montent vers les oreilles." },
  grandirAvantBras: { nom: "Épaules et haut du dos", zones: ["epaules", "trapezes"], comment: "Pousse le sol avec tout l'avant-bras, comme pour éloigner ta tête du sol." },
  trepiedMains: { nom: "Épaules et triceps", zones: ["epaules", "triceps"], comment: "Pousse le sol avec les mains pour rendre la tête plus légère, les épaules loin des oreilles." },
  arrondir: { nom: "Épaules et omoplates", zones: ["epaules"], comment: "Pousse le sol loin de toi : les omoplates s'écartent et le haut du dos s'arrondit un peu." },
  arrondirHaut: { nom: "Épaules et omoplates", zones: ["epaules"], comment: "En haut, bras tendus, pousse encore le sol loin de toi : les omoplates s'écartent." },
  avantEpaules: { nom: "Avant des épaules", zones: ["epaules"], comment: "Avance les épaules devant les mains et appuie fort : tu dois sentir l'avant des épaules travailler." },
  epauleCote: { nom: "Épaule", zones: ["epaules"], comment: "Pousse le sol loin de toi pour ne pas t'affaisser : l'épaule reste loin de l'oreille." },
  epaulesPoussent: { nom: "Épaules et triceps", zones: ["epaules", "triceps"], comment: "Pousse le sol jusqu'à tendre les bras, puis finis en montant les épaules vers les oreilles." },
  freinPoirier: { nom: "Épaules et triceps", zones: ["epaules", "triceps"], comment: "Pendant toute la descente, pousse le sol comme si tu voulais remonter." },
  coudesPlies: { nom: "Épaules, pectoraux et triceps", zones: ["epaules", "pectoraux", "triceps"], comment: "Coudes contre le corps, épaules devant les mains, et pousse le sol sans jamais relâcher." },
  kipMains: { nom: "Épaules et triceps", zones: ["epaules", "triceps"], comment: "Repousse le sol d'un coup avec les mains, en même temps que les jambes partent." },
  brasAuSol: { nom: "Bras et épaules", zones: ["epaules", "triceps"], comment: "Bras tendus au sol, appuie-les fort vers le bas : ils t'empêchent de tomber." },
  coudesAuSol: { nom: "Bras et épaules", zones: ["epaules", "triceps"], comment: "Appuie les coudes dans le sol et soutiens ton dos avec les mains." },
  amortir: { nom: "Bras à l'atterrissage", zones: ["epaules", "triceps"], comment: "Dès que les mains touchent, plie les coudes : les bras freinent comme des ressorts." },

  /* ----- Le pont ----- */
  pontMains: { nom: "Épaules et triceps", zones: ["epaules", "triceps"], comment: "Pousse fort dans les mains : c'est elles qui portent, pas la tête." },
  pontBras: { nom: "Épaules et triceps", zones: ["epaules", "triceps"], comment: "Pousse le sol pour tendre les bras, et amène la poitrine au-dessus des mains." },
  pontMur: { nom: "Épaules et triceps", zones: ["epaules", "triceps"], comment: "Bras presque tendus, pousse dans le mur à chaque pas de main." },
  pontJambes: { nom: "Cuisses", zones: ["quadriceps"], comment: "Pousse dans les pieds, comme pour tendre les genoux : la poitrine avance vers les mains." },
  pontFesses: { nom: "Fessiers", zones: ["fessiers"], comment: "Serre les fesses juste assez pour monter le bassin. Tu dois le sentir là, pas dans le bas du dos." },
  pontGenoux: { nom: "Intérieur des cuisses", zones: [], comment: "Garde les genoux parallèles, comme si tu tenais un coussin entre les deux." },
  talonsTirent: { nom: "Arrière des cuisses", zones: ["ischios"], comment: "Appuie les talons dans le sol, comme pour les tirer vers tes fesses." },
  tableBras: { nom: "Arrière des épaules et triceps", zones: ["epaules", "triceps"], comment: "Bras tendus, pousse le sol derrière toi et ouvre la poitrine vers le plafond." },
  fessesAvancent: { nom: "Fessiers", zones: ["fessiers"], comment: "Serre les fesses et avance le bassin, pour que le bas du dos ne fasse pas tout." },

  /* ----- Bras tendus ou pliés ----- */
  coudesBloques: { nom: "Triceps", zones: ["triceps"], comment: "Serre l'arrière du bras pour garder le coude bien droit." },
  coudesDurs: { nom: "Triceps", zones: ["triceps"], comment: "Garde les coudes pliés mais durs, sans les laisser s'ouvrir : c'est l'arrière du bras qui te retient." },
  brasDurs: { nom: "Biceps et triceps", zones: ["biceps", "triceps"], comment: "Durcis tout le bras, devant et derrière, pour que le coude reste bloqué bien droit." },
  bicepsTendu: { nom: "Biceps", zones: ["biceps"], comment: "Garde le bras tendu et dur comme une barre. Si le creux du coude fait mal, arrête." },
  bicepsPlie: { nom: "Biceps", zones: ["biceps"], comment: "Plie le coude en serrant l'avant du bras, sans hausser les épaules." },
  bicepsTient: { nom: "Biceps", zones: ["biceps"], comment: "Garde les coudes bien pliés et serrés contre toi, sans les laisser s'ouvrir." },
  bicepsAmortit: { nom: "Biceps", zones: ["biceps"], comment: "Reprends la barre avec les coudes un peu pliés : c'est l'avant du bras qui freine." },

  /* ----- Mains ----- */
  doigts: { nom: "Doigts et avant-bras", zones: ["mains", "avantbras"], comment: "Écarte les doigts et agrippe le sol, comme des griffes. C'est avec eux que tu corriges l'équilibre." },
  mainsAvantBras: { nom: "Mains et avant-bras", zones: ["mains", "avantbras"], comment: "Appuie les mains et les avant-bras dans le sol : c'est avec eux que tu corriges l'équilibre." },
  prise: { nom: "Doigts et avant-bras", zones: ["mains", "avantbras"], comment: "Serre la barre fort avec tous les doigts, avant même de commencer." },
  reprendre: { nom: "Doigts et avant-bras", zones: ["mains", "avantbras"], comment: "Serre très fort au moment précis où tu reprends la barre." },
  faussePrise: { nom: "Avant-bras", zones: ["avantbras"], comment: "Garde le poignet plié, posé sur l'anneau, et serre sans le laisser glisser." },

  /* ----- En appui sur les mains : épaules vers le bas ----- */
  epaulesBasses: { nom: "Haut du dos et grand dorsal", zones: ["trapezes", "dorsaux"], comment: "Appuie les mains vers le bas pour te soulever : les épaules descendent, loin des oreilles." },
  anneauxSerres: { nom: "Pectoraux et épaules", zones: ["pectoraux", "epaules"], comment: "Serre les bras contre le corps pour que les anneaux ne partent pas sur les côtés." },
  appuiPousse: { nom: "Pectoraux et triceps", zones: ["pectoraux", "triceps"], comment: "Appuie vers le bas jusqu'à tendre les bras, sans laisser les épaules remonter." },
  appuiFreine: { nom: "Pectoraux et triceps", zones: ["pectoraux", "triceps"], comment: "En haut, descends comme si tu voulais remonter : tu freines au lieu de tomber." },

  /* ----- Pompes ----- */
  pousseVite: { nom: "Pectoraux et triceps", zones: ["pectoraux", "triceps"], comment: "Pousse le sol le plus vite possible, comme pour le rejeter loin de toi." },
  pousseUneMain: { nom: "Pectoral et triceps", zones: ["pectoraux", "triceps"], comment: "En remontant, serre le côté de la poitrine qui travaille et pousse jusqu'à tendre le bras." },
  freinUneMain: { nom: "Pectoral et triceps", zones: ["pectoraux", "triceps"], comment: "Descends comme si tu voulais remonter : tu freines jusqu'au sol." },
  aisselle: { nom: "Grand dorsal", zones: ["dorsaux"], comment: "Serre l'aisselle : le coude reste près du corps et l'épaule loin de l'oreille." },
  ancrerPieds: { nom: "Cuisses", zones: ["quadriceps"], comment: "Serre les cuisses et ancre les deux pieds dans le sol, pour ne pas tourner." },

  /* ----- Dos : suspendu et tractions ----- */
  epaulesActives: { nom: "Haut du dos", zones: ["trapezes", "dorsaux"], comment: "Sans plier les bras, tire un peu les épaules vers le bas, loin des oreilles. Ne pends jamais tout mou." },
  barreHanches: { nom: "Grand dorsal", zones: ["dorsaux"], comment: "Bras tendus, appuie fort sur la barre, vers tes hanches. Tu dois le sentir sous les aisselles." },
  barreHancheUnBras: { nom: "Grand dorsal", zones: ["dorsaux"], comment: "Bras tendu, appuie fort sur la barre, vers ta hanche. Tu dois le sentir sous l'aisselle." },
  coudesBas: { nom: "Grand dorsal", zones: ["dorsaux"], comment: "Descends d'abord les épaules, puis tire les coudes vers tes côtes. Pense aux coudes, pas aux mains." },
  coudeHanche: { nom: "Grand dorsal", zones: ["dorsaux"], comment: "Descends d'abord l'épaule, loin de l'oreille, puis tire le coude vers ta hanche." },
  barreVentre: { nom: "Grand dorsal", zones: ["dorsaux"], comment: "Tire la barre vers ton ventre, pas vers ton menton : les coudes descendent vers l'arrière." },
  anneauxPoitrine: { nom: "Grand dorsal", zones: ["dorsaux"], comment: "Tire les anneaux vers ta poitrine, les coudes tout près du corps." },
  coudesCotes: { nom: "Grand dorsal", zones: ["dorsaux"], comment: "Garde les coudes tirés vers les côtes, comme si tu voulais monter encore." },
  tireVite: { nom: "Grand dorsal et biceps", zones: ["dorsaux", "biceps"], comment: "Tire les coudes vers le bas le plus vite possible, la barre vers la poitrine." },
  tireTresHaut: { nom: "Grand dorsal et biceps", zones: ["dorsaux", "biceps"], comment: "Tire les coudes vers le bas et l'arrière le plus vite possible, la barre vers le ventre." },
  tireUnCote: { nom: "Grand dorsal et biceps", zones: ["dorsaux", "biceps"], comment: "Tire ton épaule vers la main du côté où tu vas, le coude vers les côtes." },
  freinTraction: { nom: "Grand dorsal et biceps", zones: ["dorsaux", "biceps"], comment: "Descends comme si tu voulais encore monter : tu freines tout le long, même à la fin." },
  brasTenduAppuie: { nom: "Triceps (bras tendu)", zones: ["triceps"], comment: "Appuie la main du bras tendu vers le bas, sur la barre, pour t'aider un peu." },
  omoplatesSerrees: { nom: "Haut du dos", zones: ["trapezes"], comment: "Serre les omoplates et garde la poitrine tout près de la barre." },
  omoplatesFront: { nom: "Haut du dos", zones: ["trapezes"], comment: "Épaules loin des oreilles, et rapproche un peu les omoplates, sans les coller à fond." },
  omoplatesPiece: { nom: "Haut du dos", zones: ["trapezes"], comment: "Tire les omoplates vers le bas et serre-les, comme pour coincer une pièce entre les deux." },
  omoplatesManna: { nom: "Haut du dos", zones: ["trapezes"], comment: "Pince les omoplates l'une contre l'autre et ouvre la poitrine." },
  tirerBanc: { nom: "Grand dorsal et avant-bras", zones: ["dorsaux", "avantbras"], comment: "Tire fort sur le banc avec les mains : les épaules restent collées et ne glissent pas." },

  /* ----- Bras derrière ou très ouverts ----- */
  brasDerriere: { nom: "Épaules", zones: ["epaules"], comment: "Garde les épaules actives et retiens la descente : ne te laisse jamais pendre tout mou." },
  barreFesses: { nom: "Pectoraux et avant des épaules", zones: ["pectoraux", "epaules"], comment: "Bras tendus derrière toi, appuie la barre vers tes fesses, comme pour la serrer contre toi." },
  mannaEpaules: { nom: "Arrière des épaules", zones: ["epaules"], comment: "Mains derrière toi, appuie-les dans le sol et vers l'arrière : les hanches avancent et montent." },
  victorianMains: { nom: "Grand dorsal", zones: ["dorsaux"], comment: "Bras tendus près du corps, pousse les mains vers le bas sans jamais plier les coudes." },
  croixBras: { nom: "Pectoraux et grand dorsal", zones: ["pectoraux", "dorsaux"], comment: "Bras tendus, appuie les anneaux vers le bas, comme pour les ramener contre tes hanches." },
  malteseBras: { nom: "Pectoraux et avant des épaules", zones: ["pectoraux", "epaules"], comment: "Bras larges et tendus, appuie vers le bas et vers l'intérieur, comme pour ramener les mains sous toi." },
  bicepsHefesto: { nom: "Biceps", zones: ["biceps"], comment: "Coudes serrés derrière toi, plie-les en tirant la barre vers tes aisselles." },
  freinHefesto: { nom: "Biceps", zones: ["biceps"], comment: "Freine toute la descente avec l'avant du bras, comme si tu voulais remonter." },
  poignetsHefesto: { nom: "Avant-bras", zones: ["avantbras"], comment: "Serre la barre et garde les poignets au-dessus, sans les laisser passer dessous." },
  finHefesto: { nom: "Épaules et triceps", zones: ["epaules", "triceps"], comment: "Pour finir, pousse la barre vers le bas, derrière toi, jusqu'à tendre les bras." },

  /* ----- Le passage du muscle-up ----- */
  basculer: { nom: "Pectoraux et épaules", zones: ["pectoraux", "epaules"], comment: "Avance la poitrine au-dessus des mains et appuie vers le bas : tirer devient pousser." },

  /* ----- Le drapeau ----- */
  brasDuBas: { nom: "Bras du bas (épaule, triceps)", zones: ["epaules", "triceps"], comment: "Pousse le poteau loin de toi, coude bien tendu, sans jamais relâcher." },
  brasDuHaut: { nom: "Bras du haut (grand dorsal)", zones: ["dorsaux"], comment: "Tire le poteau vers toi en gardant l'épaule basse, comme pour la ranger dans ta poche arrière." },
  drapeauCote: { nom: "Côté du ventre (obliques)", zones: ["obliques"], comment: "Serre le côté du ventre tourné vers le ciel : c'est lui qui empêche les hanches de tomber." },

  /* ----- Ventre ----- */
  cotesRentrees: { nom: "Abdos", zones: ["abdos"], comment: "Rapproche les côtes du nombril et rentre un peu le bassin : le bas du dos ne creuse plus." },
  ventreDur: { nom: "Abdos", zones: ["abdos"], comment: "Durcis le ventre, comme si on allait te donner une petite tape, et continue à respirer." },
  ventreAir: { nom: "Abdos", zones: ["abdos"], comment: "Prends de l'air et durcis le ventre juste avant de descendre : le dos reste solide." },
  ventreMonte: { nom: "Abdos", zones: ["abdos"], comment: "Serre le ventre avant de décoller : c'est lui qui monte les hanches, pas un élan des jambes." },
  ventreGroupe: { nom: "Abdos", zones: ["abdos"], comment: "Ramène les genoux vers toi en serrant le bas du ventre, lentement et sans élan." },
  ventreTient: { nom: "Abdos", zones: ["abdos"], comment: "Serre le ventre pour garder les genoux tout près de toi, sans que rien ne bouge." },
  ventreRond: { nom: "Abdos", zones: ["abdos"], comment: "Serre le ventre pour garder le dos bien rond, le menton rentré." },
  ventreDroit: { nom: "Abdos", zones: ["abdos"], comment: "Serre le ventre pour tenir le bassin, sans arrondir le dos." },
  ventreCoudes: { nom: "Abdos", zones: ["abdos"], comment: "Durcis le ventre là où ça appuie, pour que le coude ne s'enfonce pas." },
  ventreBloc: { nom: "Abdos", zones: ["abdos"], comment: "Serre le ventre comme une planche : le dos bouge d'un seul bloc, sans creuser." },
  ventreFreine: { nom: "Abdos", zones: ["abdos"], comment: "Freine les jambes avec le ventre tout le long, sans laisser le dos se creuser." },
  ventreMur: { nom: "Abdos", zones: ["abdos"], comment: "Garde le ventre un peu serré pendant la descente : tu freines, tu ne tombes pas." },
  enrouler: { nom: "Abdos", zones: ["abdos"], comment: "Enroule le bassin vers les côtes : c'est le ventre qui finit le mouvement, pas l'élan." },
  plierEnDeux: { nom: "Abdos et avant des hanches", zones: ["abdos", "quadriceps"], comment: "Rapproche les cuisses de ta poitrine, comme pour te plier en deux." },
  kipVentre: { nom: "Abdos", zones: ["abdos"], comment: "Serre le ventre pour ramener les genoux au visage, puis pour ramener le buste au-dessus des pieds." },
  corpsBloc: { nom: "Abdos", zones: ["abdos"], comment: "Serre le ventre et les jambes : tout le corps monte d'un bloc, sans balancer." },
  tourneBloc: { nom: "Abdos", zones: ["abdos"], comment: "Serre le ventre et garde les bras près de toi : tu tournes d'un seul bloc." },
  genouxVite: { nom: "Abdos", zones: ["abdos"], comment: "Ramène les genoux d'un coup vers la poitrine, pour te faire tout petit." },

  /* ----- Côtés du ventre ----- */
  hancheMonte: { nom: "Côté du ventre (obliques)", zones: ["obliques"], comment: "Serre le côté du ventre tourné vers le sol, pour pousser la hanche vers le plafond." },
  sansTourner: { nom: "Côtés du ventre (obliques)", zones: ["obliques"], comment: "Durcis les deux côtés du ventre pour empêcher le corps de tourner." },
  essuieFreine: { nom: "Côtés du ventre (obliques)", zones: ["obliques"], comment: "Freine les jambes avec le côté du ventre, puis serre-le fort pour les ramener au milieu." },

  /* ----- Fessiers et jambes ----- */
  fesses: { nom: "Fessiers", zones: ["fessiers"], comment: "Serre fort les deux fesses l'une contre l'autre : le bassin rentre et le corps devient droit." },
  jambesHautes: { nom: "Fessiers et arrière des cuisses", zones: ["fessiers", "ischios"], comment: "Serre les fesses et l'arrière des cuisses : c'est ce qui garde les jambes hautes." },
  jambesHautesDos: { nom: "Fessiers, cuisses et bas du dos", zones: ["fessiers", "ischios", "lombaires"], comment: "Serre les fesses et l'arrière des cuisses pour lever les jambes. Le bas du dos aide, sans creuser." },
  fesseLeve: { nom: "Fessier sur le côté", zones: ["fessiers"], comment: "Serre la fesse du dessus pour lever la jambe, sans basculer le bassin." },
  fesseSquat: { nom: "Fessiers", zones: ["fessiers"], comment: "Garde le genou au-dessus du pied, sans le laisser rentrer, et serre la fesse en remontant." },
  fouet: { nom: "Fessiers", zones: ["fessiers"], comment: "Ouvre les hanches d'un coup sec en serrant les fesses : c'est ça, le coup de fouet." },
  ecartActif: { nom: "Côtés des hanches", zones: ["fessiers"], comment: "Ouvre les jambes toi-même, le plus grand possible, et garde-les tendues." },
  cuisseSquat: { nom: "Cuisse", zones: ["quadriceps"], comment: "Freine toute la descente avec la cuisse, puis pousse le sol loin de toi pour remonter." },
  cuisseDevant: { nom: "Cuisse de la jambe libre", zones: ["quadriceps"], comment: "Serre le dessus de la cuisse pour garder la jambe libre tendue devant toi." },
  jambeQuiFrole: { nom: "Jambe libre", zones: [], comment: "Garde la jambe libre tendue et serrée : elle frôle le sol, elle ne se pose jamais." },
  piedAgrippe: { nom: "Pied et mollet", zones: ["mollets"], comment: "Agrippe le sol avec tout le pied : le gros orteil, le petit orteil et le talon." },
  genouxBloques: { nom: "Cuisses", zones: ["quadriceps"], comment: "Serre le dessus des cuisses pour bloquer les genoux, et pointe les pieds." },
  hanchesLevent: { nom: "Avant des hanches", zones: ["quadriceps"], comment: "Tire les genoux vers toi et garde-les hauts. Tu le sens dans le pli de la hanche." },
  jambesTiennent: { nom: "Cuisses et avant des hanches", zones: ["quadriceps"], comment: "Serre le dessus des cuisses pour tendre les jambes, et tire-les vers le haut." },
  talonsLevent: { nom: "Cuisses et avant des hanches", zones: ["quadriceps"], comment: "Serre le dessus des cuisses, puis lève les talons sans te pencher en arrière." },
  jambesSerrees: { nom: "Intérieur des cuisses", zones: [], comment: "Serre les jambes l'une contre l'autre, comme pour tenir une feuille entre les deux." },
  genouxPince: { nom: "Intérieur des cuisses", zones: [], comment: "Serre les genoux contre le haut des bras, comme une pince." },
  atterrir: { nom: "Cuisses", zones: ["quadriceps"], comment: "Ramène les pieds sous toi, freine avec les cuisses, puis pousse pour te lever." },
  sauter: { nom: "Cuisses et mollets", zones: ["quadriceps", "mollets"], comment: "Plie un peu les genoux, puis pousse le sol d'un coup pour sauter." }
};

const MUSCLES_DES_FIGURES = {
  /* ========== FACILE ========== */
  "grenouille": {
    surtout: ["arrondir", "coudesDurs"], aussi: ["ventreDur", "genouxPince", "doigts"], sources: ["jasonGrenouille"]
  },
  "trepied": {
    surtout: ["trepiedMains", "cotesRentrees"], aussi: ["fesses", "jambesSerrees"], sources: ["trepied"],
    etapes: { base: ["trepiedMains", "ventreDur"], genoux: ["ventreMonte", "trepiedMains"], groupe: ["ventreMonte", "trepiedMains"] }
  },
  "chandelle": {
    surtout: ["cotesRentrees", "fesses"], aussi: ["brasAuSol", "genouxBloques"], sources: ["poirier"],
    avis: "On n'a pas trouvé de page de coach qui détaille les muscles de la chandelle. Ces consignes sont celles du corps droit, comme pour le poirier.",
    etapes: {
      rouler: ["ventreRond", "hanchesLevent"], groupee: ["ventreMonte", "coudesAuSol"],
      mains: ["fesses", "cotesRentrees", "genouxBloques", "coudesAuSol"], descente: ["ventreFreine", "fesses", "coudesAuSol"]
    }
  },
  "etoile-laterale": {
    surtout: ["hancheMonte", "epauleCote"], aussi: ["fesseLeve", "ventreDur"], sources: ["lateral"],
    etapes: { "avant-bras": ["hancheMonte", "epauleCote", "fesses"], "bras-tendu": ["hancheMonte", "epauleCote", "fesses", "ventreDur"] }
  },
  "pompe-claquee": {
    surtout: ["pousseVite"], aussi: ["amortir", "cotesRentrees", "fesses"], sources: ["claquee"]
  },
  "planche-coudes": {
    surtout: ["jambesHautesDos", "ventreCoudes"], aussi: ["coudesDurs", "doigts"], sources: ["coude"],
    etapes: {
      pencher: ["ventreCoudes", "coudesDurs", "doigts"], "un-pied": ["ventreCoudes", "jambesHautesDos", "coudesDurs", "doigts"],
      groupe: ["ventreCoudes", "coudesDurs", "doigts"], serre: ["jambesHautesDos", "ventreCoudes", "coudesDurs", "jambesSerrees"],
      tenir: ["jambesHautesDos", "ventreCoudes", "coudesDurs", "jambesSerrees"]
    }
  },
  "pont": {
    surtout: ["pontBras", "pontFesses"], aussi: ["pontJambes", "pontGenoux"], sources: ["pont"],
    avis: "Certains profs disent de relâcher les fesses, d'autres de les serrer. Le bon repère : elles travaillent, mais tu ne sens rien se pincer dans le bas du dos.",
    etapes: {
      fessier: ["pontFesses", "talonsTirent", "pontGenoux"], table: ["tableBras", "pontFesses", "talonsTirent"],
      tete: ["pontMains", "pontFesses", "pontGenoux"], mur: ["ventreMur", "fessesAvancent", "pontMur", "piedAgrippe"]
    }
  },
  "skin-the-cat": {
    surtout: ["barreHanches", "ventreGroupe"], aussi: ["brasDerriere", "prise"], sources: ["skin"],
    etapes: {
      genoux: ["ventreGroupe", "epaulesActives", "prise"], inverse: ["barreHanches", "ventreGroupe", "prise"],
      etirement: ["brasDerriere", "bicepsTendu", "prise"], german: ["brasDerriere", "bicepsTendu", "prise"],
      tendu: ["barreHanches", "enrouler", "jambesTiennent", "brasDerriere", "prise"]
    }
  },

  /* ========== MOYEN ========== */
  "poirier": {
    surtout: ["grandir", "cotesRentrees"], aussi: ["fesses", "genouxBloques", "doigts"], sources: ["poirier", "poirierTension"],
    avis: "Pour les omoplates, les coachs ne disent pas tous pareil. Mais ceux qu'on a lus disent de pousser le sol et de monter les épaules : garde ça en tête.",
    etapes: {
      pike: ["grandir", "coudesBloques", "ventreDur", "doigts"], monter: ["grandir", "cotesRentrees", "fesses", "doigts"],
      sortie: ["coudesBloques", "grandir", "ventreDur"], decoller: ["doigts", "grandir", "cotesRentrees", "fesses", "jambesSerrees"],
      lancer: ["grandir", "coudesBloques", "cotesRentrees", "doigts"], equilibre: ["doigts", "grandir", "cotesRentrees", "fesses", "genouxBloques"]
    }
  },
  "l-sit": {
    surtout: ["epaulesBasses", "ventreDroit", "jambesTiennent"], aussi: ["coudesBloques"], sources: ["lsit"],
    etapes: { appui: ["epaulesBasses", "coudesBloques", "ventreDur"], groupe: ["epaulesBasses", "hanchesLevent", "ventreDroit", "coudesBloques"] }
  },
  "pistol-squat": {
    surtout: ["cuisseSquat", "fesseSquat"], aussi: ["piedAgrippe", "ventreAir", "cuisseDevant"], sources: ["pistol", "pistolPied"]
  },
  "squat-crevette": {
    surtout: ["cuisseSquat", "fesseSquat"], aussi: ["piedAgrippe", "ventreAir"], sources: ["pistol"]
  },
  "equilibre-avant-bras": {
    surtout: ["grandirAvantBras", "cotesRentrees"], aussi: ["fesses", "jambesSerrees", "mainsAvantBras"], sources: ["jasonAvantBras"],
    etapes: {
      dauphin: ["grandirAvantBras", "ventreDur", "mainsAvantBras"], mur: ["grandirAvantBras", "cotesRentrees", "fesses", "mainsAvantBras"],
      decolle: ["mainsAvantBras", "grandirAvantBras", "cotesRentrees", "fesses"], libre: ["mainsAvantBras", "grandirAvantBras", "cotesRentrees", "fesses", "jambesSerrees"]
    }
  },
  "pieds-a-la-barre": {
    surtout: ["enrouler", "barreHanches"], aussi: ["jambesTiennent", "prise"], sources: ["barre", "barre2"],
    etapes: {
      genoux: ["ventreGroupe", "hanchesLevent", "epaulesActives", "jambesSerrees", "prise"],
      coudes: ["enrouler", "barreHanches", "hanchesLevent", "prise"], equerre: ["jambesTiennent", "ventreDur", "epaulesActives", "prise"]
    }
  },
  "traction-equerre": {
    surtout: ["coudesBas", "ventreDur", "jambesTiennent"], aussi: ["bicepsPlie", "prise"], sources: ["equerre"],
    etapes: {
      tenue: ["hanchesLevent", "ventreDur", "epaulesActives", "prise"], genoux: ["coudesBas", "ventreDur", "hanchesLevent", "bicepsPlie"],
      equerre: ["jambesTiennent", "ventreDur", "epaulesActives", "prise"], negative: ["freinTraction", "jambesTiennent", "ventreDur"]
    }
  },
  "tour-de-barre": {
    surtout: ["barreVentre", "enrouler"], aussi: ["bicepsTient", "jambesSerrees", "prise"], sources: ["tour"],
    etapes: {
      pause: ["bicepsTient", "coudesCotes", "prise"], jambes: ["enrouler", "bicepsTient", "coudesCotes", "hanchesLevent"],
      "barre-basse": ["barreVentre", "enrouler", "bicepsTient"]
    }
  },
  "kip-up": {
    surtout: ["fouet", "kipVentre"], aussi: ["kipMains", "atterrir"], sources: ["kip"],
    avis: "On n'a pas trouvé d'étude sur les muscles du kip-up. Ces consignes viennent de la description du mouvement : les hanches s'ouvrent d'un coup et les mains repoussent le sol.",
    etapes: { rouler: ["ventreRond", "hanchesLevent"], fouet: ["fouet", "kipMains"] }
  },
  "demi-tour-barre": {
    surtout: ["tireVite", "tourneBloc"], aussi: ["reprendre", "bicepsAmortit"], sources: ["explosive", "claquer"],
    etapes: {
      haute: ["tireVite", "corpsBloc", "prise"], "barre-basse": ["sauter", "tourneBloc", "reprendre", "bicepsAmortit"],
      lacher: ["tireVite", "reprendre", "bicepsAmortit", "corpsBloc"]
    }
  },
  "marche-mains": {
    surtout: ["grandir", "doigts"], aussi: ["cotesRentrees", "fesses", "jambesSerrees"], sources: ["poirier", "poirierTension"],
    etapes: { touches: ["grandir", "coudesBloques", "cotesRentrees", "sansTourner"], eloigner: ["grandir", "doigts", "cotesRentrees", "fesses"] }
  },

  /* ========== DUR ========== */
  "muscle-up": {
    surtout: ["barreVentre", "appuiPousse"], aussi: ["basculer", "corpsBloc", "prise"], sources: ["muscleup"],
    etapes: {
      "dips-barre": ["appuiPousse", "ventreDur"], poitrine: ["barreVentre", "bicepsPlie", "corpsBloc", "prise"],
      transition: ["barreVentre", "basculer", "prise"], negative: ["appuiFreine", "freinTraction", "ventreDur"]
    }
  },
  "pompe-une-main": {
    surtout: ["pousseUneMain", "sansTourner"], aussi: ["fesses", "aisselle", "ancrerPieds"], sources: ["unemain"],
    etapes: { negative: ["freinUneMain", "sansTourner", "fesses", "aisselle", "ancrerPieds"] }
  },
  "dragon-flag": {
    surtout: ["ventreBloc", "tirerBanc"], aussi: ["fesses", "genouxBloques", "jambesSerrees"], sources: ["dragonflag"],
    etapes: {
      omoplates: ["ventreMonte", "tirerBanc"], groupe: ["ventreBloc", "tirerBanc", "fesses"],
      ouvert: ["ventreBloc", "tirerBanc", "fesses"], "une-jambe": ["ventreBloc", "tirerBanc", "fesses"]
    }
  },
  "pompe-poirier": {
    surtout: ["epaulesPoussent"], aussi: ["cotesRentrees", "fesses", "doigts"], sources: ["hspu"],
    etapes: {
      sureleve: ["epaulesPoussent", "ventreDur", "doigts"], "une-jambe": ["epaulesPoussent", "ventreDur", "doigts"],
      negative: ["freinPoirier", "cotesRentrees", "fesses", "doigts"]
    }
  },
  "traction-claquee": {
    surtout: ["tireVite"], aussi: ["corpsBloc", "reprendre", "bicepsAmortit"], sources: ["claquer", "explosive"],
    etapes: { haute: ["tireVite", "corpsBloc", "prise"] }
  },
  "traction-machine": {
    surtout: ["tireUnCote", "omoplatesSerrees"], aussi: ["brasTenduAppuie", "ventreDur", "prise"], sources: ["unbras"],
    etapes: { menton: ["omoplatesSerrees", "coudesCotes", "ventreDur", "prise"] }
  },
  "essuie-glaces": {
    surtout: ["essuieFreine", "barreHanches"], aussi: ["ventreDur", "jambesSerrees", "prise"], sources: ["essuie"],
    etapes: { tenir: ["barreHanches", "enrouler", "jambesTiennent", "prise"] }
  },
  "v-sit": {
    surtout: ["plierEnDeux", "epaulesBasses"], aussi: ["coudesBloques", "genouxBloques"], sources: ["lsit"],
    etapes: { compression: ["talonsLevent", "ventreDur"], groupe: ["plierEnDeux", "epaulesBasses", "coudesBloques"] }
  },
  "l-sit-ecarte": {
    surtout: ["epaulesBasses", "plierEnDeux"], aussi: ["ecartActif", "coudesBloques"], sources: ["lsit"],
    etapes: { levees: ["talonsLevent", "ventreDur", "ecartActif"], "un-talon": ["epaulesBasses", "coudesBloques", "plierEnDeux"] }
  },
  "planche-bras-plies": {
    surtout: ["coudesPlies"], aussi: ["cotesRentrees", "jambesHautes", "genouxBloques"], sources: ["plies", "planche"],
    etapes: {
      bas: ["coudesPlies", "cotesRentrees", "fesses"], penchee: ["coudesPlies", "cotesRentrees", "fesses"],
      groupe: ["coudesPlies", "ventreTient", "doigts"]
    }
  },
  "coude-un-bras": {
    surtout: ["ventreCoudes", "sansTourner"], aussi: ["jambesHautesDos", "coudesDurs", "doigts"], sources: ["coude"]
  },
  "dragon-squat": {
    surtout: ["cuisseSquat", "fesseSquat"], aussi: ["piedAgrippe", "ventreAir", "jambeQuiFrole"], sources: ["dragon"],
    etapes: { cosaque: ["cuisseSquat", "fesseSquat", "piedAgrippe", "ventreAir"] }
  },
  "muscle-up-anneaux": {
    surtout: ["anneauxPoitrine", "appuiPousse"], aussi: ["basculer", "faussePrise", "corpsBloc"], sources: ["anneaux", "muscleup"],
    etapes: {
      appui: ["epaulesBasses", "coudesBloques", "anneauxSerres", "cotesRentrees", "fesses"], prise: ["faussePrise", "epaulesActives"],
      dips: ["appuiPousse", "anneauxSerres", "ventreDur"], transition: ["anneauxPoitrine", "basculer", "faussePrise"],
      negative: ["appuiFreine", "freinTraction", "faussePrise"]
    }
  },
  "back-lever": {
    surtout: ["barreFesses", "bicepsTendu"], aussi: ["jambesHautes", "ventreDur", "genouxBloques"], sources: ["back"],
    avis: "Les sites ne donnent pas tous les mêmes muscles : certains citent surtout le dos. On suit le guide le plus détaillé, qui met d'abord les épaules, les pectoraux et les biceps.",
    etapes: {
      german: ["brasDerriere", "bicepsTendu", "prise"], groupe: ["barreFesses", "bicepsTendu", "ventreTient", "prise"],
      avance: ["barreFesses", "bicepsTendu", "fesses", "ventreDur"]
    }
  },
  "montee-force": {
    surtout: ["grandir", "plierEnDeux"], aussi: ["ecartActif", "coudesBloques", "doigts"], sources: ["press", "press2"],
    etapes: { levees: ["talonsLevent", "ventreDur", "ecartActif"], pencher: ["avantEpaules", "coudesBloques", "plierEnDeux", "doigts"] }
  },
  "drapeau": {
    surtout: ["brasDuBas", "brasDuHaut", "drapeauCote"], aussi: ["fesses", "jambesSerrees"], sources: ["drapeau", "drapeau2"],
    etapes: {
      vertical: ["brasDuBas", "brasDuHaut", "ventreDur"], negative: ["brasDuBas", "brasDuHaut", "drapeauCote"],
      groupe: ["brasDuBas", "brasDuHaut", "drapeauCote", "fesses"], ecart: ["brasDuBas", "brasDuHaut", "drapeauCote", "fesses"]
    }
  },
  "front-lever": {
    surtout: ["barreHanches", "omoplatesFront"], aussi: ["cotesRentrees", "fesses", "genouxBloques"], sources: ["front", "front2"],
    avis: "Certains coachs disent de serrer les omoplates, d'autres de les garder presque droites. Mais ceux qu'on a lus disent tous de baisser les épaules : commence par ça.",
    etapes: {
      groupe: ["barreHanches", "omoplatesFront", "ventreTient", "coudesBloques"], avance: ["barreHanches", "omoplatesFront", "ventreDur", "coudesBloques"]
    }
  },

  /* ========== TRÈS DUR ========== */
  "traction-un-bras": {
    surtout: ["coudeHanche", "bicepsPlie"], aussi: ["sansTourner", "prise"], sources: ["unbras"],
    etapes: { negative: ["freinTraction", "sansTourner", "prise"] }
  },
  "poirier-une-main": {
    surtout: ["grandir", "doigts"], aussi: ["sansTourner", "cotesRentrees", "fesses"], sources: ["unemainpoirier", "poirierTension"],
    etapes: { ecart: ["grandir", "doigts", "cotesRentrees", "fesses"] }
  },
  "planche": {
    surtout: ["avantEpaules", "arrondir"], aussi: ["coudesBloques", "cotesRentrees", "jambesHautes"], sources: ["planche"],
    etapes: {
      pencher: ["avantEpaules", "arrondir", "coudesBloques", "cotesRentrees", "fesses"],
      groupe: ["avantEpaules", "arrondir", "coudesBloques", "ventreTient"], avance: ["avantEpaules", "arrondir", "coudesBloques", "ventreDur"]
    }
  },
  "pompe-90": {
    surtout: ["coudesPlies", "epaulesPoussent"], aussi: ["cotesRentrees", "jambesHautes", "doigts"], sources: ["plies", "hspu"],
    avis: "On n'a pas trouvé de page de coach qui détaille les muscles de cette figure. On a réuni les consignes de la planche bras pliés et de la pompe en poirier.",
    etapes: { descente: ["freinPoirier", "avantEpaules", "cotesRentrees", "jambesHautes"], groupe: ["coudesPlies", "epaulesPoussent", "ventreTient"] }
  },
  "croix-de-fer": {
    surtout: ["croixBras", "epaulesBasses"], aussi: ["brasDurs", "cotesRentrees", "fesses"], sources: ["croix", "anneaux"],
    etapes: { appui: ["epaulesBasses", "brasDurs", "anneauxSerres", "cotesRentrees", "fesses"] }
  },
  "pompe-planche": {
    surtout: ["coudesPlies", "arrondirHaut"], aussi: ["cotesRentrees", "jambesHautes"], sources: ["planche", "plies"],
    etapes: { groupe: ["coudesPlies", "arrondirHaut", "ventreTient"], avance: ["coudesPlies", "arrondirHaut", "ventreDur"] }
  },
  "hefesto": {
    surtout: ["bicepsHefesto", "finHefesto"], aussi: ["poignetsHefesto"], sources: ["hefesto"],
    avis: "Peu de coachs expliquent cette figure par écrit. Celui qu'on a lu insiste sur les biceps et les avant-bras : vas-y doucement, c'est dur pour les coudes.",
    etapes: { coreens: ["finHefesto", "epaulesBasses", "ventreDur"], negative: ["freinHefesto", "poignetsHefesto"] }
  },
  "traction-360": {
    surtout: ["tireTresHaut", "tourneBloc"], aussi: ["reprendre", "bicepsAmortit"], sources: ["explosive", "claquer"],
    etapes: { haute: ["tireTresHaut", "corpsBloc", "prise"], lacher: ["tireTresHaut", "genouxVite", "reprendre", "bicepsAmortit"], sol: ["sauter", "tourneBloc"] }
  },
  "manna": {
    surtout: ["omoplatesManna", "mannaEpaules", "plierEnDeux"], aussi: ["coudesBloques", "genouxBloques"], sources: ["manna"],
    etapes: { haut: ["omoplatesManna", "mannaEpaules", "plierEnDeux", "coudesBloques"] }
  },
  "front-lever-un-bras": {
    surtout: ["barreHancheUnBras", "sansTourner"], aussi: ["prise", "cotesRentrees", "fesses"], sources: ["front1", "front"],
    etapes: { aide: ["barreHancheUnBras", "sansTourner", "prise", "ventreDur"], groupe: ["barreHancheUnBras", "sansTourner", "prise", "ventreTient"] }
  },
  "victorian": {
    surtout: ["victorianMains", "omoplatesPiece"], aussi: ["coudesBloques", "cotesRentrees", "fesses"], sources: ["victorian"],
    avis: "Très peu de coachs expliquent cette figure par écrit : fais-toi aider par quelqu'un qui la fait.",
    etapes: { groupe: ["victorianMains", "omoplatesPiece", "coudesBloques", "ventreTient"] }
  },
  "maltese": {
    surtout: ["malteseBras"], aussi: ["brasDurs", "cotesRentrees", "jambesHautes"], sources: ["maltese", "planche"],
    avis: "Très peu de coachs expliquent cette figure par écrit : fais-toi aider par quelqu'un qui la fait.",
    etapes: { pencher: ["malteseBras", "brasDurs", "cotesRentrees", "fesses"] }
  }
};

// Les pages lues pour écrire ces consignes
const SOURCES_MUSCLES = {
  poirier: ["FitnessVolt, le poirier (pousser, côtes, fesses)", "https://fitnessvolt.com/calisthenics/handstand/"],
  poirierTension: ["Breaking Muscle, quoi serrer en poirier", "https://breakingmuscle.com/4-techniques-to-instantly-improve-your-freestanding-handstand/"],
  jasonGrenouille: ["Jason Crandell, les muscles de la grenouille", "https://jasonyoga.com/2015/10/08/pose-notebook-bakasana"],
  jasonAvantBras: ["Jason Crandell, l'équilibre sur les avant-bras", "https://jasonyoga.com/2016/01/08/pose-notebook-forearm-balance/"],
  trepied: ["Biology Insights, le trépied en sécurité", "https://biologyinsights.com/how-to-do-a-tripod-headstand-safely/"],
  lateral: ["BetterMe, les muscles de la planche latérale", "https://betterme.world/articles/side-plank-muscles-worked"],
  claquee: ["StrengthLog, la pompe claquée", "https://www.strengthlog.com/clap-push-up/"],
  coude: ["FitCraft, la planche sur les coudes", "https://getfitcraft.com/guides/elbow-lever"],
  pont: ["YogaUOnline, faut-il serrer les fesses en pont ?", "https://yogauonline.com/yoga-practice-tips-and-inspiration/yoga-anatomy-101-stop-relaxing-your-glutes-backbends"],
  skin: ["Caliverse, skin the cat", "https://www.caliverse.app/exercises/skin-the-cat-150"],
  lsit: ["BoxLife, les épaules en L-sit", "https://boxlifemagazine.com/l-sit-scapular-depression-pulling-secret/"],
  pistol: ["REP Fitness, le pistol squat", "https://repfitness.com/blogs/training/how-to-do-pistol-squats"],
  pistolPied: ["BarBend, le pistol squat", "https://barbend.com/pistol-squat/"],
  barre: ["Invictus, les pieds à la barre", "https://www.invictusfitness.com/blog/what-are-toes-to-bar"],
  barre2: ["BarBend, les pieds à la barre", "https://barbend.com/toes-to-bar/"],
  equerre: ["BarBend, la traction en équerre", "https://barbend.com/l-sit-pull-up"],
  tour: ["CrossFit, le tour de barre", "https://www.crossfit.com/essentials/the-pull-over"],
  kip: ["Wikipédia (en anglais), le kip-up", "https://en.wikipedia.org/wiki/Kip-up"],
  explosive: ["Gornation, la traction explosive", "https://www.gornation.com/blogs/calisthenics-exercises/explosive-pull-up"],
  claquer: ["Gornation, la traction claquée", "https://www.gornation.com/blogs/calisthenics-exercises/clap-pull-up"],
  muscleup: ["StrengthLog, le muscle-up", "https://www.strengthlog.com/bar-muscle-up/"],
  unemain: ["FitnessVolt, la pompe à une main", "https://fitnessvolt.com/one-arm-push-up/"],
  dragonflag: ["StrengthLog, le dragon flag", "https://www.strengthlog.com/dragon-flag/"],
  hspu: ["StrengthLog, la pompe en poirier", "https://www.strengthlog.com/handstand-push-up"],
  unbras: ["FitnessVolt, la traction à un bras", "https://fitnessvolt.com/one-arm-pull-up/"],
  essuie: ["StrengthLog, les essuie-glaces", "https://www.strengthlog.com/hanging-windshield-wiper/"],
  plies: ["Calisthenics World, la planche bras pliés", "https://calisthenicsworld.org/bent-arm-planche/"],
  planche: ["Calisteniapp, analyse de la planche", "https://calisteniapp.com/articles/in-depth-analysis-planche"],
  dragon: ["FitnessVolt, le dragon squat", "https://fitnessvolt.com/dragon-squat-guide/"],
  anneaux: ["Antranik, l'appui sur anneaux", "https://antranik.org/support-hold/"],
  back: ["FitnessVolt, le back lever", "https://fitnessvolt.com/back-lever-guide/"],
  press: ["Torokhtiy, la montée en poirier", "https://torokhtiy.com/blogs/guides/how-to-do-a-press-handstand"],
  press2: ["Die Ringe, les muscles de la montée en poirier", "https://dieringe.com/exercises/straddle-press-handstand"],
  drapeau: ["The Pole Physio, anatomie du drapeau", "https://www.thepolephysio.com/post/anatomy-of-an-iron-x-human-flag"],
  drapeau2: ["FitnessVolt, le drapeau", "https://fitnessvolt.com/calisthenics/human-flag/"],
  front: ["Calisteniapp, le front lever", "https://calisteniapp.com/articles/front-lever-calisthenics"],
  front2: ["Gornation, le front lever", "https://www.gornation.com/blogs/calisthenics-exercises/front-lever"],
  front1: ["Gornation, le front lever à un bras", "https://www.gornation.com/blogs/calisthenics-exercises/one-arm-front-lever"],
  unemainpoirier: ["Gornation, le poirier à une main", "https://www.gornation.com/blogs/calisthenics-exercises/one-arm-handstand"],
  croix: ["Calisthenics World, la croix de fer", "https://calisthenicsworld.org/iron-cross/"],
  hefesto: ["Calisteniapp, le hefesto", "https://calisteniapp.com/articles/hefesto-tutorial"],
  manna: ["Gymnastic Bodies, exercice pour la manna", "https://gymnasticbodies.com/exercises/manna-wall-slide"],
  victorian: ["Calisthenics World, le victorian", "https://calisthenicsworld.org/victorian/"],
  maltese: ["Calisthenics World, le maltese", "https://calisthenicsworld.org/maltese/"]
};

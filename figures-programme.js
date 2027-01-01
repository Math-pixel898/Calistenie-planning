/* =====================================================================
   FIGURES-PROGRAMME.JS — toutes les figures, étape par étape
   ---------------------------------------------------------------------
   C'est le fichier à modifier pour changer une figure, un objectif ou
   un conseil. Il ne touche RIEN à tes exercices ni à ta progression.

   Une figure :
     nom, niveau ("facile", "moyen", "dur", "tres-dur"), materiel, but,
     type ("equilibre" ou "force"), muscles (pour la force : "pousser",
     "tirer", "jambes", "abdos" ; sert à bien la placer dans la semaine),
     duree (temps habituel pour y arriver), echauffement, securite,
     dessin (facultatif : l'image de la carte, sinon celle de la fin),
     sources (d'où viennent les étapes), fiabilite, etapes

   Une étape :
     ...tenue(3, 20)           = 3 tenues de 20 secondes
     ...tenue(3, 10, "côté")   = 3 tenues de 10 secondes de chaque côté
     ...reps(5, "montées")     = 5 montées d'affilée
     niveauRequis([...])       = la première étape : « ai-je le niveau ? »
     illustration = le nom du dessin (voir figures-dessins.js)
     recherche    = ce que le bouton YouTube cherche

   Comment les niveaux sont choisis (en gros) :
     facile   = quelques semaines
     moyen    = quelques mois
     dur      = 6 mois à 2 ans
     très dur = plusieurs années
   ===================================================================== */

// Équilibre ou force : ça change le repos et la durée (voir semaine-figures.js)
const TYPES_FIGURES = {
  equilibre: { nom: "Équilibre", minutes: 20 }, // court, mais souvent
  force: { nom: "Force", minutes: 30 }          // il faut un jour de repos après
};

// Les muscles d'une figure de force, et les séances (catégories) qui fatiguent les mêmes
const MUSCLES_FIGURES = {
  pousser: { seances: ["pousser", "bras"] },
  tirer: { seances: ["dos", "bras"] },
  jambes: { seances: ["jambes"] },
  abdos: { seances: ["abdos"] }
};

const NIVEAUX_FIGURES = {
  "facile": { nom: "Facile", temps: "quelques semaines" },
  "moyen": { nom: "Moyen", temps: "quelques mois" },
  "dur": { nom: "Dur", temps: "6 mois à 2 ans" },
  "tres-dur": { nom: "Très dur", temps: "plusieurs années" }
};

// D'où viennent les étapes et les niveaux
const SOURCES_FIGURES = {
  og: ["Overcoming Gravity (tableau des niveaux du livre)", "https://www.calisthenics-101.co.uk/wp-content/uploads/2020/05/Overcoming-Gravity-2nd-Edition-Exercise-Charts.pdf"],
  barcross: ["Barcross, 30 figures classées", "https://www.barcross.one/fr/guides/liste-skills-calisthenics"],
  musculation: ["Musculation Maison, 20 figures", "https://musculationmaison.com/exercices/figures-de-calisthenics/"],
  world: ["Calisthenics World, liste des figures", "https://calisthenicsworld.org/calisthenics-skills-list"],
  craft: ["FitCraft, figures et temps d'apprentissage", "https://getfitcraft.com/guides/calisthenics-skills"],
  crow: ["FitCraft, guide de la grenouille", "https://getfitcraft.com/guides/crow-pose"],
  coude: ["FitCraft, guide de la planche sur les coudes", "https://getfitcraft.com/guides/elbow-lever"],
  dragonflag: ["FitCraft, guide du dragon flag", "https://getfitcraft.com/guides/dragon-flag"],
  appli: ["Calisteniapp, dans quel ordre apprendre", "https://calisteniapp.com/articles/order-calisthenics-tricks"],
  trepied: ["Biology Insights, trépied en sécurité", "https://biologyinsights.com/how-to-do-a-tripod-headstand-safely/"],
  pont: ["Hybrid Calisthenics, le pont", "https://www.hybridcalisthenics.com/bridges"],
  ecole: ["Fiche de gymnastique à l'école", "https://cpd-eps-premier-degre-rhone.enseigne.ac-lyon.fr/spip/IMG/pdf/cycle_3_-_activites_gymniques_-_novembre_2015-_.doc.pdf"],
  etoile: ["Hinge Health, planche étoile", "https://www.hingehealth.com/resources/articles/side-star-plank/"],
  claquee: ["NASM, pompe explosive", "https://www.nasm.org/resource-center/exercise-library/plyometric-push-up"],
  poirier: ["FitnessVolt, guide du poirier", "https://fitnessvolt.com/calisthenics/handstand/"],
  lsit: ["FitnessVolt, guide du L-sit", "https://fitnessvolt.com/l-sit-exercise-guide/"],
  vsit: ["Antranik, V-sit et manna", "https://antranik.org/?p=5820"],
  pistol: ["FitnessVolt, guide du pistol squat", "https://fitnessvolt.com/pistol-squat/"],
  crevette: ["GMB, squat crevette ou pistol", "https://gmb.io/shrimp-squats-vs-pistol-squats/"],
  tour: ["CrossFit, le tour de barre", "https://www.crossfit.com/essentials/the-pull-over"],
  avantbras: ["Yoga International, préparer l'équilibre sur les avant-bras", "https://yogainternational.com/article/view/prepare-for-forearm-balance/"],
  kip: ["GMB, le kip-up", "https://gmb.io/kip-up/"],
  marche: ["BoxRox, marcher sur les mains", "https://www.boxrox.com/how-to-rx-handstand-walks-the-5-step-progression-that-works/"],
  ringe: ["Die Ringe, liste des figures", "https://dieringe.com/blog/calisthenics-skills"],
  muscleup: ["FitnessVolt, guide du muscle-up", "https://fitnessvolt.com/bar-muscle-up/"],
  back: ["FitnessVolt, guide du back lever", "https://fitnessvolt.com/back-lever-guide/"],
  front: ["FitnessVolt, guide du front lever", "https://fitnessvolt.com/front-lever-guide/"],
  drapeau: ["FitnessVolt, guide du drapeau", "https://fitnessvolt.com/calisthenics/human-flag/"],
  unemain: ["FitnessVolt, pompe à une main", "https://fitnessvolt.com/one-arm-pushup-progression/"],
  hspu: ["FitnessVolt, pompe en poirier", "https://fitnessvolt.com/handstand-pushup-guide/"],
  press: ["Calisthenics World, montée en force", "https://calisthenicsworld.org/how-to-do-a-straddle-press-to-handstand/"],
  essuie: ["Caliverse, essuie-glaces", "https://www.caliverse.app/exercises/windshield-wipers-1508"],
  explosive: ["Gornation, traction explosive", "https://www.gornation.com/blogs/calisthenics-exercises/explosive-pull-up"],
  tractions: ["Variantes de tractions", "https://pullup-dip.com/pull-up-variations"],
  dragon: ["Setgraph, dragon squat étape par étape", "https://setgraph.app/articles/dragon-squat-the-ultimate-guide-to-mastering-this-advanced-single-leg-movement"],
  plies: ["Calisthenics World, planche bras pliés", "https://calisthenicsworld.org/bent-arm-planche/"],
  planche: ["FitnessVolt, guide de la planche", "https://fitnessvolt.com/calisthenics/planche/"],
  unbras: ["FitnessVolt, traction à un bras", "https://fitnessvolt.com/one-arm-pull-up/"],
  unemainpoirier: ["Prérequis du poirier à une main", "https://yuvaloz.vercel.app/blog/one-arm-handstand-prerequisites"],
  unemaingmb: ["GMB, poirier à une main", "https://gmb.io/oahs/"],
  croix: ["Calisthenics World, croix de fer", "https://calisthenicsworld.org/iron-cross/"],
  victorian: ["Calisthenics World, victorian", "https://calisthenicsworld.org/victorian/"],
  maltese: ["Calisthenics World, maltese", "https://calisthenicsworld.org/maltese/"],
  hefesto: ["Calisthenics World, hefesto", "https://calisthenicsworld.org/hefesto/"],
  front1: ["Gornation, front lever à un bras", "https://www.gornation.com/blogs/calisthenics-exercises/one-arm-front-lever"]
};

// À quel point les étapes sont sûres (affiché en bas de chaque figure)
const FIABILITE_FIGURES = {
  solide: "Les étapes et les objectifs viennent de guides de progression détaillés.",
  moyenne: "L'ordre des étapes vient de guides. Certains chiffres sont des repères ajoutés dans l'app.",
  faible: "Il existe très peu de guides écrits pour cette figure. L'ordre est logique, mais les chiffres sont des repères : fais-toi aider par un coach."
};

// Le rythme conseillé (sans compter l'échauffement, comme pour les séances)
const FREQUENCE_FIGURES = {
  equilibre: "3 à 4 fois par semaine, 20 minutes sans compter l'échauffement, quand tu es frais.",
  force: "2 à 3 fois par semaine, 30 minutes sans compter l'échauffement, au début de ta séance, avec un jour de repos entre deux."
};

PROGRAMME.figures = (() => {
  /* ----- Petites aides d'écriture ----- */
  const tenue = (series, objectif, cote) => ({ type: "temps", series, objectif, ...(cote ? { cote } : {}) });
  const reps = (objectif, mesure) => ({ type: "reps", series: 1, objectif, mesure });
  const niveauRequis = conditions => ({
    id: "niveau", nom: "Est-ce que j'ai le niveau ?", type: "niveau",
    resume: "Coche ce que tu sais déjà faire. Quand tout est coché, tu peux commencer la figure.", conditions
  });
  // Une condition : ce qu'il faut savoir faire, et quoi faire si on n'y arrive pas encore
  const c = (id, texte, sinon) => ({ id, texte, sinon });
  // Une condition qui est une autre figure de l'app (cochée toute seule quand elle est réussie)
  const fig = (figure, texte) => ({ id: "fig-" + figure, texte, figure });

  /* ----- Conditions qui reviennent souvent ----- */
  const poignets = c("poignets", "M'appuyer sur les mains sans douleur aux poignets", "Échauffe-les à chaque fois et avance doucement. Si ça fait mal, on attend.");
  const gainage = (s = 45) => c("gainage", `Tenir la planche (gainage) ${s} s`, "C'est dans ta séance Abdos.");
  const creuse = (s = 30) => c("creuse", `Tenir la position creuse (hollow body) ${s} s`, "Sur le dos, bas du dos collé au sol, bras et jambes tendus un peu en l'air. C'est dans ta séance Abdos.");
  const pompes = n => c("pompes", `Faire ${n} pompes propres d'affilée`, "C'est dans ta séance Pousser.");
  const tractions = n => c("tractions", `Faire ${n} tractions complètes, sans élan`, "Commence par les tractions négatives de ta séance Dos.");
  const suspendu = s => c("suspendu", `Rester suspendu à la barre ${s} s`, "C'est dans ta séance Dos à la barre.");
  const dips = n => c("dips", `Faire ${n} dips aux barres parallèles`, "Commence par les dips sur chaise, puis les barres parallèles d'un parc.");
  const piquees = n => c("piquees", `Faire ${n} pompes piquées`, "C'est dans ta séance Pousser.");
  const jambesBarre = n => c("jambes", `Faire ${n} relevés de genoux, suspendu à la barre`, "Monte les genoux lentement, sans balancer.");
  const sansDouleur = zone => c("douleur", `N'avoir aucune douleur ${zone}`, "Si ça fait mal, on attend. Si la douleur reste plus d'une semaine, demande à un médecin.");

  /* ----- Sécurité par famille ----- */
  const SOL = ["Sol plat et pas glissant, rien autour de toi.", "Échauffe tes poignets et tes épaules avant.", "Douleur vive : tu arrêtes."];
  const TETE_EN_BAS = ["Sol plat et pas glissant, rien autour de toi sur 2 mètres.", "Échauffe tes poignets, ta nuque et tes épaules avant.",
    "Vertige ou vue trouble : redescends tout de suite.", "Problème de santé (tension, cœur, yeux, nuque) : demande à un médecin avant de te mettre la tête en bas."];
  const BARRE = ["Vérifie que la barre est bien fixée, sèche, et qu'elle ne tourne pas.", "Un tapis ou de l'herbe dessous, et de la place devant et derrière.",
    "Échauffe tes épaules et tes coudes.", "Douleur à l'épaule ou au coude : tu arrêtes et tu reviens à l'étape d'avant."];
  const ANNEAUX = ["Vérifie les sangles et l'accroche avant chaque séance.", "Commence avec les anneaux bas, pieds au sol.",
    "Les bras tendus chargent beaucoup les coudes : augmente très lentement.", "Douleur à l'épaule ou au coude : tu arrêtes."];
  const JAMBES = ["Pieds nus ou chaussures plates, sol pas glissant.", "Le genou reste dans la direction des orteils.", "Douleur au genou ou pincement à la cheville : tu arrêtes."];
  const EXTREME = "Cette figure demande des années. Un coach qui te regarde, c'est vraiment conseillé.";

  return {

    /* =================================================================
       FACILE
       ================================================================= */
    grenouille: {
      nom: "La grenouille", niveau: "facile", type: "equilibre", materiel: "Sans matériel",
      but: "En équilibre sur les mains, genoux posés sur les coudes.",
      duree: "Souvent 1 à 4 semaines.", echauffement: "figures-sol",
      securite: [...SOL, "Mets un coussin devant ta tête : au début, on bascule souvent en avant."],
      fiabilite: "solide", sources: ["crow", "barcross", "og"],
      etapes: [
        niveauRequis([poignets, gainage(30), pompes(5),
          c("accroupi", "Rester accroupi 20 s, les mains à plat au sol", "Écarte un peu les pieds, et entraîne-toi en te tenant à un meuble.")]),
        { id: "pencher", nom: "Se pencher vers l'avant", ...tenue(3, 10), illustration: "f-grenouille-appui", recherche: "crow pose débutant étapes",
          resume: "Les pieds restent au sol : tes mains apprennent à porter ton poids.",
          comment: ["Accroupi, pose les mains à plat, à largeur d'épaules.", "Cale l'intérieur des genoux contre le haut des bras.", "Penche-toi jusqu'à sentir tes orteils devenir légers."],
          astuces: ["Écarte bien les doigts et appuie avec le bout.", "Regarde un peu devant tes mains, pas tes pieds."],
          erreurs: ["Sauter dans la position.", "Laisser les coudes partir sur les côtés."] },
        { id: "un-pied", nom: "Décoller un pied", ...tenue(3, 5, "pied"), illustration: "f-grenouille-un-pied", recherche: "crow pose one foot at a time",
          resume: "Un seul pied se lève, l'autre reste prêt à te rattraper.",
          comment: ["Penche-toi comme à l'étape d'avant.", "Lève un pied vers les fesses, tiens, puis repose.", "Change de pied."],
          astuces: ["C'est en te penchant que le pied se lève, pas en sautant.", "Souffle doucement."],
          erreurs: ["Reculer les épaules derrière les mains.", "Regarder ses pieds."] },
        { id: "deux-pieds", nom: "Décoller les deux pieds", ...tenue(3, 5), illustration: "f-grenouille", recherche: "frog stand tutorial",
          resume: "Le moment magique : plus rien ne touche sauf tes mains.",
          comment: ["Lève un pied, puis ramène l'autre à côté.", "Rapproche les talons des fesses.", "Redescends en douceur."],
          astuces: ["Si tu tombes en avant, appuie fort avec les doigts.", "Si tu tombes en arrière, penche-toi un peu plus."],
          erreurs: ["Retenir sa respiration.", "Poser les genoux trop bas sur les bras."] },
        { id: "tenir", nom: "Tenir 20 secondes", ...tenue(1, 20), illustration: "f-grenouille", recherche: "frog stand hold 30 seconds",
          resume: "La grenouille complète, calme et stable.",
          comment: ["Même position, avec le dos un peu rond.", "Allonge petit à petit : 8, 10, 15, puis 20 s."],
          astuces: ["Ça prépare très bien le poirier et la planche.", "Fixe un point au sol et n'en bouge plus."],
          erreurs: ["Insister quand les poignets fatiguent."] }
      ]
    },

    trepied: {
      nom: "Le trépied", niveau: "facile", type: "equilibre", materiel: "Sans matériel",
      but: "Debout sur la tête et les deux mains.",
      duree: "Souvent 2 à 6 semaines.", echauffement: "figures-sol",
      securite: [...TETE_EN_BAS, "Un tapis fin sous la tête (pas un oreiller mou).", "Ne tourne jamais la tête quand tu es dessus.", "Mal au cou : tu arrêtes tout de suite."],
      fiabilite: "moyenne", sources: ["trepied", "musculation", "world"],
      etapes: [
        niveauRequis([sansDouleur("à la nuque ni au dos"), gainage(45), poignets, creuse(15)]),
        { id: "base", nom: "Le triangle au sol", ...tenue(3, 20), illustration: "f-trepied-base", recherche: "tripod headstand débutant placement tête mains",
          resume: "La tête et les mains font un triangle. Les pieds restent au sol.",
          comment: ["À genoux, pose les mains, puis le haut du crâne devant elles.", "Tête et mains forment un triangle : tu dois voir tes mains.", "Tends les jambes et marche vers ton visage."],
          astuces: ["Pousse dans les mains : elles portent plus que la tête.", "Les coudes restent au-dessus des poignets."],
          erreurs: ["Poser le front au lieu du haut du crâne.", "Tout le poids sur la tête."] },
        { id: "genoux", nom: "Les genoux sur les bras", ...tenue(3, 10), illustration: "f-trepied-genoux", recherche: "tripod headstand knees on elbows",
          resume: "Les pieds quittent le sol, les genoux se posent sur les bras.",
          comment: ["Depuis le triangle, pose un genou sur un bras.", "Pose l'autre genou sur l'autre bras.", "Tiens, puis redescends un pied à la fois."],
          astuces: ["Serre le ventre avant de lever le pied.", "Épaules loin des oreilles."],
          erreurs: ["Lancer les jambes.", "Écarter les coudes."] },
        { id: "groupe", nom: "Groupé, sans appui", ...tenue(3, 10), illustration: "f-trepied-groupe", recherche: "tuck headstand",
          resume: "Les genoux quittent les bras, le dos devient droit.",
          comment: ["Depuis l'étape d'avant, décolle doucement les genoux.", "Monte les hanches au-dessus de la tête."],
          astuces: ["Va lentement : c'est le ventre qui fait le travail.", "Garde les talons près des fesses."],
          erreurs: ["Cambrer le dos.", "Se précipiter."] },
        { id: "mur", nom: "Tendre les jambes près d'un mur", ...tenue(3, 15), illustration: "f-trepied-monte", recherche: "headstand contre un mur débutant",
          resume: "Le mur est là seulement pour te rassurer.",
          comment: ["Place-toi à une main du mur, dos vers lui.", "Passe par la position groupée, puis tends les jambes.", "Replie les jambes pour redescendre."],
          astuces: ["Essaie de ne pas toucher le mur.", "Serre les fesses et les jambes."],
          erreurs: ["Donner un coup de pied pour monter.", "Rester quand le cou fatigue."] },
        { id: "tenir", nom: "Le trépied, 30 secondes", ...tenue(1, 30), illustration: "f-trepied", recherche: "tripod headstand hold",
          resume: "Sans mur, corps droit.",
          comment: ["Monte groupé, puis tends les jambes.", "Respire calmement.", "Redescends aussi lentement que tu es monté."],
          astuces: ["Si tu pars en arrière : menton vers la poitrine et arrondis le dos pour rouler."],
          erreurs: ["Tenir plus longtemps que ce que le cou accepte."] }
      ]
    },

    chandelle: {
      nom: "La chandelle", niveau: "facile", type: "equilibre", materiel: "Sans matériel",
      but: "Sur les épaules, les jambes droites vers le ciel.",
      duree: "Souvent 1 à 4 semaines.", echauffement: "abdos",
      securite: ["Sur un tapis.", "Le poids est sur les épaules, jamais sur la nuque.", "On ne tourne pas la tête pendant la figure.", "Problème de nuque, de tension ou aux yeux : demande d'abord à un médecin."],
      fiabilite: "moyenne", sources: ["ecole"],
      etapes: [
        niveauRequis([sansDouleur("à la nuque ni au dos"),
          c("jambes-sol", "Faire 8 relevés de jambes, allongé au sol", "C'est dans ta séance Abdos.")]),
        { id: "rouler", nom: "Rouler sur le dos", ...reps(10, "roulades dos d'affilée"), illustration: "f-roulade-dos", recherche: "roulé dos groupé gymnastique débutant",
          resume: "Comme une balle, du bassin aux épaules.",
          comment: ["Assis, attrape tes genoux, dos rond, menton rentré.", "Roule en arrière jusqu'aux épaules.", "Reviens assis."],
          astuces: ["Plus le dos est rond, plus c'est doux.", "On s'arrête aux épaules, pas au cou."],
          erreurs: ["Rouler sur la nuque.", "Lancer la tête."] },
        { id: "groupee", nom: "Chandelle groupée", ...tenue(3, 15), illustration: "f-chandelle-groupe", recherche: "chandelle gymnastique débutant mains dans le dos",
          resume: "Les mains tiennent le dos, les genoux restent pliés.",
          comment: ["Roule sur les épaules.", "Pose les mains dans le bas du dos, coudes au sol.", "Monte le bassin, genoux pliés."],
          astuces: ["Rapproche les coudes l'un de l'autre.", "Regarde ton nombril."],
          erreurs: ["Laisser les coudes s'écarter."] },
        { id: "mains", nom: "Jambes tendues, mains au dos", ...tenue(3, 20), illustration: "f-chandelle-mains", recherche: "shoulder stand hands on back",
          resume: "Les jambes se tendent vers le plafond.",
          comment: ["Depuis la position groupée, tends les jambes.", "Pousse les hanches vers l'avant pour être droit."],
          astuces: ["Serre les fesses, pointe les pieds."],
          erreurs: ["Garder les fesses en arrière."] },
        { id: "descente", nom: "Descendre les jambes lentement", ...reps(5, "descentes lentes"), illustration: "f-chandelle-descente", recherche: "candlestick gymnastics drill",
          resume: "Pour contrôler la chandelle, sans tomber.",
          comment: ["En chandelle, descends les jambes vers l'arrière en 3 secondes.", "Remonte sans élan."],
          astuces: ["Si c'est trop dur, plie un peu les genoux."],
          erreurs: ["Laisser tomber les jambes."] },
        { id: "tenir", nom: "Chandelle bras au sol, 30 secondes", ...tenue(1, 30), illustration: "f-chandelle", recherche: "candlestick hold gymnastics",
          resume: "Les mains quittent le dos : c'est le ventre qui tient.",
          comment: ["Monte en chandelle avec les mains au dos.", "Pose un bras au sol, puis l'autre."],
          astuces: ["Appuie fort les bras dans le sol.", "Corps serré, comme une bougie."],
          erreurs: ["Casser les hanches."] }
      ]
    },

    "etoile-laterale": {
      nom: "L'étoile", niveau: "facile", type: "force", muscles: ["abdos"], materiel: "Sans matériel",
      but: "Sur une main, le bras et la jambe du dessus en l'air.",
      duree: "Souvent 2 à 6 semaines.", echauffement: "figures-sol", securite: SOL,
      fiabilite: "moyenne", sources: ["etoile"],
      etapes: [
        niveauRequis([poignets, gainage(45)]),
        { id: "avant-bras", nom: "Planche latérale, 30 secondes", ...tenue(3, 30, "côté"), illustration: "planche-laterale", recherche: "gainage latéral bonne technique",
          resume: "La base : sur un avant-bras, le corps en ligne.",
          comment: ["Coude sous l'épaule, pieds l'un sur l'autre.", "Monte le bassin et tiens."],
          astuces: ["Pousse le sol pour ne pas t'affaisser dans l'épaule."],
          erreurs: ["Laisser tomber les hanches."] },
        { id: "bras-tendu", nom: "Sur une main", ...tenue(3, 20, "côté"), illustration: "f-laterale-tendu", recherche: "side plank straight arm",
          resume: "Le bras se tend : l'épaule travaille plus.",
          comment: ["Main sous l'épaule, bras tendu.", "Lève l'autre bras vers le plafond."],
          astuces: ["Serre les fesses et le ventre."],
          erreurs: ["Mettre la main trop loin de l'épaule."] },
        { id: "jambe", nom: "Lever la jambe", ...tenue(3, 10, "côté"), illustration: "f-etoile", recherche: "star side plank",
          resume: "La jambe du dessus décolle.",
          comment: ["En appui sur une main, lève la jambe du dessus.", "Garde les deux jambes tendues."],
          astuces: ["Pointe les deux bouts : main vers le ciel, talon loin.", "Commence avec une petite ouverture."],
          erreurs: ["Basculer le bassin en arrière."] },
        { id: "tenir", nom: "L'étoile, 30 secondes", ...tenue(1, 30, "côté"), illustration: "f-etoile", recherche: "star plank hold 30 seconds",
          resume: "L'étoile complète, des deux côtés.",
          comment: ["Même position, plus longtemps : 15, 20, puis 30 s."],
          astuces: ["Fixe un point devant toi."], erreurs: ["Ne travailler que son bon côté."] }
      ]
    },

    "pompe-claquee": {
      nom: "La pompe claquée", niveau: "facile", type: "force", muscles: ["pousser"], materiel: "Sans matériel",
      but: "Pousser si fort que tu tapes dans tes mains en l'air.",
      duree: "Souvent 2 à 6 semaines si tu fais déjà 20 pompes.", echauffement: "figures-sol",
      securite: [...SOL, "Atterris toujours les coudes un peu pliés."],
      fiabilite: "moyenne", sources: ["claquee", "appli"],
      etapes: [
        niveauRequis([poignets, pompes(20)]),
        { id: "haute", nom: "Explosive, mains surélevées", ...reps(8, "poussées où les mains décollent"), illustration: "f-claquee-haute", recherche: "incline plyo push up",
          resume: "Sur un support haut, c'est plus facile de décoller.",
          comment: ["Mains sur un banc ou une table bien stable.", "Descends normalement, puis pousse le plus vite possible.", "Les mains décollent un peu, puis reviennent."],
          astuces: ["Repose-toi 2 minutes entre les séries : il faut être frais."],
          erreurs: ["Atterrir bras tendus.", "Un support qui bouge."] },
        { id: "sol", nom: "Explosive, au sol", ...reps(5, "poussées où les mains décollent"), illustration: "f-pompe-saut", recherche: "explosive push up hands off floor",
          resume: "Pareil, au sol.",
          comment: ["Descends, puis explose vers le haut.", "Les mains quittent le sol un instant.", "Amortis en pliant les coudes."],
          astuces: ["Garde le corps dur comme une planche."],
          erreurs: ["Casser les hanches pour aller plus haut."] },
        { id: "une", nom: "La première pompe claquée", ...reps(1, "pompe claquée"), illustration: "f-claquee", recherche: "pompe claquée débutant",
          resume: "Un seul clap, bien propre.",
          comment: ["Même poussée, et tu tapes dans tes mains devant la poitrine.", "Remets vite les mains à largeur d'épaules."],
          astuces: ["Commence sur un tapis.", "Écarte un peu les pieds."],
          erreurs: ["Chercher le clap avant d'avoir la hauteur."] },
        { id: "cinq", nom: "5 pompes claquées d'affilée", ...reps(5, "pompes claquées d'affilée"), illustration: "f-claquee", recherche: "clapping push up",
          resume: "Enchaîner sans s'écraser.",
          comment: ["Chaque atterrissage prépare la poussée suivante."],
          astuces: ["Arrête la série dès que tu ralentis."], erreurs: ["Continuer avec le dos qui creuse."] }
      ]
    },

    "planche-coudes": {
      nom: "La planche sur les coudes", niveau: "facile", type: "equilibre", materiel: "Sans matériel",
      autreNom: "elbow lever",
      but: "Le corps à l'horizontale, en équilibre sur les coudes.",
      duree: "Souvent 2 à 5 mois. C'est surtout une question d'équilibre.", echauffement: "figures-sol",
      securite: [...SOL, "Attends 2 à 3 heures après un repas.", "Les coudes vont dans le ventre, à côté du nombril, jamais sur les côtes.", "Opération du ventre, hernie ou grossesse : on ne fait pas cette figure."],
      fiabilite: "solide", sources: ["coude", "musculation", "world"],
      etapes: [
        niveauRequis([poignets, gainage(30),
          c("serrees", "Faire 5 pompes avec les coudes serrés", "C'est dans ta séance Bras (pompes serrées)."),
          c("superman", "Tenir le superman 15 s", "C'est dans ta séance Dos.")]),
        { id: "pencher", nom: "Placer les coudes et se pencher", ...tenue(3, 20), illustration: "f-coudes-appui", recherche: "elbow lever placement coudes débutant",
          resume: "Trouver l'endroit où les coudes portent le corps.",
          comment: ["À genoux, mains au sol, doigts vers l'extérieur ou vers l'arrière.", "Cale les coudes dans le ventre, à côté du nombril.", "Allonge les jambes et penche-toi vers l'avant."],
          astuces: ["Serre le ventre avant de poser les coudes.", "Cherche l'orientation des mains la plus confortable."],
          erreurs: ["Coudes sur les côtes : ça fait mal.", "Coudes qui s'écartent."] },
        { id: "un-pied", nom: "Un pied en l'air", ...tenue(3, 8, "jambe"), illustration: "f-coudes-un-pied", recherche: "elbow lever one leg",
          resume: "Une jambe se lève, l'autre aide encore.",
          comment: ["Penche-toi, puis lève une jambe tendue.", "Garde la tête un peu en avant."],
          astuces: ["C'est en avançant les épaules que les pieds deviennent légers."],
          erreurs: ["Pousser avec le pied qui reste."] },
        { id: "groupe", nom: "Genoux pliés", ...tenue(3, 8), illustration: "f-coudes-groupe", recherche: "tuck elbow lever",
          resume: "Les deux pieds en l'air, avec les genoux pliés.",
          comment: ["Plie les genoux et avance les épaules jusqu'à décoller."],
          astuces: ["Mets un coussin devant le visage au début."],
          erreurs: ["Lever la tête trop haut."] },
        { id: "ecart", nom: "Jambes écartées", ...tenue(3, 8), illustration: "f-coudes-ecart", recherche: "straddle elbow lever",
          resume: "Jambes tendues et ouvertes : plus facile que serrées.",
          comment: ["Depuis la position genoux pliés, tends les jambes en les ouvrant."],
          astuces: ["Serre les fesses pour garder les jambes hautes."],
          erreurs: ["Laisser tomber les pieds."] },
        { id: "serre", nom: "Jambes serrées", ...tenue(3, 5), illustration: "f-coudes", recherche: "elbow lever full",
          resume: "Le corps droit d'un bout à l'autre.",
          comment: ["Depuis les jambes écartées, referme-les doucement."],
          astuces: ["Avance encore un peu les épaules : les jambes pèsent plus loin."],
          erreurs: ["Creuser le dos."] },
        { id: "tenir", nom: "Tenir 20 secondes", ...tenue(1, 20), illustration: "f-coudes", recherche: "elbow lever hold 20 seconds",
          resume: "La planche sur les coudes, stable.",
          comment: ["Même position, plus longtemps."], astuces: ["Respire par petites gorgées d'air."], erreurs: ["Insister si le ventre fait mal."] }
      ]
    },

    pont: {
      nom: "Le pont", niveau: "facile", type: "equilibre", materiel: "Sans matériel", dessin: "f-pont-tendu",
      but: "Sur les mains et les pieds, le ventre vers le ciel.",
      duree: "Souvent 1 à 3 mois, selon ta souplesse.", echauffement: "dos-maison",
      securite: ["Sol pas glissant, pieds nus.", "On ouvre surtout les épaules et la poitrine : le bas du dos ne doit pas pincer.", "Pincement dans le bas du dos : tu redescends.", "Problème de dos : demande d'abord à un médecin."],
      fiabilite: "moyenne", sources: ["pont", "ringe"],
      etapes: [
        niveauRequis([sansDouleur("au dos"), poignets,
          c("fessier", "Faire 15 ponts fessiers", "C'est dans ta séance Jambes.")]),
        { id: "fessier", nom: "Pont fessier tenu", ...tenue(3, 30), illustration: "pont-fessier", recherche: "pont fessier isométrique",
          resume: "Les fesses apprennent à pousser le bassin vers le haut.",
          comment: ["Sur le dos, pieds près des fesses.", "Monte le bassin et tiens en haut."],
          astuces: ["Serre les fesses, pas le bas du dos."], erreurs: ["Monter sur la pointe des pieds."] },
        { id: "table", nom: "La table", ...tenue(3, 30), illustration: "f-table", recherche: "reverse tabletop hold",
          resume: "Les épaules s'ouvrent vers l'arrière.",
          comment: ["Assis, mains derrière toi, pieds à plat.", "Monte le bassin jusqu'à être plat comme une table."],
          astuces: ["Ouvre la poitrine vers le plafond."], erreurs: ["Laisser pendre la tête si ça gêne la nuque."] },
        { id: "tete", nom: "Pont avec la tête au sol", ...tenue(3, 10), illustration: "f-pont-tete", recherche: "head bridge débutant pont gymnastique",
          resume: "Les mains près des oreilles, le haut du crâne touche à peine.",
          comment: ["Allongé, pose les mains près des oreilles, doigts vers les épaules.", "Pousse avec les pieds et les mains.", "Pose le haut du crâne sans t'appuyer dessus."],
          astuces: ["Les mains et les pieds portent presque tout."], erreurs: ["Mettre tout le poids sur la tête."] },
        { id: "complet", nom: "Le pont, bras tendus", ...tenue(3, 10), illustration: "f-pont", recherche: "pont gymnastique débutant bras tendus",
          resume: "La tête décolle, les bras se tendent.",
          comment: ["Depuis l'étape d'avant, pousse jusqu'à tendre les bras.", "Regarde entre tes mains."],
          astuces: ["Pousse la poitrine au-dessus des mains.", "Si les bras ne se tendent pas, mets les pieds sur une marche."],
          erreurs: ["Écarter les genoux et les pieds."] },
        { id: "tenir", nom: "Pont de 30 secondes", ...tenue(1, 30), illustration: "f-pont-tendu", recherche: "bridge hold straight legs",
          resume: "Un beau pont, jambes presque tendues.",
          comment: ["Tends un peu plus les jambes pour pousser la poitrine vers l'avant."],
          astuces: ["Respire calmement dans la poitrine."], erreurs: ["Forcer sur le bas du dos."] },
        { id: "mur", nom: "Descendre en pont le long d'un mur", ...reps(3, "descentes contrôlées"), illustration: "f-pont-mur", recherche: "wall walk bridge",
          resume: "Du debout jusqu'au pont, avec les mains sur le mur.",
          comment: ["Dos au mur, à un grand pas.", "Penche-toi en arrière et pose les mains sur le mur.", "Descends main après main, puis remonte ou allonge-toi."],
          astuces: ["La première fois, avec quelqu'un à côté.", "Ne descends pas plus bas que ce que tu peux remonter."],
          erreurs: ["Aller trop vite.", "Un sol qui glisse."] }
      ]
    },

    "skin-the-cat": {
      nom: "Le skin the cat", niveau: "facile", type: "force", muscles: ["tirer"], materiel: "Barre ou anneaux",
      but: "Suspendu, tourner en arrière entre ses bras, puis revenir.",
      duree: "Souvent 1 à 3 mois.", echauffement: "dos-barre",
      securite: [...BARRE, "Les épaules s'étirent beaucoup : va très lentement les premières semaines.", "Commence sur une barre basse, où tes pieds peuvent toucher le sol."],
      fiabilite: "moyenne", sources: ["og", "back", "world"],
      etapes: [
        niveauRequis([suspendu(30), jambesBarre(8), sansDouleur("aux épaules ni aux coudes")]),
        { id: "genoux", nom: "Genoux à la poitrine", ...reps(10, "relevés sans balancer"), illustration: "f-suspendu-genoux", recherche: "hanging knee raise technique",
          resume: "Le ventre apprend à monter les jambes.",
          comment: ["Suspendu, bras tendus.", "Monte les genoux à la poitrine, puis redescends lentement."],
          astuces: ["Serre la barre fort."], erreurs: ["Prendre de l'élan."] },
        { id: "inverse", nom: "Groupé, la tête en bas", ...tenue(3, 10), illustration: "f-inverse-groupe", recherche: "tuck inverted hang bar",
          resume: "Ton corps s'habitue à être à l'envers.",
          comment: ["Monte les genoux, puis passe les pieds sous la barre.", "Reste groupé, le dos vers le sol."],
          astuces: ["Sur une barre basse, pousse un peu avec les pieds pour démarrer."], erreurs: ["Plier les bras.", "Lâcher une main."] },
        { id: "etirement", nom: "L'étirement, pieds posés", ...tenue(3, 10), illustration: "f-german-appui", recherche: "german hang progression feet on floor",
          resume: "Les pieds portent une partie du poids pendant que les épaules s'ouvrent.",
          comment: ["Passe de l'autre côté et pose les pieds sur le sol ou un support.", "Laisse les épaules s'étirer sans forcer."],
          astuces: ["Paumes vers toi ou anneaux : plus doux pour les coudes."], erreurs: ["Tomber d'un coup dans l'étirement."] },
        { id: "groupe", nom: "Le tour complet, groupé", ...reps(3, "allers-retours"), illustration: "f-skin", recherche: "skin the cat tutorial",
          resume: "Aller derrière, puis revenir.",
          comment: ["Passe groupé entre tes bras.", "Descends derrière aussi loin que c'est confortable.", "Remonte le bassin pour revenir."],
          astuces: ["Plus tu es serré en boule, plus c'est facile."], erreurs: ["Descendre plus loin que ce que tu peux remonter."] },
        { id: "german", nom: "Suspension arrière", ...tenue(3, 20), illustration: "f-german", recherche: "german hang",
          resume: "Le « german hang » : les bras derrière le dos.",
          comment: ["Derrière la barre, laisse descendre les pieds.", "Garde les bras tendus et les épaules actives."],
          astuces: ["Monte de 5 secondes par semaine, pas plus."], erreurs: ["Rester avec une douleur à l'épaule."] },
        { id: "tendu", nom: "Skin the cat, jambes tendues", ...reps(5, "allers-retours"), illustration: "f-skin-tendu", recherche: "skin the cat pike",
          resume: "La version propre, sans élan.",
          comment: ["Même mouvement, avec les jambes presque tendues."], astuces: ["C'est la meilleure préparation au back lever."], erreurs: ["Aller vite pour s'aider."] }
      ]
    },

    /* =================================================================
       MOYEN
       ================================================================= */
    poirier: {
      nom: "Le poirier", niveau: "moyen", type: "equilibre", materiel: "Sans matériel", autreNom: "handstand",
      but: "Tenir en équilibre sur les mains, sans mur.",
      duree: "Compte plusieurs mois : souvent entre 3 mois et 1 an. Chacun son rythme.",
      frequence: "3 à 4 fois par semaine, 20 minutes sans compter l'échauffement, quand tu es frais (pas juste après des pompes).",
      echauffement: "poirier",
      securite: [
        "Sol plat et non glissant, rien autour de toi sur 2 mètres (meubles, vitres).",
        "Échauffe toujours tes poignets et tes épaules avant.",
        "Apprends la sortie de secours avant de quitter le mur.",
        "Douleur vive au poignet, au coude, à l'épaule ou à la nuque : on arrête.",
        "La tête qui chauffe un peu, c'est normal. Vertige ou vue trouble : redescends tout de suite.",
        "Si tu as un problème de santé (tension, cœur, yeux, nuque…), demande à un médecin avant de te mettre la tête en bas.",
        "Au début, avoir quelqu'un à côté, c'est mieux."
      ],
      fiabilite: "moyenne", sources: ["poirier", "og", "musculation"],
      etapes: [
        niveauRequis([poignets, gainage(45), creuse(30), piquees(5)]),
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
            "Monte au mur comme dans « Monter au mur », jusqu'à avoir le ventre presque contre le mur.",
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
          illustration: "f-sortie", recherche: "handstand bail out pirouette débutant",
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
            "Si tu pars trop loin : sortie de secours, en roue."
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
            "Place-toi comme pour lancer les jambes, ou dans un grand espace libre si ta sortie de secours est solide.",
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
            "Même montée que pour les premiers équilibres.",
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
    },

    "l-sit": {
      nom: "Le L-sit", niveau: "moyen", type: "force", muscles: ["abdos"], materiel: "Sans matériel (ou 2 supports)",
      autreNom: "l'équerre",
      but: "Assis en l'air, jambes tendues devant toi.",
      duree: "2 à 6 semaines genoux pliés, 2 à 6 mois jambes tendues.", echauffement: "figures-sol",
      securite: [...SOL, "Si tu utilises deux chaises : lourdes, stables, et qui ne glissent pas."],
      fiabilite: "solide", sources: ["lsit", "craft", "og"],
      etapes: [
        niveauRequis([poignets, creuse(20),
          c("dips-chaise", "Faire 8 dips sur chaise", "C'est dans ta séance Bras.")]),
        { id: "appui", nom: "L'appui bras tendus", ...tenue(3, 30), illustration: "f-appui", recherche: "support hold parallel bars",
          resume: "Entre deux supports, les bras portent tout le corps.",
          comment: ["Mains sur deux supports solides, à la même hauteur.", "Bras tendus, pousse les épaules vers le bas."],
          astuces: ["Imagine que tu veux grandir."], erreurs: ["Épaules près des oreilles."] },
        { id: "groupe", nom: "Genoux pliés", ...tenue(3, 20), illustration: "f-l-groupe", recherche: "tuck l-sit",
          resume: "Les pieds décollent, les genoux restent contre toi.",
          comment: ["En appui, monte les genoux à la hauteur des hanches.", "Dos droit, poitrine sortie."],
          astuces: ["Des livres ou des poignées sous les mains donnent plus de place."], erreurs: ["Arrondir le dos."] },
        { id: "une-jambe", nom: "Une jambe tendue", ...tenue(3, 10, "jambe"), illustration: "f-l-une-jambe", recherche: "one leg l-sit",
          resume: "Une jambe se tend, l'autre aide encore.",
          comment: ["Depuis les genoux pliés, tends une jambe devant.", "Change de jambe à chaque tenue."],
          astuces: ["Serre fort la cuisse de la jambe tendue."], erreurs: ["Laisser descendre le pied."] },
        { id: "tendu", nom: "Le L-sit", ...tenue(3, 10), illustration: "f-l-sit", recherche: "l-sit tutorial",
          resume: "Les deux jambes tendues, à l'horizontale.",
          comment: ["Tends les deux jambes devant toi, pieds pointés."],
          astuces: ["Une crampe à la cuisse, c'est courant : secoue la jambe et recommence."], erreurs: ["Plier les genoux sans s'en rendre compte."] },
        { id: "tenir", nom: "L-sit de 30 secondes", ...tenue(1, 30), illustration: "f-l-sit", recherche: "l-sit 30 seconds",
          resume: "Le L-sit solide, qui ouvre la porte aux figures dures.",
          comment: ["Allonge petit à petit : 12, 15, 20, 25, puis 30 s."], astuces: ["Essaie aussi au sol, sans support."], erreurs: ["Monter les épaules quand ça devient dur."] }
      ]
    },

    "pistol-squat": {
      nom: "Le pistol squat", niveau: "moyen", type: "force", muscles: ["jambes"], materiel: "Sans matériel",
      but: "Un squat complet sur une seule jambe.",
      duree: "Souvent 2 à 6 mois.", echauffement: "jambes", securite: JAMBES,
      fiabilite: "solide", sources: ["pistol", "craft", "barcross"],
      etapes: [
        niveauRequis([
          c("squats", "Faire 20 squats profonds, talons au sol", "C'est dans ta séance Jambes."),
          c("bulgare", "Faire 8 fentes bulgares par jambe", "Pied arrière sur une chaise, descends droit."),
          c("cheville", "Toucher un mur avec le genou, le pied à 10 cm du mur, talon au sol", "Étire tes mollets 1 minute par jour."),
          sansDouleur("aux genoux")]),
        { id: "assiste", nom: "Avec un support", ...reps(5, "par jambe"), illustration: "squat-une-jambe-assiste", recherche: "assisted pistol squat",
          resume: "La main aide un peu, la jambe fait le travail.",
          comment: ["Tiens un meuble solide ou un encadrement de porte.", "Descends sur une jambe, l'autre tendue devant.", "Remonte en t'aidant le moins possible."],
          astuces: ["Chaque semaine, tiens-toi avec moins de doigts."], erreurs: ["Tirer fort avec le bras."] },
        { id: "boite", nom: "S'asseoir sur une chaise", ...reps(5, "par jambe"), illustration: "f-pistol-boite", recherche: "box pistol squat",
          resume: "Le support arrête la descente à la hauteur du genou.",
          comment: ["Debout sur une jambe devant une chaise.", "Assieds-toi lentement, sans te laisser tomber.", "Relève-toi sur la même jambe."],
          astuces: ["Les bras devant t'aident à garder l'équilibre."], erreurs: ["Tomber sur la chaise.", "Genou qui rentre."] },
        { id: "basse", nom: "S'asseoir plus bas", ...reps(5, "par jambe"), illustration: "f-pistol-basse", recherche: "low box pistol squat",
          resume: "Une marche ou un gros coussin, à mi-tibia.",
          comment: ["Même mouvement, avec un support beaucoup plus bas."], astuces: ["Penche le buste vers l'avant en descendant."], erreurs: ["Décoller le talon."] },
        { id: "complet", nom: "Le premier pistol squat", ...reps(1, "par jambe"), illustration: "f-pistol", recherche: "pistol squat tutorial",
          resume: "Jusqu'en bas, sans support.",
          comment: ["Descends lentement, la jambe libre tendue devant.", "Pousse dans tout le pied pour remonter."],
          astuces: ["Une petite cale sous le talon aide si la cheville est raide."], erreurs: ["Rebondir en bas."] },
        { id: "cinq", nom: "5 pistols par jambe", ...reps(5, "par jambe"), illustration: "f-pistol", recherche: "pistol squat 5 reps",
          resume: "Des pistols propres et réguliers.",
          comment: ["Garde le même rythme à chaque répétition."], astuces: ["Commence toujours par ta jambe la plus faible."], erreurs: ["Négliger une jambe."] }
      ]
    },

    "squat-crevette": {
      nom: "Le squat crevette", niveau: "moyen", type: "force", muscles: ["jambes"], materiel: "Sans matériel",
      autreNom: "shrimp squat",
      but: "Un squat sur une jambe en tenant l'autre pied derrière.",
      duree: "Souvent 2 à 6 mois.", echauffement: "jambes", securite: [...JAMBES, "Un coussin sous le genou arrière."],
      fiabilite: "moyenne", sources: ["crevette", "barcross"],
      etapes: [
        niveauRequis([
          c("squats", "Faire 20 squats profonds, talons au sol", "C'est dans ta séance Jambes."),
          c("fentes", "Faire 10 fentes arrière par jambe", "C'est dans ta séance Jambes."), sansDouleur("aux genoux")]),
        { id: "assiste", nom: "Avec un support", ...reps(5, "par jambe"), illustration: "f-shrimp-assiste", recherche: "assisted shrimp squat",
          resume: "Les mains sur un support, le genou arrière descend.",
          comment: ["Tiens un support devant toi.", "Plie une jambe derrière et descends le genou vers le sol."],
          astuces: ["Penche un peu le buste vers l'avant."], erreurs: ["Poser le pied arrière pour pousser."] },
        { id: "coussin", nom: "Genou sur un coussin", ...reps(5, "par jambe"), illustration: "f-shrimp-coussin", recherche: "beginner shrimp squat",
          resume: "Sans support, mais avec moins de descente.",
          comment: ["Empile un ou deux coussins derrière toi.", "Descends jusqu'à les toucher avec le genou, puis remonte."],
          astuces: ["Les bras devant pour l'équilibre.", "Enlève un coussin quand ça devient facile."], erreurs: ["Se laisser tomber sur le coussin."] },
        { id: "sol", nom: "Genou jusqu'au sol, bras devant", ...reps(5, "par jambe"), illustration: "f-shrimp-coussin", recherche: "shrimp squat progression free leg",
          resume: "Toute la descente, le pied arrière libre.",
          comment: ["Le genou touche le sol en douceur, le pied arrière ne touche pas."], astuces: ["Ralentis les derniers centimètres."], erreurs: ["Arrondir le dos."] },
        { id: "complet", nom: "Le squat crevette", ...reps(5, "par jambe"), illustration: "f-shrimp", recherche: "shrimp squat tutorial",
          resume: "Une main tient le pied derrière toi.",
          comment: ["Attrape ta cheville derrière toi, comme pour t'étirer la cuisse.", "Descends jusqu'à frôler le sol avec le genou, puis remonte."],
          astuces: ["L'autre bras devant toi fait contrepoids."], erreurs: ["Tirer le pied trop fort."] }
      ]
    },

    "equilibre-avant-bras": {
      nom: "L'équilibre sur les avant-bras", niveau: "moyen", type: "equilibre", materiel: "Sans matériel",
      but: "Comme un poirier, mais sur les avant-bras.",
      duree: "Souvent 2 à 6 mois.", echauffement: "figures-sol", securite: TETE_EN_BAS,
      fiabilite: "moyenne", sources: ["avantbras"],
      etapes: [
        niveauRequis([sansDouleur("aux épaules ni à la nuque"), gainage(60),
          c("coudes", "Poser les avant-bras au sol, coudes à largeur d'épaules, sans gêne", "Étire tes épaules contre un mur, tous les jours.")]),
        { id: "dauphin", nom: "Le dauphin", ...tenue(3, 30), illustration: "f-dauphin", recherche: "dolphin pose yoga",
          resume: "Les avant-bras au sol, les fesses hautes.",
          comment: ["Avant-bras au sol, parallèles.", "Monte les fesses, pousse le sol avec les avant-bras.", "La tête ne touche pas."],
          astuces: ["Essaie d'arriver à 1 minute, petit à petit."], erreurs: ["Coudes qui s'écartent."] },
        { id: "mur", nom: "Contre le mur", ...tenue(3, 20), illustration: "f-avantbras-mur", recherche: "forearm stand wall beginner",
          resume: "Les talons posés contre le mur.",
          comment: ["Mains à une dizaine de centimètres du mur.", "Lance une jambe, l'autre suit, les talons se posent.", "Pousse le sol pour décoller la tête."],
          astuces: ["Regarde entre tes mains."], erreurs: ["S'écrouler dans les épaules.", "Lancer trop fort."] },
        { id: "decolle", nom: "Décoller un pied, puis l'autre", ...reps(5, "décollages de 3 secondes par jambe"), illustration: "f-avantbras-decolle", recherche: "forearm stand switches wall drill",
          resume: "Tu cherches l'équilibre, le mur reste tout près.",
          comment: ["Un pied quitte le mur et monte à la verticale.", "Rapproche l'autre, tiens, puis repose."],
          astuces: ["Ce sont les mains et les avant-bras qui corrigent."], erreurs: ["Pousser dans le mur avec le pied."] },
        { id: "libre", nom: "Sans le mur", ...tenue(3, 5), illustration: "f-avantbras", recherche: "forearm stand balance tutorial",
          resume: "Tes premières secondes d'équilibre.",
          comment: ["Dans un endroit dégagé, monte doucement une jambe après l'autre."],
          astuces: ["Si tu bascules, tourne sur le côté et pose les pieds."], erreurs: ["Se cambrer de plus en plus."] },
        { id: "tenir", nom: "Tenir 30 secondes", ...tenue(1, 30), illustration: "f-avantbras", recherche: "forearm stand 30 seconds",
          resume: "Stable et droit.", comment: ["Serre les jambes et les fesses, respire."], astuces: ["Filme-toi de côté."], erreurs: ["Oublier d'échauffer les épaules."] }
      ]
    },

    "pieds-a-la-barre": {
      nom: "Les pieds à la barre", niveau: "moyen", type: "force", muscles: ["abdos"], materiel: "Barre de traction",
      autreNom: "toes to bar",
      but: "Suspendu, toucher la barre avec les pieds.",
      duree: "Souvent 1 à 4 mois.", echauffement: "dos-barre", securite: BARRE,
      fiabilite: "moyenne", sources: ["ringe", "barcross"],
      etapes: [
        niveauRequis([suspendu(30), creuse(20)]),
        { id: "genoux", nom: "Genoux à la poitrine", ...reps(10, "relevés sans balancer"), illustration: "f-suspendu-genoux", recherche: "relevé de genoux suspendu",
          resume: "La base, sans élan.", comment: ["Monte les genoux à la poitrine.", "Redescends en 2 secondes."], astuces: ["Serre les jambes l'une contre l'autre."], erreurs: ["Se balancer."] },
        { id: "coudes", nom: "Genoux aux coudes", ...reps(8, "relevés"), illustration: "f-genoux-coudes", recherche: "knees to elbows strict",
          resume: "Le bassin se retourne : c'est là que les abdos travaillent vraiment.",
          comment: ["Monte les genoux jusqu'aux coudes en enroulant le bassin."], astuces: ["Pousse la barre vers le bas avec les bras tendus."], erreurs: ["S'arrêter dès que les cuisses sont à plat."] },
        { id: "equerre", nom: "Jambes tendues à l'horizontale", ...tenue(3, 10), illustration: "f-equerre-suspendue", recherche: "hanging l-sit",
          resume: "L'équerre suspendue.", comment: ["Suspendu, lève les jambes tendues devant toi et tiens."], astuces: ["Si c'est trop dur, tends une jambe à la fois."], erreurs: ["Plier les genoux."] },
        { id: "un", nom: "Toucher la barre une fois", ...reps(1, "montée sans élan"), illustration: "f-pieds-barre", recherche: "strict toes to bar",
          resume: "Jambes presque tendues jusqu'à la barre.", comment: ["Monte les jambes et enroule le bassin jusqu'à toucher."], astuces: ["Plie un peu les genoux au début."], erreurs: ["Jeter la tête en arrière."] },
        { id: "cinq", nom: "5 pieds à la barre", ...reps(5, "montées sans élan"), illustration: "f-pieds-barre", recherche: "strict toes to bar 5 reps",
          resume: "Propre, lent, sans balancer.", comment: ["Redescends en 3 secondes à chaque fois."], astuces: ["C'est la clé pour les essuie-glaces et le front lever."], erreurs: ["Lâcher la descente."] }
      ]
    },

    "traction-equerre": {
      nom: "La traction en équerre", niveau: "moyen", type: "force", muscles: ["tirer", "abdos"], materiel: "Barre de traction",
      autreNom: "L-sit pull-up",
      but: "Des tractions avec les jambes tendues devant.",
      duree: "Souvent 2 à 6 mois.", echauffement: "dos-barre", securite: BARRE,
      fiabilite: "moyenne", sources: ["og", "tractions"],
      etapes: [
        niveauRequis([tractions(5), jambesBarre(8)]),
        { id: "tenue", nom: "Équerre suspendue, genoux pliés", ...tenue(3, 15), illustration: "f-equerre-groupe", recherche: "hanging tuck hold",
          resume: "Les cuisses à l'horizontale, sans bouger.", comment: ["Suspendu, cuisses à l'horizontale, genoux pliés.", "Tiens sans te balancer."], astuces: ["Serre le ventre."], erreurs: ["Se balancer."] },
        { id: "genoux", nom: "Tractions genoux pliés devant", ...reps(5, "tractions"), illustration: "f-traction-equerre-groupe", recherche: "tuck pull up",
          resume: "Les cuisses restent à l'horizontale.", comment: ["Garde la position et tire jusqu'au menton."], astuces: ["Penche-toi un tout petit peu en arrière."], erreurs: ["Laisser tomber les genoux."] },
        { id: "equerre", nom: "Équerre suspendue, jambes tendues", ...tenue(3, 10), illustration: "f-equerre-suspendue", recherche: "hanging l-sit hold",
          resume: "Les jambes se tendent.", comment: ["Jambes tendues à l'horizontale, pieds pointés."], astuces: ["Une jambe tendue, puis les deux."], erreurs: ["Arrondir les épaules."] },
        { id: "negative", nom: "Descentes lentes en équerre", ...reps(3, "descentes de 5 secondes"), illustration: "f-traction-equerre", recherche: "l-sit pull up negative",
          resume: "Seulement la descente.", comment: ["Monte avec un petit saut, lève les jambes, descends en 5 secondes."], astuces: ["Repose-toi bien entre les descentes."], erreurs: ["Tomber à la fin."] },
        { id: "complet", nom: "5 tractions en équerre", ...reps(5, "tractions"), illustration: "f-traction-equerre", recherche: "l-sit pull up tutorial",
          resume: "Les jambes ne bougent plus du tout.", comment: ["Du bas jusqu'au menton au-dessus de la barre."], astuces: ["Arrête quand les pieds descendent."], erreurs: ["S'aider des jambes."] }
      ]
    },

    "tour-de-barre": {
      nom: "Le tour de barre", niveau: "moyen", type: "force", muscles: ["tirer", "abdos"], materiel: "Barre de traction",
      autreNom: "pull-over",
      but: "De suspendu à assis au-dessus de la barre, en tournant.",
      duree: "Souvent 1 à 4 mois.", echauffement: "dos-barre",
      securite: [...BARRE, "Apprends d'abord sur une barre basse, avec un pied au sol.", "Ne lâche jamais les mains quand tu as la tête en bas."],
      fiabilite: "moyenne", sources: ["tour", "og", "musculation"],
      etapes: [
        niveauRequis([tractions(5), c("dips-chaise", "Faire 8 dips sur chaise", "C'est dans ta séance Bras."), jambesBarre(8)]),
        { id: "pause", nom: "Rester en haut de la traction", ...tenue(3, 5), illustration: "f-traction-tenue", recherche: "flexed arm hang",
          resume: "Les bras restent pliés : c'est le secret du tour.", comment: ["Monte en traction, menton à la hauteur de la barre.", "Tiens sans redescendre."], astuces: ["Serre les coudes."], erreurs: ["Tendre les bras trop tôt."] },
        { id: "jambes", nom: "En haut, lever les jambes", ...reps(3, "montées de jambes, bras pliés"), illustration: "f-traction-jambes", recherche: "pull over bar progression leg raise",
          resume: "Le bassin se rapproche de la barre.", comment: ["Reste en haut, bras pliés.", "Lève les jambes devant toi, puis redescends."], astuces: ["Cherche à amener le bassin vers la barre, pas les pieds."], erreurs: ["Redescendre en même temps que les jambes montent."] },
        { id: "barre-basse", nom: "Sur barre basse, avec un pied", ...reps(3, "tours"), illustration: "f-tour-barre-pied", recherche: "pull over low bar beginner",
          resume: "Un pied pousse au sol pour lancer le tour.", comment: ["Barre à hauteur de poitrine, bras pliés.", "Lance une jambe par-dessus la barre, l'autre suit.", "Le ventre se pose sur la barre, tu te redresses."],
          astuces: ["Regarde tes pieds passer.", "Garde la barre collée au bassin."], erreurs: ["Tendre les bras : le bassin s'éloigne et ça rate."] },
        { id: "un", nom: "Le premier tour complet", ...reps(1, "tour sans aide"), illustration: "f-tour-barre", recherche: "bar pullover tutorial",
          resume: "Depuis la suspension, sans toucher le sol.", comment: ["Tire, lève les jambes et amène le bassin à la barre.", "Laisse les jambes passer de l'autre côté, puis redresse-toi."], astuces: ["Une fois le bassin sur la barre, le plus dur est fait."], erreurs: ["Jeter la tête en arrière trop tôt."] },
        { id: "trois", nom: "3 tours propres", ...reps(3, "tours"), illustration: "f-tour-barre", recherche: "strict pullover bar",
          resume: "Sans élan, et avec une descente contrôlée.", comment: ["Redescends lentement par le même chemin, ou en avant, bras pliés."], astuces: ["Jambes serrées et tendues : c'est plus joli."], erreurs: ["Se laisser tomber à la descente."] }
      ]
    },

    "kip-up": {
      nom: "Le kip-up", niveau: "moyen", type: "force", muscles: ["abdos", "jambes"], materiel: "Sans matériel",
      autreNom: "le saut du ninja",
      but: "Allongé sur le dos, sauter directement debout.",
      duree: "Souvent 1 à 4 mois.", echauffement: "abdos",
      securite: ["Sur un tapis épais, de l'herbe ou un sol souple.", "Les mains poussent près des oreilles : le poids va sur les épaules, pas sur la nuque.", "Mal au cou ou au dos : tu arrêtes."],
      fiabilite: "faible", sources: ["kip"],
      etapes: [
        niveauRequis([sansDouleur("au dos ni à la nuque"), fig("pont", "Tenir le pont 10 s"), c("roulade", "Rouler sur le dos jusqu'aux épaules, 10 fois", "C'est la 2e étape de la chandelle.")]),
        { id: "rouler", nom: "Rouler, mains près des oreilles", ...reps(10, "roulades"), illustration: "f-kip-roule", recherche: "kip up rollback drill",
          resume: "Les genoux vers le visage, les mains prêtes à pousser.", comment: ["Allongé, lève les jambes et roule sur le haut du dos.", "Pose les mains à plat près des oreilles."], astuces: ["Les coudes pointent vers le plafond."], erreurs: ["Rouler jusque sur la nuque."] },
        { id: "fouet", nom: "Le coup de jambes, retour en pont", ...reps(8, "coups de jambes"), illustration: "f-kip-pont", recherche: "kip up drill bridge",
          resume: "Les jambes partent vers le haut et l'avant.", comment: ["Depuis la roulade, lance les jambes vers le haut, puis vers l'avant.", "Pousse avec les mains et atterris en pont, pieds au sol."], astuces: ["Le coup part des hanches, comme un fouet.", "Vise loin et haut, pas juste devant."], erreurs: ["Lancer les jambes droit vers le sol."] },
        { id: "accroupi", nom: "Atterrir accroupi", ...reps(1, "kip-up accroupi"), illustration: "f-kip", recherche: "kip up tutorial beginner",
          resume: "Les pieds se posent sous toi, très bas.", comment: ["Même coup de jambes, puis ramène vite les talons sous les fesses.", "Pousse fort avec les mains et jette la poitrine en avant."], astuces: ["Pars d'une petite pente : c'est plus facile."], erreurs: ["Garder les jambes tendues à l'atterrissage."] },
        { id: "cinq", nom: "5 kip-ups debout", ...reps(5, "kip-ups"), illustration: "f-kip", recherche: "kip up perfect form",
          resume: "Debout directement, et répété.", comment: ["Cherche à atterrir de plus en plus haut."], astuces: ["Travaille quand tu es frais."], erreurs: ["Enchaîner quand la technique se perd."] }
      ]
    },

    "demi-tour-barre": {
      nom: "Le 180 à la barre", niveau: "moyen", type: "force", muscles: ["tirer"], materiel: "Barre de traction",
      but: "Lâcher la barre, faire un demi-tour et la reprendre.",
      duree: "Souvent 1 à 4 mois. C'est souvent le premier tour de freestyle.", echauffement: "dos-barre",
      securite: [...BARRE, "Commence sur une barre basse, où tu peux reposer les pieds.", "Barre sèche obligatoire."],
      fiabilite: "faible", sources: ["appli", "explosive"],
      etapes: [
        niveauRequis([tractions(8), suspendu(30)]),
        { id: "haute", nom: "Traction rapide et haute", ...reps(5, "tractions, barre à la poitrine"), illustration: "f-traction-haute", recherche: "explosive chest to bar pull up",
          resume: "Il faut de la hauteur pour avoir le temps de tourner.", comment: ["Tire le plus vite possible, la barre vers la poitrine."], astuces: ["Peu de répétitions, beaucoup de repos."], erreurs: ["Donner des coups de jambes."] },
        { id: "barre-basse", nom: "Le demi-tour, pieds au sol", ...reps(10, "changements de mains"), illustration: "f-180-sol", recherche: "bar 180 tutorial calisthenics beginner",
          resume: "Sur une barre basse, tu apprends à changer les mains.", comment: ["Barre à hauteur de poitrine, un petit saut.", "Lâche, tourne-toi et reprends la barre dans l'autre sens."], astuces: ["Regarde l'endroit où tu veux remettre tes mains."], erreurs: ["Tourner sans regarder la barre."] },
        { id: "lacher", nom: "Lâcher en haut et reprendre", ...reps(5, "lâchers"), illustration: "f-traction-lacher", recherche: "plyo pull up release",
          resume: "Les deux mains quittent la barre un instant.", comment: ["Traction explosive, lâche tout en haut, reprends aussitôt."], astuces: ["Serre très fort en reprenant la barre."], erreurs: ["Reprendre la barre bras tendus : ça secoue les épaules."] },
        { id: "un", nom: "Le premier 180", ...reps(1, "demi-tour"), illustration: "f-180", recherche: "180 bar calisthenics freestyle tutorial",
          resume: "Tu lâches, tu tournes, tu reprends.", comment: ["Traction explosive, puis tourne la tête et les épaules.", "Reprends la barre des deux mains, coudes un peu pliés."], astuces: ["Choisis toujours le même sens au début."], erreurs: ["Commencer à tourner avant d'être en haut."] },
        { id: "trois", nom: "3 demi-tours d'affilée", ...reps(3, "demi-tours d'affilée"), illustration: "f-180", recherche: "180 bar freestyle combo",
          resume: "Aller, retour, aller.", comment: ["Reprends, stabilise-toi, repars."], astuces: ["Moins tu balances, plus c'est facile."], erreurs: ["Continuer avec les mains fatiguées."] }
      ]
    },

    "marche-mains": {
      nom: "Marcher sur les mains", niveau: "moyen", type: "equilibre", materiel: "Sans matériel",
      but: "Avancer en poirier, pas après pas.",
      duree: "Quelques semaines à quelques mois quand tu tiens déjà le poirier.", echauffement: "poirier", securite: TETE_EN_BAS,
      fiabilite: "moyenne", sources: ["marche"],
      etapes: [
        niveauRequis([c("face-mur", "Tenir le poirier face au mur 30 s", "C'est une étape du poirier."),
          c("sortie", "Savoir sortir du poirier en roue", "C'est « la sortie de secours » du poirier."), poignets]),
        { id: "touches", nom: "Toucher l'épaule, face au mur", ...reps(16, "touches d'affilée"), illustration: "f-touches", recherche: "handstand shoulder taps wall",
          resume: "Passer le poids d'une main à l'autre.", comment: ["En poirier face au mur, déplace ton poids sur une main.", "Touche ton épaule avec l'autre, repose, puis change."], astuces: ["Écarte un peu les jambes.", "Lentement, c'est mieux."], erreurs: ["Plier le bras qui porte."] },
        { id: "eloigner", nom: "S'éloigner du mur", ...reps(5, "pas de main"), illustration: "f-marche", recherche: "handstand walk away from wall",
          resume: "Tu quittes le mur en faisant de petits pas.", comment: ["Monte face au mur, décolle les pieds.", "Fais de petits pas de main vers l'avant."], astuces: ["Penche-toi un peu : c'est le déséquilibre qui fait avancer."], erreurs: ["Faire de grands pas."] },
        { id: "trois", nom: "Marcher 3 mètres", ...reps(3, "mètres d'affilée"), illustration: "f-marche", recherche: "handstand walk beginner",
          resume: "Sans mur.", comment: ["Lance-toi en poirier et pars tout de suite, sans attendre l'équilibre parfait."], astuces: ["Regarde un peu devant tes mains."], erreurs: ["Se cambrer pour avancer."] },
        { id: "sept", nom: "Marcher 7 mètres", ...reps(7, "mètres d'affilée"), illustration: "f-marche", recherche: "handstand walk 25 feet",
          resume: "La distance classique des compétitions (25 pieds, environ 7,6 m).", comment: ["Garde un rythme régulier, petits pas rapides."], astuces: ["Serre les jambes pour aller plus droit."], erreurs: ["Retenir sa respiration."] }
      ]
    },

    /* =================================================================
       DUR
       ================================================================= */
    "muscle-up": {
      nom: "Le muscle-up", niveau: "dur", type: "force", muscles: ["tirer", "pousser"], materiel: "Barre de traction",
      but: "Passer de sous la barre à au-dessus, d'un seul mouvement.",
      duree: "3 à 9 mois quand tu as déjà le niveau demandé.", echauffement: "dos-barre", securite: BARRE,
      fiabilite: "solide", sources: ["muscleup", "og", "craft"],
      etapes: [
        niveauRequis([tractions(10), dips(10), sansDouleur("aux coudes ni aux épaules")]),
        { id: "dips-barre", nom: "Dips sur la barre", ...reps(5, "dips"), illustration: "f-dips-barre", recherche: "straight bar dips",
          resume: "La deuxième moitié du mouvement.", comment: ["En appui au-dessus de la barre, bras tendus.", "Descends la poitrine vers la barre, puis repousse."], astuces: ["Les jambes un peu devant font contrepoids."], erreurs: ["S'effondrer sur la barre."] },
        { id: "poitrine", nom: "Tractions à la poitrine", ...reps(5, "tractions, barre à la poitrine"), illustration: "f-traction-haute", recherche: "chest to bar pull up strict",
          resume: "La première moitié : tirer beaucoup plus haut que le menton.", comment: ["Tire la barre vers le bas de la poitrine, sans élan."], astuces: ["Pense à tirer la barre vers le nombril."], erreurs: ["S'arrêter au menton."] },
        { id: "transition", nom: "Le passage, pieds au sol", ...reps(3, "passages propres"), illustration: "f-transition", recherche: "low bar muscle up transition",
          resume: "Sur une barre basse, tu apprends à passer les coudes.", comment: ["Barre à hauteur de poitrine, pieds au sol.", "Tire, puis bascule la poitrine par-dessus la barre.", "Les deux coudes passent ensemble."], astuces: ["Les pieds aident juste ce qu'il faut."], erreurs: ["Passer un coude avant l'autre."] },
        { id: "negative", nom: "La descente lente", ...reps(3, "descentes de 5 secondes"), illustration: "f-muscle-up-saut", recherche: "negative muscle up bar",
          resume: "Tu pars d'en haut et tu fais le chemin à l'envers.", comment: ["Monte au-dessus de la barre en sautant.", "Redescends le plus lentement possible, surtout au passage."], astuces: ["Garde la barre tout près du corps."], erreurs: ["Tomber au moment du passage."] },
        { id: "un", nom: "Le premier muscle-up", ...reps(1, "muscle-up"), illustration: "f-muscle-up", recherche: "first muscle up tutorial",
          resume: "Tout ensemble !", comment: ["Tire fort et haut, la barre vers le bas de la poitrine.", "Bascule la poitrine au-dessus, puis pousse."], astuces: ["Un petit balancement est normal pour le premier."], erreurs: ["Basculer trop tôt."] },
        { id: "trois", nom: "3 muscle-ups sans élan", ...reps(3, "muscle-ups"), illustration: "f-muscle-up", recherche: "strict muscle up",
          resume: "La version propre.", comment: ["Pars immobile, jambes serrées."], astuces: ["Au moins un jour de repos entre deux séances."], erreurs: ["Donner des coups de genoux."] }
      ]
    },

    "pompe-une-main": {
      nom: "La pompe à une main", niveau: "dur", type: "force", muscles: ["pousser"], materiel: "Sans matériel",
      but: "Une vraie pompe complète, avec un seul bras.",
      duree: "Souvent 3 à 12 mois.", echauffement: "figures-sol", securite: SOL,
      fiabilite: "moyenne", sources: ["unemain", "og", "craft"],
      etapes: [
        niveauRequis([pompes(25), c("archer", "Faire 5 pompes archer par côté", "C'est la suite des pompes écartées dans ta séance Pousser."), gainage(60)]),
        { id: "inclinee", nom: "Une main, sur un support haut", ...reps(8, "par bras"), illustration: "f-pum-inclinee", recherche: "incline one arm push up",
          resume: "Plus le support est haut, plus c'est facile.", comment: ["Main sous l'épaule, sur une table ou un banc stable.", "Pieds écartés, l'autre main dans le dos.", "Descends et remonte sans tourner les épaules."], astuces: ["Baisse le support dès que tu fais 8 répétitions propres."], erreurs: ["Tourner le bassin."] },
        { id: "assistee", nom: "L'autre main sur un objet", ...reps(5, "par bras"), illustration: "f-pum-assistee", recherche: "uneven push up basketball one arm progression",
          resume: "L'autre bras, tendu, aide le moins possible.", comment: ["Une main au sol, l'autre loin sur un livre épais.", "Descends vers la main au sol."], astuces: ["Chaque semaine, appuie moins avec l'autre main."], erreurs: ["Partager le poids moitié-moitié."] },
        { id: "negative", nom: "Descentes lentes", ...reps(5, "descentes de 5 secondes par bras"), illustration: "f-pum", recherche: "one arm push up negative",
          resume: "Tu descends sur un bras, tu remontes avec deux.", comment: ["Pieds bien écartés, une main sous la poitrine.", "Descends en 5 secondes, puis remonte avec les deux mains."], astuces: ["Serre tout le corps, même les jambes."], erreurs: ["Laisser le coude partir sur le côté."] },
        { id: "un", nom: "La première, pieds écartés", ...reps(1, "par bras"), illustration: "f-pum", recherche: "one arm push up tutorial",
          resume: "Une pompe complète.", comment: ["Pieds larges, l'autre main sur la cuisse ou dans le dos.", "Descends, puis repousse d'un bloc."], astuces: ["Regarde le sol un peu devant la main."], erreurs: ["Se pencher du côté du bras qui travaille."] },
        { id: "cinq", nom: "5 pompes, pieds plus serrés", ...reps(5, "par bras"), illustration: "f-pum", recherche: "strict one arm push up feet together",
          resume: "Rapproche les pieds petit à petit.", comment: ["Pieds à largeur d'épaules, épaules parallèles au sol."], astuces: ["Commence par ton bras le plus faible."], erreurs: ["Sacrifier la forme pour une répétition de plus."] }
      ]
    },

    "dragon-flag": {
      nom: "Le dragon flag", niveau: "dur", type: "force", muscles: ["abdos"], materiel: "Banc ou canapé lourd",
      but: "Le corps droit, soulevé d'un bloc sur les épaules. La figure de Bruce Lee.",
      duree: "Souvent 3 à 9 mois.", echauffement: "abdos",
      securite: ["Le banc ne doit ni bouger ni basculer : teste-le 10 secondes avant.", "Le poids est sur les omoplates, jamais sur la nuque.", "Le bas du dos se creuse : tu reviens à l'étape d'avant.", "Problème de dos ou de nuque : on ne fait pas cette figure."],
      fiabilite: "solide", sources: ["dragonflag", "barcross", "world"],
      etapes: [
        niveauRequis([creuse(30), c("jambes-lent", "Faire 10 relevés de jambes au sol, descente en 3 s", "C'est dans ta séance Abdos."),
          c("bassin", "Faire 10 relevés de bassin sans élan", "Sur le dos, genoux pliés, décolle le bassin lentement."), sansDouleur("au dos ni à la nuque")]),
        { id: "omoplates", nom: "Monter jusqu'aux omoplates", ...reps(8, "montées, descente en 3 secondes"), illustration: "f-df-epaules", recherche: "dragon flag progression beginner",
          resume: "Genoux pliés : tu apprends à décoller tout le dos.", comment: ["Allongé, attrape le banc derrière ta tête.", "Monte le bassin jusqu'à être sur les omoplates.", "Redescends en 3 secondes."], astuces: ["Tire fort avec les mains."], erreurs: ["Rouler sur la nuque."] },
        { id: "groupe", nom: "Groupé", ...reps(6, "descentes de 3 secondes"), illustration: "f-df-groupe", recherche: "tuck dragon flag",
          resume: "Le bassin ne touche plus le banc.", comment: ["Genoux contre la poitrine, descends le dos d'un bloc.", "Arrête juste avant de toucher."], astuces: ["Serre les fesses."], erreurs: ["Descendre vertèbre par vertèbre."] },
        { id: "ouvert", nom: "Hanches ouvertes, genoux pliés", ...reps(5, "descentes de 3 secondes"), illustration: "f-df-ouvert", recherche: "advanced tuck dragon flag",
          resume: "Le corps s'allonge.", comment: ["Des épaules aux genoux, une ligne droite.", "Seuls les genoux restent pliés."], astuces: ["Tu dois pouvoir t'arrêter 1 seconde n'importe où."], erreurs: ["Plier les hanches."] },
        { id: "une-jambe", nom: "Une jambe tendue", ...reps(4, "par jambe, descente de 4 secondes"), illustration: "f-df-une-jambe", recherche: "single leg dragon flag",
          resume: "Une jambe se tend, l'autre reste pliée.", comment: ["Descends lentement, puis change de jambe."], astuces: ["Garde les deux genoux côte à côte."], erreurs: ["Creuser le bas du dos."] },
        { id: "negative", nom: "Descentes complètes", ...reps(4, "descentes de 5 secondes"), illustration: "f-dragon-flag", recherche: "dragon flag negatives",
          resume: "Corps droit, seulement la descente.", comment: ["Monte groupé, tends-toi en haut, descends en 5 secondes."], astuces: ["Arrête la série quand tu ne contrôles plus la fin."], erreurs: ["Tomber dans les derniers centimètres."] },
        { id: "complet", nom: "5 dragon flags", ...reps(5, "dragon flags"), illustration: "f-dragon-flag", recherche: "dragon flag tutorial",
          resume: "Descendre et remonter, corps droit.", comment: ["Descends jusqu'à frôler le banc, puis remonte d'un bloc."], astuces: ["2 séances par semaine suffisent."], erreurs: ["Monter jusqu'à la verticale et se reposer en haut."] }
      ]
    },

    "pompe-poirier": {
      nom: "La pompe en poirier", niveau: "dur", type: "force", muscles: ["pousser"], materiel: "Un mur",
      autreNom: "handstand push-up",
      but: "Plier et tendre les bras, la tête en bas.",
      duree: "Souvent 6 mois à 2 ans.", echauffement: "poirier",
      securite: [...TETE_EN_BAS, "Un coussin fin sous la tête.", "Descends lentement : la tête ne doit que frôler le sol.", "Mal au cou : tu arrêtes."],
      fiabilite: "solide", sources: ["hspu", "og"],
      etapes: [
        niveauRequis([piquees(10), c("face-mur", "Tenir le poirier face au mur 30 s", "C'est une étape du poirier."), sansDouleur("à la nuque ni aux épaules")]),
        { id: "sureleve", nom: "Pompes piquées, pieds surélevés", ...reps(10, "pompes"), illustration: "pompes-piquees-surelevees", recherche: "elevated pike push up",
          resume: "Plus les pieds sont hauts, plus ça ressemble au poirier.", comment: ["Pieds sur une chaise, fesses hautes.", "Descends la tête un peu devant les mains."], astuces: ["Tête et mains forment un triangle."], erreurs: ["Écarter les coudes."] },
        { id: "une-jambe", nom: "Une jambe en l'air", ...reps(5, "par jambe"), illustration: "f-hspu-une-jambe", recherche: "one leg elevated pike push up",
          resume: "Un seul pied sur le support.", comment: ["Même mouvement, une jambe pointée vers le plafond."], astuces: ["Pousse jusqu'à tendre complètement les bras."], erreurs: ["Laisser descendre les fesses."] },
        { id: "negative", nom: "Descentes lentes au mur", ...reps(5, "descentes de 3 secondes"), illustration: "f-hspu-mur", recherche: "negative handstand push up wall",
          resume: "Seulement la descente, dos au mur.", comment: ["En poirier contre le mur, descends en 3 secondes.", "Pose la tête en douceur, puis sors."], astuces: ["Écarte bien les doigts et pousse dans la paume."], erreurs: ["Tomber sur la tête."] },
        { id: "un", nom: "La première, au mur", ...reps(1, "pompe"), illustration: "f-hspu-mur", recherche: "first strict handstand push up",
          resume: "Descendre et remonter.", comment: ["Descends lentement, puis pousse très fort, corps serré."], astuces: ["Empile deux livres sous la tête, puis enlève-les un par un."], erreurs: ["Se cambrer pour s'aider."] },
        { id: "trois", nom: "3 d'affilée, au mur", ...reps(3, "pompes"), illustration: "f-hspu-mur", recherche: "strict wall handstand push up",
          resume: "Tu as la force.", comment: ["Touche le mur le moins possible."], astuces: ["Repos long entre les séries : 2 à 3 minutes."], erreurs: ["Raccourcir le mouvement."] },
        { id: "libre", nom: "Sans le mur", ...reps(1, "pompe libre"), illustration: "f-hspu", recherche: "freestanding handstand push up",
          resume: "La force et l'équilibre en même temps.", comment: ["Il faut déjà tenir le poirier 30 secondes sans mur.", "Descends très lentement en gardant l'équilibre."], astuces: ["Penche un peu les épaules vers l'avant en descendant."], erreurs: ["Essayer sans savoir sortir du poirier."] }
      ]
    },

    "traction-claquee": {
      nom: "La traction claquée", niveau: "dur", type: "force", muscles: ["tirer"], materiel: "Barre de traction",
      but: "Lâcher la barre, taper dans ses mains et la reprendre.",
      duree: "Souvent 3 à 9 mois.", echauffement: "dos-barre", securite: [...BARRE, "Barre sèche obligatoire."],
      fiabilite: "moyenne", sources: ["og", "explosive"],
      etapes: [
        niveauRequis([tractions(12), sansDouleur("aux coudes ni aux épaules")]),
        { id: "haute", nom: "Tractions à la poitrine", ...reps(5, "tractions rapides"), illustration: "f-traction-haute", recherche: "explosive pull up training",
          resume: "Vite et haut.", comment: ["Accélère pendant toute la montée."], astuces: ["Repos de 2 à 3 minutes entre les séries."], erreurs: ["Ralentir en haut."] },
        { id: "lacher", nom: "Lâcher et reprendre", ...reps(5, "lâchers"), illustration: "f-traction-lacher", recherche: "plyometric pull up",
          resume: "Les mains quittent la barre un instant.", comment: ["Tout en haut, ouvre les mains, puis reprends tout de suite."], astuces: ["Commence avec un tout petit lâcher."], erreurs: ["Reprendre bras tendus."] },
        { id: "un", nom: "Le premier clap", ...reps(1, "traction claquée"), illustration: "f-traction-claquee", recherche: "clapping pull up tutorial",
          resume: "Un clap rapide, puis la barre.", comment: ["Claque juste au-dessus ou devant la barre.", "Reprends, coudes pliés."], astuces: ["Garde les mains près de la barre."], erreurs: ["Regarder ses mains au lieu de la barre."] },
        { id: "cinq", nom: "5 tractions claquées", ...reps(5, "tractions claquées"), illustration: "f-traction-claquee", recherche: "clapping pull ups",
          resume: "D'affilée.", comment: ["Amortis chaque reprise avant de repartir."], astuces: ["Arrête dès que la hauteur baisse."], erreurs: ["Continuer les mains moites."] }
      ]
    },

    "traction-machine": {
      nom: "La traction machine à écrire", niveau: "dur", type: "force", muscles: ["tirer"], materiel: "Barre de traction",
      autreNom: "typewriter pull-up",
      but: "Rester en haut et glisser d'une main à l'autre.",
      duree: "Souvent 3 à 9 mois.", echauffement: "dos-barre", securite: BARRE,
      fiabilite: "moyenne", sources: ["tractions", "ringe"],
      etapes: [
        niveauRequis([tractions(10), sansDouleur("aux coudes")]),
        { id: "menton", nom: "Tenir en haut, mains larges", ...tenue(3, 10), illustration: "f-menton", recherche: "wide grip flexed arm hang",
          resume: "Menton au-dessus de la barre.", comment: ["Mains plus larges que les épaules, monte et tiens."], astuces: ["Serre les omoplates."], erreurs: ["Poser le menton sur la barre."] },
        { id: "archer", nom: "Tractions archer", ...reps(5, "par côté"), illustration: "f-traction-archer", recherche: "archer pull up",
          resume: "On tire vers une main, l'autre bras se tend.", comment: ["Monte vers la main droite, redescends, puis vers la gauche."], astuces: ["La main du bras tendu peut juste s'appuyer sur la barre."], erreurs: ["Tirer avec les deux bras pareil."] },
        { id: "un", nom: "Un aller-retour", ...reps(1, "aller-retour"), illustration: "f-typewriter", recherche: "typewriter pull up tutorial",
          resume: "Le menton ne redescend pas entre les deux.", comment: ["Monte vers une main.", "Glisse à l'horizontale vers l'autre main, puis reviens."], astuces: ["Va lentement, comme une machine à écrire."], erreurs: ["Descendre au milieu."] },
        { id: "cinq", nom: "5 allers-retours", ...reps(5, "allers-retours"), illustration: "f-typewriter", recherche: "typewriter pull ups",
          resume: "Une excellente préparation à la traction à un bras.", comment: ["Toujours le menton au-dessus de la barre."], astuces: ["3 à 6 répétitions par série suffisent."], erreurs: ["Se balancer."] }
      ]
    },

    "essuie-glaces": {
      nom: "Les essuie-glaces", niveau: "dur", type: "force", muscles: ["abdos"], materiel: "Barre de traction",
      autreNom: "windshield wipers",
      but: "Suspendu, balayer avec les jambes de gauche à droite.",
      duree: "Souvent 3 à 9 mois.", echauffement: "dos-barre", securite: [...BARRE, "Mouvement lent : aucun élan dans le bas du dos."],
      fiabilite: "moyenne", sources: ["essuie"],
      etapes: [
        niveauRequis([fig("pieds-a-la-barre", "Faire 5 pieds à la barre sans élan"), suspendu(45), sansDouleur("au dos")]),
        { id: "tenir", nom: "Rester jambes en haut", ...tenue(3, 10), illustration: "f-pieds-barre-tenu", recherche: "hanging pike hold toes to bar",
          resume: "Le buste presque à plat, les jambes vers la barre.", comment: ["Monte les pieds à la barre et reste là.", "Bras tendus, pousse la barre vers le bas."], astuces: ["Plus le buste est à l'horizontale, plus la suite est facile."], erreurs: ["Laisser le dos retomber."] },
        { id: "groupe", nom: "Genoux pliés", ...reps(5, "par côté"), illustration: "f-essuie-groupe", recherche: "bent knee windshield wipers hanging",
          resume: "Les genoux vont d'un côté puis de l'autre.", comment: ["Genoux pliés, descends-les lentement sur un côté.", "Reviens au milieu, puis change."], astuces: ["Commence avec un petit angle."], erreurs: ["Se laisser emporter par le poids."] },
        { id: "petit", nom: "Jambes tendues, petit angle", ...reps(3, "par côté"), illustration: "f-essuie", recherche: "windshield wipers partial range",
          resume: "Seulement jusqu'à mi-chemin.", comment: ["Jambes tendues, descends à moitié, puis remonte."], astuces: ["Agrandis l'angle chaque semaine."], erreurs: ["Plier les bras."] },
        { id: "complet", nom: "5 essuie-glaces complets", ...reps(5, "par côté"), illustration: "f-essuie", recherche: "hanging windshield wipers tutorial",
          resume: "Jusqu'à l'horizontale de chaque côté.", comment: ["Garde les épaules immobiles, seules les jambes tournent."], astuces: ["Souffle en remontant les jambes."], erreurs: ["Aller vite."] }
      ]
    },

    "v-sit": {
      nom: "Le V-sit", niveau: "dur", type: "force", muscles: ["abdos"], materiel: "Sans matériel (ou 2 supports)",
      but: "Comme le L-sit, mais les jambes pointent vers le ciel.",
      duree: "Souvent 6 mois à 2 ans après le L-sit.", echauffement: "figures-sol", securite: [...SOL, "Étire l'arrière des cuisses chaque jour, sans à-coups."],
      fiabilite: "moyenne", sources: ["vsit", "og"],
      etapes: [
        niveauRequis([fig("l-sit", "Tenir le L-sit 30 s"), c("souplesse", "Assis jambes tendues, attraper mes pieds", "Étire-toi 2 minutes par jour : ça vient en quelques semaines."), poignets]),
        { id: "compression", nom: "Décoller les talons, assis", ...reps(12, "levées"), illustration: "f-compression", recherche: "pike compression leg lifts",
          resume: "La force qui plie le corps en deux.", comment: ["Assis, jambes tendues, mains au sol près des genoux.", "Décolle les deux talons, puis repose."], astuces: ["Plus les mains sont loin devant, plus c'est dur."], erreurs: ["Se pencher en arrière."] },
        { id: "groupe", nom: "Groupé haut", ...tenue(3, 10), illustration: "f-v-groupe", recherche: "tuck v-sit",
          resume: "Les hanches passent devant les mains.", comment: ["Depuis le L-sit, penche-toi en arrière.", "Monte les genoux vers la poitrine."], astuces: ["Pousse les hanches vers l'avant."], erreurs: ["Plier les bras."] },
        { id: "une-jambe", nom: "Une jambe tendue", ...tenue(3, 5, "jambe"), illustration: "f-v-une-jambe", recherche: "one leg v-sit",
          resume: "Une jambe se tend vers le haut.", comment: ["Depuis la position groupée, tends une jambe."], astuces: ["Tends-la le plus haut possible, même un court instant."], erreurs: ["Redescendre le bassin."] },
        { id: "complet", nom: "Le V-sit", ...tenue(3, 3), illustration: "f-v-sit", recherche: "v-sit tutorial",
          resume: "Les deux jambes tendues.", comment: ["Tends les deux jambes vers le ciel."], astuces: ["Des supports sous les mains donnent plus de place."], erreurs: ["Arrondir trop les épaules."] },
        { id: "tenir", nom: "V-sit de 10 secondes", ...tenue(1, 10), illustration: "f-v-sit", recherche: "v-sit hold",
          resume: "Stable et pointu.", comment: ["Allonge petit à petit : 4, 6, 8, puis 10 s."], astuces: ["Continue la souplesse."], erreurs: ["Négliger l'échauffement des poignets."] }
      ]
    },

    "l-sit-ecarte": {
      nom: "Le L-sit écarté", niveau: "dur", type: "force", muscles: ["abdos"], materiel: "Sans matériel (ou 2 supports)",
      autreNom: "straddle L-sit",
      but: "Mains entre les jambes, jambes écartées en l'air.",
      duree: "Souvent 3 à 12 mois, surtout pour la souplesse.", echauffement: "figures-sol", securite: [...SOL, "Étire l'intérieur des cuisses doucement, sans à-coups."],
      fiabilite: "moyenne", sources: ["vsit", "og"],
      etapes: [
        niveauRequis([fig("l-sit", "Tenir le L-sit 20 s ou plus"), c("ecart", "Assis jambes écartées, poser les avant-bras au sol devant moi", "Étire-toi 2 minutes par jour, jambes écartées.")]),
        { id: "levees", nom: "Lever les talons, jambes écartées", ...reps(12, "levées"), illustration: "f-ecart-levee", recherche: "straddle compression leg lifts",
          resume: "Mains devant toi, seuls les talons décollent.", comment: ["Assis jambes écartées, mains au sol devant.", "Lève les deux talons, puis repose."], astuces: ["Avance les mains pour que ce soit plus dur."], erreurs: ["Plier les genoux."] },
        { id: "un-talon", nom: "Bassin décollé, un talon au sol", ...tenue(3, 10, "côté"), illustration: "f-l-ecarte", recherche: "straddle l-sit progression one foot",
          resume: "Un talon aide encore.", comment: ["Mains entre les cuisses, pousse pour décoller les fesses.", "Lève une jambe, l'autre talon reste au sol."], astuces: ["Épaules un peu en avant des mains."], erreurs: ["Plier les bras."] },
        { id: "haut", nom: "Sur des supports", ...tenue(3, 5), illustration: "f-l-ecarte-haut", recherche: "straddle l-sit parallettes",
          resume: "Plus de hauteur, donc plus facile.", comment: ["Mains sur deux supports stables, les deux jambes en l'air."], astuces: ["Pousse très fort vers le bas."], erreurs: ["Laisser les pieds retomber."] },
        { id: "complet", nom: "L-sit écarté au sol", ...tenue(3, 5), illustration: "f-l-ecarte", recherche: "straddle l-sit floor",
          resume: "Tout le corps décollé.", comment: ["Même position, mains directement au sol."], astuces: ["Ça prépare la montée en force en poirier."], erreurs: ["Forcer sur une souplesse pas encore là."] },
        { id: "tenir", nom: "Tenir 10 secondes", ...tenue(1, 10), illustration: "f-l-ecarte", recherche: "straddle l-sit 10 seconds",
          resume: "Jambes tendues, pieds pointés.", comment: ["Allonge petit à petit."], astuces: ["Étire-toi après chaque séance."], erreurs: ["Oublier de respirer."] }
      ]
    },

    "planche-bras-plies": {
      nom: "La planche bras pliés", niveau: "dur", type: "force", muscles: ["pousser"], materiel: "Sans matériel",
      autreNom: "bent arm planche",
      but: "Le corps à l'horizontale, bras pliés, rien sur les coudes.",
      duree: "Souvent 6 mois à 1 an.", echauffement: "figures-sol", securite: SOL,
      fiabilite: "moyenne", sources: ["plies"],
      etapes: [
        niveauRequis([pompes(20), fig("planche-coudes", "Tenir la planche sur les coudes 5 s ou plus"), poignets]),
        { id: "bas", nom: "Rester en bas de la pompe", ...tenue(3, 15), illustration: "f-bas-pompe", recherche: "push up bottom hold isometric",
          resume: "Coudes serrés, la poitrine près du sol.", comment: ["Descends en pompe et arrête-toi juste avant le sol.", "Tiens, coudes contre le corps."], astuces: ["Avance un peu les épaules."], erreurs: ["Poser la poitrine."] },
        { id: "penchee", nom: "Pompes penchées vers l'avant", ...reps(8, "pompes"), illustration: "f-pompe-penchee", recherche: "pseudo planche push up",
          resume: "Les mains près du bassin.", comment: ["Mains tournées vers l'extérieur, à hauteur du ventre.", "Garde les épaules devant les mains pendant toute la pompe."], astuces: ["Plus tu te penches, plus c'est dur."], erreurs: ["Reculer en remontant."] },
        { id: "groupe", nom: "Genoux pliés", ...tenue(3, 5), illustration: "f-bp-groupe", recherche: "bent arm planche tuck",
          resume: "Les pieds décollent, genoux pliés.", comment: ["En bas de la pompe penchée, ramène les genoux et décolle."], astuces: ["Serre les bras contre toi, sans poser le ventre dessus."], erreurs: ["S'appuyer sur les coudes."] },
        { id: "ecart", nom: "Jambes écartées", ...tenue(3, 5), illustration: "f-bp-ecart", recherche: "straddle bent arm planche",
          resume: "Les jambes se tendent en s'ouvrant.", comment: ["Depuis les genoux pliés, tends les jambes sur les côtés."], astuces: ["Serre les fesses."], erreurs: ["Monter les fesses."] },
        { id: "complet", nom: "Jambes serrées", ...tenue(3, 5), illustration: "f-bp", recherche: "bent arm planche tutorial",
          resume: "La figure complète.", comment: ["Referme doucement les jambes, corps droit."], astuces: ["C'est l'étape clé pour la pompe à 90 degrés."], erreurs: ["Creuser le bas du dos."] }
      ]
    },

    "coude-un-bras": {
      nom: "La planche sur un coude", niveau: "dur", type: "equilibre", materiel: "Sans matériel",
      autreNom: "one arm elbow lever",
      but: "Le corps à l'horizontale, en équilibre sur un seul bras.",
      duree: "Souvent 3 à 12 mois après la version à deux bras.", echauffement: "figures-sol",
      securite: [...SOL, "Attends 2 à 3 heures après un repas.", "Le coude va dans le ventre, jamais sur les côtes."],
      fiabilite: "moyenne", sources: ["og", "coude"],
      etapes: [
        niveauRequis([fig("planche-coudes", "Tenir la planche sur les coudes 20 s"), poignets]),
        { id: "decale", nom: "Une main plus loin", ...tenue(3, 8, "bras"), illustration: "f-coude-decale", recherche: "one arm elbow lever progression staggered hands",
          resume: "Une main porte, l'autre aide de loin.", comment: ["Mets un coude au milieu du ventre.", "Pose l'autre main loin devant, jambes écartées."], astuces: ["La main qui porte est sous ton nombril."], erreurs: ["Mettre la moitié du poids sur l'autre main."] },
        { id: "doigts", nom: "Du bout des doigts", ...tenue(3, 8, "bras"), illustration: "f-coude-doigts", recherche: "one arm elbow lever fingertip assist",
          resume: "L'autre main ne fait que toucher.", comment: ["Enlève un doigt à la fois."], astuces: ["Les jambes très écartées aident l'équilibre."], erreurs: ["Tourner le bassin."] },
        { id: "ecart", nom: "Un bras, jambes écartées", ...tenue(3, 3, "bras"), illustration: "f-coude-un-bras-ecart", recherche: "straddle one arm elbow lever",
          resume: "L'autre main quitte le sol.", comment: ["Lève doucement l'autre bras devant toi."], astuces: ["Corrige avec les doigts de la main au sol."], erreurs: ["Lever le bras d'un coup."] },
        { id: "complet", nom: "Un bras, jambes serrées", ...tenue(1, 5, "bras"), illustration: "f-coude-un-bras", recherche: "one arm elbow lever tutorial",
          resume: "La figure complète.", comment: ["Referme les jambes sans tourner."], astuces: ["Serre tout le corps."], erreurs: ["Négliger l'autre côté."] }
      ]
    },

    "dragon-squat": {
      nom: "Le dragon squat", niveau: "dur", type: "force", muscles: ["jambes"], materiel: "Sans matériel",
      but: "Un squat sur une jambe, l'autre passe derrière et se tend sur le côté.",
      duree: "Souvent 6 mois à 2 ans.", echauffement: "jambes", securite: [...JAMBES, "Le genou ne doit jamais se tordre : tourne le pied si besoin."],
      fiabilite: "moyenne", sources: ["dragon", "barcross"],
      etapes: [
        niveauRequis([fig("pistol-squat", "Faire 5 pistol squats par jambe"), c("cosaque", "Faire 8 squats cosaques par côté", "Pieds très écartés, descends sur une jambe, l'autre reste tendue."), sansDouleur("aux genoux ni aux hanches")]),
        { id: "cosaque", nom: "Squat cosaque profond", ...reps(10, "par côté"), illustration: "squat-cosaque", recherche: "deep cossack squat",
          resume: "Pour la souplesse des hanches et des chevilles.", comment: ["Descends tout en bas sur une jambe, talon au sol."], astuces: ["Reste 2 secondes en bas."], erreurs: ["Décoller le talon."] },
        { id: "assiste", nom: "Avec un support", ...reps(5, "par jambe"), illustration: "f-dragon-assiste", recherche: "assisted dragon squat",
          resume: "Une main se tient, la jambe libre apprend le chemin.", comment: ["Descends sur une jambe.", "Passe l'autre derrière, puis tends-la de l'autre côté."], astuces: ["Penche le buste vers l'avant."], erreurs: ["Poser le pied libre."] },
        { id: "sureleve", nom: "Debout sur une marche", ...reps(3, "par jambe"), illustration: "f-dragon-squat", recherche: "elevated dragon squat",
          resume: "La marche laisse plus de place à la jambe libre.", comment: ["Même mouvement, debout sur une marche stable."], astuces: ["Les bras ouverts aident l'équilibre."], erreurs: ["Une marche qui bouge."] },
        { id: "un", nom: "Le premier dragon squat", ...reps(1, "par jambe"), illustration: "f-dragon-squat", recherche: "dragon squat tutorial",
          resume: "Au sol, sans support.", comment: ["Descends lentement, la jambe libre frôle le sol."], astuces: ["Les yeux fixés sur un point."], erreurs: ["Forcer si le genou tourne."] },
        { id: "trois", nom: "3 par jambe", ...reps(3, "par jambe"), illustration: "f-dragon-squat", recherche: "dragon pistol squat",
          resume: "Propre des deux côtés.", comment: ["Même vitesse à la descente et à la montée."], astuces: ["Continue d'étirer les chevilles."], erreurs: ["Ne faire que le bon côté."] }
      ]
    },

    "muscle-up-anneaux": {
      nom: "Le muscle-up aux anneaux", niveau: "dur", type: "force", muscles: ["tirer", "pousser"], materiel: "Anneaux",
      but: "Passer au-dessus des anneaux, sans élan.",
      duree: "Souvent 6 mois à 2 ans.", echauffement: "dos-barre", securite: ANNEAUX,
      fiabilite: "moyenne", sources: ["og", "ringe"],
      etapes: [
        niveauRequis([tractions(10), dips(12), sansDouleur("aux coudes ni aux poignets")]),
        { id: "appui", nom: "L'appui sur anneaux", ...tenue(3, 30), illustration: "f-anneaux-appui", recherche: "ring support hold",
          resume: "Les anneaux tremblent : tes épaules apprennent à les calmer.", comment: ["Bras tendus, anneaux collés aux hanches.", "Épaules basses, corps droit."], astuces: ["Tourne un peu les paumes vers l'avant."], erreurs: ["Plier les coudes."] },
        { id: "prise", nom: "La fausse prise", ...tenue(3, 15), illustration: "f-anneaux-prise", recherche: "false grip rings tutorial",
          resume: "Le poignet posé sur l'anneau : il sera déjà au-dessus au bon moment.", comment: ["Pose le bas de la paume sur l'anneau, poignet plié.", "Suspends-toi sans perdre cette position."], astuces: ["Commence pieds au sol."], erreurs: ["Insister si le poignet fait mal."] },
        { id: "dips", nom: "Dips sur anneaux", ...reps(8, "dips"), illustration: "f-anneaux-dips", recherche: "ring dips tutorial",
          resume: "La sortie du mouvement.", comment: ["Descends lentement, les anneaux près du corps, puis pousse."], astuces: ["Penche-toi un peu en avant."], erreurs: ["Laisser les anneaux s'écarter."] },
        { id: "transition", nom: "Le passage, pieds au sol", ...reps(5, "passages"), illustration: "f-anneaux-transition", recherche: "ring muscle up transition drill",
          resume: "Anneaux bas : tu apprends à glisser les mains sous les aisselles.", comment: ["Tire les anneaux vers la poitrine.", "Avance la tête et passe les coudes derrière."], astuces: ["Garde la fausse prise tout le long."], erreurs: ["Écarter les coudes."] },
        { id: "negative", nom: "Descente lente", ...reps(3, "descentes de 5 secondes"), illustration: "f-anneaux-muscle-up", recherche: "ring muscle up negative",
          resume: "Le chemin à l'envers.", comment: ["De l'appui, descends en dip, puis en traction, sans à-coup."], astuces: ["Ralentis surtout au milieu."], erreurs: ["Tomber dans le passage."] },
        { id: "complet", nom: "Le muscle-up aux anneaux", ...reps(1, "muscle-up"), illustration: "f-anneaux-muscle-up", recherche: "strict ring muscle up",
          resume: "Lent et propre.", comment: ["Tire haut, garde les anneaux près de toi, passe, pousse."], astuces: ["Sans élan, c'est plus sûr pour les épaules."], erreurs: ["Donner des coups de jambes."] }
      ]
    },

    "back-lever": {
      nom: "Le back lever", niveau: "dur", type: "force", muscles: ["tirer"], materiel: "Barre ou anneaux",
      but: "Le corps à l'horizontale sous la barre, ventre vers le sol.",
      duree: "Souvent 6 mois à 2 ans.", echauffement: "dos-barre",
      securite: [...BARRE, "Les coudes travaillent beaucoup : n'augmente que quelques secondes par semaine."],
      fiabilite: "solide", sources: ["back", "og"],
      etapes: [
        niveauRequis([tractions(5), fig("skin-the-cat", "Faire 5 skin the cat sans élan"), sansDouleur("aux épaules ni aux coudes")]),
        { id: "german", nom: "Suspension arrière", ...tenue(3, 30), illustration: "f-german", recherche: "german hang 30 seconds",
          resume: "Les épaules doivent être à l'aise derrière.", comment: ["Passe derrière et laisse descendre les pieds.", "Bras tendus, épaules actives."], astuces: ["Aucune douleur n'est acceptable ici."], erreurs: ["Forcer l'étirement."] },
        { id: "groupe", nom: "Groupé", ...tenue(3, 15), illustration: "f-back-groupe", recherche: "tuck back lever",
          resume: "Genoux à la poitrine, dos à l'horizontale.", comment: ["De la tête en bas, descends lentement jusqu'à l'horizontale.", "Tiens, puis remonte."], astuces: ["Va vers 30 secondes avant de continuer."], erreurs: ["Plier les coudes."] },
        { id: "avance", nom: "Dos plat", ...tenue(3, 10), illustration: "f-back-avance", recherche: "advanced tuck back lever",
          resume: "Les cuisses s'éloignent de la poitrine.", comment: ["Ouvre les hanches jusqu'à avoir le dos bien plat."], astuces: ["Serre les fesses."], erreurs: ["Arrondir le dos."] },
        { id: "ecart", nom: "Jambes écartées", ...tenue(3, 5), illustration: "f-back-ecart", recherche: "straddle back lever",
          resume: "Les jambes se tendent en s'ouvrant.", comment: ["Tends les jambes sur les côtés, corps droit."], astuces: ["Plus tu les écartes, plus c'est facile."], erreurs: ["Casser les hanches."] },
        { id: "complet", nom: "Le back lever", ...tenue(1, 5), illustration: "f-back", recherche: "back lever tutorial",
          resume: "Jambes serrées, une ligne droite.", comment: ["Referme les jambes, du cou aux orteils tout est serré."], astuces: ["Descends depuis la tête en bas : c'est plus facile."], erreurs: ["Creuser le dos."] }
      ]
    },

    "montee-force": {
      nom: "La montée en force", niveau: "dur", type: "force", muscles: ["pousser"], materiel: "Sans matériel",
      autreNom: "press to handstand",
      but: "Monter en poirier sans sauter, juste avec la force.",
      duree: "Souvent 6 mois à 2 ans.", echauffement: "poirier", securite: TETE_EN_BAS,
      fiabilite: "moyenne", sources: ["press", "og", "barcross"],
      etapes: [
        niveauRequis([fig("poirier", "Tenir le poirier 30 s sans mur"), c("ecart", "Debout jambes écartées, poser les paumes au sol sans plier les genoux", "Étire-toi 2 minutes par jour, jambes écartées.")]),
        { id: "levees", nom: "Lever les talons, jambes écartées", ...reps(12, "levées"), illustration: "f-ecart-levee", recherche: "straddle compression lifts press handstand",
          resume: "La force qui tire les jambes vers toi.", comment: ["Assis jambes écartées, mains devant.", "Lève les deux talons."], astuces: ["Quelques minutes, 3 fois par semaine."], erreurs: ["Se pencher en arrière."] },
        { id: "pencher", nom: "Se pencher sur les mains", ...tenue(3, 10), illustration: "f-press-penche", recherche: "press handstand lean drill",
          resume: "Les épaules avancent jusqu'à alléger les pieds.", comment: ["Debout jambes écartées, mains au sol.", "Avance les épaules, monte sur les orteils."], astuces: ["Bras tendus, pousse le sol."], erreurs: ["Plier les bras."] },
        { id: "negative", nom: "Descentes lentes, face au mur", ...reps(5, "descentes de 5 secondes"), illustration: "f-press-neg", recherche: "press handstand negative wall",
          resume: "Le chemin à l'envers.", comment: ["Du poirier, ouvre les jambes et descends-les lentement.", "Les hanches restent au-dessus des mains le plus longtemps possible."], astuces: ["Le dos contre un mur aide au début."], erreurs: ["Laisser tomber les jambes."] },
        { id: "marche", nom: "Pieds sur une marche", ...reps(3, "montées"), illustration: "f-press-sureleve", recherche: "elevated press handstand",
          resume: "Il y a moins de chemin à faire.", comment: ["Pieds écartés sur un support de 20 cm.", "Penche-toi et monte sans sauter."], astuces: ["Baisse le support petit à petit."], erreurs: ["Pousser avec les pieds."] },
        { id: "un", nom: "La montée en force", ...reps(1, "montée depuis le sol"), illustration: "f-press", recherche: "straddle press to handstand tutorial",
          resume: "Du sol au poirier, tenu 3 secondes.", comment: ["Penche, monte les hanches, ouvre les jambes.", "Referme les jambes en haut et tiens 3 secondes."], astuces: ["Imagine que tu tires le sol vers toi."], erreurs: ["Un petit saut : ça ne compte pas."] },
        { id: "trois", nom: "3 montées", ...reps(3, "montées"), illustration: "f-press", recherche: "press handstand reps",
          resume: "Avec une descente contrôlée entre chaque.", comment: ["Redescends aussi lentement que tu montes."], astuces: ["Repos de 3 minutes."], erreurs: ["Perdre les bras tendus."] }
      ]
    },

    drapeau: {
      nom: "Le drapeau humain", niveau: "dur", type: "force", muscles: ["tirer", "pousser"], materiel: "Poteau ou espalier",
      but: "Le corps à l'horizontale, accroché à un poteau.",
      duree: "Souvent 6 à 18 mois.", echauffement: "dos-barre",
      securite: ["Un poteau très solide, qui ne tourne pas et ne glisse pas.", "Échauffe épaules, coudes et poignets.", "Redescends toujours lentement.", "Douleur à l'épaule ou au coude : tu arrêtes."],
      fiabilite: "solide", sources: ["drapeau", "craft", "og"],
      etapes: [
        niveauRequis([tractions(8), piquees(10), c("lateral", "Tenir la planche latérale 45 s de chaque côté", "C'est dans ta séance Abdos."), sansDouleur("aux épaules")]),
        { id: "vertical", nom: "Drapeau vertical", ...tenue(3, 10, "côté"), illustration: "f-drapeau-vertical", recherche: "vertical flag human flag progression",
          resume: "Le corps presque droit, les pieds vers le ciel.", comment: ["La main du bas pousse, doigts vers le sol.", "La main du haut tire.", "Monte les jambes au-dessus de toi."], astuces: ["Va vers 20 secondes par côté."], erreurs: ["Plier le bras du bas."] },
        { id: "negative", nom: "Descentes, genoux pliés", ...reps(3, "descentes de 3 secondes par côté"), illustration: "f-drapeau-neg", recherche: "tuck human flag negative",
          resume: "De la verticale vers l'horizontale.", comment: ["Genoux pliés, laisse descendre le corps lentement."], astuces: ["Pousse très fort avec le bras du bas."], erreurs: ["Se lancer pour monter."] },
        { id: "groupe", nom: "Un genou plié", ...tenue(3, 5, "côté"), illustration: "f-drapeau-groupe", recherche: "one leg tuck human flag",
          resume: "Une jambe tendue, l'autre pliée.", comment: ["Tiens à l'horizontale avec un seul genou plié."], astuces: ["Les hanches à la hauteur des épaules."], erreurs: ["Laisser tomber les hanches."] },
        { id: "ecart", nom: "Jambes écartées", ...tenue(3, 5, "côté"), illustration: "f-drapeau-ecart", recherche: "straddle human flag",
          resume: "Une jambe en haut, l'autre en bas.", comment: ["Ouvre les jambes en grand, corps de profil."], astuces: ["Serre le ventre sur le côté."], erreurs: ["Tourner la poitrine vers le sol."] },
        { id: "complet", nom: "Le drapeau", ...tenue(1, 5, "côté"), illustration: "f-drapeau", recherche: "human flag tutorial",
          resume: "Jambes serrées, à l'horizontale.", comment: ["Referme les jambes sans descendre."], astuces: ["Regarde vers le sol ou droit devant."], erreurs: ["Ne travailler qu'un côté."] }
      ]
    },

    "front-lever": {
      nom: "Le front lever", niveau: "dur", type: "force", muscles: ["tirer"], materiel: "Barre ou anneaux",
      but: "Le corps à l'horizontale sous la barre, dos vers le sol.",
      duree: "Souvent 1 à 2 ans.", echauffement: "dos-barre", securite: [...BARRE, "Bras toujours tendus : augmente les secondes lentement pour les coudes."],
      fiabilite: "solide", sources: ["front", "og", "craft"],
      etapes: [
        niveauRequis([tractions(8), fig("pieds-a-la-barre", "Faire 5 pieds à la barre sans élan"), creuse(30)]),
        { id: "groupe", nom: "Groupé", ...tenue(3, 15), illustration: "f-front-groupe", recherche: "tuck front lever",
          resume: "Genoux à la poitrine, dos à l'horizontale.", comment: ["Bras tendus, pousse la barre vers tes hanches.", "Dos parallèle au sol."], astuces: ["Va vers 30 secondes avant de continuer."], erreurs: ["Plier les coudes."] },
        { id: "avance", nom: "Dos plat", ...tenue(3, 10), illustration: "f-front-avance", recherche: "advanced tuck front lever",
          resume: "Les cuisses à la verticale.", comment: ["Éloigne les genoux jusqu'à avoir le dos vraiment plat."], astuces: ["Filme-toi : on croit souvent être à plat."], erreurs: ["Les fesses qui tombent."] },
        { id: "une-jambe", nom: "Une jambe tendue", ...tenue(3, 10, "jambe"), illustration: "f-front-une-jambe", recherche: "one leg front lever",
          resume: "Une jambe s'allonge.", comment: ["Tends une jambe, l'autre genou reste plié."], astuces: ["Pointe le pied, serre la cuisse."], erreurs: ["Tourner le bassin."] },
        { id: "ecart", nom: "Jambes écartées", ...tenue(3, 5), illustration: "f-front-ecart", recherche: "straddle front lever",
          resume: "Les deux jambes tendues, ouvertes.", comment: ["Ouvre les jambes en grand, corps droit."], astuces: ["Serre les fesses très fort."], erreurs: ["Plier les hanches."] },
        { id: "complet", nom: "Le front lever", ...tenue(1, 5), illustration: "f-front", recherche: "front lever tutorial",
          resume: "Une ligne droite des épaules aux pieds.", comment: ["Referme les jambes et tiens."], astuces: ["Les jours « sans » existent, c'est normal."], erreurs: ["Prendre de l'élan."] }
      ]
    },

    /* =================================================================
       TRÈS DUR
       ================================================================= */
    "traction-un-bras": {
      nom: "La traction à un bras", niveau: "tres-dur", type: "force", muscles: ["tirer"], materiel: "Barre de traction",
      but: "Une traction complète avec un seul bras.",
      duree: "Plusieurs années. Les coudes doivent avoir le temps de s'adapter.", echauffement: "dos-barre",
      securite: [...BARRE, "C'est la figure qui fatigue le plus les coudes : 2 séances par semaine maximum."],
      fiabilite: "solide", sources: ["unbras", "og", "craft"],
      etapes: [
        niveauRequis([tractions(15), c("archer", "Faire 5 tractions archer par côté", "C'est une étape de la traction machine à écrire."), sansDouleur("aux coudes")]),
        { id: "assistee", nom: "Aidée par une serviette", ...reps(3, "par bras"), illustration: "f-oap-assiste", recherche: "towel assisted one arm pull up",
          resume: "L'autre main tient une serviette, plus bas.", comment: ["Une main sur la barre, l'autre sur la serviette à hauteur des yeux ou plus bas.", "Tire surtout avec la main du haut."], astuces: ["Descends la main sur la serviette chaque mois."], erreurs: ["Tirer moitié-moitié."] },
        { id: "tenue", nom: "Rester en haut sur un bras", ...tenue(3, 5, "bras"), illustration: "f-oap-tenue", recherche: "one arm lock off hold",
          resume: "Menton au-dessus de la barre, une seule main.", comment: ["Monte à deux bras, puis lâche une main.", "Reste en haut."], astuces: ["Garde le coude contre les côtes."], erreurs: ["Laisser l'épaule monter."] },
        { id: "negative", nom: "Descente de 10 secondes", ...tenue(1, 10, "bras"), illustration: "f-oap-neg", recherche: "one arm pull up negative",
          resume: "Du haut jusqu'en bas, en 10 secondes.", comment: ["Pars d'en haut, lâche une main et freine la descente."], astuces: ["3 descentes par séance suffisent."], erreurs: ["Tomber au milieu."] },
        { id: "complet", nom: "La traction à un bras", ...reps(1, "par bras"), illustration: "f-oap", recherche: "one arm pull up tutorial",
          resume: "Depuis la suspension, sans élan.", comment: ["Descends d'abord l'épaule, puis plie le coude.", "Monte jusqu'au menton."], astuces: ["Ton corps va tourner un peu, c'est normal."], erreurs: ["Donner un coup de jambes."] }
      ]
    },

    "poirier-une-main": {
      nom: "Le poirier à une main", niveau: "tres-dur", type: "equilibre", materiel: "Sans matériel",
      but: "En équilibre sur une seule main.",
      duree: "Plusieurs années de pratique régulière.", echauffement: "poirier", securite: [...TETE_EN_BAS, EXTREME],
      fiabilite: "moyenne", sources: ["unemainpoirier", "unemaingmb", "og"],
      etapes: [
        niveauRequis([c("minute", "Tenir le poirier 60 s sans mur", "Continue l'étape « tenir » du poirier."), c("montees", "Réussir 8 montées en poirier sur 10", "Entraîne-toi à monter calmement, sans sauter."), poignets]),
        { id: "ecart", nom: "Poirier jambes écartées", ...tenue(3, 30), illustration: "f-poirier-ecart", recherche: "straddle handstand",
          resume: "La forme la plus stable pour la suite.", comment: ["Mains un peu plus serrées, jambes ouvertes en grand."], astuces: ["Pousse fort dans les épaules."], erreurs: ["Se cambrer."] },
        { id: "poids", nom: "Tout le poids d'un côté", ...tenue(3, 10, "main"), illustration: "f-oahs-poids", recherche: "one arm handstand weight shift",
          resume: "Le corps se déplace au-dessus d'une main.", comment: ["Glisse doucement les hanches au-dessus d'une main.", "L'autre main devient légère."], astuces: ["C'est tout le corps qui bouge, pas juste l'épaule."], erreurs: ["Plier le bras qui porte."] },
        { id: "doigts", nom: "L'autre main sur les doigts", ...tenue(3, 10, "main"), illustration: "f-oahs-doigts", recherche: "one arm handstand fingertip progression",
          resume: "Cinq doigts, puis deux, puis un.", comment: ["Lève la paume, garde le bout des doigts.", "Enlève un doigt à la fois."], astuces: ["Ne passe à moins de doigts que si tu n'appuies presque plus."], erreurs: ["Aller trop vite."] },
        { id: "libre", nom: "Lâcher quelques secondes", ...tenue(3, 2, "main"), illustration: "f-oahs", recherche: "one arm handstand tutorial",
          resume: "Les premières secondes.", comment: ["Décolle le dernier doigt et garde la main tout près."], astuces: ["Garde l'épaule poussée vers l'oreille."], erreurs: ["Jeter le bras sur le côté."] },
        { id: "tenir", nom: "Tenir 5 secondes", ...tenue(1, 5, "main"), illustration: "f-oahs", recherche: "one arm handstand hold",
          resume: "La figure complète.", comment: ["Ouvre lentement le bras libre."], astuces: ["Des séances courtes et fréquentes."], erreurs: ["S'entraîner fatigué."] }
      ]
    },

    planche: {
      nom: "La planche", niveau: "tres-dur", type: "force", muscles: ["pousser"], materiel: "Sans matériel (ou 2 supports)",
      autreNom: "full planche",
      but: "Tout le corps à l'horizontale, porté seulement par les bras tendus.",
      duree: "Souvent 2 à 5 ans.", echauffement: "figures-sol",
      securite: [...SOL, "3 séances par semaine maximum.", "Si les poignets font mal : utilise des poignées ou tourne les mains."],
      fiabilite: "solide", sources: ["planche", "og", "craft"],
      etapes: [
        niveauRequis([pompes(20), dips(10), fig("grenouille", "Tenir la grenouille 20 s"), sansDouleur("aux poignets ni aux coudes")]),
        { id: "pencher", nom: "La planche penchée", ...tenue(3, 20), illustration: "f-planche-pencher", recherche: "planche lean",
          resume: "En position de pompe, les épaules passent loin devant les mains.", comment: ["Position de pompe, bras tendus, dos un peu rond.", "Avance sur les orteils, épaules devant les mains."], astuces: ["Va vers 30 secondes.", "Pousse le sol pour arrondir le haut du dos."], erreurs: ["Plier les bras."] },
        { id: "groupe", nom: "Groupé", ...tenue(3, 15), illustration: "f-planche-groupe", recherche: "tuck planche tutorial",
          resume: "Genoux à la poitrine, pieds décollés, bras tendus.", comment: ["Penche-toi et décolle les pieds, genoux serrés."], astuces: ["Va vers 30 secondes avant de continuer."], erreurs: ["Poser les genoux sur les bras : ça, c'est la grenouille."] },
        { id: "avance", nom: "Dos plat", ...tenue(3, 10), illustration: "f-planche-avance", recherche: "advanced tuck planche",
          resume: "Le dos à l'horizontale, les cuisses vers le sol.", comment: ["Éloigne les genoux et penche-toi encore plus."], astuces: ["C'est souvent l'étape la plus longue."], erreurs: ["Garder les fesses trop hautes."] },
        { id: "ecart", nom: "Jambes écartées", ...tenue(3, 5), illustration: "f-planche-ecart", recherche: "straddle planche",
          resume: "Déjà une figure impressionnante.", comment: ["Tends les jambes en les ouvrant en grand, corps à plat."], astuces: ["La souplesse des jambes aide beaucoup."], erreurs: ["Casser les hanches."] },
        { id: "complet", nom: "La planche complète", ...tenue(1, 5), illustration: "f-planche", recherche: "full planche tutorial",
          resume: "Jambes serrées, corps droit.", comment: ["Referme les jambes en te penchant encore un peu."], astuces: ["Sois patient : même les très forts mettent des années."], erreurs: ["Forcer avec une douleur au poignet ou au coude."] }
      ]
    },

    "pompe-90": {
      nom: "La pompe à 90 degrés", niveau: "tres-dur", type: "force", muscles: ["pousser"], materiel: "Sans matériel",
      but: "Du poirier à la planche bras pliés, puis retour en poirier.",
      duree: "Souvent plus de 2 ans.", echauffement: "poirier", securite: [...TETE_EN_BAS, EXTREME],
      fiabilite: "faible", sources: ["plies", "hspu"],
      etapes: [
        niveauRequis([fig("pompe-poirier", "Faire une pompe en poirier sans mur"), fig("planche-bras-plies", "Tenir la planche bras pliés 5 s"), poignets]),
        { id: "descente", nom: "La descente contrôlée", ...reps(3, "descentes de 4 secondes"), illustration: "f-p90-neg", recherche: "90 degree push up negative",
          resume: "Du poirier à la planche bras pliés.", comment: ["En poirier, plie les bras et avance les épaules.", "Laisse descendre le corps jusqu'à l'horizontale."], astuces: ["Les épaules avancent, les pieds descendent derrière."], erreurs: ["Tomber d'un coup."] },
        { id: "groupe", nom: "La remontée, genoux pliés", ...reps(3, "remontées"), illustration: "f-p90-groupe", recherche: "tuck 90 degree push up",
          resume: "Plus court, donc plus facile à soulever.", comment: ["De la planche bras pliés groupée, pousse et remonte les hanches."], astuces: ["Pousse vers l'arrière et vers le haut."], erreurs: ["Sauter avec les pieds."] },
        { id: "un", nom: "La première pompe à 90 degrés", ...reps(1, "pompe"), illustration: "f-p90", recherche: "90 degree push up tutorial",
          resume: "Descendre, remonter, corps droit.", comment: ["Ne t'arrête pas trop longtemps en bas.", "Repousse jusqu'au poirier."], astuces: ["Jambes un peu écartées pour la première."], erreurs: ["Creuser le dos pour remonter."] },
        { id: "trois", nom: "3 d'affilée", ...reps(3, "pompes"), illustration: "f-p90", recherche: "90 degree push ups reps",
          resume: "Une démonstration de force.", comment: ["Stabilise-toi en poirier entre chaque."], astuces: ["Repos de 3 à 5 minutes."], erreurs: ["Continuer quand la ligne se casse."] }
      ]
    },

    "croix-de-fer": {
      nom: "La croix de fer", niveau: "tres-dur", type: "force", muscles: ["pousser", "tirer"], materiel: "Anneaux",
      but: "Entre les anneaux, les bras ouverts à l'horizontale.",
      duree: "Plusieurs années.", echauffement: "dos-barre", securite: [...ANNEAUX, EXTREME],
      fiabilite: "moyenne", sources: ["croix", "og"],
      etapes: [
        niveauRequis([c("dips-anneaux", "Faire 10 dips sur anneaux, 3 séries", "C'est une étape du muscle-up aux anneaux."), fig("back-lever", "Tenir le back lever 5 s"), sansDouleur("aux coudes ni aux épaules")]),
        { id: "appui", nom: "L'appui, anneaux tournés", ...tenue(3, 45), illustration: "f-croix-appui", recherche: "rings turned out support hold",
          resume: "Paumes vers l'avant, bras tendus : ça prépare les coudes.", comment: ["En appui, tourne les anneaux vers l'extérieur.", "Coudes verrouillés, épaules basses."], astuces: ["Monte de 5 secondes par semaine."], erreurs: ["Plier les coudes."] },
        { id: "elastique", nom: "Avec un élastique", ...tenue(3, 10), illustration: "f-croix-elastique", recherche: "band assisted iron cross",
          resume: "L'élastique, sous les pieds, porte une partie du poids.", comment: ["Ouvre les bras lentement jusqu'à l'horizontale.", "Referme avant d'être épuisé."], astuces: ["Change d'élastique pour un plus fin au fil des mois."], erreurs: ["Tourner les paumes vers le bas."] },
        { id: "negative", nom: "Descentes lentes", ...reps(3, "descentes de 5 secondes"), illustration: "f-croix-neg", recherche: "iron cross negative",
          resume: "De l'appui vers la croix.", comment: ["Ouvre les bras en 5 secondes, en freinant tout le long."], astuces: ["Avec l'élastique au début."], erreurs: ["Se laisser tomber en bas."] },
        { id: "complet", nom: "La croix, 3 secondes", ...tenue(1, 3), illustration: "f-croix", recherche: "iron cross rings tutorial",
          resume: "Bras à l'horizontale, corps droit.", comment: ["Arrête la descente quand les bras sont à l'horizontale."], astuces: ["3 secondes, c'est ce qui compte en compétition."], erreurs: ["Essayer chaque jour : il faut du repos."] }
      ]
    },

    "pompe-planche": {
      nom: "La pompe en planche", niveau: "tres-dur", type: "force", muscles: ["pousser"], materiel: "Sans matériel (ou 2 supports)",
      but: "Une pompe sans que les pieds touchent le sol.",
      duree: "Plusieurs années.", echauffement: "figures-sol", securite: [...SOL, EXTREME],
      fiabilite: "moyenne", sources: ["og", "planche"],
      etapes: [
        niveauRequis([c("groupe", "Tenir la planche groupée 15 s, bras tendus", "C'est une étape de la planche."), c("penchee", "Faire 8 pompes penchées vers l'avant", "C'est une étape de la planche bras pliés."), poignets]),
        { id: "groupe", nom: "Groupé", ...reps(5, "pompes"), illustration: "f-ppu-groupe", recherche: "tuck planche push up",
          resume: "Genoux à la poitrine.", comment: ["En planche groupée, plie les bras puis retends-les."], astuces: ["Reste penché en remontant."], erreurs: ["Poser les pieds en bas."] },
        { id: "avance", nom: "Dos plat", ...reps(5, "pompes"), illustration: "f-ppu-avance", recherche: "advanced tuck planche push up",
          resume: "Les cuisses vers le sol.", comment: ["Même mouvement, le dos à l'horizontale."], astuces: ["Il faut tenir cette planche 10 s avant."], erreurs: ["Monter les fesses pour s'aider."] },
        { id: "ecart", nom: "Jambes écartées", ...reps(3, "pompes"), illustration: "f-ppu-ecart", recherche: "straddle planche push up",
          resume: "Corps à plat, jambes ouvertes.", comment: ["Descends lentement, remonte sans casser la ligne."], astuces: ["Peu de répétitions, toujours propres."], erreurs: ["Finir bras pliés."] },
        { id: "complet", nom: "La pompe en planche", ...reps(1, "pompe"), illustration: "f-ppu", recherche: "full planche push up",
          resume: "Jambes serrées.", comment: ["Depuis la planche complète, descends puis repousse."], astuces: ["La planche complète doit déjà être solide."], erreurs: ["Forcer avec une douleur."] }
      ]
    },

    hefesto: {
      nom: "Le hefesto", niveau: "tres-dur", type: "force", muscles: ["tirer"], materiel: "Barre de traction",
      but: "La barre dans le dos, monter avec la force des biceps.",
      duree: "Souvent plus de 2 ans.", echauffement: "dos-barre",
      securite: [...BARRE, "Les biceps et les coudes prennent très cher : n'y va jamais sans échauffement.", EXTREME],
      fiabilite: "moyenne", sources: ["hefesto", "appli"],
      etapes: [
        niveauRequis([c("mu5", "Faire 5 muscle-ups", "Continue le muscle-up, jusqu'à 5 d'affilée."), fig("back-lever", "Tenir le back lever 5 s"), sansDouleur("aux coudes ni aux épaules")]),
        { id: "coreens", nom: "Dips coréens", ...reps(8, "dips"), illustration: "f-dips-coreens", recherche: "korean dips tutorial",
          resume: "Des dips avec la barre derrière le dos.", comment: ["En appui, la barre derrière les fesses.", "Descends un peu, puis repousse."], astuces: ["Commence avec une toute petite descente."], erreurs: ["Descendre trop bas trop vite."] },
        { id: "pieds", nom: "Hefesto, pieds au sol", ...reps(5, "montées"), illustration: "f-hefesto-pieds", recherche: "hefesto assisted low bar",
          resume: "Barre basse : les jambes aident.", comment: ["Dos à une barre basse, mains derrière toi.", "Plie les jambes, puis remonte surtout avec les bras."], astuces: ["Serre les coudes vers l'arrière."], erreurs: ["Laisser les jambes tout faire."] },
        { id: "negative", nom: "Descentes lentes", ...reps(3, "descentes de 5 secondes"), illustration: "f-hefesto-neg", recherche: "hefesto negative",
          resume: "De l'appui jusqu'en bas.", comment: ["De l'appui arrière, descends très lentement."], astuces: ["2 séances par semaine, pas plus."], erreurs: ["Lâcher en bas."] },
        { id: "complet", nom: "Le hefesto", ...reps(1, "montée"), illustration: "f-hefesto", recherche: "hefesto calisthenics tutorial",
          resume: "Sans aide.", comment: ["Plie les coudes derrière le dos, puis pousse jusqu'à l'appui."], astuces: ["Penche-toi vers l'avant au passage."], erreurs: ["Prendre de l'élan."] }
      ]
    },

    "traction-360": {
      nom: "La traction 360", niveau: "tres-dur", type: "force", muscles: ["tirer"], materiel: "Barre de traction",
      but: "Lâcher la barre, faire un tour complet et la reprendre.",
      duree: "Souvent plus de 2 ans.", echauffement: "dos-barre",
      securite: [...BARRE, "Barre sèche, tapis épais dessous, rien autour.", "Apprends-la avec quelqu'un qui sait la faire.", EXTREME],
      fiabilite: "faible", sources: ["appli", "explosive"],
      etapes: [
        niveauRequis([tractions(15), fig("demi-tour-barre", "Faire 3 demi-tours (180) d'affilée"), fig("muscle-up", "Faire 3 muscle-ups")]),
        { id: "haute", nom: "Traction jusqu'au ventre", ...reps(5, "tractions très hautes"), illustration: "f-traction-haute", recherche: "high pull up waist explosive",
          resume: "Il faut beaucoup plus de hauteur que pour le 180.", comment: ["Tire la barre jusqu'au ventre, le plus vite possible."], astuces: ["3 à 5 répétitions, puis un long repos."], erreurs: ["S'entraîner fatigué."] },
        { id: "lacher", nom: "Lâcher en groupant les jambes", ...reps(5, "lâchers"), illustration: "f-360-groupe", recherche: "explosive pull up release tuck",
          resume: "Rester en l'air le plus longtemps possible.", comment: ["En haut, lâche, ramène les genoux, puis reprends."], astuces: ["Groupé, on tourne plus vite."], erreurs: ["Reprendre bras tendus."] },
        { id: "sol", nom: "Le tour complet, au sol", ...reps(10, "tours sautés"), illustration: "f-360-sol", recherche: "360 jump spot landing technique",
          resume: "Tourner sans perdre la barre des yeux.", comment: ["Devant ta barre (pas dessous), saute et fais un tour complet.", "Cherche la barre du regard le plus vite possible."], astuces: ["La tête tourne en premier."], erreurs: ["Fermer les yeux."] },
        { id: "complet", nom: "La traction 360", ...reps(1, "360"), illustration: "f-360", recherche: "360 pull up tutorial calisthenics",
          resume: "Un tour complet en l'air.", comment: ["Explose, lâche en haut, tourne, reprends à deux mains."], astuces: ["Plie les coudes en reprenant pour amortir."], erreurs: ["Essayer sans tapis."] }
      ]
    },

    manna: {
      nom: "La manna", niveau: "tres-dur", type: "force", muscles: ["abdos"], materiel: "Sans matériel (ou 2 supports)",
      but: "Mains derrière soi, hanches hautes, jambes au-dessus du visage.",
      duree: "Plusieurs années.", echauffement: "figures-sol", securite: [...SOL, EXTREME],
      fiabilite: "moyenne", sources: ["vsit", "og"],
      etapes: [
        niveauRequis([fig("v-sit", "Tenir le V-sit 10 s"), c("epaules", "Tenir la table 30 s, mains derrière moi", "C'est une étape du pont."), poignets]),
        { id: "haut", nom: "Hanches hautes, genoux pliés", ...tenue(3, 10), illustration: "f-manna-haut", recherche: "middle split hold manna progression",
          resume: "L'exercice qui prend le plus de temps.", comment: ["Mains derrière toi, pousse les hanches vers l'avant et vers le haut.", "Genoux un peu pliés, jambes près du visage."], astuces: ["Compte 6 à 12 mois rien que pour cette étape."], erreurs: ["Plier les bras."] },
        { id: "vertical", nom: "Jambes à la verticale", ...tenue(3, 5), illustration: "f-v-haut", recherche: "high v-sit",
          resume: "Un V-sit très haut.", comment: ["Tends les jambes vers le plafond, hanches devant les mains."], astuces: ["Pousse le sol le plus fort possible."], erreurs: ["Perdre la hauteur des hanches."] },
        { id: "complet", nom: "La manna, 3 secondes", ...tenue(1, 3), illustration: "f-manna", recherche: "manna gymnastics",
          resume: "Jambes parallèles au sol, au-dessus du visage.", comment: ["Continue de pousser les hanches vers le haut.", "Les jambes passent au-dessus du visage."], astuces: ["Une des figures les plus rares."], erreurs: ["Forcer sur les épaules."] }
      ]
    },

    "front-lever-un-bras": {
      nom: "Le front lever à un bras", niveau: "tres-dur", type: "force", muscles: ["tirer"], materiel: "Barre de traction",
      but: "Le corps à l'horizontale, pendu par une seule main.",
      duree: "Plusieurs années après le front lever.", echauffement: "dos-barre", securite: [...BARRE, EXTREME],
      fiabilite: "faible", sources: ["front1", "front"],
      etapes: [
        niveauRequis([c("fl10", "Tenir le front lever 10 s", "Continue le front lever jusqu'à 10 secondes."), c("archer", "Faire 5 tractions archer par côté", "C'est une étape de la traction machine à écrire."), sansDouleur("aux coudes ni aux épaules")]),
        { id: "aide", nom: "Deux doigts pour aider", ...tenue(3, 5, "bras"), illustration: "f-fl1-aide", recherche: "one arm front lever progression",
          resume: "Dos plat, l'autre main ne tient presque plus.", comment: ["En position dos plat, garde seulement deux doigts de l'autre main."], astuces: ["Serre la barre très fort."], erreurs: ["Tourner le corps."] },
        { id: "groupe", nom: "Un bras, genoux pliés", ...tenue(3, 5, "bras"), illustration: "f-fl1-groupe", recherche: "one arm tuck front lever",
          resume: "L'autre bras le long du corps.", comment: ["Lâche l'autre main et résiste à la rotation."], astuces: ["La main qui porte est au-dessus du milieu du corps."], erreurs: ["Plier le coude."] },
        { id: "ecart", nom: "Un bras, jambes écartées", ...tenue(3, 3, "bras"), illustration: "f-fl1-ecart", recherche: "one arm front lever straddle",
          resume: "Les jambes se tendent.", comment: ["Ouvre les jambes en grand, corps droit."], astuces: ["Le corps tourne un peu, c'est normal."], erreurs: ["Brûler cette étape."] },
        { id: "complet", nom: "Le front lever à un bras", ...tenue(1, 3, "bras"), illustration: "f-fl1", recherche: "one arm front lever",
          resume: "Jambes serrées.", comment: ["Referme les jambes et tiens."], astuces: ["3 secondes, c'est déjà énorme."], erreurs: ["Forcer sur le coude."] }
      ]
    },

    victorian: {
      nom: "Le victorian", niveau: "tres-dur", type: "force", muscles: ["tirer"], materiel: "Anneaux ou barres",
      but: "Le corps à l'horizontale, dos vers le sol, à la hauteur des mains.",
      duree: "Plusieurs années. Même chez les gymnastes, c'est rare.", echauffement: "dos-barre", securite: [...ANNEAUX, EXTREME],
      fiabilite: "faible", sources: ["victorian", "world"],
      etapes: [
        niveauRequis([c("fl15", "Tenir le front lever 15 s", "Continue le front lever, puis les tractions en front lever."), c("dips-anneaux", "Faire 10 dips sur anneaux", "C'est une étape du muscle-up aux anneaux."), sansDouleur("aux coudes ni aux épaules")]),
        { id: "groupe", nom: "Genoux pliés", ...tenue(3, 5), illustration: "f-victorian-groupe", recherche: "tuck victorian rings",
          resume: "Les bras tendus près du corps.", comment: ["Omoplates serrées, pousse les mains vers le bas.", "Genoux pliés, dos à plat."], astuces: ["Imagine une pièce coincée entre les omoplates."], erreurs: ["Plier les bras."] },
        { id: "elastique", nom: "Avec un élastique", ...tenue(3, 5), illustration: "f-victorian-elastique", recherche: "band assisted victorian",
          resume: "Corps droit, l'élastique aide.", comment: ["Passe l'élastique sous le bassin ou le dos.", "Cherche la ligne parfaite."], astuces: ["Prends un élastique plus fin au fil des mois."], erreurs: ["Casser les hanches."] },
        { id: "complet", nom: "Le victorian, 2 secondes", ...tenue(1, 2), illustration: "f-victorian", recherche: "victorian cross rings",
          resume: "Une des figures les plus dures qui existent.", comment: ["Descends lentement dans la position et tiens."], astuces: ["Le front lever doit être très facile avant."], erreurs: ["Le tenter sans coach."] }
      ]
    },

    maltese: {
      nom: "Le maltese", niveau: "tres-dur", type: "force", muscles: ["pousser"], materiel: "2 supports ou anneaux",
      but: "Une planche encore plus basse, les bras ouverts sur les côtés.",
      duree: "Plusieurs années après la planche.", echauffement: "figures-sol", securite: [...SOL, EXTREME],
      fiabilite: "faible", sources: ["maltese", "og"],
      etapes: [
        niveauRequis([c("planche10", "Tenir la planche complète 5 à 10 s", "Continue la planche."), sansDouleur("aux coudes, aux épaules ni aux poignets")]),
        { id: "pencher", nom: "Penché, mains larges", ...tenue(3, 15), illustration: "f-maltese-pencher", recherche: "maltese lean",
          resume: "Les mains plus larges et plus basses que pour la planche.", comment: ["Mains larges, près des hanches, pieds au sol.", "Penche-toi très loin devant, bras tendus."], astuces: ["Élargis les mains de quelques centimètres par mois."], erreurs: ["Plier les coudes."] },
        { id: "elastique", nom: "Avec un élastique", ...tenue(3, 8), illustration: "f-maltese-elastique", recherche: "band assisted maltese",
          resume: "L'élastique sous les hanches porte une partie du poids.", comment: ["Élastique à hauteur des hanches, accroché plus haut.", "Cherche le corps à plat."], astuces: ["Prends un élastique plus fin au fil des mois."], erreurs: ["Monter les fesses."] },
        { id: "ecart", nom: "Jambes écartées", ...tenue(3, 3), illustration: "f-maltese-ecart", recherche: "straddle maltese",
          resume: "Sans élastique, jambes ouvertes.", comment: ["Ouvre les jambes en grand, corps au ras des mains."], astuces: ["Repos long entre les essais."], erreurs: ["Forcer sur les épaules."] },
        { id: "complet", nom: "Le maltese, 2 secondes", ...tenue(1, 2), illustration: "f-maltese", recherche: "maltese planche",
          resume: "Plus dur que la planche et que la croix de fer.", comment: ["Referme les jambes, corps droit."], astuces: ["Très peu de gens au monde y arrivent proprement."], erreurs: ["Le tenter sans coach."] }
      ]
    }
  };
})();

/* ----- Échauffement en plus, pour les figures au sol -----
   Les mêmes mouvements que pour le poirier, sous un autre nom. */
PROGRAMME.echauffements["figures-sol"] = {
  nom: "Échauffement poignets et épaules",
  mouvements: PROGRAMME.echauffements.poirier.mouvements
};

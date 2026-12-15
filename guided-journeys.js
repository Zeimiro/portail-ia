(function (root, factory) {
  const journeys = factory();
  if (typeof module === "object" && module.exports) {
    module.exports = journeys;
  } else {
    root.PortailIAGuidedJourneys = journeys;
  }
})(globalThis, function () {
  const journeys = Object.freeze([
    {
      id: "interview",
      title: "Préparer un entretien",
      category: "Emploi",
      description: "Préparez vos exemples, anticipez les questions et entraînez-vous sans inventer d’expérience.",
      purpose: "Préparer un entretien pour un poste ciblé en mettant en valeur des expériences réelles.",
      instructions:
        "Ajoutez le poste visé, l’entreprise, l’offre, la date et les expériences que vous souhaitez présenter. Indiquez aussi vos questions et vos points d’inquiétude. N’incluez que les informations que vous acceptez de partager.",
      promptName: "Parcours guidé · Entretien",
      recommendationTask: "writing",
      prompt:
        "Agis comme un coach de préparation à l’entretien. À partir du contexte ci-dessus, aide-moi à préparer une présentation concise, identifie les questions probables et propose des réponses structurées à partir de faits réels. N’invente jamais d’expérience, de compétence ni de résultat. Signale les informations manquantes et pose-moi d’abord les questions utiles. Termine par une simulation interactive, une question à la fois."
    },
    {
      id: "resume",
      title: "Créer ou améliorer un CV",
      category: "Emploi",
      description: "Adaptez votre CV à un poste tout en restant fidèle à votre parcours.",
      purpose: "Créer ou améliorer un CV adapté à un poste visé sans inventer d’informations.",
      instructions:
        "Ajoutez le poste visé, vos expériences, compétences, formations et réalisations vérifiables. Précisez les éléments que vous souhaitez mettre en avant ou ne pas divulguer.",
      promptName: "Parcours guidé · CV",
      recommendationTask: "writing",
      prompt:
        "Agis comme un coach de CV. À partir du contexte ci-dessus, propose une structure claire et des reformulations adaptées au poste visé. N’invente aucune expérience, compétence, formation, date ni statistique. Signale les informations manquantes au lieu de les compléter. Présente les améliorations de façon concrète et laisse-moi valider chaque élément."
    },
    {
      id: "study",
      title: "Réviser un cours",
      category: "Formation",
      description: "Transformez vos notes en plan de révision et en questions d’entraînement.",
      purpose: "Comprendre et mémoriser les notions d’un cours à son propre rythme.",
      instructions:
        "Ajoutez le cours, votre niveau, les objectifs à maîtriser et la date de l’évaluation. Vous pouvez coller vos notes ou ajouter des documents locaux puis choisir ceux à inclure.",
      promptName: "Parcours guidé · Révision",
      recommendationTask: "learning",
      prompt:
        "Agis comme un tuteur patient. À partir du contexte ci-dessus, repère les notions essentielles et propose un plan de révision progressif. Pose-moi ensuite une question à la fois, attends ma réponse, puis explique la correction simplement et adapte la difficulté. Distingue clairement les éléments tirés de mes notes de tes connaissances générales."
    }
  ].map((journey) =>
    Object.freeze({
      ...journey,
      project: Object.freeze({
        name: journey.title,
        category: journey.category,
        purpose: journey.purpose,
        instructions: journey.instructions
      })
    })
  ));

  function getGuidedJourneys() {
    return journeys;
  }

  function getGuidedJourney(id) {
    return journeys.find((journey) => journey.id === id) || null;
  }

  return { getGuidedJourneys, getGuidedJourney };
});

(function (root, factory) {
  const recommendations = factory();
  if (typeof module === "object" && module.exports) {
    module.exports = recommendations;
  } else {
    root.PortailIARecommendations = recommendations;
  }
})(globalThis, function () {
  const profiles = Object.freeze({
    writing: [
      {
        providerId: "claude",
        reason: "À essayer pour développer, reformuler ou structurer un texte."
      },
      {
        providerId: "chatgpt",
        reason: "Une alternative généraliste pour explorer d’autres formulations."
      },
      {
        providerId: "mistral-le-chat",
        reason: "Une autre option à comparer sur votre texte."
      }
    ],
    research: [
      {
        providerId: "perplexity",
        reason: "Pour démarrer une recherche avec des sources, puis vérifier les références citées."
      },
      {
        providerId: "gemini",
        reason: "Une alternative à essayer pour explorer et synthétiser un sujet."
      },
      {
        providerId: "chatgpt",
        reason: "Une autre piste pour organiser les questions et comparer les résultats."
      }
    ],
    coding: [
      {
        providerId: "github-copilot",
        reason: "Une piste orientée code, notamment si vous utilisez déjà les outils GitHub."
      },
      {
        providerId: "claude",
        reason: "À essayer pour expliquer, relire ou améliorer un extrait de code."
      },
      {
        providerId: "chatgpt",
        reason: "Une alternative généraliste pour examiner une erreur ou une solution."
      }
    ],
    learning: [
      {
        providerId: "claude",
        reason: "Pour demander une explication progressive et des questions d’entraînement."
      },
      {
        providerId: "chatgpt",
        reason: "Une alternative pour varier les exemples et les exercices."
      },
      {
        providerId: "gemini",
        reason: "Une autre piste pour reformuler ou approfondir un sujet."
      }
    ],
    analysis: [
      {
        providerId: "claude",
        reason: "À essayer pour organiser les idées d’un texte ou d’un document fourni."
      },
      {
        providerId: "chatgpt",
        reason: "Une alternative polyvalente pour produire puis reformuler une synthèse."
      },
      {
        providerId: "gemini",
        reason: "Une autre option pour comparer différentes synthèses."
      }
    ],
    ideation: [
      {
        providerId: "chatgpt",
        reason: "Pour générer plusieurs pistes et les affiner par itérations."
      },
      {
        providerId: "claude",
        reason: "À essayer pour développer une idée en plan ou en étapes."
      },
      {
        providerId: "mistral-le-chat",
        reason: "Une autre option pour varier les propositions."
      }
    ]
  });

  function getRecommendations(task, providers) {
    const profile = profiles[task];
    if (!profile || !Array.isArray(providers)) {
      return [];
    }

    const providersById = new Map(providers.map((provider) => [provider.id, provider]));
    return profile.flatMap((recommendation) => {
      const provider = providersById.get(recommendation.providerId);
      return provider ? [{ ...recommendation, provider }] : [];
    });
  }

  return { getRecommendations, profiles };
});

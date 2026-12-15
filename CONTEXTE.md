# Contexte du projet Portail IA

## But

Portail IA, aussi présenté comme « L’atelier Portail IA », aide une personne à retrouver les assistants IA qu’elle utilise, à choisir un outil pour une tâche et à préparer du contexte réutilisable. C’est un portail et un organisateur de projets, pas un chat qui interroge plusieurs modèles. Le projet a commencé comme une application Windows ; une version web statique est maintenant publiée pour être testée depuis différents appareils.

## État actuel

- Application Windows Electron, version `1.0.18`, et version web statique.
- URL web publique : <https://zeimiro.github.io/portail-ia/>.
- Dépôt public : <https://github.com/Zeimiro/portail-ia>.
- Le workflow `.github/workflows/pages.yml` publie automatiquement le site sur GitHub Pages après chaque push sur `main`. `npm run build:web` construit les seuls fichiers nécessaires au site dans `dist-web/`.
- Le catalogue comprend Claude, ChatGPT, Gemini, Microsoft Copilot, GitHub Copilot, Perplexity, Mistral Le Chat et DeepSeek. Les logos identifient les éditeurs.
- L’interface comprend les recommandations par tâche, les parcours guidés intégrés et personnalisés, les projets, les modèles de prompts, les assistants enregistrés, la reprise d’activité et l’historique local.
- Le projet est conçu pour Windows ; la version web permet d’essayer l’interface dans un navigateur. Les sites des fournisseurs s’ouvrent séparément.
- Dernière vérification connue : `npm test` passe avec 28 tests ; le build web et son déploiement GitHub Pages ont réussi. L’URL et quelques ressources web ont répondu en HTTP 200.

## Choix importants à préserver

- **Aucune transmission automatique** : Portail IA n’appelle pas les modèles par API et n’envoie ni tâche, ni projet, ni document. L’utilisateur prévisualise puis copie explicitement le texte et le colle lui-même chez le fournisseur.
- **Identifiants chez le fournisseur** : le portail ne recueille ni ne stocke les mots de passe. Les sessions web de l’application Windows sont locales à cet appareil et ne sont pas incluses dans les exports.
- **Données locales, sans synchronisation** : projets, modèles, préférences, historique et parcours personnalisés restent dans le stockage local de l’application ou du navigateur courant. Ils ne sont pas transférés au dépôt ni automatiquement aux autres appareils. Seul un export explicite de projet peut être importé ailleurs, sans identifiants ni préférences locales.
- **Conserver la DA** : identité « atelier », palette violet / menthe / ambre, thèmes clair, sombre et dégradé ajustable, navigation latérale compacte, icônes de catégories et logos des éditeurs.
- **Préserver les données existantes** : ne pas écraser ou supprimer des projets, prompts ou parcours utilisateur sans action explicite.
- Le site GitHub Pages et son code source sont publics. Ne jamais ajouter de secret, identifiant ou donnée utilisateur au dépôt.

## Repères techniques

- `main.cjs`, `preload.cjs` : processus principal Electron et API locale sécurisée.
- `renderer.js`, `index.html`, `styles.css` : interface et interactions.
- `web-preview.js` : stockage local et fonctions de la version navigateur.
- `project-store.cjs`, `prompt-templates-store.cjs`, `activity-store.cjs`, `custom-journeys-store.cjs`, `appearance-store.cjs`, `services-store.cjs` : persistance et validation locale.
- `assistant-recommendations.js`, `guided-journeys.js`, `providers.json` : recommandations, parcours et catalogue.
- `project-transfer.js` : export et import de projets, sans préférences ou sessions locales.
- `scripts/build-web-site.cjs` et `.github/workflows/pages.yml` : assemblage et déploiement du site web.
- `.github/workflows/release.yml` : construction de l’installateur Windows et création d’une GitHub Release sur un tag `v*` correspondant à la version de `package.json`.
- `test/` : tests unitaires Node.js.

## Vérifications courantes

```powershell
npm test
npm run build:web
npm run web
```

Pour créer l’installateur suivant, `npm run release:next` incrémente la version, construit et archive l’installateur. Vérifier le résultat avant de créer/pousser le tag de release.

## À faire

1. Reproduire et résoudre l’échec NSIS déjà rencontré lors de la génération de l’installateur (`spawn UNKNOWN` pendant la création du programme de désinstallation). Cette panne n’a pas été retestée depuis ; ne pas annoncer un installateur téléchargeable avant un build réussi.
2. Après correction, construire et vérifier l’installateur Windows, puis publier une GitHub Release correspondant à la version de `package.json`.
3. Vérifier le parcours complet du site GitHub Pages sur un vrai autre appareil, notamment l’affichage mobile et le stockage local propre à ce navigateur. Les ressources et le déploiement ont été vérifiés, mais ce test physique n’est pas confirmé.

Mettre ce document à jour lorsque l’état, les décisions ou les tâches restantes changent. Vérifier les affirmations contre le code et l’état GitHub actuels avant de s’y fier.

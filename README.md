# Portail IA

Pour reprendre le projet dans une nouvelle session, lire d’abord [CONTEXTE.md](CONTEXTE.md). Les assistants de code qui chargent les instructions du dépôt sont également invités à le lire via `.github/copilot-instructions.md`.

Portail pour Windows. L’application démarre sans assistant préajouté : l’utilisateur choisit les IA à ajouter. Le catalogue comprend Claude, ChatGPT, Gemini, Microsoft Copilot, GitHub Copilot, Perplexity, Mistral Le Chat et DeepSeek. Un fournisseur absent du catalogue peut être ajouté avec son URL HTTPS.

## Choisir un assistant selon la tâche

La section de recommandations propose trois assistants du catalogue pour la rédaction, la recherche, le code, l’apprentissage, l’analyse ou la recherche d’idées. La première piste est accompagnée d’alternatives et d’une explication ; il s’agit d’un point de départ, pas d’un classement universel. Les fonctions disponibles dépendent du fournisseur, du compte et de l’abonnement. Le choix reste local : aucune tâche ni aucun document n’est transmis lors de l’ouverture d’un assistant.

## Navigation

Les recommandations, parcours guidés, projets, modèles de prompts, assistants et commandes d’ajout sont présentés dans des vues distinctes. La barre latérale gauche reste compacte avec les icônes ; elle révèle les noms au survol ou au clavier, et son bouton permet de l’épingler ouverte. Sur les appareils tactiles, le bouton sert à afficher les intitulés.

Les parcours « Préparer un entretien », « Créer ou améliorer un CV » et « Réviser un cours » créent un projet prérempli et ajoutent son prompt à la bibliothèque locale. Le projet est ouvert avec le prompt et une suggestion d’assistant sélectionnés ; ces choix sont conservés avec le projet sur cet appareil et peuvent être modifiés. Les noms sont rendus uniques en cas de doublon, sans remplacer les projets ou prompts existants. Rien n’est envoyé automatiquement à une IA. Vous pouvez aussi enregistrer jusqu’à 20 parcours personnalisés, qui restent dans le stockage local et ne sont pas inclus dans les exports.

L’accueil rassemble les projets récents et une courte liste d’actions effectuées dans le portail. Cet historique local conserve au plus 50 entrées (ouverture de projet, prévisualisation, copie ou ouverture d’un assistant) sans enregistrer le contenu copié ni les conversations avec les IA.

## Utilisation en développement

Installez Node.js 22.12 ou une version compatible, puis lancez dans ce dossier :

```powershell
npm install
npm start
```

Pour tester l’interface dans un navigateur sans lancer l’application Electron, exécutez `npm run web`, puis ouvrez `http://127.0.0.1:4173`. Cette préversion est locale à cet ordinateur et n’est pas publiée sur Internet. Ses raccourcis restent dans le stockage de ce navigateur, séparés de l’application installée ; les sites des IA s’ouvrent dans de nouveaux onglets et leurs connexions sont gérées par le navigateur.

Le site public permanent est déployé sur GitHub Pages à l’adresse `https://zeimiro.github.io/portail-ia/`. Chaque modification envoyée sur `main` déclenche la publication automatique. Pour construire localement les fichiers web publiés, utilisez `npm run build:web` ; le résultat isolé dans `dist-web/` ne contient que les fichiers nécessaires à la version navigateur. Sur l’URL publique, projets, modèles, préférences et historique restent dans le stockage local du navigateur utilisé : ils ne sont ni transférés entre appareils ni envoyés au dépôt.

Le dossier `.devcontainer` configure une prévisualisation privée dans GitHub Codespaces : le serveur est transféré sur le port 4173 avec visibilité privée. Seuls les comptes autorisés au dépôt/Codespace peuvent accéder à son URL temporaire.

Pour une IA du catalogue, choisissez « Ouvrir l’app » lorsqu’une application de bureau est configurée, ou « Navigateur » pour ouvrir son site officiel dans le navigateur par défaut. Sans application configurée, « Ouvrir dans Portail IA » reste disponible. Portail IA peut proposer l’installation d’une application Windows vérifiée (Claude, ChatGPT, Microsoft Copilot et DeepSeek), mais ne l’installe ni ne l’exécute lui-même ; l’utilisateur peut sélectionner son fichier `.exe` ou son raccourci `.lnk`.

Avant de proposer le téléchargement ou la sélection manuelle d’une application, Portail IA vérifie les entrées Windows « App Paths » et les raccourcis correspondants dans les menus Démarrer de l’utilisateur et de l’ordinateur. Cette recherche locale est limitée à ces emplacements, n’envoie aucune donnée et ne parcourt pas le disque entier. Si l’application est détectée, son chemin est enregistré localement et le bouton « Ouvrir » la lance directement. Si elle n’est pas trouvée, la page officielle et la sélection manuelle restent disponibles.

Si une connexion est nécessaire, elle se fait directement auprès du fournisseur ; Portail IA ne demande ni ne lit les mots de passe. Les sessions web du portail sont enregistrées séparément dans `%LOCALAPPDATA%\Portail IA\SessionData`, sur cet appareil, distinctes du navigateur habituel. Fermer Portail IA ne supprime pas ces sessions. Retirer une IA du portail peut proposer d’effacer sa session web ; cela ne déconnecte pas une application native, qui gère sa propre connexion.

Portail IA n’exporte ni ne synchronise les sessions ou les chemins vers les applications. L’installateur ne contient aucune IA ajoutée, session ou chemin d’application : sur un autre appareil, il faudra ajouter les IA et, au besoin, sélectionner leurs applications de nouveau. La liste est conservée dans `%LOCALAPPDATA%\Portail IA\services.json`, même après fermeture ou mise à jour. Les liens HTTPS personnalisés s’ouvrent dans le navigateur par défaut, dont les réglages de synchronisation sont indépendants de Portail IA.

L’historique des conversations n’est pas lu ni conservé par Portail IA : si le fournisseur propose cette fonction, il la conserve dans le compte auquel l’utilisateur s’est connecté.

## Espaces de travail par projet

Les projets regroupent un objectif, une catégorie libre, des consignes réutilisables, des notes et des documents texte locaux. La recherche porte sur le nom, la catégorie et le contenu. Les projets peuvent être archivés puis restaurés sans les supprimer. Les documents acceptés sont TXT, MD et CSV en UTF-8, jusqu’à 100 Ko chacun et 10 par projet ; ils ne sont pas inclus au contexte tant que l’utilisateur ne les a pas cochés. Le contenu cumulé des documents est limité à 1 000 000 caractères pour l’ensemble des projets. Dans l’application Windows, projets et documents sont enregistrés localement dans `%LOCALAPPDATA%\Portail IA\projects.json`. Dans l’aperçu web, ils sont enregistrés séparément dans le stockage local du navigateur ; ils ne sont pas synchronisés avec l’application Windows ni avec d’autres appareils. Les projets existants sont conservés lors de la mise à jour.

La bibliothèque de modèles de prompts est également locale à l’appareil (dans `%LOCALAPPDATA%\Portail IA\prompt-templates.json` pour Windows). Les modèles peuvent contenir `{{projet}}`, `{{categorie}}`, `{{objectif}}`, `{{contexte}}`, `{{notes}}` et `{{documents}}`, remplacés lors de la prévisualisation. Avant de copier le contexte ou le prompt, vérifiez le texte assemblé et les documents cochés ; la copie reste une action explicite et rien n’est transmis à une IA sans collage et envoi explicites par l’utilisateur. Si le navigateur bloque la copie automatique, le texte est présenté dans un champ à sélectionner manuellement.

Chaque projet peut être exporté dans un fichier JSON Portail IA puis importé sur un autre appareil ou dans l’aperçu web. L’export contient le nom, l’objectif, les consignes, les notes et les documents du projet ; il ne contient ni les sessions de connexion aux IA, ni les chemins des applications installées, ni l’assistant favori, le modèle associé, l’historique ou les autres préférences locales. Ces associations sont conservées sur l’appareil courant ; après import, vous pourrez choisir l’assistant et le modèle à nouveau. L’import ajoute une copie avec de nouveaux identifiants ; si un projet du même nom existe déjà, un suffixe « (importé) » est ajouté. Les fichiers d’import sont limités à 8 Mo et le projet importé reste soumis aux limites locales de stockage.

Portail IA n’interroge pas les IA par API et ne transmet pas les projets. L’utilisateur peut choisir de copier le contexte dans le presse-papiers, puis le coller lui-même dans une IA. Le presse-papiers peut contenir ce texte jusqu’à son remplacement. L’historique des conversations n’est pas importé ni conservé par Portail IA.

## Apparence

L’interface porte une identité « atelier » propre à Portail IA, avec son emblème de portail et des accents violet, menthe et ambre. Le menu « Thème » permet de choisir une apparence claire, sombre ou un dégradé personnalisé. Pour chaque couleur de fond, il est possible de choisir la teinte, son emplacement horizontal et vertical, ainsi que son intensité indépendante de 0 à 100 %. Cette préférence est enregistrée localement dans `%LOCALAPPDATA%\Portail IA\appearance.json` pour l’application Windows et séparément dans le stockage local du navigateur pour l’aperçu web ; elle n’est ni exportée avec les projets ni synchronisée entre appareils.

Les assistants du catalogue affichent le logo de leur éditeur — par exemple Claude/Anthropic ou ChatGPT/OpenAI — avec un repli sur une initiale pour les IA personnalisées.
Les marques sont présentées à titre d’identification et restent la propriété de leurs éditeurs respectifs.

## Créer l’installateur Windows

Après installation des dépendances, exécutez :

```powershell
npm run release:next
```

Cette commande incrémente la version de correctif, construit l’installateur NSIS, puis archive l’installateur et une copie du code source correspondant dans `release\history\v<version>\`. Seules les deux versions les plus récentes sont conservées. Pour chaque changement terminé, mettre à jour `CHANGELOG.md` avant de lancer cette commande.

L’installateur courant se trouve dans son dossier de version, par exemple `release\history\v1.0.3\Portail IA Setup 1.0.3.exe`. Pour revenir à une version, lancer son installateur archivé ; les raccourcis et sessions de l’utilisateur, conservés séparément dans `%LOCALAPPDATA%`, ne sont pas inclus dans l’archive et ne sont pas supprimés par cette opération.

Pour rebâtir la version déjà indiquée dans `package.json` (notamment dans le workflow GitHub), utilisez `npm run dist`. Comme cette commande archive aussi la version, elle échoue volontairement si cette version est déjà présente dans l’historique.

Les installateurs ne sont pas signés avec un certificat éditeur ; Windows peut afficher un avertissement SmartScreen.

## Publier un lien de téléchargement

Le workflow `.github\workflows\release.yml` construit l’installateur sur un runner Windows et le joint à une GitHub Release lorsqu’une étiquette correspondant à la version est poussée, par exemple `v1.0.3`. Une fois le projet publié sur GitHub et la release créée, son URL de release peut être partagée comme lien de téléchargement. Aucune publication ou URL publique n’est créée par ce dossier seul.

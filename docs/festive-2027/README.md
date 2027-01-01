# Le sourire de 2027

Depuis la racine, avec la configuration Symfony locale et la base de développement :

```sh
APP_ENV=dev php -S 127.0.0.1:8765 -t public tests/festive-router.php
```

Le routeur de test laisse les fichiers physiques au serveur PHP et transmet les URL virtuelles d’AssetMapper à Symfony. Ne pas l’utiliser en production.

Sur `http://127.0.0.1:8765/` ajouter `?festive=preview` ou `?festive=replay` pour forcer les vœux, `?festive=decorations` pour le décor seul, `?festive=off` pour la page habituelle ou `?festive=reset` pour réinitialiser uniquement l’affichage de prévisualisation dans la session. Ces options sont limitées à Symfony `dev` sur localhost, 127.0.0.1 ou ::1. Elles concernent la page courante. Sans paramètre, les règles normales s'appliquent.

## Configuration et retrait

- `public/assets/festive/config.js` : `enabled`, bornes UTC `startDate` et `endDate` (exclusive ; Bamako UTC+0), `duration` en ms, `enableDecorations`, `enableParallax`, `veilCenter`, `veilEdge`, `blur` en pixels, `particles`, `forcePreview` (local seulement). Les formes des chiffres sont spécifiques à 2027 : modifier `year` seul ne suffit pas pour une autre campagne.
- `welcome.css` : taille centrale `--unit`, logo, texte et bouton. `scene.js` : placements `props` et lumière. `decorations.js` : choix des emplacements. `decorations.css` : tailles et mouvements.
- Le script de `templates/base.html.twig` cible les seules routes vitrine listées. Hors campagne, seuls le point d’entrée et la configuration sont lus. La date est celle du navigateur, vérifiée à chaque navigation ; une page ouverte pendant la campagne expire automatiquement. Pour retirer la campagne, supprimer le bloc `cdos-festive-entry` puis `public/assets/festive/`.
- Une session correspond au `sessionStorage` de l’onglet, y compris en cas de restauration par le navigateur. L’animation apparaît à la première entrée de chaque nouvelle session, sans limite cumulée sur la campagne ; les rechargements et navigations dans la même session ne la relancent pas. Aucun compteur n’est conservé dans `localStorage`. Stockage bloqué : décor seul. Sans WebGL : année en texte. Réduction des mouvements : composition statique. Aucun envoi de compteur au serveur.
- Three.js 0.180.0 (MIT) : fichiers `build/three.core.min.js`, `build/three.module.min.js` et `LICENSE` du paquet npm `three` dans `public/assets/festive/three/`. Pas de compilation ni de CDN supplémentaire. La timeline et les géométries sont écrites en modules JavaScript natifs.

## Vérifications locales (sh, Node 24, PHP et Chrome)

```sh
php bin/console lint:twig templates/base.html.twig
node --test tests/festive.test.mjs
npm install --prefix var/festive-tools --no-audit --no-fund playwright-core@1.66.1
NODE_PATH=./var/festive-tools/node_modules node tests/festive-browser.cjs
NODE_PATH=./var/festive-tools/node_modules node tests/festive-browser.cjs --sessions
```

Libérer le port 8765 avant les tests navigateur. Les tests démarrent et arrêtent leur propre serveur local. Le premier produit les captures dans `var/` en masquant la barre Symfony au moment de la capture. Le second rouvre un profil Chrome éphémère et simule les dates côté client. Les ressources externes habituelles du site nécessitent un accès réseau. Les formulaires sont remplis mais pas envoyés.

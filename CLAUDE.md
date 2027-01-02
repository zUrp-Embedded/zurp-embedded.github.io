# CLAUDE.md — zurp-embedded-site

Site vitrine statique de **zUrp Embedded** (librairies et outils de dev pour l'embarqué, low-tech,
DIY), publié sur GitHub Pages (`https://zurp-embedded.github.io`). Un accueil, et une page par
produit : chaque dépôt de l'organisation GitHub zUrp-Embedded qui porte une fiche `9_Assets/zurp.yml`
en est un, lu au build. Le site est en anglais et en français. Il publie aussi le kit README de
l'organisation (son README, les en-têtes et le pied de page des README produit, leur mode d'emploi).

## Stack

- Astro 7, sortie statique, ESM, sur la version de Node de `.node-version`. CSS dans les composants,
  sans framework ; peu de JavaScript côté lecteur, et chaque page se lit sans lui.
- sharp (les images), markdown-it et Mustache (les textes), js-yaml ; les tests avec `node:test`.
- **zurp-o-matic**, le moteur : une copie, commune à plusieurs sites, qui lit les dépôts membres et en
  tire le catalogue, écrit le kit README et tient les langues. Le site l'importe par chemin relatif.
- CI : `.gitea/workflows/ci.yml` joue `## Test`. Déploiement : `.github/workflows/deploy.yml`, à chaque
  push sur `main`, à l'appel d'un dépôt produit, et une fois par jour.

### Carte du dépôt

| Où | Quoi |
|---|---|
| `src/pages/` | l'accueil (`index.astro`), la page d'un produit (`[slug]/index.astro`), et les fichiers servis : images de marque (`brand/`), textures, icônes, firmware, banc web et images de manuel d'un produit |
| `src/layouts/V2Layout.astro` | le `<head>`, la palette, les polices et le papier de chaque page |
| `src/components/v2/` | l'en-tête, le pied, le bloc, la tuile, les sections d'une page produit, les langues |
| `src/lib/` | la logique : lecture de `content/`, langues, interprétation des fiches, modèle d'une page produit (`sheet-page.mjs`), manuels, images dessinées, scripts des pages |
| `src/data/catalog.ts`, `src/content.config.ts` | le catalogue tel que les pages le lisent ; son chargement |
| `src/assets/` | la marque, les polices, les textures (`matiere/`), le certificat de l'accueil (`home/`), les plans d'ingénieur (`placeholders/`) |
| `content/` | tout texte destiné au lecteur, en anglais (`site.yml`, `catalog.yml`, `licences.yml`, `placeholders.yml`, `home/`) ; `fr/`, le français ; `readme-kit/`, les gabarits du kit. Son `README.md` dit ce qui est où |
| `scripts/check-dist.mjs`, `scripts/lib/check-*.mjs` | le contrôle du site construit, un module par sujet ; les règles de chacun sont en tête de son fichier |
| `scripts/ci/` | les recettes de la CI, posées par la fleet : se gardent telles quelles |
| `test/` | les tests du site ; `test/support/`, ce qu'ils partagent |
| `zurp-o-matic/` | le moteur : `catalog/`, `readme-kit/` (ses gabarits), `install/`, `lang/`, `member-check/`, `setup/` (sa mise en place), `test/` ; ses versions dans `CHANGELOG.fr.md` |
| `zurp-o-matic.yml` | la configuration du moteur pour l'organisation : vocabulaire, champs d'une fiche, fichiers lus |
| `catalog-simulator/` | de faux dépôts produit, pour construire hors ligne ; son `README.md` dit quel cas porte chacun |
| `public/` | copié tel quel : la page 404, `robots.txt` |
| `readme-kit/` | une page qui dit où le kit est publié |
| `.gitea/`, `.github/` | la CI ; le déploiement |
| `astro.config.mjs`, `.node-version`, `sommes-ci` | le build ; la version de Node, et la somme de son archive pour la CI |

Le build écrit le site dans `dist/`, et le catalogue lu dans `.zurp-catalog/` (ignorés par git).

## Commands

- `ZURP_CATALOG=simulator npm run dev` — serveur de développement.
- `ZURP_CATALOG=simulator npm run build` — construit `dist/`. `ZURP_CATALOG=github` lit l'organisation
  sur GitHub (jeton facultatif : `ZURP_GITHUB_TOKEN`).
- `node scripts/check-dist.mjs` — après un build : contrôle `dist/`.
- `npm run readme-kit` — après un build : écrit le kit dans `.zurp-catalog/readme-kit/` ; puis
  `node zurp-o-matic/kit-urls.mjs` : chaque URL du site que cite le kit est un fichier de `dist/`.
- `npm test` — les tests du site ; un seul :
  `node --test --test-name-pattern='<motif>' test/catalog.test.mjs`. Plusieurs lisent `dist/` : sans
  build, ils sont sautés et le disent.
- `node --test zurp-o-matic/test/*.test.mjs` — les tests du moteur, sur ses propres données.
- `node zurp-o-matic/integrity.mjs` — le dossier du moteur contre son manifeste. Hors de `## Test`, à
  dessein (`ci.yml` dit pourquoi) : la CI et le déploiement le jouent à part.
- `node zurp-o-matic/publish-gate.mjs` — la porte du déploiement : refuse un catalogue qui n'a pas été
  lu sur GitHub.
- `node zurp-o-matic/config.mjs <org | site | org-readme-repo>` — une valeur de `zurp-o-matic.yml`.

## Conventions

- **Ce fichier** porte ce qu'un agent doit savoir avant de toucher au dépôt : la pile, la carte, les
  commandes, les règles qui valent partout, les pièges. N'y entrent pas : une cote, la description
  d'une page, ce que vérifie un contrôle, l'histoire d'une décision (numéro de ticket, date). Une règle
  ou un choix voulu s'écrit en commentaire là où il s'applique, ou en tête du contrôle qui le tient ;
  l'histoire est dans git. `test/claude-md.test.mjs` en borne la taille.
- **Avant de changer un comportement ou une cote, lis les commentaires du fichier et de son
  contrôle** : ce qui ressemble à un défaut y est souvent dit voulu.
- **Un texte se change dans `content/`**, jamais dans `src/` ni `scripts/`, et dans `content/fr/` quand
  une page le montre. Un texte ajouté est déclaré montré (`SHOWN_TEXTS` de `src/lib/content.mjs`) ou non
  (`UNSHOWN_TEXTS`, avec sa raison). Le français a tous ses accents et le ton du site, jamais du mot à
  mot ; les noms ne se traduisent pas. Le mode d'emploi du kit (`content/readme-kit/guide.md`) est en
  français seulement.
- **Le moteur ne se modifie jamais ici.** Ce qui lui manque se demande à zurp-o-matic. Le mettre à
  jour : remplacer `zurp-o-matic/` en entier (`SHA256SUMS` et `.gitattributes` compris), faire les
  « Actions » de son `CHANGELOG.fr.md`, puis `node zurp-o-matic/integrity.mjs` et `## Test`.
- **Aucune liste de produits tenue à la main** : le site publie ce qu'il découvre. Un produit de plus
  est un dépôt de plus dans l'organisation (et dans `catalog-simulator/repos/`, hors ligne).
- **Un contrôle ne refuse pas les mots d'un projet** : un refus arrête la publication de tout le site.
  Une règle sur les mots du site se lit là où le site écrit, jamais dans le texte d'une fiche ou d'un
  manuel. Un texte de projet passé à `String.replace` l'est par une fonction (« $1 », « $& »).
  Basilisk, au simulateur, écrit ces cas.
- **Prouver qu'un contrôle est branché** dans `scripts/check-dist.mjs` : une altération de plus dans un
  `assertRefused` (`test/support/altered-dist.mjs`), jamais un passage de plus, qui relit tout le site.
  Les altérations qui ne se masquent pas partagent une copie de `dist/`. Les cas d'un contrôle se jouent
  sur sa fonction. Un contrôle qui ne lit que le CSS passe par `oncePerCss`.
- **Une page du site porte toutes ses langues** et le lecteur en voit une, la sienne ; sans JavaScript,
  l'anglais (`src/lib/languages.mjs`).
- **Deux largeurs de bascule seulement**, nommées dans `src/lib/breakpoints.mjs` et écrites nulle part
  ailleurs : un style écrit `@media (width >= --desktop)`, un `sizes` `under('desktop')`, un contrôle
  `BREAKPOINTS.desktop`. Pas de palier de plus, et aucun `flex-wrap` qui change la mise en page à une largeur
  à lui. Un test qui lit les styles de `src/` passe par `test/support/source-css.mjs`.
- **Les images de l'humain** (`src/assets/brand/`, `src/assets/matiere/`, `src/assets/home/`) restent à
  l'octet près : c'est le build qui les réencode.
- **Une adresse sous `/brand/` ne change jamais** : des README la citent (`src/lib/brand-images.ts`).
- **La page 404 et les mesures de l'en-tête sont communes aux trois sites de zUrp Industries**. La page
  (`public/404.html`, hors charte à dessein) ne se touche pas ici, pas même pour la reformater ; les
  mesures, `src/components/v2/SiteHeader.astro` dit lesquelles. Un changement se décide avec l'humain et
  se fait dans les trois sites.
- **La norme des dépôts produit** est dans `content/readme-kit/guide.md` (README § 2, arborescence et
  fiche § 5, manuel § 7). Celle de leur README est réduite à une courte liste obligatoire, voulu : le
  reste est libre. Le kit généré ne se commite pas.
- Une note dans un gabarit Astro s'écrit `{/* … */}`, jamais `<!-- … -->`, qui serait servi. Le
  `<script>` d'une page se place dans son layout : écrit après lui, il serait servi après `</html>`.
- Le code ne porte pas d'en-tête de révision. Les lignes `SOURCE:` et `REVISED:` héritées du moteur
  disent une provenance vraie : elles restent telles quelles, sans en ajouter ni les tenir à jour.

## Gotchas

- `ZURP_CATALOG` n'a aucun défaut : un build sans source échoue. En local et en CI Gitea, toujours
  `simulator` ; seule la publication le refuse.
- `scripts/check-dist.mjs` et le kit lisent le catalogue du dernier build ; `kit-urls.mjs` lit le kit
  et `dist/`. Dans l'ordre : build, contrôle, kit, URL.
- Une fiche invalide ne fait pas échouer le build : sans `name`, `section` ou `status` utilisable, son
  produit est sauté ; pour tout autre défaut, il est publié sans la donnée fautive, et une section ou un
  statut hors du vocabulaire, tel qu'écrit (`strict: false` de `zurp-o-matic.yml`). Lis le rapport du catalogue,
  en fin de build : c'est lui qui le dit.
- Un catalogue vide fait échouer `scripts/check-dist.mjs` : voulu. Le déploiement échoue donc tant
  qu'aucun dépôt de l'organisation n'a de fiche.
- Les sections et les statuts sont à la fois dans `zurp-o-matic.yml` et dans `content/catalog.yml`, les
  onglets du manuel dans `zurp-o-matic.yml` et `content/site.yml` : les deux se changent ensemble.
- Le simulateur est une donnée de test : ses fiches et affiches gardent les produits astro du site
  d'origine. Ses manques et ses écarts sont voulus : Berserker sans affiche, Wyvern sans accroche ni
  catégorie, Sphinx et Golem hors du vocabulaire, des fiches non traduites.
- L'en-tête du README de l'organisation (`content/readme-kit/org-readme.md`) est écrit en clair :
  `test/catalog.test.mjs` le compare à une référence.
- Un nom de police que Pango lit mal ou ne trouve pas, dans `sharp({ text })`, est remplacé sans
  erreur : juste en local, faux sur le runner. Un nom qui finit par un mot de style (« Expanded », « ExtraBold », « Condensed »)
  prend une virgule après lui. Un texte incrusté de plus s'ajoute à `TEXTS` de
  `test/support/image-texts.mjs`, qui le mesure avec deux lettres : une seule ne distingue pas les
  polices.
- Vite avertit au build qu'une texture `/texture/<id>.webp` « didn't resolve at build time » : attendu,
  une route la sert. Les PNG lourds se lisent par leur chemin, jamais par un `import` : Astro copierait
  l'original dans `dist/`, au-dessus du plafond de poids.
- Le fond de la page (`html`) s'écrit en propriétés longues (`background-color`, `background-image`) :
  `scripts/lib/check-a11y.mjs` ne sait pas lire un raccourci `background` qui porte une image.

## Test

```sh
command -v node >/dev/null && command -v npm >/dev/null && [ "$(node -v)" = "v$(cat .node-version)" ] || { echo "Prérequis absent : node et npm (la version de .node-version)."; exit 75; }
{ node -v && cat package-lock.json; } | cmp -s - node_modules/.pret || { rm -rf node_modules && npm ci --no-audit --no-fund --no-update-notifier && { node -v && cat package-lock.json; } >node_modules/.pret; } || { echo "Prérequis absent : les dépendances npm de package-lock.json."; exit 75; }
ZURP_CATALOG=simulator ASTRO_TELEMETRY_DISABLED=1 node_modules/.bin/astro build
node scripts/check-dist.mjs
node zurp-o-matic/readme-kit.mjs
node zurp-o-matic/kit-urls.mjs
node --test test/*.test.mjs
node --test zurp-o-matic/test/*.test.mjs
```

## Harness

```
scripts/check-dist.mjs scripts/lib/check-a11y.mjs scripts/lib/check-arrival.mjs scripts/lib/check-block.mjs scripts/lib/check-charte.mjs scripts/lib/check-document.mjs scripts/lib/check-fonts.mjs scripts/lib/check-frames.mjs scripts/lib/check-home.mjs scripts/lib/check-icons.mjs scripts/lib/check-install.mjs scripts/lib/check-languages.mjs scripts/lib/check-manual.mjs scripts/lib/check-not-found.mjs scripts/lib/check-page.mjs scripts/lib/check-reflow.mjs scripts/lib/check-shell.mjs scripts/lib/check-slip.mjs scripts/lib/check-stacking.mjs scripts/lib/check-stuck.mjs scripts/lib/check-style.mjs scripts/lib/check-tabs.mjs scripts/lib/check-texture.mjs test/a11y.test.mjs test/block.test.mjs test/breakpoints.test.mjs test/catalog.test.mjs test/charte.test.mjs test/check-dist.test.mjs test/claude-md.test.mjs test/deploy.test.mjs test/document.test.mjs test/expected-languages.test.mjs test/fonts.test.mjs test/heading-arrival.test.mjs test/home.test.mjs test/icons.test.mjs test/image-texts.test.mjs test/install.test.mjs test/languages.test.mjs test/manual.test.mjs test/not-found.test.mjs test/page.test.mjs test/placeholders.test.mjs test/posters.test.mjs test/product-icons.test.mjs test/reflow.test.mjs test/scroll-frames.test.mjs test/shell.test.mjs test/slip.test.mjs test/stacking.test.mjs test/stuck.test.mjs test/style.test.mjs test/support/altered-dist.mjs test/support/image-texts.mjs test/support/served-font.mjs test/support/source-css.mjs test/tabs.test.mjs test/texture.test.mjs zurp-o-matic/test/artifacts.test.mjs zurp-o-matic/test/catalog.test.mjs zurp-o-matic/test/config.test.mjs zurp-o-matic/test/frontier.test.mjs zurp-o-matic/test/integrity.test.mjs zurp-o-matic/test/kit.test.mjs zurp-o-matic/test/languages.test.mjs zurp-o-matic/test/manual-links.test.mjs zurp-o-matic/test/manual.test.mjs zurp-o-matic/test/member-check.test.mjs zurp-o-matic/test/natures.test.mjs zurp-o-matic/test/packages.test.mjs zurp-o-matic/test/problems.test.mjs zurp-o-matic/test/publish.test.mjs zurp-o-matic/test/seedfault-release.mjs zurp-o-matic/test/seedfault.test.mjs zurp-o-matic/test/snapshot.test.mjs zurp-o-matic/test/stamp.test.mjs zurp-o-matic/test/support.mjs zurp-o-matic/test/text-line.test.mjs zurp-o-matic/test/data/lib/reading.mjs
```

# Simulateur du catalogue

**Date** : 2026-10-06
**Dernière révision** : 2027-01-02
**Statut** : actif — source `ZURP_CATALOG=simulator` du build (tests, CI Gitea)
**Référencé par** : `zurp-o-matic/catalog/source.mjs`, `zurp-o-matic/catalog/loader.mjs`, `zurp-o-matic.yml` (`files.simulator`), `CLAUDE.md` (`## Test`)

Des dépôts produit imités, pour construire le site sans réseau ni jeton GitHub. Ils sont lus par le
même code que les dépôts de l'organisation (le moteur, `zurp-o-matic/catalog/source.mjs`) : seul le « backend » change.

```
repos/<nom>/…            l'arbre du dépôt <nom> : 9_Assets/zurp.yml et ses images, 9_Assets/manual/, LICENSE-HARDWARE
releases/<nom>.json      ses releases, comme l'API GitHub les liste, SANS `assets` ; absent = aucune release
releases/<nom>/<tag>/…   les fichiers attachés à sa release <tag> ; absent = aucun
licenses/<nom>.json      sa licence, comme l'API GitHub la donne dans la liste des dépôts ; absent = aucune
```

**Berserker n'a pas d'affiche** : sa fiche nomme `poster: berserker.webp`, absent du dépôt. Le build le publie sans affiche (un avis
`poster-left-out` au rapport, un avertissement du contrôle d'un membre), et le site montre à sa
place, sur sa tuile et dans sa carte sociale, l'affiche provisoire que son slug choisit
(`src/lib/placeholder-posters.mjs`, `placeholderFor`) : c'est le produit sans affiche du simulateur.

**Basilisk écrit son accroche, sa catégorie, le texte alternatif de son affiche et les trois données
du « Bureau of Measures » par langue** (ticket #57, moteur 7ec8e70) : `tagline:`, `category:`,
`posterAlt:` (qui porte « $10 », « $1 » et « $& », à dessein : un remplacement naïf les déforme), `measurements:`, `fileStatus:` et
`installCommand:`, puis `en:` et `fr:`. Le moteur les livre telles qu'écrites, l'interprétation du
site juge chaque langue des trois données seule ; sa page et sa tuile portent les deux langues de
l'accroche, son cartouche les deux de sa catégorie, sa commande d'installation, sa fiche de mesure,
ses mesures et l'état de son dossier une version par langue — les sections, leurs ancres et les
onglets de classement une seule fois —, et le lecteur en voit une (l'anglais sans JavaScript) ; le
README de l'organisation écrit les deux langues de l'accroche. Ses mesures tiennent en une seule passe
(« 1 pass », « 1 passe »), et la seconde est une égalité : 10,2 contre 10, un écart affiché ×1.0, sans
gagnant (ticket #196). Ses onglets Overview et Example sont
eux aussi en deux langues (plus bas). C'est le seul produit du simulateur à tenir deux langues : les pages de
tous les autres restent celles qu'elles étaient avant les langues.

**Le français et l'anglais sont attendus d'un membre** : chaque produit du simulateur à qui l'un
manque donne un avis `org-notice` au rapport, un seul, qui nomme ses champs et ses onglets
(`src/lib/expected-languages.mjs`) — tous, Basilisk compris (plus bas), sauf Wyvern, qui n'écrit ni
champ de l'organisation ni manuel. À dessein : ces fiches ne se traduisent pas.

**Les fichiers attachés à une release** sont ceux de son dossier `releases/<nom>/<tag>/` : le
simulateur les liste comme GitHub (`assets` de chaque release : `{ id, name, size,
browser_download_url }`, la taille lue sur le disque, l'adresse construite comme GitHub la donne :
`https://github.com/<org>/<dépôt>/releases/download/<tag>/<nom>`) et les sert tels quels. Un
`assets` écrit dans `releases/<nom>.json` est refusé : le dossier est la seule vérité. C'est là
qu'un produit attache ce qu'il publie (la page produit n'en montre aucun fichier ; leur norme sera
écrite au § 6 de `content/readme-kit/guide.md` quand un produit en aura besoin).

- **Basilisk** (ESP) : sa release `v0.1.0` porte un `manifest.json` d'ESP Web Tools valide pour deux
  familles de puces (`ESP32-S3`, `ESP32-C3`, une image fusionnée chacune) et un banc web,
  `basilisk_0.1.0_bench.html` ; sa release `v0.2.0`, plus récente, n'a qu'une image et pas de
  manifeste (ses fichiers « en cours d'attache »), plus un banc au contenu différent,
  `basilisk_0.2.0_bench.html`. Le build publie donc l'ESP et le banc de `v0.1.0` — un banc ne rend
  pas une release installable, celui de `v0.2.0` n'est ni téléchargé ni publié —, et la version du
  produit reste `v0.2.0`.
- **Maelstrom** (STM32) : sa release `v0.1.0` porte un `.hex`.
- **Cyclops** (Raspberry Pi) : sa release `v0.1.0` porte un `.img.xz`.

**Les manuels** (norme : § 7 de `content/readme-kit/guide.md`) sont des manuels de
démonstration, pas ceux des produits :

- **Basilisk** (`repos/basilisk/9_Assets/manual/`) exerce toute la norme : `overview.en.md` (un
  en-tête `---`, une image de plus de 600 Ko, `images/basilisk-on-the-bench.png`, que le site sert
  réencodée sous le plafond ; un lien vers un autre onglet, un vers un titre du même fichier, un vers
  un titre d'un autre, un vers un fichier du dépôt, un lien absolu dont le texte porte une flèche ↗, les
  mots « filed with » et « low-tech-diy », deux anciennes mentions du site qu'un projet peut écrire —
  sa fiche les écrit aussi, dans `fileStatus` —, du HTML brut — une balise et un `<script>` — affiché en texte) et `overview.fr.md` :
  l'onglet Overview en deux langues, toutes deux publiées, le lecteur en voit une, chacune avec un
  titre `## Firmware`, la même ancre, et un lien vers le sien ;
  `example.en.md` et `example.fr.md`, un cas suivi du début à la fin, inventé, dans les deux
  langues, aux mêmes titres : l'adresse d'un titre de l'un mène le lecteur de l'autre à son pendant
  (`src/lib/heading-arrival.mjs`), quand celle d'un titre d'Overview le mène au bloc ; pas
  d'`assembly` (onglet absent) ; `setup.fr.md` seul (montré à tout lecteur, marqué comme écrit en
  français seulement et `lang="fr"`), avec des liens vers ses titres : un accent, une ponctuation, deux
  titres au même texte ; `usage.en.md`, qui porte un titre de niveau 1, un lien `#calibration` vers
  un titre qui n'existe pas, un lien vers le titre `## Firmware` d'`overview.fr.md`, que seul le lecteur
  français voit (l'anglais arrive au bloc Overview : les deux versions n'ont pas les mêmes titres), une image manquante, seule dans un
  lien qui disparaît avec elle, et une image hors de `9_Assets/`, un lien que son auteur a laissé vide, retiré aussi : quatre
  avertissements du rapport du catalogue — les deux images, des problèmes du moteur
  (`manual-left-out`) ; le titre, affiché sous le titre de son bloc, et le lien, dont le texte est
  affiché sans lien, des remarques de l'interprétation du site (`org-notice`, `src/lib/manual.mjs` : le
  moteur n'examine ni les titres ni les liens).
  Les fichiers hors du vocabulaire des onglets (`content/site.yml`, `product.manual.tabs`) :
  `api.en.md` (un onglet qui n'existe pas) et `notes.en.md`, livrés par le moteur et signalés par
  l'interprétation du site (`org-notice`), et `Overview.md` (un nom d'onglet, mais avec une
  majuscule et sans langue), qui n'est pas nommé `<nom>.<langue>.md` : un avertissement du moteur
  (`manual-left-out`) — aucun n'est publié ;
  `wiring-diagram.png`, une image à la racine de `manual/` qu'aucun fichier ne montre, et
  `drafts/assembly.en.md`, dans un sous-dossier : ni signalés, ni publiés. Chacun de ces `.md` porte
  le marqueur `ZURP-NOT-PUBLISHED`, que `scripts/check-dist.mjs` ne doit trouver dans aucun fichier
  de `dist/`. Un dernier avis de l'interprétation (`org-notice`) dit les langues qui manquent à
  Basilisk : l'anglais de Setup et le français de Usage ; pas sa `description`, écrite une seule fois,
  qui ne compte jamais.
- **Cyclops** (`repos/cyclops/9_Assets/manual/`) a un manuel sans `setup.*.md` et une installation
  (son `.img.xz`) : sa page n'a pas de bloc Setup — elle ne montre pas l'installation.
- **Chimera** (`repos/chimera/9_Assets/manual/`) écrit les cinq onglets du vocabulaire, en
  anglais : sa page, qui a aussi des mesures et un état du dossier, montre tous les blocs dans leur
  ordre — Overview, Measurements, Example, Assembly, Setup, Usage, File status : sept, le plus qu'une
  page puisse en avoir. Son `setup.en.md` a un titre
  « Setup » et un lien `#setup` vers lui ; l'ancre publique `#setup` reste celle du bloc. Son `usage.en.md` porte les
  quatre textes qui élargiraient une page de 320 px : une ligne sans espace, un long code en ligne,
  un bloc de code, un tableau large (`scripts/lib/check-reflow.mjs`), puis un tableau de commandes, dont
  aucune ne se coupe : les deux tableaux défilent dans leur cadre, que le clavier atteint
  (`scripts/lib/check-frames.mjs`).
- Les autres produits n'ont pas de manuel (Maelstrom, par exemple, n'a que son installation).
- La page d'un produit montre son manuel, un bloc par onglet écrit ; elle ne montre ni
  l'installation, ni le banc (le template « Bureau of Measures ») : le site les lit et sert leurs
  fichiers à leurs routes.

**Les données facultatives de la fiche** (ses mesures, l'état de son dossier, sa commande
d'installation ; norme : § 5 de `content/readme-kit/guide.md`) sont portées par **Gremlin**
(`repos/gremlin/`), une lib de démonstration — ni un vrai produit, ni de vraies mesures. Sa fiche
exerce une mesure où le produit gagne (plus bas est mieux, et plus haut est mieux), une où la
référence gagne, une sans comparaison, une sans protocole (écartée seule par l'interprétation du site, nommée au
rapport du catalogue), les quatre états du dossier et une commande d'installation. Gremlin n'a ni release,
ni manuel, ni licence ; son statut est `wip` (aucun produit du simulateur n'est `released` : le
README de l'organisation en dépend). Gremlin ne déclare pas `illustrative` : sa page porte le
tampon MEASURED.

**Gremlin nomme aussi une image pour l'en-tête de son README** (`readmeImage: gremlin-dashboard.png`,
un tableau de bord factice), la seule fiche du simulateur à le faire : son bloc
`readme-kit/repos/gremlin.md` montre cette image à la place de l'affiche ; sa page, sa tuile, sa carte
d'aperçu et le README de l'organisation gardent l'affiche (`gremlin.png`), et rien de `dist/` ne porte
l'autre image. Les cas d'une image absente ou illisible sont montés par `test/catalog.test.mjs`.

**Mirage** (`repos/mirage/`) est le cas contraire : une lib dont la fiche porte des données de
test et le déclare (`measurements.illustrative: true`), comme libcoadd avant son banc. Ses mesures
— une où le produit gagne, une où la référence gagne, une sans comparaison — nomment des références
fictives (Lorem Stack, Ipsum Coadd) ; la première, celle de la fiche agrafée, gagne d'un facteur 500,
le seul du simulateur à 10 ou plus, que la page écrit entier (`×500`, jamais `×500.0`) ; sa page montre la mention `ILLUSTRATIVE DATA — NOT A
MEASUREMENT` sur la fiche de mesure, le tampon SPECIMEN dans la section des mesures, et aucun
tampon MEASURED. Elle n'a ni
état du dossier, ni commande d'installation, ni release, ni manuel, ni licence ; son statut est
`wip`.

**Chimera** (`repos/chimera/`) est une lib en lorem dont la fiche écrit ses textes aussi longs que
le contrat le permet : un commit de 40 caractères (le tampon MEASURED en montre les 7 premiers, le
champ COMMIT de la fiche de mesure le montre entier), une machine d'un seul mot de 65 caractères,
une statistique, une catégorie, des quantités, des unités, un nom de référence, un texte de l'état
du dossier et une commande d'installation en mots sans espace. C'est le cas de la fiche de
zurp-o-matic en ligne (son commit de 40 caractères mettait sa page 87 px au-delà d'un écran de
320 px) : la garde de `scripts/check-dist.mjs` (`scripts/lib/check-reflow.mjs`) l'éprouve à chaque
build. Son nom et les mots de sa phrase restent courts : la page d'accueil, qui les montre aussi,
n'est pas l'objet de la garde. Elle n'a ni release, ni licence ; son manuel est plus haut ; son
statut est `wip`.

**Wyvern** (`repos/wyvern/`) est un outil dont la fiche n'écrit aucun des champs propres à
l'organisation (`sheetFields` de `zurp-o-matic.yml` : `tagline` et `category` attendus, les autres
facultatifs) : son nom, sa section, son statut et une vraie affiche (celle de Chimera et de Mirage),
rien d'autre. Le build la publie, son rapport portant un avis `sheet-field-missing` pour `tagline`
et un pour `category` (le contrôle d'un membre les écrit en avertissement, et passe), et rien ne tient la place d'un champ absent : sa page n'a ni phrase sous le nom ni case CLASS au
cartouche, et sa description meta est celle du site ; sa tuile n'a pas d'accroche, son affiche y est
nommée par le nom du produit ; sa carte d'aperçu n'a pas de ligne de slogan ; sa ligne du tableau
des projets n'a ni accroche ni le « — » qui l'introduit. Elle n'a ni release, ni manuel, ni licence ;
son statut est `wip`.

**Golem** (`repos/golem/`) et **Sphinx** (`repos/sphinx/`) sortent du vocabulaire de
l'organisation (`vocabulary` de `zurp-o-matic.yml`), chacun à dessein (le principe de l'humain du
2026-12-03 : le moteur bloque le danger, signale l'inattention, respecte l'intention) : le build
publie chacun tel qu'écrit, avec un avis `sheet-off-vocabulary` au rapport du catalogue.

- **Golem**, une lib, écrit un statut hors du vocabulaire, `retired` : la case STATUS de sa page et
  son badge de statut (`brand/status/golem.json`, sur le gris `statusBadge.otherColor` de
  `content/catalog.yml`) disent sa valeur telle qu'écrite.
- **Sphinx**, un outil, écrit une section hors du vocabulaire, `observatories` : l'accueil lui donne
  une étagère après les sections connues, titrée par sa valeur telle qu'écrite, et le pied de sa page
  dit « Sphinx · filed under observatories ».

**Golem et Sphinx nomment aussi une icône** (`icon`, un champ du moteur), que le tableau des projets du README de
l'organisation montre à la place de la miniature de leur affiche, et le site nulle part : Golem un
dessin à lui, `golem-icon.png`, au fond transparent ; Sphinx le fichier de son affiche, `sphinx.png`, un
usage normal que rien ne signale. Les autres fiches n'en nomment pas. Les icônes absentes, illisibles,
mal nommées ou écrites par langue sont montées par `test/product-icons.test.mjs`.

Leur fiche porte tous les champs de l'organisation ; leur affiche est l'image de démonstration de
Mirage, chacune à ses propres octets (un commentaire PNG de plus) : une copie à l'octet près serait
la même image pour Astro, nommée d'après un seul de ses produits, et l'image d'aperçu des pages de
Chimera, Mirage et Wyvern changerait de nom. Ils n'ont ni release, ni manuel, ni licence.

Les autres fiches ne portent aucune de ces données.

Ces fichiers sont de petits fichiers texte factices : **ce ne sont ni des firmwares, ni des
images, ni des bancs** (les deux pages de banc ne pilotent rien).

Les noms de dossier sont en minuscules : ils font l'URL du dépôt, donc le lien « Source ».

**Il n'est jamais déployé** : il se construit partout, GitHub Actions compris, mais la porte de
publication (`zurp-o-matic/publish-gate.mjs`, avant tout envoi de `.github/workflows/deploy.yml`) ne
laisse passer qu'un catalogue lu sur GitHub.

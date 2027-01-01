# CLAUDE.md — zurp-embedded-site

Site vitrine statique de **zUrp Embedded** (librairies et outils de dev pour l'embarqué, low-tech,
DIY), en Astro, publié sur GitHub Pages (`https://zurp-embedded.github.io`) par
`.github/workflows/deploy.yml`. Son catalogue est lu par le moteur commun, `zurp-o-matic/` (une copie,
identique à l'octet près à celui de zurp-o-matic, qui ne se modifie jamais ici), configuré pour
l'organisation GitHub **zUrp-Embedded** par `zurp-o-matic.yml` ; le site est en anglais et en français (ses
propres textes dans les deux langues, le lecteur voit la sienne), son style est celui du template
« Bureau of Measures » retenu par l'humain.

## Stack

- Astro (Node 24, `engines` de `package.json`), ESM. Une structure fixe d'un côté (`src/`,
  `scripts/` : structure et logique), les ressources de l'autre : **`content/`**, à la racine, porte
  tout texte destiné au lecteur (YAML pour les données courtes, Markdown pour la prose et les
  gabarits, marqueurs Mustache), en anglais ; **`content/fr/`** porte, sous le même nom de fichier,
  le français de chaque texte qu'une page montre, et rien d'autre. `content/README.md` dit ce qui
  est où ; `src/lib/content.mjs` le lit.
- **Le moteur, `zurp-o-matic/`**, lit les dépôts membres de l'organisation et en tire le catalogue
  (sources GitHub et simulateur, lecture et validation des fiches, loader Astro et snapshot
  `.zurp-catalog/`, assemblage, rapport, manuel, lecteur du snapshot `catalog/built.mjs`), le kit
  README (`readme-kit.mjs`), la vérification de ses URL du site contre `dist/` (`kit-urls.mjs`), la
  porte de publication (`publish-gate.mjs` : seul un snapshot lu sur GitHub se publie) et l'outil
  d'installation (`install/` : le manifeste ESP Web Tools, le banc, les liens `.hex` / `.img.xz`, ce
  que servent les routes `firmware` et `bench`, le garde de `dist/`) et le tampon de build
  (`build-stamp.mjs` : le jour et le commit construit, des données que le pied de page met en
  page). Hors de cet outil, il ne connaît aucun format, et il ne rend aucune page. C'est une copie : il se met à jour en remplaçant son dossier par
  celui de zurp-o-matic, jamais en le modifiant ici. Le site l'importe par chemin relatif. Il porte
  aussi `zurp-o-matic/setup/`, la mise en place du moteur dans une organisation GitHub, d'une org
  vide à un site en ligne (`README.md`, en anglais), et son workflow de déploiement de référence
  (`deploy.yml`, à copier en `.github/workflows/deploy.yml` d'un site) : de la documentation du
  moteur, que le site ne lit ni ne lance — son déploiement est son propre
  `.github/workflows/deploy.yml`. Trois outils du moteur v1.1.0 ne servent pas encore au site :
  `catalog/manual-links.mjs` (les liens et les ancres d'un manuel), `text-line.mjs` (une ligne de
  texte dans une image) et `seedfault.mjs` (un projet fictif, pour éprouver une installation neuve).
  Ce que change chaque version et ce qu'un site fait pour la prendre : `zurp-o-matic/CHANGELOG.fr.md`.
- **Sa configuration, `zurp-o-matic.yml`**, à la racine : l'org, l'URL du site (lue aussi par
  `astro.config.mjs`), le dépôt du README d'org, les dossiers d'un dépôt membre, le vocabulaire du
  catalogue (sections, statuts, onglets du manuel : leurs textes sont dans `content/`, les deux se
  changent ensemble ; la casse n'y compte pas, le produit porte la valeur telle que la configuration
  l'écrit ; une section ou un statut qu'une fiche écrit hors du vocabulaire est publié tel
  qu'écrit, avec l'avis `sheet-off-vocabulary` au rapport : le site l'affiche sous sa valeur, une
  section sur son étagère après les sections connues (`src/lib/shelves.mjs`), un statut dans la case
  STATUS et son badge gris (`statusBadge.otherColor` de `content/catalog.yml`), le titre ou le
  libellé lu par `sectionTitle` / `statusLabel` de `src/lib/content.mjs` ; le moteur n'a plus de
  valeur de repli, décision de l'humain du 2026-12-03 ; aucune section `natures`, à dessein :
  aucune nature n'a d'exigence), les champs de fiche propres à l'org (`sheetFields` : `tagline` et
  `category` attendus, la baseline commune du thème (ticket #58) — un absent, ou écrit vide, est
  signalé au rapport (`sheet-field-missing`) et en avertissement par le contrôle d'un membre, le
  produit publié sans lui ; écrit par langue, il est présent —, les autres facultatifs, dont `icon`,
  l'icône du README de l'organisation (ci-dessous, « L'icône ») ; les trois
  données du « Bureau of Measures », `measurements`, `fileStatus`, `installCommand`, en `opaque`,
  passées telles qu'écrites), les sortes d'artefacts de release, `repoFiles` (`LICENSE-HARDWARE`) et le
  module d'interprétation du site (`files.interpretation`).
- **L'interprétation du site, `src/lib/interpretation.mjs`**, dit ce que le moteur a lu veut dire
  pour zUrp Embedded, pendant la lecture (ses problèmes vont au rapport) et au rendu, par la même
  fonction (`src/data/catalog.ts`, `scripts/check-dist.mjs` : `withInterpretation`) : les trois
  données jugées par `src/lib/sheet-data.mjs` (une donnée fautive, un `.inf` ou un `.nan` compris,
  n'écarte qu'elle-même, jamais le produit, et passe ensuite `sheetDataSchema`), l'installation
  (`src/lib/install.mjs`, branché sur l'outil du moteur `zurp-o-matic/install/`, comme
  `scripts/lib/check-install.mjs` et les routes `firmware` et `bench`), la licence matérielle (première ligne de `LICENSE-HARDWARE`,
  `src/lib/license-stamp.mjs`), une `icon` écrite par langue, refusée (`org-left-out`), la norme du manuel (`src/lib/manual.mjs` : un titre de niveau 1, un
  lien `#…` sans cible, chacun une remarque ; aucun fichier écarté pour sa langue), les langues attendues
  (`src/lib/expected-languages.mjs`, ci-dessous), et les valeurs du guide du kit (`readmeKitValues`). Une des trois données écrite par langue est jugée langue par langue : une
  langue fautive n'écarte qu'elle-même (`measurements.fr` au rapport).
- **Le français et l'anglais sont attendus d'un membre**, dans sa fiche et dans son manuel (décision
  de l'humain du 2026-12-28, ticket #169) : un produit auquel il en manque une est publié en entier et
  donne UN avis `org-notice` au rapport du build, qui nomme ses champs et ses onglets avec la langue
  absente et ne fait échouer aucun mode, le strict compris (`languageProblems` de
  `src/lib/expected-languages.mjs`, appelée par l'interprétation). Comptent : un champ de l'org écrit
  par langue sans l'une des deux ; `tagline`, `measurements`, `fileStatus` écrits une seule fois
  (dits sans langue : le moteur n'en devine aucune) ; un onglet du vocabulaire sans fichier dans
  l'une des deux. Ne comptent pas : `installCommand`, jamais ; `description`, jamais non plus, que
  le site accepte et n'affiche nulle part (décision de l'humain du 2026-12-29, ticket #199 ; la
  balise `description` d'une page est la `tagline`) ; `icon`, jamais, un fichier ; `slogan`, `category`, `basedOn`, `posterAlt`
  écrits une seule fois ; un champ absent. `fr-CA` vaut `fr`. Le contrôle en CI d'un membre ne le
  dit pas (il lit sans l'interprétation), et le guide le dit. Les fiches du simulateur ne se
  traduisent pas pour autant : Basilisk seul tient deux langues, à dessein.
- **Les langues** (moteur 7ec8e70, règle de l'humain du 2026-12-04 : « on affiche ce qu'on a et qui
  match ») : un champ de fiche propre à l'org s'écrit une fois ou par langue (`tagline: { en: …,
  fr: … }`, `zurp-o-matic/catalog/languages.mjs`), un onglet du manuel un fichier par langue. La
  page porte toutes les langues, dans les groupes du mécanisme du moteur
  (`zurp-o-matic/lang/page.mjs`, appelé par `src/lib/languages.mjs`), et le lecteur en voit une :
  celle du bouton, sinon celle du navigateur, sinon l'anglais (`SITE_LANG`, la langue par défaut que
  le site donne au mécanisme), sinon la première écrite ; sans JavaScript, l'anglais, sinon la
  première. Le site ne choisit pas ce qui s'affiche ; il tient l'apparence : le bouton
  (`src/components/v2/LangChoice.astro`, textes `languages` de `content/site.yml`, partie de
  l'en-tête, dessiné par la coque dans chacune de ses formes et placé contre elle, jamais contre la
  fenêtre, ticket #79 : voir la coque ci-dessous), le style des
  groupes et du bouton (`src/components/v2/LangHead.astro`, en ligne dans le `<head>`, avec le
  `<style>` et le `<script>` du moteur, après le `<title>`), les groupes (`Lang.astro`,
  `LangBox.astro`). **Les textes du site** sont dans les deux langues du site (`SITE_LANGS` : `en`,
  `fr`, décision de l'humain du 2026-12-04, ticket #62) : l'anglais dans `content/`, le français
  dans `content/fr/` (`content/fr/site.yml`, `catalog.yml`, `licences.yml`, `home/pitch.md`), qui
  n'écrit que les textes qu'une page montre (`SHOWN_TEXTS`, `SHOWN_PROSE` de `src/lib/content.mjs`)
  — un texte manquant, ou qu'aucune page ne montre, fait échouer le build ; ce qui reste anglais
  dans toutes les langues, avec sa raison, est dans `UNSHOWN_TEXTS` : les noms (zUrp Embedded,
  zurp-o-matic, les licences), le `<title>`, la meta description et `og:*`, les textes du kit et
  des images (badges, signature, affiches, cartes d'aperçu). Une page calcule ses textes dans
  chaque langue du site (`inSiteLangs` de `src/lib/languages.mjs`) : un texte qui diffère est un
  groupe du mécanisme, le reste (un nom, un texte de fiche) s'écrit une fois ; les parties que
  font les trois données (fiche de mesure, « Measurements », « File status ») ont une version par
  langue du site et de la donnée (`productVariants`), chacune dans les mots de sa langue. Toute page
  tient donc au moins l'anglais et le français, le mécanisme et le bouton : sur chaque page, le
  lecteur français voit l'en-tête, le pied, l'accroche, les étagères, le cartouche, les blocs et le
  statut en français ; sans JavaScript, tout est en anglais. Aucun de ces composants n'a de
  `<style>` à lui ; la page produit et l'accueil importent leurs composants de langue avant ceux
  des blocs (la feuille partagée porte le nom du dernier module partagé importé, `Block`). Ce qui
  ne peut pas changer avec le lecteur (meta description, cartes d'aperçu) prend l'anglais
  (`fixedOf`) ; le kit README écrit toutes les langues d'un champ, séparées par ` / `, et ne lit
  que les fichiers anglais de `content/` (`zurp-o-matic.yml` `files`). `scripts/check-dist.mjs` lit
  chaque page une fois par langue, telle que la voit son lecteur — chaque groupe à sa version,
  chaque attribut écrit par langue (`data-lang-attrs`) à sa valeur — contre les textes du site de
  cette langue (`scripts/lib/check-languages.mjs`), y vérifie le mécanisme et les deux langues du
  site sur chaque page (`langPageProblems`), et qu'aucun français ne se voit sans JavaScript
  (`noScriptProblems`).
- Le catalogue est lu au build dans les dépôts produit de l'organisation zUrp-Embedded, et seulement
  là (`9_Assets/zurp.yml`, son affiche s'il en a une + releases GitHub). Seul ce qui ne peut pas se
  publier écarte un produit (`name`, `section` ou `status` absent ou mal formé, un slug impossible) :
  un champ inconnu est ignoré, un autre champ mal formé retiré, un champ attendu de l'org
  (`tagline`, `category`) absent laisse le produit publié sans lui (`sheet-field-missing`), une
  affiche déclarée mais absente ou illisible laisse le produit publié sans elle (`poster-left-out`,
  une faute), une affiche non déclarée aussi (`poster-undeclared`, un simple avis : elle est
  facultative), chacun signalé au rapport (doctrine du moteur b794a6e). Des fichiers attachés aux
  releases, seule compte UNE release, la plus récente qui porte un fichier installable : son
  `manifest.json` d'ESP Web Tools et les fichiers qu'il nomme sont téléchargés et servis par Pages
  (`<slug>/firmware/<id>/`, ESP Web Tools épinglé à 10.4.0 dans `package.json`) ;
  son banc web (`*_bench.html`, un seul, et seulement à côté d'une installation publiée) est
  téléchargé et servi tel quel par Pages (`<slug>/bench/<id>/`) ;
  ses `.hex` et `.img.xz` sont liés là où GitHub les sert, jamais téléchargés (la page produit
  n'en montre aucun ; leur norme sera écrite au § 6 de `content/readme-kit/guide.md` quand un
  produit en aura besoin). Le manuel d'un produit, `9_Assets/manual/<onglet>.<langue>.md` et
  les images qu'il montre, est lu par le moteur, livré tel qu'écrit (toutes les langues) ; le site
  en publie toutes les langues (`src/lib/manual.mjs`), un bloc de la page produit par onglet
  écrit (décision de l'humain du 2026-12-02 : la page est la doc utilisateur, le README la doc
  dev) ; les onglets possibles sont le vocabulaire,
  ses identifiants dans `zurp-o-matic.yml` (`vocabulary.manualTabs`) et ses titres dans
  `content/site.yml` (`product.manual.tabs`), et un `.md` hors vocabulaire est signalé au rapport du
  catalogue, jamais publié ; ses images sont réencodées par le site et servies par Pages
  (`<slug>/manual/<id>.webp`), jamais leur original.
- Une page par produit (`src/pages/[slug]/index.astro`), celle du template « Bureau of Measures »
  dans la matière de la maquette « Bureau chaleureux » v11, son haut dans la mise en page « D · Mix »
  validée par l'humain le 2026-12-05 (ticket #65, `design/page-produit-affiche/` de l'atelier) :
  en haut, l'affiche en grand, centrée, posée à nu sur les rayons manille d'une table à dessin — ni
  fond brun rouille, ni marge, ni rivets, ni anneau encre et orange (ticket #105, décision de
  l'humain du 2026-12-08 : le cadre « ça sert à rien » ; `bareProblems` de
  `scripts/lib/check-style.mjs`) — celle du produit quand le catalogue en porte
  une, sinon l'affiche provisoire que son slug choisit (celle de sa tuile), son texte alternatif le
  `posterAlt` de la fiche, sinon les mots du site (`product.poster` de `content/site.yml`) — et, avec
  des mesures seulement, la fiche de mesure de la première mesure agrafée de biais (1,4°, 1,2° sur un
  écran étroit, `.pinned-slip` de `TILTED`) sur le bord droit de l'affiche, une pince laiton en
  haut — celle de l'accueil (ticket #117, l'humain le 2026-12-09 : « on reprend celle de la home ») :
  le site n'a qu'un dessin de pince, `.z2-brass-clip` de `src/layouts/V2Layout.astro` (bord brun
  clair, dégradé manille à moutarde, ombre intérieure en bas, fente brune centrée, son `::before`),
  la page n'en donne que la place et la taille, 70 × 24 px, et la fente à l'échelle, 21 × 5 px
  (`brassClipProblems` de `scripts/lib/check-slip.mjs`) — ; sur un écran étroit (860 px), la fiche sous l'affiche, 8 px sous son bord bas, sa pince
  mordant sur lui ; la fiche ou sa pince touche toujours l'image et n'y mord pas plus qu'avec le
  cadre d'avant (`MAX_BITE`, avant l'inclinaison : côte à côte, la fiche 8 px ; sur un écran étroit,
  la pince 6 px, la fiche à l'écart), sur la bordure du dessin seulement, jamais l'intérieur de
  celle-ci, où est son texte (l'image moins 44/1200 de son côté sur chaque bord, la bordure
  intérieure des affiches provisoires ; tickets #73 et #105 : `pinnedSlipCheck` de
  `scripts/lib/check-slip.mjs` en calcule la géométrie depuis le CSS, à chaque largeur de 320 à
  1300 px, la hauteur de la fiche posée de 200 à 900 px) ; puis un filet brun
  sur toute la colonne ; puis le bloc de titre, centré : le cartouche (statut, dernière release,
  catégorie : chaque intitulé une étiquette crème sur la tuile brun rouille, Archivo 800), le nom
  (seul `h1`, Archivo 900 à 125 %), la phrase (l'accroche, sans étiquette), les licences (mono,
  `--ink-soft`), le bloc INSTALL (la
  commande `installCommand` de la fiche, crème sur le brun rouille, l'invite en moutarde ; la
  ligne sélectionnée en entier copie la commande seule, ticket #197 : l'invite et l'espace qui la suit
  sont dessinées par le CSS depuis `data-prompt`, jamais un texte, `installCopyProblems` de
  `scripts/lib/check-page.mjs`) — aucun
  lien vers le dépôt : le bouton « Full file ↗ » est retiré (ticket #115, demande de l'humain du
  2026-12-09 : il « fait un peu tache »), le lien est dans la référence du bandeau de chaque bloc
  (ci-dessous) ; une page sans bloc n'a donc aucun lien vers le dépôt ; puis,
  avec un bloc au moins, la bande des onglets de classeur (ticket #81, choix de l'humain du
  2026-12-07 sur la maquette `design/onglets-fiche/` de l'atelier) : un onglet par bloc, dans leur
  ordre, rien d'autre — ni « Conditions », dont la phrase reste dans Measurements, ancrée
  `#conditions`, ni lien vers le dépôt —, Archivo 800 en capitales, bord brun, coins du haut de 4 px ;
  le bloc affiché se lit en feuille volante dans une chemise manille ouverte (ticket #104, choix de
  l'humain du 2026-12-08, après le classeur à intercalaires de #102 et le tiroir de dossiers de #81
  et #96 : la feuille n'est plus attachée au dossier) : la bande, sans aucun aplat, porte le papier
  de la page en texture (`papier-creme` sur `--cream`), sur la grille de la page fixée à la fenêtre
  et avec sa copie sur les raccords (ticket #116, ci-dessous « le papier de la page »), opaque du haut
  en bas, et chaque onglet des
  textures de papier multipliées sur `--manila` (`fileBandGroundProblems` de
  `scripts/lib/check-a11y.mjs`) ; la chemise (`.file-sheets`) suit la bande sans intervalle, aussi
  large qu'elle : `--manila` sous la tuile `papier-carte` multipliée (jamais la tuile seule, opaque,
  qui cacherait le manille), détourée tout autour du bord des onglets et des tranches (1,5 px de
  `--brown`), ses coins du haut arrondis comme les leurs (6 px), ceux du bas de 6 px aussi (ses
  quatre coins, un seul `border-radius` ; seuls ceux du haut sont tenus par la garde, qui les
  compare aux tranches) — ticket #109, remarque de l'humain
  du 2026-12-08 : la chemise ouverte était coupée carrée, sans liseré ; son bord du haut glisse sous
  la bande (sa marge, moins sa largeur), et c'est la bande qui dessine le haut de la chemise, dans
  le flux comme collée (son `::before` : le liseré sur sa dernière ligne, par-dessus le bas des
  tranches, ses coins arrondis, ses côtés jusqu'à ceux de la chemise ; sous la jonction de l'onglet
  ouvert, dont les flancs bruns s'y prolongent, sans trait dessous ; son `::after` : le papier de la
  page hors des coins, qui cache, collée, les côtés droits de la chemise ; `fileFolderEdgeProblems`
  de `scripts/lib/check-a11y.mjs`) ; la feuille (le bloc, sa carte
  papier et son bandeau rouille tels quels, `Block.astro` intact) y est posée, plus étroite, un écart
  de manille tout autour (`--sheet-gap` : 16 px dès 640 px, 8 px dessous ; `fileFolderProblems` de
  `scripts/lib/check-a11y.mjs`), par le padding de la chemise seul — aucune marge au-dessus du bloc
  (`.block`), qui la décollerait de son dossier (`fileTabJoinProblems`) ; au bas de la bande, les dossiers de derrière, rangés en escalier
  (ticket #111, décisions de l'humain du 2026-12-08 : de vrais dossiers, un par section, chaque
  onglet sur sa tranche, l'escalier, un pas de 4 px) : une tranche (`[data-file-slice]`, sa
  profondeur, 1 la plus proche) par autre bloc, sans plafond — N − 1 pour N blocs, aucune pour un
  bloc seul (leur nombre, `productPageProblems` de `scripts/lib/check-page.mjs`) —, le bord haut de
  la tranche de profondeur d à 4 × d px au-dessus du bord haut de la chemise ouverte, de liseré à
  liseré tels qu'ils sont dessinés (ticket #113, remarque de l'humain du 2026-12-09 : la première
  marche paraissait plus courte ; le liseré de la chemise est la dernière ligne de 1,5 px de la
  bande, la tranche d haute de 4 × d + 1,5 px depuis le bas de la bande), chacune 2 px plus étroite de chaque côté que la précédente, sur le fond des onglets
  fermés (`--manila` sous `papier-creme` et `papier-carte` multipliées, un ton en retrait de la
  chemise ouverte) ; chaque onglet fermé posé sur la tranche de son dossier, d'un seul tenant avec
  elle — sa jonction (son `::after`, celle de `.file-tab`) porte son fond et ses flancs bruns sur le
  bord haut de la tranche, qui s'interrompt sous lui, ni trait ni vide, sans toucher le bord du
  dossier plus proche (`filePileProblems` de `scripts/lib/check-a11y.mjs`, avec l'escalier) ; le
  dossier de l'onglet ouvert passe devant, les autres derrière dans l'ordre des sections — l'onglet
  k ouvert, l'onglet i à la profondeur i si i < k, i − 1 si i > k ; sans ancre, le premier ouvert —,
  par le CSS seul (« THE FOLDERS BEHIND » du MÉCANISME : la marge sous chaque onglet, par sa place
  et, avant l'onglet ouvert, par `:nth-child(i) ~ :target`), écrit jusqu'à huit onglets, le plus
  que compte le mécanisme (sept blocs au plus aujourd'hui) ; collée sous la barre (`top:
  var(--shell-bar-h)`, sa hauteur fixe pour une page, `--file-band-h` : 54 px, plus quand l'onglet
  le plus profond le demande — 55,5, 59,5, 63,5, 67,5 px pour quatre, cinq, six, sept dossiers de
  derrière, posée sur
  `html:has(.file-band[data-file-pile="n"])`, que lisent la marge de défilement de la coque et le
  bandeau figé ; jamais selon l'onglet ouvert) du moment où elle l'atteint jusqu'au
  bas de la chemise, dans une fenêtre de 480 px de haut ou plus (ticket #194, ci-dessous « ce qui
  colle »), une seule disposition, collée ou non, avec JavaScript ou sans (ticket #100,
  décision de l'humain du 2026-12-08 : rien ne bouge quand elle se colle ; la page ne marque plus
  l'état de la bande) ; aucune étiquette du nom du produit (ticket #109, décision de l'humain du
  2026-12-08 : le bandeau rouille, figé, le dit ; l'étiquette `[data-file-band-name]` de #96 et
  #100 est retirée, et `check-page`, `check-tabs` échouent si elle revient, `topStyleProblems` de
  `scripts/lib/check-style.mjs` si sa règle `.file-band-name` reste dans les styles, `TOP_GONE`) ; une seule rangée à
  toute largeur, centrée tant qu'elle tient (marges auto du premier et du dernier onglet) dans la
  bande moins une réserve vide à sa gauche (`.file-room`), là où était l'étiquette — les onglets là où
  l'humain les aimait (« calé à gauche ça ferait trop ordonné ») : `--file-band-reserve`, une longueur
  du CSS, la même pour tout produit, au plus 212 px dès 1024 px (entre 180 et 220), 106 px dessous,
  aucune sous 640 px, jamais plus grande quand l'écran rétrécit — ; la réserve cède (ticket #189, choix
  de l'humain du 2026-12-29), en CSS seul : quand les onglets ne tiennent plus à côté d'elle, elle
  rétrécit d'autant, au pixel, jusqu'à rien (`fileBandReserveProblems` de
  `scripts/lib/check-style.mjs`) ; quand ils ne tiennent pas dans la bande entière, la rangée défile en
  travers dans la bande, jamais à la ligne, sa barre de défilement masquée, à dessein, et le script de
  la page montre une **flèche** de chaque côté où un onglet est caché ou coupé (`[data-file-arrow]`,
  `start` et `end`, `tabArrowsProblems` de `scripts/lib/check-tabs.mjs`) : un petit onglet fermé de
  26 × 32 px posé sur la chemise de devant, brun à signe crème au survol ; un clic amène le premier
  onglet caché de ce côté, entier, avec ceux qui suivent, sans changer ni l'onglet ouvert, ni
  l'adresse, ni la place de la page (immédiat avec `prefers-reduced-motion`). Les flèches sont **dans le
  flux** de la bande, jamais par-dessus la rangée : elles ne couvrent aucun onglet ni son anneau ; les
  deux prennent leur place ensemble, et celle d'un côté où l'on est au bout n'est que non dessinée
  (`data-idle`), le vide qu'elle laisse voulu : la rangée ne change pas de largeur en défilant. Elles ne
  sont qu'au pointeur, à dessein : ni bouton ni lien, sans nom, masquées aux lecteurs d'écran et hors de
  l'ordre de Tab, qui atteignent chaque onglet sans elles. Sans JavaScript, aucune flèche, la réserve
  cède quand même, la rangée défile ;
  puis les blocs du manuel et les sections « Measurements » et « File status », chacun dans un bloc
  dont le bandeau dit « n / Titre » et la référence « <PRODUIT> / FILE ON GITHUB ↗ » (« DOSSIER
  GITHUB ↗ » en français), le nom du produit à part, un peu plus grand et plus gras (ticket #109 :
  `.block-ref-name`, 14 px en 600, la même mono, le manille et l'encre de 0,25 px ; le reste à 12 px
  en 500, sur la même ligne de base), et, à la place de « SECT. n » (ticket #115, demande de
  l'humain du 2026-12-09 : le numéro est déjà dans « n / Titre », et le bandeau, figé dans une
  fenêtre assez grande, garde le lien à portée pendant toute la lecture), le lien vers le dépôt du produit (`<a
  class="block-ref-link" data-block="ref-link">`, `product.repo`, `target="_blank"` et
  `rel="noopener"`, son texte `product.repoLink` de `content/` — « File on GitHub », « Dossier
  GitHub » — puis `newTabArrow`, masquée aux lecteurs d'écran ; un seul lien par bloc, autour des
  groupes du mécanisme des langues) : l'allure de « SECT. n » — mono, 12 px, 500, héritée de la
  référence, sans taille ni interligne à lui —, en capitales (`text-transform`), manille au repos
  et au survol, souligné au survol seulement, l'encre de la référence ; son anneau de focus celui
  des fonds clairs en crème, gardant son liseré d'encre (`BROWN_FOCUS`, `ground: 'band'`) ; le
  gabarit `section.reference` de `content/` (`'{{product}} / {{repo}}'`, les deux marqueurs dans
  cet ordre, sinon le build échoue) découpé autour de `{{product}}` et `{{repo}}` par
  `referenceParts` de `src/lib/sheet-page.mjs`, les parties bout à bout la référence ;
  `referenceStyleProblems` de `scripts/lib/check-block.mjs`, `repoLinkProblems` de
  `scripts/lib/check-page.mjs`), dans l'ordre Overview, Measurements, Example, Assembly, Setup,
  Usage, File status — chaque partie seulement quand sa donnée existe (`src/lib/sheet-page.mjs`, ses textes
  sous `product` de `content/site.yml`). **Un bloc à la fois** : celui que nomme l'ancre de
  l'adresse, ou qui contient sa cible, sinon le premier — par le CSS seul (`:target`, `:has()`,
  « THE MECHANISM » de `src/pages/[slug]/index.astro`), sans JavaScript ; les autres restent dans le
  HTML, masqués ; l'onglet du bloc affiché est ouvert, l'onglet de la chemise de devant : plus
  haut, un trait orange en haut, le fond de la chemise (`--manila` sous `papier-carte` multipliée),
  et d'un seul tenant avec elle — sa jonction (son `::after`) porte ce fond et ses côtés bruns
  jusqu'au haut de la chemise, ni vide ni trait (`fileTabJoinProblems` de
  `scripts/lib/check-a11y.mjs`) ; les onglets fermés ont un fond plus sombre (`groundBehind` de
  `scripts/lib/check-tabs.mjs`), sont moins hauts et ne descendent pas sous l'ouvert, leur
  jonction ne couvrant que le bord de leur tranche (sa forme le marque, pas sa couleur seule). Dans
  une fenêtre de 640 px de large et 720 px de haut ou plus, le bandeau rouille de la feuille affichée (`.block-band`) se fige sous la bande collée,
  le haut de la chemise entre eux, jusqu'au bas de la feuille (« THE SHEET'S BAND » de la page,
  ticket #104) : figé là où il est quand la bande se colle (`top` : la barre, la bande et l'écart),
  rien ne saute ; le corps de la feuille défile sous son bord découpé, et rien de lui ne se voit —
  ni à travers le bandeau (un brun opaque sous son image, presque opaque ; son `z-index` au-dessus
  des pastilles et du tampon), ni au-dessus (son `::after`, le haut de la chemise, de la bande au
  bandeau, sous son image) ; sous 640 px de large il ne se fige à aucune hauteur : à 320 × 568, barre, bande, écart et
  bandeau prendraient 227 à 250 px, 40 à 44 % de l'écran (241 à 264 px, 42 à 46 %, en français), au-delà des 40 % admis. **Ce qui
  colle** en haut d'une page produit prend au plus 40 % de la hauteur de la fenêtre (décision de l'humain
  du 2026-12-29, ticket #194), par deux seuils de hauteur, en CSS seul, sans palier de plus : sous
  720 px de haut le bandeau de la feuille ne se fige pas, sous 480 px la bande des onglets non plus — le
  lecteur remonte pour changer d'onglet, voulu — ; la barre, elle, colle toujours, même quand elle passe
  seule les 40 % (sous 278 px de haut dès 720 px de large ; dessous, sous 250, 285 en français), voulu. Chaque seuil tient le pire cas : 288 px
  pour la barre de 114 px (la française sous 720 px de large ; 111 dès 720), la bande de sept dossiers, l'écart et un bandeau de 90 px (une ligne de
  titre et, dessous, une référence sur deux lignes : 81 px) ; 192 px pour la barre et la bande. Ce qui ne colle pas est en `position: relative`, sans `top`,
  à la place qu'il aurait : une règle de hauteur ne change rien d'autre, rien ne saute
  (`scripts/lib/check-stuck.mjs`, à chaque largeur de 320 à 1920 px et à chaque hauteur que distingue le
  CSS, avec les titres et les noms de chaque page : un nom qui ferait passer les 40 % échoue, nommé).
  Une ancre du corps
  de la feuille (la phrase des conditions, un titre du manuel) arrive sous le bandeau figé
  (`scroll-margin-top` : l'écart et `--sheet-band-h`, la hauteur du bandeau, 68 px sans JavaScript —
  une ligne de titre, la référence sur sa ligne, le nom compté à 14 px : 67 px au plus petit) ; une ancre de bloc ou de titre de bloc arrive sous
  la bande, le bandeau montré entier, et à la même place dans une fenêtre basse où la bande ne colle pas :
  les onglets sont alors en vue au-dessus du bloc. Le script de la page
  (`src/lib/file-tabs.mjs`) ne fait que les agréments : `aria-current` sur l'onglet ouvert, l'onglet
  ramené dans la rangée (celui que le clavier atteint aussi, jamais celui qu'on presse : la rangée
  bougerait sous le pointeur), les flèches de la rangée, leur état porté par elles et jamais par la
  bande, et une mesure, la hauteur du bandeau de la feuille affichée
  (`--sheet-band-h`) ; celui de la coque mesure la barre
  (`--shell-bar-h` : 111 px dès 720 px, 100 dessous, une valeur par version dans le CSS, la vraie sans
  JavaScript ; mais 114 en français sous 720 px, après un changement de langue sur place aussi ; plus quand les réglages du lecteur grossissent le texte, qu'aucune media query ne distingue).
  `scripts/lib/check-tabs.mjs` joue chaque ancre de chaque page contre le CSS servi, à chaque largeur et
  dans chaque langue.
  Un bloc du manuel (`src/components/v2/ManualSection.astro`) est un onglet du vocabulaire que le
  produit écrit, ancré `#<onglet>`, titré par le vocabulaire : son fichier rendu par
  `src/lib/manual.mjs` (`manualHtml` : sans HTML interprété, ses titres sous le `h2` du bloc, chacun
  avec un identifiant `<onglet>.<langue>.<ancre de GitHub>` (`setup.fr.câblage`, l'ancre donnée par
  `github-slugger`), unique dans la page et jamais l'ancre publique d'un bloc, qui n'a pas de point ;
  ses liens `#…` menant au titre de leur propre fichier, sinon à l'ancre de la page (`pageAnchors`),
  sinon affichés sans lien et signalés au rapport (`org-notice`) ; ses liens vers un autre fichier du
  manuel menant au titre visé, sinon à son bloc, ses autres liens relatifs à GitHub, ses images servies
  par le site) ; un onglet écrit en deux langues ou plus porte un texte par langue,
  dans un groupe du mécanisme des langues, le lecteur en voit un ; un onglet écrit dans une seule
  langue autre que l'anglais est marqué d'une ligne (`product.manual.fallback.<langue>`, quand le
  site a la phrase de cette langue) ; rien d'autre de caché que par les onglets : un bloc affiché se
  lit en entier sans JavaScript, en anglais sinon dans la première langue écrite (`manualPageProblems` de `scripts/lib/check-manual.mjs`).
  **L'adresse d'un titre de manuel** porte sa langue ; le lecteur garde la sienne (ticket #225, demande de
  l'humain du 2026-12-30) : quand elle vise un titre de la version cachée, le script de la page
  (`src/lib/heading-arrival.mjs`) le mène, à l'ouverture et à chaque changement d'adresse, au titre de même
  place dans la version montrée, si les deux ont la même suite de niveaux de titres (tels qu'affichés, `h3`
  à `h6`), sinon au début de l'onglet. La place, jamais le texte, voulu : rien ne dit quel titre traduit
  quel autre. Il remplace l'adresse par celle de l'arrivée (`location.replace`, aucune étape d'historique) et
  le navigateur fait le reste ; un titre sans ancre (de ponctuation seule) garde l'adresse du lien et la page
  y défile. Sans JavaScript, l'onglet s'ouvre, sans plus (`scripts/lib/check-arrival.mjs`).
  Dans un manuel, un mot trop long du texte se coupe, jamais dans un tableau (ticket #223, demande de
  l'humain du 2026-12-30) : une cellule garde ses mots entiers et un code en ligne sur une seule ligne —
  une commande coupée se recopie mal —, et le tableau défile dans son cadre, plus souvent qu'avant au
  téléphone, voulu, même démesuré par une adresse sans fin. Un lien sans texte ni image n'est pas rendu,
  que son image manque ou que son auteur l'ait laissé vide ; un lien qui porte aussi un texte le garde.
  **Un cadre qui défile en travers** (`data-scroll-frame` : un tableau ou un bloc de code d'un manuel, le
  tableau des mesures, celui de l'état du dossier ; ticket #223) est servi avec `tabindex="0"`, le rôle
  `group` (jamais `region`, un repère de page par tableau noierait les vrais) et un nom dans la langue du
  lecteur, pas dans celle du texte (`product.frames` de `content/`, `src/lib/frame-names.mjs` : le titre du
  bloc, puis « tableau » ou « code », numéroté s'il y en a plusieurs) : sans JavaScript, le clavier les
  atteint tous, Safari compris. Le script (`src/lib/scroll-frames.mjs`) n'ôte que l'arrêt de ceux dont le
  contenu tient, et suit la largeur, le bloc et la langue affichés. Leur anneau de focus est celui des
  liens, autour du cadre, qui ne le rogne pas ; leur marge de défilement (`scroll-margin`) compte ce qui
  colle, comme celle des ancres du corps, et 6 px de plus pour lui. Un cadre de plus prend les attributs
  de `framesOf`. Un produit qui a quelque chose à
  installer n'a pas de bloc Setup sans `setup.*.md`. La fiche de mesure (`MeasurementSlip.astro`)
  est recomposée des pièces découpées par l'humain dans son panneau perforé : la bande perforée sur manila
  (`PerforatedStrip.astro`, le même composant pour la fiche d'enregistrement de l'accueil ; la pièce du
  haut, la perforation répétée un nombre entier de fois, jamais coupée, la pièce du bas ; les deux
  pièces posées par-dessus les extrémités de la perforation, sans jour ; le nombre compté par des
  paliers `@container` sur la hauteur de la bande, le plus proche entier à chaque hauteur, jamais
  laissé au `round` que WebKit n'arrondit pas — `round` reste le repli hors des paliers :
  `perforationProblems` de `scripts/lib/check-slip.mjs`), la feuille sur `fiche-papier`, son titre
  sur `fiche-titre` étirée, les barres de la référence et du produit sur `fiche-barre-brune` et
  `fiche-barre-orange`, et une fiche d'ombre en papier bordée de `--brown-light`
  (`scripts/lib/check-slip.mjs`). Dans la fiche et dans le tableau (ticket #196), les nombres d'une
  mesure (sa valeur, celle de la référence, le rapport) portent le signe décimal du lecteur
  (`product.decimal` de `content/` : la virgule en français, décision de l'humain du 2026-12-29 ; une
  troisième langue écrit comme l'anglais), sans autre différence, et les textes de la fiche ne changent
  pas ; un rapport affiché ×1.0 est une égalité, sans gagnant (`deducedGap` de
  `src/lib/sheet-data.mjs` : ce que le lecteur lit décide, pas la valeur exacte). Le tableau des mesures est dans un cadre
  `--brown-light` qui défile seul sur un écran étroit, son en-tête sur manila grainé ; celui de l'état
  du dossier défile seul en travers, jamais en hauteur : il tient dans son cadre, ses entrées espacées
  de 10 px par le padding de leurs cellules (ni marge négative ni `border-spacing` vertical, que la
  rangée d'en-tête invisible prendrait une fois de plus : `fileTableProblems` de
  `scripts/lib/check-style.mjs`) ; les états du dossier sont des puces (fait : crème sur brun
  rouille ; en cours : encre sur orange ; pas commencé : bord brun tireté ; hors champ : tireté et
  hachures manila), leur texte à 4,5:1 au moins. Le tampon :
  MEASURED (vermillon, avec sa ligne date · commit, le commit en forme courte de 7 caractères ; le
  commit entier reste dans le champ COMMIT de la fiche de mesure) sur de vraies mesures ;
  **SPECIMEN** sur des données illustratives (`measurements.illustrative: true`, décision de
  l'humain du 2026-11-30) — le mot seul (`product.measurements.specimen`), à la taille et à
  l'inclinaison de MEASURED, en `--brown-light`, à la place de l'ancien bandeau moutarde de la
  section ; la fiche de mesure garde
  sa ligne `ILLUSTRATIVE DATA — NOT A MEASUREMENT`, et aucun MEASURED n'y paraît
  (`scripts/lib/check-page.mjs`). Elle ne montre ni l'installation ESP, ni le banc : ils restent lus
  et servis à leurs routes. Le haut est tenu par `pageTopProblems` de `scripts/lib/check-page.mjs`
  (l'ordre, l'affiche contre le catalogue, son texte alternatif dans chaque langue, la fiche exactement
  avec des mesures, le bloc de titre sans rien d'autre), `posterPictureProblems` (l'image de l'affiche
  propre est celle de `brand/posters/<slug>.webp`, comparée en pixels par `scripts/check-dist.mjs`) et
  `topStyleProblems` de `scripts/lib/check-style.mjs` (le bloc de titre centré à toute largeur, le
  filet brun, l'affiche à nu : rien de dessiné autour de `.mount`, ni sur l'image elle-même,
  `.poster` ou un `img` dans `.mount` : `bareProblems`) ; le chevauchement réel et l'empilement à l'œil
  demandent un navigateur.
- La source du catalogue est toujours nommée par `ZURP_CATALOG` : `github` (déploiement) ou
  `simulator` (`catalog-simulator/`, hors ligne — voir son `README.md`).
- Le kit README de l'organisation est généré au déploiement depuis ce même catalogue, par le moteur
  (`zurp-o-matic/readme-kit.mjs`) et les gabarits de `content/readme-kit/`, qui remplacent ceux du
  moteur de même nom ; cinq gabarits du moteur restent les siens, le site n'en ayant pas :
  `signal-workflow.md` (le workflow de signal), `check-workflow.md` (le workflow du contrôle d'un membre,
  `readme-kit/zurp-check.yml`, à copier tel quel en `.github/workflows/zurp-check.yml`),
  `member-check.md` (l'étape de ce contrôle, `readme-kit/member-check.yml`, pour un membre qui a déjà
  une CI), `member-sheet.md` (l'exemple de fiche, `readme-kit/9_Assets/zurp.yml.example`) et
  `member-readme.md` (le squelette de README, `readme-kit/member-readme.md`), en anglais. Outre le
  README de l'org, les en-têtes, le pied de page et le mode d'emploi, le kit publie ces cinq
  fichiers et `readme-kit/check/` (le contrôle d'un membre et la configuration que sa ligne
  récupère). Le build cherche la ligne du contrôle dans les `.yml` et `.yaml` placés directement dans
  `.github/workflows/` et `.gitea/workflows/` d'un membre, et ne le signale que si aucun ne la porte ;
  elle seule est comparée, alors que les blocs du README et le workflow de signal le sont tels quels. Le mode d'emploi (`content/readme-kit/guide.md`) dit les natures et leurs exigences
  depuis la vue du moteur (`natures`, `releasedStatus`), jamais d'une liste écrite à la main ; seules
  les valeurs de `readmeKitValues` (`src/lib/interpretation.mjs`) viennent du site, et aucune ne
  porte un nom que la vue du moteur a déjà (le moteur refuse le doublon). Le kit est
  poussé dans `zUrp-Embedded/.github` avec le snapshot du catalogue et son rapport ;
  `readme-kit/README.md` dit où il est publié. Le bloc d'en-tête d'un README produit
  (`content/readme-kit/product-header.md`) montre l'image que nomme la fiche, `readmeImage` (un champ du
  moteur, facultatif, aux règles de `poster` ; 800 px de large, son texte alternatif
  `header.readmeImageAlt` de `kit.yml`), sinon l'affiche (420 px ; aussi quand cette image est absente ou
  illisible, avis `readme-image-left-out`), sinon aucune image ; le site et ses cartes montrent
  toujours l'affiche, le README de l'org l'icône ou l'affiche (« L'icône », ci-dessous), jamais elle. Il se recolle quand il n'est plus celui
  du kit : `readmeImage` ajouté, changé ou retiré (ou, sans lui, `poster`), dépôt renommé, bloc
  d'une version ancienne ou retouché ; pas quand l'image est remplacée sous le même nom.
  Le bloc d'un produit sans `readmeImage` ne change pas d'un octet, notice d'ouverture comprise : les
  README déjà collés lui sont comparés ; c'est pourquoi la notice dit encore « never again », voulu, et le
  guide (§ 2, « Quand le recoller ») dit les cas. Gremlin, au simulateur, est le produit qui nomme cette
  image. Les URL du kit vers le site s'écrivent dans les gabarits (`{{siteUrl}}`, `{{slug}}`), et `zurp-o-matic/kit-urls.mjs` vérifie que chacune est un fichier de
  `dist/`.
- **L'icône** d'un produit (`icon`, facultative, ticket #236) remplace la miniature de l'affiche dans les
  tableaux de projets du README de l'organisation (`content/readme-kit/projects-table.md`), et ne se
  voit nulle part ailleurs. C'est un champ de l'org, que le moteur ne lit que comme un texte : son
  `pattern` (`zurp-o-matic.yml`) y tient les règles de nom de `poster` ; le site lit l'image pendant le
  build, par les sources du moteur (`withIcons` de `src/lib/product-icons.mjs`, autour de son loader),
  car le jeton GitHub n'est donné qu'à cette étape, la garde avec son sort à côté du snapshot
  (`.zurp-catalog/icons/`, `icons.json`) et la sert à `brand/icons/<slug>.webp`, une URL stable. Le
  gabarit ne connaît que le champ, pas le sort de l'image : cette adresse est donc servie pour toute
  fiche qui porte `icon`, et tient, quand l'icône est inutilisable, l'affiche telle que
  `brand/posters/<slug>.webp`, sinon l'affiche provisoire que le slug choisit, voulu ; son texte
  alternatif est le nom seul, vrai dans tous les cas. Un nom refusé retire le champ (rapport, CI du
  membre) ; une icône écrite par langue est dite au rapport ; un fichier absent ou illisible, au journal
  du build seulement, voulu. Un échec de GitHub autre qu'un 404 fait échouer le build. `icon` peut
  nommer le fichier de `poster`, un usage normal (Sphinx, au simulateur ; Golem en a une distincte).
  `scripts/lib/check-icons.mjs` compare chaque fichier servi à l'image que la fiche nomme.
- Le style des pages est celui du template « Bureau of Measures » : crème seulement
  (`color-scheme: light`, aucun thème sombre), palette `--cream`, `--ink`, `--brown`,
  `--brown-light`, `--orange`, `--mustard`, `--manila`, `--paper`, `--row`, `--ink-soft`,
  `--ink-softer`, `--vermilion` (les liens), polices Archivo étendue (titres, `font-stretch: 125%`),
  IBM Plex Sans (texte), IBM Plex Mono (données, étiquettes), servies par le site (« Les polices des
  pages », ci-dessous) ; des coins arrondis seulement au cadre
  de la coque, aux blocs (10 px), aux affiches des tuiles (6 px), sur l'accueil à l'affiche (le
  certificat, la pince, les étiquettes de la fiche d'enregistrement, le bouton qui
  ferme la vue agrandie : 6 px au plus)
  et, sur la page produit, aux
  petits éléments de la maquette (étiquettes, bloc INSTALL, onglets, cadre du tableau, puces, l'affiche : 6 px
  au plus). Il est dans
  `src/layouts/V2Layout.astro` et les `<style>` des pages et composants. La coque
  de chaque page a la matière et la disposition de la maquette « Bureau chaleureux » v11 (validée
  par l'humain le 2026-11-30) : le fond de page est la tuile de papier crème sur `--cream`, lu comme
  une seule feuille (ticket #116, l'humain le 2026-12-09 : « on voit les tiles (c'est léger, faut les
  chercher) », « la texture est bien, on essaie de la garder » ; CSS seul, la tuile intacte, aucune
  image de plus ; « THE PAPER » de `src/layouts/V2Layout.astro`) : **le papier de la page** est posé
  sur une seule grille fixée à la fenêtre (`background-attachment: fixed`, position 0 0, la tuile à
  sa taille) — le fond de page (`html`), la bande des onglets d'une page produit et le papier hors
  des coins de sa chemise (`.file-band::after`) : la bande n'a plus de bord, ses raccords sont ceux
  de la page — ; par-dessus, partout où il se voit, une copie de la même tuile décalée d'une
  demi-tuile sur les deux axes (`--paper-tile-w`, `--paper-tile-h` : la taille de la tuile, lue à sa
  source par le layout, `servedSize` de `src/lib/shell-textures.mjs`, écrite sur la racine par un
  `<style>` en ligne de la tête, jamais à la main), masquée par un dégradé (`--paper-seams-x`,
  `--paper-seams-y`, une tuile de large) : pleine sur les raccords de la première couche et à 3 %
  d'eux (19 px), nulle à partir de 15 % (94 px), donc sur ses propres raccords ; ni flou ni mélange
  — pour la page, `body::before`, fixé sur la fenêtre, `z-index: -1`, sous toute boîte, sans
  pointeur ; pour la bande, son premier enfant `.file-band-paper` (vide, `aria-hidden`, sous les
  tranches, `pointer-events: none`), dont le `::before` couvre la bande et le `::after` ses coins
  (les colonnes intersectées avec les deux cercles de `.file-band::after`, passé à `z-index: -2`
  sous lui). Aux croisements d'un raccord de la première couche et d'un de la copie, le masque est
  plein : le raccord de la copie s'y voit sur la portée du fondu. Un masque se pose depuis sa boîte,
  jamais depuis la fenêtre : celui de la bande est calé sur la grille de la fenêtre par la place de
  la colonne `.file` (`100vw`, qui compte une barre de défilement classique : un demi-décalage de
  8,5 px, dans les 19 px pleins) et n'a pas de rangées — collée, la bande (111 à 183 px du haut dès 720 px ; dessous 100 à 172, 114 à 186 en français) ne
  croise aucun raccord horizontal ; dans le flux, un raccord horizontal peut la traverser, impossible
  à suivre en CSS seul, dit dans le commentaire. Sur un navigateur qui ignore `fixed` (Safari
  mobile), le fond défile et la copie non : ses colonnes restent sur celles du fond, plus ses
  rangées. `paperProblems` et `paperPageProblems` de `scripts/lib/check-shell.mjs` le tiennent ;
  l'en-tête
  et le pied sont sur la tuile brun rouille, l'en-tête plein et le pied posés dans la page (12 px de
  crème autour), aux coins arrondis, bordés du cadre usé (`border-image` en 9 parties) — seuls coins
  arrondis de la coque. Leur brun est celui que l'humain a réglé à l'œil le 2026-12-06 (ticket #76,
  `design/matieres-reglage/` de l'atelier, le bandeau CATALOG pour étalon), par le CSS seul, les
  fichiers de matière intacts : la tuile brun rouille à sa taille (627 px, aucun `background-size`),
  sous un voile uni de sa couleur moyenne, `rgb(62, 38, 21)` à 0,2 (une couche de son propre fond,
  exception de la palette `veil of the brown` de `scripts/lib/check-charte.mjs`), sous un grain fin,
  le bruit SVG du réglage en tuile de 160 px, en `overlay` (son `::before`) — à 0,45 et non au 0,6
  réglé : au plus clair que le grain peut rendre le brun, 0,6 laisse le crème du pied à 4,17:1, sous
  4,5:1, et 0,45 est le plus haut cran de 5 % du réglage qui le tient (4,56:1) — ; le cadre usé à
  `saturate(0.7) brightness(0.9)`, pleine opacité, au-dessus du voile et du grain, sous le contenu.
  `SHELL_MATTER` de `scripts/lib/check-shell.mjs` lit chaque valeur dans le CSS construit, et le fond
  reste opaque : ces trois couches, chacune sur la sienne et à sa valeur, sont les seules qu'admet le
  garde du fondu. Les textures de la matière sont dans `src/assets/matiere/`, identiques à
  l'octet près à celles de l'atelier (`design/matiere/p0/`, empreintes dans `test/shell.test.mjs`),
  réencodées en WebP à leur taille — sauf le bandeau, servi recadré de ses lignes 0 à 79 pour finir
  sur son bord déchiré crème, sans le liseré beige-orange de la source (`crop`, seule exception,
  déclarée ; ses dernières lignes servies mesurées crème par `bandEdgeProblems` de
  `scripts/lib/check-block.mjs`) — et servies à `texture/<id>.webp` (`src/lib/shell-textures.mjs`) :
  celles de la coque (brun rouille, papier crème, cadre usé), celles des blocs
  (`papier-carte`, la carte ; `bandeau`, le bandeau brun en vague) et les sept pièces de la fiche de
  mesure (`src/assets/matiere/fiche/`, identiques à l'octet près à `design/matiere/fiche/` de
  l'atelier, empreintes dans `test/slip.test.mjs` ; opaques, servies sans canal alpha) ;
  `usure-lettres.png` y reste, intacte, sans être servie : aucune page n'a plus de lettres usées. Les tuiles répétées (papier
  crème, brun rouille, papier-carte) sont encodées en WebP qualité 100, quasi sans perte : un
  encodage plus lisse efface le grain et laisse une couture droite à chaque raccord ;
  `scripts/check-dist.mjs` mesure chaque tuile servie (couture au plus deux fois le grain, grain au
  moins 70 % de celui de la source : `scripts/lib/check-texture.mjs`). Le contour de focus de la
  plaque sur le brun est crème (au moins 3:1 sur le brun de la coque tel que rendu, au plus clair :
  chaque pixel de la tuile servie sous le voile puis sous le grain à son alpha la plus haute et son
  gris le plus clair, `shellGroundLightest` de `scripts/lib/check-a11y.mjs`). La coque — l'en-tête brun et sa plaque zUrp
  Embedded, son accroche et sa petite phrase, ses bandes, le bouton des
  langues, le pied de page — est `src/components/v2/SiteHeader.astro` et `Footer.astro`, ses textes
  les clés `header` (`subtitle`, l'accroche ; `smallPrint`, la petite phrase) et `shell` (le pied) de
  `content/site.yml` ; son en-tête suit la construction validée par l'humain sur maquette le 2026-12-28
  (ticket #174, `design/bureau-au-cartel/` de l'atelier) : dans ses deux formes la plaque, l'accroche,
  la petite phrase, dans cet ordre, et rien d'autre. Le **Bureau des mesures** n'est dans aucun en-tête,
  même masqué : il est en tête de la fiche d'enregistrement de l'accueil (ci-dessous). La petite phrase
  (« Works every time, 60.0% of the time. », « Ça marche à tous les coups, 60,0 % du temps. », l'espace
  insécable avant `%`) est une plaisanterie de la maison : elle n'annonce aucune mesure, ne va dans
  aucune fiche, ni sur la carte de partage ni sur l'image de signature, et son « 60.0 » ne se
  simplifie pas ;
  `scripts/check-dist.mjs` la contrôle sur chaque page (`scripts/lib/check-shell.mjs`). Le pied de
  page a deux côtés (maquette de l'humain) : à gauche l'identité, la même sur chaque page — le nom du
  site, « A division of zUrp Industries. » et « GitHub · @zUrp-Embedded », lien vers l'organisation
  dans le même onglet ; ni ligne de classement « … filed under … » ni accroche, retirées par l'humain
  le 2026-12-06 (`check-shell` échoue si l'une revient) — ; à
  droite le tampon « STAMPED & FILED BY ZURP-O-MATIC », la date du build (UTC) en tampon dateur
  (`27 DEC 2026`, `27 DÉC 2026` en français : `src/lib/stamp-line.mjs`, ses mois
  `shell.footer.stamp.months` de `content/`, jamais l'`Intl` de la machine) et `rev` du commit
  construit (`GITHUB_SHA`, sinon `git rev-parse HEAD`, sinon aucune rev, jamais inventée :
  `zurp-o-matic/build-stamp.mjs`, que `scripts/check-dist.mjs` relit) ; le nom ZURP-O-MATIC, et lui
  seul, lien vers `/zurp-o-matic/`, dans le même onglet, souligné au survol seulement, quand le catalogue construit
  a ce produit (le simulateur ne l'a pas : aucun lien) ; la ligne du build est du texte ordinaire, d'un seul morceau : elle
  se sélectionne, un double clic sur le sha prend le sha seul (choix de l'humain du 2026-12-29,
  ticket #204 : il dit quelle version du site le lecteur a sous les yeux ; copié en capitales par
  certains navigateurs, voulu), et rien du tampon ne se pose sur elle ni ne lui retire la
  sélection (`stampLineProblems` de `scripts/lib/check-a11y.mjs`) ; ni crédit Astro ni ligne
  d'humour, « filed with » nulle part dans le pied (ailleurs, un projet peut l'écrire) ; chaque texte crème à 4,5:1 sur le brun de la
  coque tel que rendu, au plus clair, au survol aussi (`footerContrastProblems` de
  `scripts/lib/check-a11y.mjs`). L'en-tête a
  les mesures communes aux trois sites de zUrp Industries (Astronomics, Embedded, SoftWorks ; décision
  de l'humain du 2026-12-27, ticket #156, `design/en-tetes-communs/` de l'atelier), en pixels CSS :
  l'en-tête plein, du haut de la page au bas de ses bandes, 365 px de haut dès 720 px (ticket #179), 240 px dessous (ticket #180),
  la même hauteur en anglais et en français (l'accroche et la petite phrase ont une place d'une hauteur
  fixe, `.shell-words`) ; sa plaque comptée **telle qu'elle se voit** — son dessin, sans la marge
  transparente de son image ni son ombre (ticket #177, décision de l'humain du 2026-12-28, qui remplace
  les cotes d'image de #156) — : dès 720 px, 450 px de large et son haut à 50 px du haut de la page, à
  toute largeur ; dessous, 300 px au plus (dès 420 px de page), son haut alors à 30 px (choix de
  l'humain du 2026-12-29, ticket #180), et elle rétrécit avec l'écran (270 à
  390 px, 200 à 320) autour du même milieu, à 80,5 px, 1 px près (`PLATE_NARROW`) ; dans la barre dès 720 px, 170 px (dessous, son image à 120 px, son haut à 12 px). L'image est posée
  plus grande d'autant (467, 311 et 177 px : le dessin y fait 2092 × 704 px sur 2172 × 724), jamais
  rognée, retouchée ni filtrée pour compenser, et `sizes` annonce la largeur de l'image.
  L'accroche et la petite phrase sont à une hauteur fixe, sous la plaque : dès 720 px, le milieu de leurs
  lignes à 233 et 270 px en anglais, à 3 px près (choix de l'humain : 270 du 2026-12-28, ticket #179, commun
  aux trois sites ; 233 du 2026-12-29, ticket #183, propre à ce site, voulu, les deux autres gardant 225 :
  plus haut, l'accroche était trop près de la plaque et trop loin de la petite phrase) ; en français la première ligne de l'accroche commence à la même hauteur, la petite phrase
  suit la seconde de plus près qu'en anglais, voulu, faute de place (6 px entre leurs boîtes de ligne, 4 au
  moins : `WORDS_PART`), et finit au-dessus du bord intérieur du cadre usé, à 299 px ; aucune règle ne
  nomme une langue : l'accroche a une hauteur minimale (33 px) que sa seule ligne anglaise ne remplit pas ;
  le vide que l'anglais laisse dessous est voulu, à ne pas combler en recentrant les textes. Sous
  720 px (ticket #180), la même construction : la première ligne de l'accroche à 150 px dans les deux
  langues, la petite phrase à 185 px en anglais, à 3 px près ; quand un texte prend deux lignes — le
  français, ou l'anglais dans quelques fenêtres à barre de défilement classique —, la petite phrase
  descend un peu et se rapproche de l'accroche, voulu, toujours au-dessus du bord intérieur du cadre usé,
  à 204 px (3 px entre leurs boîtes de ligne, 34 px au moins pour l'accroche, ses lignes de 18 px à toute
  largeur) ; le brun de la barre réduite finit à 92 px dès 720 px, la limite que l'humain veut commune aux
  trois sites, chacun mettant ses bandes après (2026-12-29, ticket #206), ici 111 px bandes comprises ;
  dessous, la barre fait 100 px, 114 en français, voulu (ticket #188) ; le bouton des langues, deux touches de 44 × 32, 6 px entre elles
  (`headerMeasureProblems` et `langButtonProblems` de `scripts/lib/check-shell.mjs` les calculent
  depuis le CSS). L'en-tête plein a deux versions et rien entre elles, le passage à 720 px (décision
  de l'humain du 2026-12-28, ticket #168, qui remplace pour ce site les 350 px « tablette » de la
  spécification commune) : dès 720 px les mêmes tailles à toute largeur, dessous la petite version ;
  l'accroche aussi, 21 px à toute largeur dans les deux langues (`DEVISE_WIDE`, ticket #183 : plus grande,
  elle faisait concurrence à la plaque ; 16 px juste sous 720 px, voulu), sur une ligne en anglais et deux en
  français (`DEVISE_LINES` : entière, la française tiendrait sur une dans une fenêtre large, son `max-width`
  la coupe) ;
  un palier de plus fait échouer `headerMeasureProblems`. Le corps de l'accueil garde son passage à
  1024 px, à dessein ; la barre réduite a le sien à 720 px aussi, ci-dessous. L'en-tête a deux
  formes : sur l'accueil, l'en-tête plein (une colonne centrée à toutes les largeurs, décision de l'humain du 2026-12-05 : la plaque, son `h1` ; dessous, l'accroche
  `header.subtitle` en capitales espacées, Archivo 800, sur deux lignes au plus ; dessous, la petite
  phrase `header.smallPrint`, en mono, telle qu'écrite, plus petite, sur une ligne —
  jamais les trois colonnes d'avant, `scripts/lib/check-shell.mjs` le vérifie à 375 et à 1280 px ;
  sous 720 px, la plaque, dont le haut du dessin arrive au bord intérieur du cadre usé, et le bouton, à
  6 px à sa droite, sont centrés ensemble sur la page, à toute largeur (choix de l'humain du 2026-12-30,
  ticket #217) : la plaque est donc à 25 px à gauche du milieu de la page et de l'accroche, voulu, alors
  que dans la barre elle est au milieu ; la petite phrase y tient sur deux lignes au
  plus), puis un filet crème et les
  bandes orange, moutarde, brun clair de 10 px séparées par des filets crème de 2 px — sous 720 px, les
  mêmes en 14 px en tout, 3 px et 1 px, dans l'en-tête plein seul : celles du pied gardent leur
  hauteur — ; il est suivi d'une
  barre réduite fixe, invisible et inerte en haut de page, qui apparaît en fondu au scroll
  (`src/lib/shell-fade.mjs`) ; sur une page produit, la barre réduite seule, collée en haut. La barre
  réduite est carrée, pleine largeur, et a elle aussi deux versions et rien entre elles, le passage à 720 px
  (choix de l'humain du 2026-12-29, ticket #188 ; un palier de plus fait échouer `barStepProblems`). **Dès
  720 px**, 92 px de brun (ticket #206) : la plaque à gauche, son dessin aussi loin du bord gauche de la page que le
  bouton des langues l'est du bord droit, à 1 px près (34 px jusqu'à 1208 px de page, 70 à 1280), donc pas alignée sur
  le bord gauche du contenu, voulu ; et au milieu de ce que laissent la plaque et le bouton — pas de la
  page — l'accroche, 14 px dans les deux langues (`BAR_DEVISE`), sur deux lignes à toute largeur
  (`BAR_LINES`), voulu même là où elle tiendrait sur une, et sous elle la petite phrase, 12 px, sur une ligne
  (`BAR_SMALL_PRINT`). Leur milieu est celui de cet espace à toute largeur, à 1 px près (choix de l'humain des 2026-12-29
  et 30, ticket #213, qui remplace le milieu de la page de #206) : 38 px environ à droite de celui de la page,
  la plaque étant plus large que le bouton, voulu, alors que les textes de l'en-tête plein y sont centrés ; leur
  boîte est à 8 px au moins du dessin de la plaque et du bouton (`BAR_CLEAR`), à 24 au plus étroit. L'accroche
  n'a aucun espace ajouté entre ses lettres, à toute largeur dès 720 px (`BAR_TRACKING`, accepté par l'humain
  quand la place manquait, gardé depuis), et leur boîte fait 323 px. La
  coupe tient à peu : la plus longue ligne française demande 321 px, et l'anglais entier tiendrait sur une
  ligne à 325,2, crénage du navigateur compté (328 sans ; `DEVISE_KERNING` le fait compter au contrôle). Le milieu de la
  plaque telle qu'elle se voit, celui du bloc des deux textes et celui du bouton des langues sont à 46 px, à
  1 px près (choix de l'humain du 2026-12-29, ticket #180 ; `BAR_MIDDLE`), le milieu du brun. **Sous
  720 px**, l'accroche seule, 10 px, sur une seconde rangée, sous la plaque, la petite phrase masquée (voulu) :
  sa première ligne à 64 px dans les deux langues (`BAR_NARROW`), une seule en anglais, 81 px de brun ; deux
  en français à toute largeur, à 14 px l'une de l'autre, et le brun 14 px plus haut pour elles, 95 px, voulu —
  aucune règle ne nomme une langue, la hauteur est celle du contenu — ; et la plaque telle qu'elle se voit au
  centre de la page, son haut à 12 px, à 1 px près (choix de l'humain du 2026-12-29, ticket #184 ;
  `BAR_PLATE_NARROW`), la hauteur du haut du bouton (choix de l'humain du 2026-12-30, ticket #213 : les deux
  alignés par le haut, pas par le milieu, voulu) ; sur une page de moins de 356 px elle glisse à
  gauche, 1 px par px, sans saut, pour rester à 6 px du bouton. Sous le brun, 4 px de crème et les trois
  bandes collées de 5 px ; une ancre
  d'une page produit arrive sous elle et sous la bande des onglets (`scroll-padding-top` : la hauteur
  de la barre, `--shell-bar-h`, plus celle de la bande, `--file-band-h` ; une ancre du corps de la
  feuille, là où le bandeau se fige, sous lui aussi, par son `scroll-margin-top`).
  `headerWordsProblems` de `scripts/lib/check-shell.mjs` met en page les deux textes, dans chaque langue,
  depuis le CSS et les chasses de leurs polices, à chaque largeur de 320 à 1600 px et à 1920, sans et
  avec une barre de défilement classique : leurs lignes, leur place, leur hauteur fixe
  (`WORDS_AT`), ni sur la plaque ni dans le cadre usé, la petite phrase la plus petite ; le
  crème plein est à 4,56:1 sur le brun tel que rendu, donc aucune transparence sur ces textes
  (`shellWordsContrastProblems` de `scripts/lib/check-a11y.mjs`). Pendant le fondu, seuls la plaque,
  l'accroche et la petite phrase de l'en-tête plein s'effacent : son fond brun ne change jamais
  d'opacité (le crème ne doit pas transparaître). Le bouton des langues est fixe **dans l'en-tête**,
  jamais à la fenêtre au-dessus de la page (décision de l'humain du 2026-12-07, ticket #79) : chaque
  forme dessine le sien, un `<nav data-langs>` après son fond brun et avant ses bandes — l'en-tête
  plein et la barre sur l'accueil, la barre sur une page produit —, que le mécanisme du moteur tient
  pareils (il marque chaque choix de la page) ; chacun est placé en `position: absolute` contre sa
  forme, aussi large que la fenêtre. Dès 720 px, ses touches sont côte à côte, son bord droit celui
  d'une colonne centrée de 1140 px (70 px de celui de la fenêtre à 1280), dans l'une comme dans
  l'autre, et à 34 px de celui de la fenêtre quand elle est plus étroite : la plus
  petite valeur au-delà des 32 px demandés qui l'écarte des côtés du cadre usé, que les deux autres
  sites n'ont pas ; son haut est à 30 px de celui de la fenêtre, dans l'une comme dans l'autre, la
  hauteur commune aux trois sites (choix de l'humain du 2026-12-28, ticket #167). Celui de l'en-tête
  plein défile avec lui ; son haut touche le bord intérieur du cadre, visible jusqu'à 30,4 px, et en
  recouvre 4 px au plus là où il s'épaissit vers son coin droit, dans une fenêtre de moins de 1264 px
  environ — voulu, son anneau de focus sur le cadre aussi ; sous 720 px, ses touches sont empilées, EN
  au-dessus de FR, à droite de la plaque et centrées sur elle, à 45 px du haut. À 720 px avec une barre
  de défilement classique (703 px de page), il est dans l'arrondi du coin de la plaque, à 5 px environ de
  son dessin ; la marge transparente de l'image et l'ombre peuvent passer sous lui, jamais le dessin, que
  le contrôle compte seul (`PLATE_CLEAR`, `PLATE_CORNER`, mesurés dans l'image). Celui de la barre est, dès
  720 px, au milieu de son brun, sur la ligne de la plaque et des textes ; sous 720 px il est à 12 px du haut, la
  hauteur du haut de la plaque (ticket #213), et à 20 px du bord droit (`BUTTON_NARROW`) ; il est caché et inerte
  avec elle en haut de l'accueil ; entre les deux, pendant le fondu, il peut n'y en avoir aucun en vue.
  Sans JavaScript, aucun bouton ne s'affiche (il ne ferait rien : `html:not([data-lang-shown])`,
  `src/components/v2/LangHead.astro`). Chaque choix crème sur la tuile brun rouille bordé de crème,
  celui affiché crème aux lettres brunes, son contour de focus crème (`BROWN_FOCUS`,
  `langChoiceContrastProblems` de `scripts/lib/check-a11y.mjs`). `shellPageProblems` de
  `scripts/lib/check-shell.mjs` exige un bouton dans chaque forme et aucun ailleurs ;
  `langButtonProblems` y lit dans le CSS qu'aucune règle ne le place contre la fenêtre (`fixed`,
  `sticky`) et qu'il est caché sans JavaScript, et calcule, à chaque largeur de 320 à 1600 px et à 1920, que
  celui de l'en-tête plein ne couvre ni ne touche la plaque, ni ne couvre ce qui est sous elle (l'accroche, la petite
  phrase), ni le cadre — dès 720 px, 0,4 px au plus de son bord haut tel qu'il se voit, 4 px là où il
  s'épaissit vers le coin (`FRAME_TOP`) —, que, dans chaque fenêtre de 320 à 719 px, sans et avec une barre
  de défilement classique, la plaque de l'en-tête plein est aussi loin du bord gauche de la page que son
  bouton du bord droit, à 1 px près, sans saut, et que celui de la barre reste
  dans son brun, hors de sa plaque et à 8 px au moins de ses textes ; dès 720 px, sans et avec une barre de défilement
  classique, la plaque de la barre aussi loin de son bord que lui du sien, les textes au milieu des deux, sans
  saut ; et, dans chaque fenêtre de 320 à 719 px, sans et avec une barre de défilement classique, la place de la plaque de la barre, que sa
  marge gauche seule donne (en pourcentages, jamais en `vw`, qui compte la barre de défilement).
- Sous la coque, l'accueil a son affiche (ticket #84, choix de l'humain du 2026-12-07, dans le
  registre du Bureau des mesures : un mème homologué avec le plus grand sérieux, classé et
  enregistré, jamais scotché ni punaisé — les gestes de zurp-astro —, rien ne penche, rien ne bouge au
  survol) : à gauche, le certificat d'homologation du Nyan Cat
  (`src/assets/home/nyan-cat-certificate.png`, le fichier de l'humain à l'octet près, 1089 × 1444,
  hors de `src/assets/matiere/` ; servi en WebP par le build, jamais son PNG, entier — ni
  `object-fit` qui rogne, ni recadrage, ses proportions —, son texte alternatif
  `home.certificateAlt`), posé à nu sur les rayons manille discrets d'une table à dessin — ni fond
  brun rouille, ni marge, ni anneau (ticket #105, comme l'affiche d'une page produit) —, une pince
  laiton droite (`.z2-brass-clip`, le dessin de pince du site) pincée sur son bord haut, sa mâchoire
  6 px au plus sur le certificat, au-dessus de
  tout son texte ; à droite, sa **fiche d'enregistrement**, un formulaire sur papier perforé, de la
  matière de la fiche de mesure d'une page produit (ticket #143, choix de l'humain du 2026-12-27 :
  resserrer la charte sur le bureau d'études des années 70) : la bande perforée sur son bord gauche,
  sur toute sa hauteur (`PerforatedStrip.astro`), la feuille sur `fiche-papier`, la fiche d'ombre
  décalée de 6 px derrière, tout à angles droits et sans inclinaison, sans bandeau ni
  pince ; en tête, le **Bureau des mesures** (ticket #174, choix de l'humain du 2026-12-28 : c'est
  l'administration qui remplit le formulaire), un encart sur le brun rouille de la coque
  (`.shell-ground`, son voile et son grain), son titre au-dessus de ses trois verbes (`home.bureau`),
  crème, dans un double filet crème : deux traits d'1 px, 7 px de brun entre eux et le bord de l'encart
  sur les quatre côtés, jamais `border: double` (un trait plein dans le WebKit de macOS sur un écran
  ordinaire) ; droit, ni orange, ni incliné, ni pincé, une parenté avec la fiche de mesure et non une
  copie ; aussi large que la fiche, collé à elle, la bande perforée commençant sous lui ; son titre sur
  une ligne dès 320 px, plus petit que l'accroche de l'en-tête dès 720 px ; la feuille est la liste (`<dl>`), la bande à côté d'elle, jamais parmi ses cases ; dessus,
  des cases étiquette sur valeur (l'étiquette crème sur le brun rouille, celle du cartouche
  d'une page produit ; la valeur en mono, discrète), dans l'ordre OBJECT, MEDIUM,
  PROVENANCE, ON FILE AT (`home.registry` de `content/site.yml`, en français dans
  `content/fr/site.yml`, CONSULTÉ À ; ni ITEM ni CLASS, lisibles sur le certificat, juste à côté) ; la case OBJECT porte l'accroche (`content/home/pitch.md`,
  Archivo 800, en vermillon, choix de l'humain, 22 px au plus et plus grande que les autres valeurs) ;
  la case ON FILE AT, le lien vers l'organisation GitHub (demande de l'humain du 2026-12-08, ticket
  #90 : ne pas avoir à descendre au pied de page), son adresse `org.url`, jamais écrite ailleurs, son
  texte celui du pied, `shell.footer.orgLink`, dans le même onglet sans flèche, comme le pied. Le
  certificat est la plus grande part (ticket #90 : tout son humour est dans ses petits textes) : à
  partir de 1024 px, côte à côte, le certificat sur les deux tiers — 725 px à 1240 px de contenu, 680
  au moins dès 1280 px de fenêtre —, la fiche sur le tiers, ses cases l'une sous l'autre, centrée en
  hauteur face à lui ; en dessous, le certificat d'abord, 680 px de large au plus, puis la fiche (ses
  cases deux par deux à partir de 560 px). Un clic sur le certificat l'agrandit dans la page, sans
  JavaScript : il est le contenu d'un `<button>` natif (son nom accessible, ticket #126 : `home.certificateView.open`
  puis le texte alternatif du certificat, le bouton nommé par lui-même puis par son image,
  `aria-labelledby`, sans texte visible ajouté ; `accessibleNameOf` de `scripts/lib/check-home.mjs`) dont le
  `popovertarget` ouvre un `popover` (auto) par-dessus la page — le certificat à sa largeur native,
  1089 px, ou à celle de la fenêtre si elle est plus étroite, jamais réduit pour tenir en hauteur :
  la vue défile ; son fichier n'est chargé qu'à l'ouverture (`loading="lazy"`), le même fichier que
  la plus grande largeur de la page. Elle se ferme par son bouton visible
  (`home.certificateView.close`), par Échap et par un clic hors du certificat (le « light dismiss »
  du popover, et le fond sombre — l'encre rendue translucide par son opacité —, lui-même un bouton
  qui la cache, hors de l'ordre de tabulation) ; un navigateur sans `popover` ne la montre jamais (elle
  n'apparaît que sous `:popover-open`) : le certificat y reste à sa taille de page. Aucune
  transition : rien ne bouge. `homeExhibitProblems` (la place, le Bureau, les cases, le lien, le déclencheur
  relié à la vue, son image, ses libellés, le certificat annoncé à 680 px au moins dans ses `sizes`),
  `exhibitStyleProblems` (la colonne du certificat la plus large, sa largeur à 1280 px calculée
  depuis le CSS, le pitch à 22 px au plus), `certificateStyleProblems` et `clipboardStyleProblems`
  (rien de dessiné autour du certificat ni sur lui — `.certificate`, un `img` dans `.clipboard` ;
  le certificat de la vue agrandie à part —, la pince sur son bord haut, 6 px au plus) de
  `scripts/lib/check-home.mjs` la tiennent (lue une fois par langue), `scripts/lib/check-reflow.mjs`
  ses textes ; `registrySlipProblems` y tient la matière de la fiche : les gardes de la bande et des
  feuilles de `scripts/lib/check-slip.mjs`, joués sur les seules règles qui atteignent ses propres
  éléments (le CSS de toutes les pages est lu ensemble : par la classe seule, ils liraient la fiche de
  mesure), et celle de l'encart du Bureau (son brun, sa largeur, sa jonction, son double filet, son titre
  sur une ligne). Puis le Catalogue, large de deux tuiles et centré (ticket #143, choix de l'humain du
  2026-12-27 : 814 px au plus, deux tuiles de 376 px, un troisième produit à la ligne ; le certificat
  et sa fiche plus larges que lui, à dessein), la largeur disponible dans une fenêtre plus étroite, une
  colonne sous 654 px de fenêtre, pour les sections comme pour les tuiles ; ses sections rangées par le
  seul nombre de leurs produits (ticket #173, choix de l'humain du 2026-12-28) : une section d'un produit
  prend une case, large d'une tuile, et deux qui se suivent sont côte à côte ; une section de deux
  produits ou plus prend toute la largeur (`.shelf-wide`) ; l'ordre des sections prime, aucune ne remonte
  combler une case vide, qui reste vide, à dessein ; un titre sur deux lignes décale l'affiche de sa
  section de celle d'à côté, accepté (`catalogLayoutProblems` de `scripts/lib/check-home.mjs`) ; dans un **bloc**
  (`src/components/v2/Block.astro`, le même pour les sections d'une page produit, numérotées) : une carte de
  papier (la tuile `papier-carte` sur `--paper`, bord brun de 1,5 px, coins de 10 px) coiffée du
  bandeau brun en vague (l'asset `bandeau`, en `border-image` 9 parties : coins à leur taille,
  milieu répété en `round`) qui porte son titre, un `h2` crème en capitales, et à sa droite une
  référence facultative (mono, manila). Dans le bloc, une étagère par section, et les tuiles
  (`PosterTile.astro` : l'affiche entière bordée de brun — pour un produit sans affiche, l'affiche
  provisoire que son slug choisit —, le nom, la phrase ; le `sizes` de l'affiche d'un produit suit la
  tuile que pose le CSS, à revoir avec lui : jamais plus petit, 15 % de trop au plus, une colonne annoncée
  jusqu'à 670 px et non 653, voulu, car une barre de défilement classique y garde la page sur une
  colonne — `posterSizesProblems` de `scripts/lib/check-home.mjs`, ticket #197). Au
  survol d'une tuile, où que soit le pointeur (ticket #207, choix de l'humain du 2026-12-29), un cadre
  orange de 4 px entoure son affiche, 3 px de
  papier entre les deux, et son nom est souligné de 3 px en orange, sans fusion (`mix-blend-mode:
  normal`, voulu : sous `multiply`, WebKit noircit le trait) ; rien d'autre ne change, rien ne bouge ;
  rien sur un écran tactile, où un toucher le laisserait affiché ; une tuile aussi au focus n'a pas de
  cadre, voulu : il couvrirait le liseré d'encre de l'anneau (`tileHoverProblems` de
  `scripts/lib/check-home.mjs`). L'encre diffuse dans le
  papier au dosage de l'humain (`0 0 <r> currentColor`) : titre du bandeau 0,5 px, nom de tuile
  0,45 px, titres d'étagère, référence et étiquettes de la fiche d'enregistrement 0,25 px, aucune sur le
  texte courant, sur les valeurs de la fiche ni sur les textes crème du brun de la coque (l'accroche, la
  petite phrase, le Bureau : leur ombre d'impression seule) ; sur une page produit, titres et numéros de bandeau
  0,5 px, nom du produit, chiffre de la fiche et mot du tampon 0,45 px, étiquettes, libellés de fiche,
  licences et références 0,25 px, aucune sur le corps et les valeurs (`PRODUCT_INK`). `scripts/check-dist.mjs` contrôle les blocs, la
  diffusion, l'affiche et l'accroche (`scripts/lib/check-block.mjs`, `scripts/lib/check-home.mjs`). Les images
  que dessine
  le code (cartes d'aperçu des produits, signature PNG) gardent le dessin et la police vendue du moteur
  (`src/assets/fonts/BlackOpsOne-Regular.ttf`) ; seules les affiches provisoires et la carte de
  partage du site sont aux couleurs du template (ci-dessous).
- Les polices des pages (Archivo, IBM Plex Sans, IBM Plex Mono) sont servies par le site, jamais par
  un autre hôte (ticket #153, demande de l'humain du 2026-12-27) : `src/assets/fonts/pages/`, 27
  `.woff2`, leurs trois licences OFL et `fonts.css` (45 règles `@font-face`), que
  `src/layouts/V2Layout.astro` importe ; le build les sert sous `/_astro/`, à l'octet près. Ce sont les
  fichiers que Google Fonts servait le 2026-12-27, renommés seulement : ni conversion, ni redécoupage
  (la licence d'IBM Plex réserve son nom aux fichiers non modifiés). Voulu : tous les alphabets sont
  gardés (un « Ω » dans une fiche ; le navigateur ne télécharge que ceux dont la page a un
  caractère), et les quatre graisses d'IBM Plex Sans lisent un même fichier variable par alphabet. Les
  renouveler : l'adresse à redemander et la marche sont en tête de `fonts.css` ; la liste des règles et
  les empreintes sont écrites à la main dans `test/fonts.test.mjs`. L'Archivo fixe de la carte de
  partage (ci-dessous) est un autre fichier, à dessein : sharp demande une instance fixe.
- Les affiches provisoires sont des « plans d'ingénieur ratés » : un outil ou une bibliothèque de
  l'org se montre par son plan, qui est son affiche, pour de bon (décision de l'humain du 2026-12-28,
  ticket #169) ; le membre choisit le sien et le copie dans son `9_Assets/` (§ 2 de
  `content/readme-kit/guide.md`). « Provisoire » reste, à dessein, la blague du bandeau imprimé
  dessus (« PROVISIONAL POSTER ») et le nom du code (`placeholders`, `poster.provisional`) ; les
  textes alternatifs disent « Failed engineering drawing: … », « Plan d’ingénieur raté : … ». Elles
  sont dessinées au build (`src/lib/placeholder-posters.mjs`, leurs textes `content/placeholders.yml`) et servies à
  `brand/placeholders/<id>.webp`, des URL stables : un id ne se renomme jamais. À son adresse, un id
  sert la version que l'humain a retouchée à la main de son dessin quand elle existe, sinon le
  dessin (`placeholderWebp`) : elle entre en un fichier nommé par son id,
  `src/assets/placeholders/<id>.png` (hors de `src/assets/matiere/`, lu par son chemin, jamais
  importé), un carré d'au moins 1200 px, réduit entier à 1200 px, jamais rogné, en WebP à la plus
  haute qualité de 90 à 60 qui tient sous le plafond de `scripts/check-dist.mjs` (aucune : le build
  échoue) ; un fichier de ce dossier qui ne porte l'id d'aucun dessin fait échouer le build, nommé
  (`retouchedPlaceholders`). Le dessin reste la source : ses textes restent exigés et contrôlés, le
  guide en tire le titre. Les treize ids ont la leur (empreintes dans
  `test/placeholders.test.mjs`) ; le repli sur le dessin reste éprouvé sur une racine sans elles. Un produit publié
  sans affiche en montre une à sa place, choisie par son slug (`placeholderFor`, toujours la même),
  sur sa tuile de l'accueil, en haut de sa page et dans sa carte de partage `brand/social/<slug>.jpg`,
  l'`og:image` de sa page ; `brand/posters/<slug>.webp` n'est pas servie pour lui, et l'en-tête de son README n'a pas
  d'affiche (il montre sa `readmeImage`, s'il en a une ; `scripts/check-dist.mjs`). Leurs textes sont
  posés par sharp depuis les polices vendues de `src/assets/fonts/` (Black Ops One, DejaVu Sans Mono).
- L'affiche propre d'un produit est l'image que son projet choisit, de proportions quelconques, jamais
  exigée carrée ; elle n'arrête jamais la publication par son poids (ticket #198). Chaque image que le
  site en tire (sa tuile, le haut de sa page, l'`og:image` de sa page, `brand/posters/<slug>.webp`) est
  pesée avant d'être servie, encodée comme le build l'écrira (`src/lib/poster-images.ts`) : sous le
  plafond de `scripts/check-dist.mjs`, elle garde ses réglages, à l'octet près ; au-dessus, la qualité
  descend, puis la plus large des largeurs s'en va (`src/lib/poster-weight.mjs`) — une affiche très
  bruitée est donc servie moins large, voulu. Une image de plus tirée d'une affiche passe par là. Sur sa
  carte de partage (`brand/social/<slug>.jpg`, `src/lib/social-card.ts`), elle est entière, à ses
  proportions, centrée dans la place d'un carré de 576 px, le mur de la carte autour ; cette carte-là n'a
  pas besoin d'être pesée, sa taille et sa qualité sont fixes. `test/posters.test.mjs` construit un site
  entier d'affiches bruitées et y joue `scripts/check-dist.mjs`.
- La signature du site est la plaque zUrp Embedded de la charte rév. C,
  `src/assets/brand/zurp-embedded-plaque.png` (identique à l'octet près à celle de l'atelier :
  réencodée et redimensionnée au build, jamais retouchée, recadrée ni reconstruite, sa transparence
  gardée). Elle est le titre (`h1`) de l'accueil, son texte alternatif le nom du site ; la même
  plaque est `brand/zurp-plate.webp` (800 px de large, transparente), au pied des README produit et
  dans l'en-tête du README de l'org, et la carte de partage de l'accueil et de toute page qui
  n'est pas celle d'un produit, `brand/site-card.jpg` — une page produit a
  toujours la carte de son produit, avec ou sans affiche. Cette carte (ticket #151, choix de l'humain
  du 2026-12-27, `src/lib/site-card.mjs`) porte la plaque, 1040 px de large, sur la matière de
  l'en-tête — la tuile brun rouille à sa taille, son voile, son grain, sans le cadre usé —, la
  baseline dessous (`header.subtitle` de `content/site.yml`, en anglais seulement, en capitales
  crème, rétrécie si elle dépasse la plaque) et, au bord bas, les trois bandes de l'en-tête et leurs
  filets crème ; plaque et baseline sont centrées en hauteur au-dessus des bandes. Son texte est posé
  par sharp depuis `src/assets/fonts/Archivo-Expanded-ExtraBold.ttf`, demandée par
  `Archivo Expanded ExtraBold,`, la virgule comprise (sans elle, Pango lit la fin du nom comme un
  style et prend une autre police, sans erreur, là où fontconfig en nomme une par défaut) ; son fond
  est calculé pixel par pixel, l'`overlay` de sharp assombrissant un calque translucide.
  `scripts/check-dist.mjs` contrôle
  l'accueil (`scripts/lib/check-home.mjs`) et les cartes de partage. Les icônes du
  site (favicon, icône iOS, icône de 192 px) et l'avatar de l'org, `brand/avatar.png`, sont le logo de
  l'organisation (ticket #229, choix de l'humain du 2026-12-30), `src/assets/brand/zurp-embedded-logo.png`,
  son fichier à l'octet près : une case de formulaire vide et la coche orange à côté, hors de la case,
  voulu. Il est entier à toutes les tailles, 16 px compris, seulement réduit, jamais retouché, recadré ni
  bordé (`src/lib/site-icons.ts`, `test/icons.test.mjs`).
- La page 404, `public/404.html`, copiée telle quelle à la racine de `dist/`, où GitHub Pages la
  prend pour toute adresse inexistante, est commune aux trois sites de zUrp Industries (Astronomics,
  Embedded, SoftWorks), à l'octet près (décision de l'humain du 2026-12-27) ; elle vient de
  zurp-astro-site. Elle ne se modifie pas ici, ni reformatée, ni son image extraite ou réencodée : un
  changement se décide avec l'humain et se fait dans les trois sites à la fois. Voulu : une image
  seule sur fond noir, hors charte, le titre « zUrp Industries », aucun texte, un lien vers l'accueil
  sur toute la fenêtre que rien ne montre (ni curseur, ni anneau de focus ; nommé pour les lecteurs
  d'écran), une icône d'onglet vide. Elle n'est pas une page du site : ce que ce fichier dit de
  « chaque page » ou de « toute page » (coque, langues, charte, carte de partage) ne la concerne pas,
  et aucun autre contrôle de page ne la lit. `scripts/lib/check-not-found.mjs` tient son empreinte,
  qu'aucun autre fichier HTML de `dist/` n'a de lien vers elle, et que `dist/` n'a d'autre HTML que
  l'accueil, une page par produit, elle et le banc web de chaque produit qui en a un (son chemin lu
  dans le catalogue construit).

## Commands

- `ZURP_CATALOG=simulator npm run dev` — serveur de développement (catalogue du simulateur).
- `ZURP_CATALOG=simulator npm run build` — build du site dans `dist/` ; `ZURP_CATALOG=github` lit
  l'organisation sur GitHub (jeton facultatif dans `ZURP_GITHUB_TOKEN`).
- `node scripts/check-dist.mjs` — après un build : contrôle `dist/` (poids des images, une page par
  produit, la page 404 commune à l'octet près, sans lien vers elle, et aucun autre fichier HTML que
  les bancs du catalogue (`scripts/lib/check-not-found.mjs`), les icônes du README de l'organisation (`scripts/lib/check-icons.mjs`), rien après `</html>` ni aucun commentaire
  HTML dans les pages que le site rédige — l'accueil et les pages produit, ni la page 404 ni les bancs —
  (`scripts/lib/check-document.mjs`), cartes d'aperçu,
  fichiers d'installation et images de manuel servis, chaque page produit
  contre le catalogue construit — les blocs de son manuel compris, lue une fois par langue —, le
  mécanisme des langues et les deux langues du site sur chaque page, aucun français sans JavaScript (`scripts/lib/check-languages.mjs`), coque des pages, mesures de l'en-tête communes aux trois sites, la plaque comptée depuis son dessin et non son image, ses deux versions sans palier de plus, sous 720 px la plaque et le bouton des langues centrés ensemble sur la page, la barre en deux versions sans palier de plus, dès 720 px son brun jusqu'à 92 px, la plaque et les textes sur la ligne du bouton, la plaque aussi loin du bord gauche que le bouton du droit, les textes au milieu de ce que les deux laissent, à 8 px au moins de l'une et de l'autre, l'accroche à 14 px sur deux lignes, sans espace entre les lettres, crénage compté, dessous la plaque au centre de la page, à 12 px du haut comme le bouton et à 6 px au moins de lui, l'accroche sur une ligne en anglais et deux en français, la barre alors à 114 px, taille et place du bouton des langues (`scripts/lib/check-shell.mjs`), le papier de la page d'une seule feuille — la taille de la tuile déclarée celle de sa source, le fond, la bande et ses coins sur la grille fixée à la fenêtre, la copie décalée d'une demi-tuile et son masque calculé depuis le CSS, plein sur les raccords de la première couche et nul sur les siens hors des croisements, sur la grille de la fenêtre pour la bande à chaque largeur de 320 à 2560 px, sous tout contenu et sans pointeur (`paperProblems`, `paperPageProblems` de `scripts/lib/check-shell.mjs`) —, textures
  servies et grain des tuiles, blocs et accroche de l'accueil, plaque de l'accueil, son affiche — le
  certificat entier, à nu sous sa pince, en WebP, la plus grande colonne, sa vue agrandie, la fiche
  d'enregistrement, son encart du Bureau et ses quatre cases dans chaque langue, sur papier perforé, à angles droits et droite,
  le pitch à 22 px au plus —, son catalogue à deux colonnes de 370 à 380 px, centré, à 1024, 1280 et
  1920 px, une section d'un produit dans une case, une de plusieurs sur toute la largeur, dans l'ordre de
  la page, une seule colonne sous 654 px, le survol de ses tuiles (`scripts/lib/check-home.mjs`), cartes de partage, palette et
  polices de la charte rév. C — COL-01, TYPO-01 : `scripts/lib/check-charte.mjs`, les polices que
  chaque page charge elle-même comprises —, aucune feuille, police ni connexion d'un autre hôte et
  chaque fichier de police servi (`scripts/lib/check-fonts.mjs`), et ce qui se lit
  sans navigateur d'A11Y-01 et A11Y-02 : anneau de focus orange bordé d'encre (liens, boutons, cadres qui défilent), celui du lien vers
  le dépôt sur le bandeau d'un bloc crème sur son liseré d'encre à 3:1 au moins (sans liseré, lu sur
  le corps brun du bandeau à son pixel le plus clair, et refusé), onglets jamais
  découpés — l'anneau de chaque onglet, l'ouvert compris, dans la rangée qui défile —, leur bande
  opaque sur sa texture de papier et chaque onglet sur une texture multipliée sur le manille, l'onglet
  ouvert d'un seul tenant avec la chemise, les dossiers de derrière en escalier (le bord haut de la
  tranche d à 4 × d px au-dessus du liseré de la chemise tel que la bande le dessine, la première
  marche comprise, jamais deux au même niveau) et chaque onglet fermé posé sur le bord d'une
  tranche, d'un seul tenant avec elle (sa jonction sur le bord, ni trait ni vide), les anneaux de
  chaque profondeur dans la bande de chaque nombre de dossiers, la chemise manille autour
  de la feuille volante (l'écart, 12 px au moins dès 640 px, plus petit dessous), détourée et ses
  coins du haut arrondis comme les tranches, dans le flux et collée — le haut dessiné par la bande
  sous la jonction de l'onglet ouvert, le papier de la page hors des coins — et le bandeau figé
  opaque sur le corps qui défile — sans rien au-dessus de lui —, tampons MEASURED et SPECIMEN à 4,5:1, puces de l'état du dossier à 4,5:1, textes du pied
  et du bouton des langues à 4,5:1 dans chaque état, la ligne du build du pied sélectionnable, tableaux avec leurs en-têtes — `scripts/lib/check-a11y.mjs` — ; la fiche
  de mesure et ses pièces, les jointures de sa bande perforée et ses paliers, sa place sur l'affiche
  à nu (hors de la zone protégée, touchant l'image, pas plus profond qu'avec le cadre d'avant), sa
  pince du dessin de celle de l'accueil, ombre et fente comprises, la fente à l'échelle —
  `scripts/lib/check-slip.mjs` — ; le bord crème du bandeau servi ; la table de l'état du dossier
  dans son cadre, la rangée des onglets qui défile sans jamais passer à la ligne, la réserve à sa
  gauche (au plus 180 à 220 px dès 1024 px, aucune sous 640 px, jamais croissante quand l'écran
  rétrécit, et qui cède aux onglets jusqu'à rien avant que la rangée ne défile) —
  `scripts/lib/check-style.mjs`, qui refuse aussi toute règle de `.file-repo`, le bouton retiré de
  la tête ; le nom du produit à part dans la référence du bandeau, plus grand ou plus gras, le reste
  à 12 px en 500, et le lien vers le dépôt dans cette référence à l'allure de « SECT. n » (mono,
  12 px, 500, manille au repos et au survol, en capitales, souligné au survol seulement) —
  `scripts/lib/check-block.mjs` ; dans chaque langue, la référence de chaque bloc le nom puis « File
  on GitHub ↗ » (« Dossier GitHub ↗ »), sans « SECT. », son lien au dépôt dans un nouvel onglet, la
  flèche masquée, et aucun autre lien vers le dépôt que la page construit — ni dans la tête, où aucun
  `[data-repo-link]` ne revient (`HEAD_GONE`), ni dans la bande des onglets, ni ailleurs hors du
  corps des blocs ; le corps d'un bloc (`[data-block="body"]`), le contenu écrit par le produit
  (manuel, données), est libre et peut lier le dépôt autant qu'il veut, ticket #120 : le manuel de
  Basilisk, au simulateur, lie la racine de son dépôt dans ses deux langues —
  `scripts/lib/check-page.mjs` ; un bloc à la fois, choisi par l'ancre sans JavaScript, son onglet
  ouvert, aucune étiquette du nom dans la bande et sa disposition la même dans chaque état de la bande (sans
  JavaScript, avant et après le collage), les onglets fermés un ton en retrait de l'ouvert, chacun
  sur la tranche de sa profondeur pour chaque ancre (l'onglet k ouvert : i avant lui, i − 1 après),
  une flèche de chaque côté de la rangée, aucune montrée sans JavaScript, et, montrées, 24 px au moins,
  dans le flux et jamais sur la rangée, qui garde à 320 px la place du plus large onglet et de son
  anneau (194 px : un onglet plus long que « Vue d’ensemble » demande de remesurer `ARROW`) —
  `scripts/lib/check-tabs.mjs` ; la bande collée dans une fenêtre de 568 px de haut (720 px dès 640 px de
  large), le bandeau de la feuille figé dès 640 px de large et 720 px de haut là où il est quand la
  bande se colle, les ancres du corps de la feuille sous lui, la ligne du nom comptée dans sa hauteur, sur la bande de chaque nombre de dossiers — `scripts/lib/check-shell.mjs` ; ce qui
  colle en haut d'une page produit à 40 % au plus de la hauteur de la fenêtre dès que la bande ou le bandeau
  colle, le bandeau lâchant le premier, la barre jamais, et aucune règle de hauteur qui change autre chose —
  `scripts/lib/check-stuck.mjs` ; aucun texte d'une fiche ni d'un manuel n'élargit
  une page produit au-delà de 320 px, ni aucun texte de la fiche d'enregistrement de l'accueil : chaque texte se coupe (`overflow-wrap: anywhere`) ou défile
  dans le cadre d'un tableau, chaque bloc de code et chaque tableau d'un manuel défile dans son
  propre cadre, où rien ne se coupe — ni un mot d'une cellule de manuel, ni son code en ligne, même à ses
  espaces —, et aucune piste de flex ou de grille qui le porte n'a la largeur de son contenu pour
  minimum, à chaque largeur que distinguent les media queries — `scripts/lib/check-reflow.mjs`, éprouvé
  par Chimera, la fiche aux mots longs du simulateur, et son manuel ; chaque cadre qui défile d'une page
  produit atteint au clavier sans JavaScript, son rôle, son nom dans chaque langue, son anneau entier — ni
  rogné autour de lui, ni sous ce qui colle —, et la page qui en a porte leur script —
  `scripts/lib/check-frames.mjs` ; sur une page dont un onglet du manuel est en deux langues, le script qui
  mène de l'adresse d'un titre caché à un endroit que le lecteur voit, joué pour chaque titre dans chaque
  langue — `scripts/lib/check-arrival.mjs` ; aucun lien vide dans un manuel — `scripts/lib/check-manual.mjs`).
- `npm run readme-kit` (`node zurp-o-matic/readme-kit.mjs`) — après un build : écrit le kit README
  dans `.zurp-catalog/readme-kit/` depuis le catalogue construit et les gabarits de
  `content/readme-kit/` ; échoue sans rien écrire si un gabarit nomme une valeur absente de sa vue.
- `node zurp-o-matic/kit-urls.mjs` — après le kit : chaque URL du site que cite le kit est un
  fichier de `dist/`, sinon échec.
- `node zurp-o-matic/publish-gate.mjs` — après un build, avant toute publication (`deploy.yml`) :
  échoue si le snapshot du build n'a pas été lu sur GitHub.
- `node zurp-o-matic/config.mjs <org | site | org-readme-repo>` — imprime une valeur de
  `zurp-o-matic.yml` (pour un workflow).
- `npm test` — tests de l'interprétation du site, du catalogue tel que le moteur le lit avec sa
  configuration, des pages et de `content/` (`test/`) ; un seul test :
  `node --test --test-name-pattern='<motif>' test/catalog.test.mjs`.
- `node --test zurp-o-matic/test/*.test.mjs` — la suite du moteur embarqué, sur son jeu de données
  générique (`zurp-o-matic/test/data/`, une org fictive) : elle part avec le moteur et ne lit rien
  du site ; jouée par `## Test`.
- `node zurp-o-matic/integrity.mjs` — le dossier du moteur contre son manifeste
  (`zurp-o-matic/SHA256SUMS`, le SHA-256 de chacun de ses fichiers) : échoue sur un fichier modifié,
  ajouté ou manquant, chacun nommé. Joué hors de `## Test`, à dessein : par une étape de la CI après
  la suite, et avant le build dans `deploy.yml` (« Engine integrity »). La sonde `test-relevance`
  rejoue `## Test` sur l'arbre de base avec le harnais de la tête ; y comparer le dossier livré
  rendrait rouge la base de toute PR qui touche un test du moteur.
- Mettre à jour le moteur : remplacer le dossier `zurp-o-matic/` entier par celui de zurp-o-matic
  (son manifeste et son fichier caché `.gitattributes` compris), jamais l'éditer ici ; faire les
  « Actions » de son `CHANGELOG.fr.md` ; puis `node zurp-o-matic/integrity.mjs` et `## Test`.

## Conventions

- Changer un texte : éditer `content/` (jamais `src/` ni `scripts/`), et sa version française dans
  `content/fr/` quand une page le montre, puis les commandes ci-dessus pour le voir. Aucun texte
  destiné au lecteur dans le code (`test/languages.test.mjs`, test 10, le vérifie dans les gabarits
  de `src/`). Les textes du site sont en anglais et en français : un texte ajouté à `content/` est
  dit montré par une page (`SHOWN_TEXTS`, et écrit dans `content/fr/`) ou non (`UNSHOWN_TEXTS`,
  avec sa raison) ; le français s'écrit avec tous ses accents, dans le ton du site, jamais au mot à
  mot, et les noms ne se traduisent pas. Le mode d'emploi du kit (`content/readme-kit/guide.md`) est
  en français seulement.
- Prouver qu'un contrôle est branché dans `scripts/check-dist.mjs` : une altération de plus dans un
  `assertRefused` (`test/support/altered-dist.mjs`), jamais un passage de plus. Un passage relit tout
  le site ; les altérations qui ne se masquent pas partagent une copie de `dist/`, lue une fois, chacune
  refusée par son propre message. Que `dist/` intact passe, avec chaque ligne de sa sortie, est
  `test/check-dist.test.mjs`. Les cas d'un contrôle se jouent sur sa fonction
  (`scripts/lib/check-*.mjs`). Dans `check-dist.mjs`, `oncePerCss` joue une fois par
  CSS servi, et dit de chaque page, un contrôle qui ne lit que le CSS.
- Une note dans un gabarit Astro s'écrit `{/* … */}`, jamais `<!-- … -->`, qui serait servi ; le
  `<script>` d'une page se place dans son layout : écrit après lui, il serait servi après `</html>`.
- Le code ne porte pas d'en-tête de révision : les lignes `SOURCE:` et
  `REVISED: …` héritées du moteur disent une provenance vraie, elles restent telles quelles ; n'en
  ajoute pas et ne les tiens pas à jour (git tient l'histoire).
- Le site publie le kit README de l'organisation et la norme des dépôts produit (arborescence,
  nommage des fichiers de carte : § 5 de `content/readme-kit/guide.md`) ; il ne commite pas le kit. La
  norme du README d'un produit (§ 2) est réduite à un cadre commun, voulu (décision de l'humain du
  2026-12-30, ticket #226) : une courte liste obligatoire ; les sections, le ton, un fichier ou deux sont
  libres, et la liste de sections n'est qu'un exemple pour un appareil.
- Aucune liste de produits n'est tenue à la main (le site publie ce qu'il découvre). Un produit de
  plus = un dépôt de plus dans l'organisation (et dans `catalog-simulator/repos/` pour le build hors
  ligne).

- Un contrôle de `dist/` ne doit pas refuser les mots d'un projet : un refus arrête la publication de tout
  le site (ticket #195). Une règle sur les mots du site se lit là où le site écrit — « filed with » dans
  le pied, « ↗ = nouvel onglet » hors du texte d'un manuel (`data-manual-text`) — ; un texte de projet
  passé à `String.replace` l'est par une fonction (« $1 », « $& »). Basilisk et Chimera, au simulateur,
  écrivent ces cas.

## Gotchas

- `ZURP_CATALOG` n'a aucun défaut : un build sans source échoue. Les deux sources se construisent
  partout, GitHub Actions compris ; c'est la publication qui refuse le simulateur
  (`zurp-o-matic/publish-gate.mjs`, avant tout envoi de `deploy.yml`). En local et en CI Gitea,
  toujours `ZURP_CATALOG=simulator`.
- `npm run readme-kit` et `scripts/check-dist.mjs` lisent le catalogue construit
  (`.zurp-catalog/`, ignoré par git) : lance un build avant ; `zurp-o-matic/kit-urls.mjs` lit le kit
  écrit et `dist/` : lance le kit avant.
- Une fiche invalide dans un dépôt produit ne fait pas échouer le build : le produit est sauté, et
  seul le rapport du catalogue en fin de build le dit (`strict: false` de `zurp-o-matic.yml`). Une
  fiche sans affiche, à un champ inconnu, sans `tagline` ou sans `category`, ou dont la section ou
  le statut est hors du vocabulaire n'est pas invalide : son produit est publié, sans le champ
  absent, sa section ou son statut tel qu'écrit, et le rapport le dit (`poster-undeclared`, `sheet-field-missing`,
  `sheet-off-vocabulary`) ; Wyvern, au simulateur, n'écrit ni l'un ni l'autre, à dessein. Une donnée fautive du « Bureau of Measures » n'écarte qu'elle-même, et le rapport la nomme.
- Le moteur (`zurp-o-matic/`) ne se modifie pas ici : il est identique à celui de zurp-o-matic, et
  se remplace en entier. Ce qu'il ne sait pas fournir se demande à zurp-o-matic.
- Un catalogue vide fait échouer `scripts/check-dist.mjs` (« the built catalog holds no product ») :
  c'est voulu. Le build sur GitHub échoue tant qu'aucun dépôt de l'org n'a de `9_Assets/zurp.yml`.
- Les sections du catalogue (`content/catalog.yml`) sont `libraries`, `tools`, `homologation`,
  `future` : une fiche (y compris du simulateur) nomme l'une d'elles dans `section:`, sauf à
  dessein — Sphinx, au simulateur, écrit `observatories`, et Golem le statut `retired` : les cas
  hors du vocabulaire.
- L'en-tête du README de l'org (`content/readme-kit/org-readme.md` : la plaque servie par le site,
  `brand/zurp-plate.webp`, trois badges) est écrit en clair, tel qu'il était avant le moteur, la
  plaque à la place de l'ancienne image ; `test/catalog.test.mjs` (test 10) compare le README généré
  à cette référence.
- Un nom de police passé à `sharp({ text })` que Pango lit mal, ou ne trouve pas, est remplacé sans
  erreur par une police de la machine : le rendu est juste en local et faux sur le runner. Un nom qui
  finit par un mot de style (« Expanded », « ExtraBold », « Condensed ») prend une virgule après lui.
  `test/image-texts.test.mjs` compare la largeur de chaque texte incrusté aux chasses du fichier de sa
  police, avec deux lettres (`LETTERS`) : une seule ne distingue pas Black Ops One de DejaVu Sans. Un
  texte incrusté de plus s'ajoute à `TEXTS` de `test/support/image-texts.mjs`.
- Le simulateur (`catalog-simulator/`) est une donnée de test : ses fiches et affiches gardent leurs
  produits astro. Berserker y est, à dessein, le produit sans affiche (son fichier absent).
- Les textures de la matière (coque et blocs) sont nommées dans le CSS par leur URL absolue (`/texture/<id>.webp`),
  servie par un endpoint : Vite avertit au build qu'elle « didn't resolve at build time », c'est
  attendu. Leurs PNG se lisent par leur chemin depuis la racine du dépôt, jamais par un `import`
  (`src/pages/texture/[id].webp.ts`) : Astro copie tel quel dans `dist/_astro/` une image importée,
  et celui de la tuile brune dépasse le plafond de poids de `scripts/check-dist.mjs`.
- Le fond de la page (`html`) s'écrit en propriétés longues (`background-color`,
  `background-image`) : `scripts/lib/check-a11y.mjs` lit le fond du tampon MEASURED jusqu'à `html`
  et ne sait pas lire un raccourci `background` qui porte une image.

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
scripts/check-dist.mjs scripts/lib/check-a11y.mjs scripts/lib/check-arrival.mjs scripts/lib/check-block.mjs scripts/lib/check-charte.mjs scripts/lib/check-document.mjs scripts/lib/check-fonts.mjs scripts/lib/check-frames.mjs scripts/lib/check-home.mjs scripts/lib/check-icons.mjs scripts/lib/check-install.mjs scripts/lib/check-languages.mjs scripts/lib/check-manual.mjs scripts/lib/check-not-found.mjs scripts/lib/check-page.mjs scripts/lib/check-reflow.mjs scripts/lib/check-shell.mjs scripts/lib/check-slip.mjs scripts/lib/check-stuck.mjs scripts/lib/check-style.mjs scripts/lib/check-tabs.mjs scripts/lib/check-texture.mjs test/a11y.test.mjs test/block.test.mjs test/catalog.test.mjs test/charte.test.mjs test/check-dist.test.mjs test/deploy.test.mjs test/document.test.mjs test/expected-languages.test.mjs test/fonts.test.mjs test/heading-arrival.test.mjs test/home.test.mjs test/icons.test.mjs test/image-texts.test.mjs test/install.test.mjs test/languages.test.mjs test/manual.test.mjs test/not-found.test.mjs test/page.test.mjs test/placeholders.test.mjs test/posters.test.mjs test/product-icons.test.mjs test/reflow.test.mjs test/scroll-frames.test.mjs test/shell.test.mjs test/slip.test.mjs test/stuck.test.mjs test/style.test.mjs test/support/altered-dist.mjs test/support/image-texts.mjs test/tabs.test.mjs test/texture.test.mjs zurp-o-matic/test/artifacts.test.mjs zurp-o-matic/test/catalog.test.mjs zurp-o-matic/test/config.test.mjs zurp-o-matic/test/frontier.test.mjs zurp-o-matic/test/integrity.test.mjs zurp-o-matic/test/kit.test.mjs zurp-o-matic/test/languages.test.mjs zurp-o-matic/test/manual-links.test.mjs zurp-o-matic/test/manual.test.mjs zurp-o-matic/test/member-check.test.mjs zurp-o-matic/test/natures.test.mjs zurp-o-matic/test/packages.test.mjs zurp-o-matic/test/problems.test.mjs zurp-o-matic/test/publish.test.mjs zurp-o-matic/test/seedfault.test.mjs zurp-o-matic/test/snapshot.test.mjs zurp-o-matic/test/stamp.test.mjs zurp-o-matic/test/support.mjs zurp-o-matic/test/text-line.test.mjs zurp-o-matic/test/data/lib/reading.mjs
```

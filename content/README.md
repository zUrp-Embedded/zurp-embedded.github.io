# content/ — les textes et les ressources du site

**Date** : 2026-10-06
**Dernière révision** : 2027-01-02
**Statut** : actif — tout texte destiné au lecteur vit ici ; le code (`src/`, `scripts/`) ne fait que le placer
**Référencé par** : `src/lib/content.mjs`, `src/lib/status-badge.mjs`, `src/lib/license-stamp.mjs`, `src/lib/license-badge.mjs`, `src/lib/signature-image.mjs`, `src/lib/placeholder-posters.mjs`, `zurp-o-matic/readme-kit.mjs`, `CLAUDE.md`

Une structure fixe d'un côté (`src/`, `scripts/`), les ressources de l'autre : ce dossier. Pour
changer un mot du site ou du README de l'organisation, on édite un fichier d'ici, jamais du code. Le
changement part au déploiement suivant (push sur `main`).

## Les deux langues du site

Les fichiers de ce dossier sont en anglais. Le site est en anglais et en français : **`fr/`** porte,
sous le même nom de fichier, le français de chaque texte qu'une page montre — `fr/site.yml`,
`fr/catalog.yml`, `fr/licences.yml` (les mêmes clés, les mêmes marqueurs `{{…}}`, une section ou un
onglet du manuel retrouvé par son `id`) et `fr/home/pitch.md` —, et rien d'autre. Chaque page porte
les deux langues ; le lecteur voit la sienne (celle du bouton, sinon de son navigateur, sinon
l'anglais), et sans JavaScript l'anglais. Un texte changé ici se change aussi dans `fr/` quand une
page le montre : le build échoue sur un texte qui manque à `fr/`, ou qu'aucune page ne montre. Ce qui
reste en anglais dans toutes les langues n'est pas dans `fr/` : les noms (zUrp Embedded,
zurp-o-matic, les licences), le titre de la page, sa description et ses balises de partage, les
textes du README de l'organisation et du kit (le moteur ne lit que les fichiers anglais), et ceux
des images (badges, signature, affiches provisoires, cartes d'aperçu). La liste des uns et des
autres, avec la raison de chaque texte laissé en anglais, est dans `src/lib/content.mjs`
(`SHOWN_TEXTS`, `UNSHOWN_TEXTS`). Le français s'écrit avec tous ses accents et l'espace insécable
avant « : », dans le ton du site, jamais au mot à mot.

## Ce qui est où

| Fichier | Ce qu'il porte | Où ça sort |
|---|---|---|
| `site.yml` | le nom, l'accroche, l'affiliation (« a division of… », écrite une fois : la signature la reprend), la signature, l'organisation GitHub, les textes de l'en-tête de chaque page (`header` : l'accroche `subtitle` et, sous elle, la petite phrase `smallPrint`, une plaisanterie qui n'annonce aucune mesure, son « 60.0 » voulu — dans l'en-tête plein de l'accueil sous la plaque, dans la barre réduite à côté, l'accroche seule sur un écran étroit — ; `homeLabel`, le nom du lien de la plaque), ceux de la coque (`shell` : le pied de page en deux côtés, le même sur chaque page — à gauche le nom, `owner` et le lien `orgLink` vers l'organisation ; à droite le tampon de zurp-o-matic, `stamp` : `by`, `engine` et `line`, la date du build (`27 DEC 2026`, ses mois en abrégé dans `months`) et sa rev —), le nom de chaque langue sur le bouton des langues, fixé en haut à droite de chaque page, et son nom pour les lecteurs d'écran (`languages`), les titres, libellés et textes alternatifs des pages ; l'affiche de l'accueil (`home` : le texte alternatif du certificat, `certificateAlt`, les noms des deux boutons de sa vue agrandie, `certificateView` — `open`, le certificat lui-même, qui l'agrandit ; `close`, qui la ferme —, le Bureau en tête de sa fiche d'enregistrement, `bureau`, son titre « Bureau of Measures » et ses trois verbes, et les quatre cases de cette fiche, `registry`, chacune son étiquette `label` et sa valeur `value` — la case `object` n'a pas de valeur ici : c'est le pitch ; la case `filed`, ON FILE AT, non plus : c'est le lien vers l'organisation, `org.url`, son texte `shell.footer.orgLink`) ; les mots de la page d'un produit (`product` : le texte alternatif de l'affiche du haut quand la fiche n'en écrit pas, `poster`, le cartouche, le bloc INSTALL, les onglets de classeur et « Full file », le bordereau de mesure, les titres et références des sections, les colonnes du tableau des mesures, la phrase des conditions, le tampon « MEASURED » sur des mesures et le tampon « SPECIMEN » sur des données de test (`measurements.specimen`), la ligne des données de test de la fiche de mesure, les quatre états du dossier, le nom, lu par un lecteur d'écran, de chaque cadre qui défile autour d'un tableau ou d'un bloc de code (`frames`)) ; le vocabulaire des onglets du manuel d'un produit (`product.manual.tabs` : pour chaque onglet son identifiant, son titre et ce qu'il porte, dans l'ordre du § 7 du guide) et la ligne qui marque un onglet montré en français (`product.manual.fallback`) | tout le site ; nom, accroche et signature aussi dans le README de l'org, le nom aussi sur les cartes d'aperçu ; le sous-titre (`header.subtitle`) est l'accroche de l'en-tête de chaque page ; la signature et ce sous-titre aussi sur l'image de signature du pied de page des README produit (`/brand/signature.png`) |
| `catalog.yml` | les sections (ordre, titres), les libellés de statut (et la couleur de leur badge README), les textes du badge de statut (`statusBadge`, et `otherColor`, la couleur neutre du badge d'un statut hors de la liste) ; une section ou un statut qu'une fiche écrit hors de ces listes s'affiche sous sa valeur, telle qu'écrite, sa section après les autres | accueil, pages produit, README de l'org et JSON de statut des badges (`/brand/status/<slug>.json`, rendu par shields.io dans l'en-tête de chaque README produit) |
| `licences.yml` | le vocabulaire des deux licences d'un produit : le texte des tampons « Software · … » et « Hardware · … », le libellé générique d'une licence non reconnue, le libellé et la couleur des badges de licence, la table des titres de licences matérielles (titre officiel → libellé court, nom complet) | pages produit (tampons), en-tête de README de chaque produit (badges `/brand/badges/<slug>/software.svg` et `hardware.svg`) |
| `placeholders.yml` | les textes des affiches provisoires, les « plans d'ingénieur ratés » (chez zUrp Embedded, le plan d'un outil ou d'une bibliothèque est son affiche ; « provisoire » est la blague de son bandeau) : le slogan, le bandeau, le tampon, les libellés du cartouche ; pour chaque dessin (par `id`, le nom de son fichier, qui ne change jamais), son titre, son cartouche, ses notes et ses cotes et légendes (`dims`, par clé : le dessin les place, une clé manquante ou en trop fait échouer le build) | les affiches `/brand/placeholders/<id>.webp`, que le § 2 du guide du kit liste (le dessin, ou, quand l'humain l'a déposée, sa version retouchée, `src/assets/placeholders/<id>.png`, qui garde ces textes : ils restent exigés pour chaque dessin) ; à la place de l'affiche d'un produit publié sans, celle que son slug choisit, sur sa tuile de l'accueil (son texte alternatif : `home.placeholderAlt` de `site.yml`), en haut de sa page (`product.poster.provisional`) et dans sa carte d'aperçu |
| `home/pitch.md` | le pitch, sur une ligne | accueil (la case OBJECT de la fiche d'enregistrement, à côté du certificat), README de l'org (« Hi here ») |
| `fr/site.yml`, `fr/catalog.yml`, `fr/licences.yml`, `fr/home/pitch.md` | le français des textes que les pages montrent (« Les deux langues du site », ci-dessus) | toutes les pages, pour un lecteur en français |
| `readme-kit/org-readme.md` | le gabarit du README de l'organisation | `zUrp-Embedded/.github` → `profile/README.md` |
| `readme-kit/projects-table.md` | le tableau d'une liste de projets de ce README : chaque produit y montre son icône (`icon` de sa fiche, lue par le moteur, servie à `/brand/icons/<slug>.webp`), sinon la miniature de son affiche, sinon aucune image | idem |
| `readme-kit/product-header.md` | le gabarit de l'en-tête de README d'un produit, collé une fois, recollé quand il n'est plus celui du kit (une autre image nommée par la fiche, surtout ; tous les cas : `readme-kit/guide.md`, § 2) : que des adresses (l'image que nomme `readmeImage:`, sinon l'affiche, badge de statut, badges de licence logicielle et matérielle), aucun texte de la fiche | `…/.github` → `readme-kit/repos/<slug>.md` |
| `readme-kit/product-footer.md` | le gabarit du pied de page des README produit, le même pour tous, collé une fois à la fin à la place de la signature écrite à la main : la plaque (le logo) et la signature (images servies par le site), les liens vers le site et l'org | `…/.github` → `readme-kit/footer.md` |
| `readme-kit/guide.md` | le gabarit du mode d'emploi du kit (en français), dont les normes des dépôts produit : README (§ 2), arborescence (§ 5), publication d'un logiciel (§ 6), manuel d'un produit (§ 7) | `…/.github` → `readme-kit/README.md` |
| `readme-kit/kit.yml` | les textes courts partagés par ces gabarits (dont `header` : marqueurs, commentaire et textes alternatifs de l'en-tête produit ; `footer` : ceux du pied de page, et les libellés de ses liens) | idem |

**Les licences des produits ne sont pas ici**, seulement leur vocabulaire (`licences.yml`). Un
produit a deux licences, chacune déclarée par un fichier à la racine de son dépôt :

- la licence **logicielle**, le fichier `LICENSE`, telle que GitHub la détecte : le tampon porte son
  identifiant SPDX (« Software · GPL-3.0 »), ou le libellé générique (`software.unrecognised`) quand
  GitHub ne la reconnaît pas ;
- la licence **matérielle**, le fichier `LICENSE-HARDWARE`, reconnue à sa première ligne non vide
  dans la table `hardware.titles` (casse et espaces ignorés) : le tampon porte son libellé court
  (« Hardware · OCL v1.1 »), ou le libellé générique (`hardware.unrecognised`) pour un titre absent
  de la table.

Un fichier absent (ou vide) : rien pour cette licence, ni tampon ni badge — jamais une erreur. Le
site n'invente ni ne corrige aucune licence : il affiche ce que le dépôt déclare, à l'endroit où il
le déclare. Le README de l'organisation n'en affiche aucune. Pour changer la licence d'un produit,
on change le fichier de son dépôt ; pour qu'une licence matérielle de plus soit nommée, on ajoute son
titre officiel à `hardware.titles`.

## Les formats

- **YAML** (`.yml`) pour les données courtes. Un texte long s'écrit en bloc replié (`>-`) : les
  retours à la ligne y deviennent des espaces.
- **Markdown** (`.md`) pour la prose et les gabarits. Chaque fichier commence par un en-tête entre
  deux lignes `---` (date, statut, où il sert) : il ne fait jamais partie du texte. Dans la prose du
  site, un paragraphe se termine par une ligne vide ; `[texte](url "titre")` fait un lien ;
  `&nbsp;` est une espace insécable, gardée telle quelle.
- **Marqueurs** `{{…}}` (Mustache, sans logique) : le code les remplit, l'humain les place.
  `{{x}}` insère une valeur échappée pour le HTML (dans une balise : `alt="{{name}}"`), `{{{x}}}` la
  valeur telle quelle (dans du Markdown). `{{#liste}}…{{/liste}}` se répète pour chaque élément (et
  s'affiche si la valeur existe), `{{^x}}…{{/x}}` s'affiche quand `x` est absent ou vide.
  `{{> projects}}` insère `readme-kit/projects-table.md`. Dans les gabarits du kit,
  `{{#badge}}libellé|message|couleur{{/badge}}` écrit un badge shields.io. Ce que chaque gabarit
  reçoit est listé dans son en-tête (`Marqueurs`).

## L'accueil

Sous l'en-tête, l'accueil a son affiche : à gauche, le certificat d'homologation du Nyan Cat, pincé
sur une planchette (une image, `src/assets/home/nyan-cat-certificate.png` : elle ne s'édite pas ici ;
son texte alternatif est `home.certificateAlt` de `site.yml`), la plus grande part, sur les deux
tiers ; un clic l'agrandit par-dessus la page, à sa taille native, sans la quitter (les noms de ses
deux boutons, l'ouvrir et la fermer, sont `home.certificateView`) ; à droite, sur le tiers, sa
**fiche d'enregistrement** : en tête, le Bureau des mesures, son titre et ses trois verbes
(`home.bureau`), sur le brun rouille, puis quatre cases étiquette sur valeur, dans l'ordre OBJECT,
MEDIUM, PROVENANCE, ON FILE AT (`home.registry` de `site.yml`, et `fr/site.yml` pour le français).
La case OBJECT porte l'accroche (`home/pitch.md`, en vermillon), plus grande que les autres valeurs ;
la case ON FILE AT, le lien vers l'organisation GitHub, le même que celui du pied de page (son
adresse `org.url`, son texte `shell.footer.orgLink`). Sur un écran étroit, le certificat vient
d'abord, la fiche dessous. Puis le Catalogue, dans un **bloc** — une carte de papier coiffée d'un bandeau brun en
vague, qui porte le titre du bloc. Ce titre est `home.catalogTitle` de `site.yml` ; dans le bloc,
une étagère par section de `catalog.yml`, titrée par son `title`, avec les tuiles de ses produits
(l'affiche, le nom et la phrase de la fiche ; pour un produit sans affiche, une affiche provisoire
— `placeholders.yml` —, son texte alternatif `home.placeholderAlt`). Un bloc peut porter à droite de son bandeau une
référence courte (« LIBCOADD / FILE ON GITHUB ↗ ») : l'accueil n'en a pas.

Le bandeau et la carte ne sont pas des textes : ce sont deux textures de la matière choisie par
l'humain, `bandeau` et `papier-carte`, rangées à l'octet près dans `src/assets/matiere/` avec celles
de la coque (`src/components/v2/Block.astro` les pose). Elles ne s'éditent pas ici : on les change
dans l'atelier (`design/matiere/p0/`), et leur empreinte avec. Le code les sert à
`/texture/<id>.webp` ; les tuiles qui se répètent (papier crème, brun rouille, papier-carte) y sont
encodées quasi sans perte (WebP qualité 100), pour que leur grain reste visible et qu'aucune couture
ne se voie à leur raccord — `scripts/check-dist.mjs` le mesure à chaque build.

## Les produits : dans leur dépôt, pas ici

Aucun produit n'est décrit dans ce dossier. Chaque produit a son dépôt dans l'organisation, qui porte
sa fiche `9_Assets/zurp.yml`, son affiche et l'icône que la fiche nomme, s'il en a une : le site les lit au build, avec ses releases et ses
licences (le moteur, `zurp-o-matic/catalog/`), et publie ce qu'il y découvre — aucune liste de produits n'est tenue à
la main. Le lien « File on GitHub » du bandeau de chaque bloc de la page d'un produit mène à son dépôt. Pour changer le texte d'un produit, on change
sa fiche, dans son dépôt.

## La page d'un produit

La page d'un produit (`/<slug>/`) est celle du template « Bureau of Measures », dans la matière de
la maquette « Bureau chaleureux » : elle montre la fiche du produit telle que le catalogue la porte,
et rien d'autre. En haut, le cartouche (STATUS : le libellé du statut de `catalog.yml` ; REVISION :
le tag de la dernière release, ou `noRelease` ; CLASS : la catégorie), le nom, la phrase, les licences et le bloc INSTALL (la commande d'installation de
la fiche) ; à côté, la fiche de mesure (`slip`), pour la première mesure de la fiche, recomposée des
pièces du panneau perforé de l'humain. Puis les onglets de classeur (`tabs`), un par bloc, dans une
bande qui reste collée sous la barre dans une fenêtre de 480 px de haut ou plus, et défile avec la
page dans une plus basse : la page montre un bloc à la fois, celui de l'onglet choisi.
Les blocs : ceux du manuel, et les sections « Measurements » et « File status », chacune dans un
bloc dont le bandeau dit son numéro, `section.separator` et son titre (« 1 / Measurements »), et sa
référence (`section.reference` : le nom du produit, puis `{{repo}}`, le lien vers son dépôt — son
texte `repoLink`, « File on GitHub », suivi de `newTabArrow`, dans un nouvel onglet ; la page n'a pas
d'autre lien vers le dépôt, aucun bouton dans sa tête), numérotées dans l'ordre de celles qui
existent. Sur de vraies
mesures, la section « Measurements » porte le tampon `measurements.stamp` (MEASURED) et sa ligne
`stampLine` ; sur des données de test (`illustrative: true` dans la fiche), elle porte à la place le
tampon `measurements.specimen` (SPECIMEN), le mot seul, et la fiche de mesure dit
`measurements.illustrative` (« ILLUSTRATIVE DATA — NOT A MEASUREMENT ») en toutes lettres ; aucun
bandeau d'avertissement au-dessus du tableau. Chaque partie n'existe que si sa donnée existe : une fiche sans
mesures n'a ni bordereau, ni section « Measurements », ni onglet « Measurements ». Tous les mots de la page sont ici (`site.yml`, `product`) ; les marqueurs de chaque
texte sont dits dans les commentaires du fichier : `{{product}}` est le nom du produit, `{{factor}}`
l'écart à la référence (celui du catalogue, arrondi à une décimale, à l'entier à partir de 10 :
« ×2.5 », « ×500 »), `{{value}}` et `{{unit}}` une
valeur et son unité, `{{name}}` le nom de celui qui gagne — à « ×1.0 », personne : la page dit `tie`
(« Tie », « Égalité ») —, `{{passes}}` le nombre de passes accordé (`measurements.pass` pour une
seule, `measurements.passes` au-delà). `{{factor}}` et `{{value}}` portent le signe décimal de la
langue, `decimal` : le point en anglais, la virgule en français (« ×2,5 »), leur seule différence ;
les textes de la fiche ne changent pas. Les données (les mesures, leurs
conditions, l'état du dossier, la commande) sont celles de la fiche, dans le dépôt du produit (la
norme : § 5 de `readme-kit/guide.md`).

## Les logiciels : dans les releases des produits, pas ici

Un produit publie son logiciel dans une release de son dépôt (§ 6 de `readme-kit/guide.md`, qui dit
ce que la page en montre ; la norme de ces fichiers y sera écrite quand un produit en aura besoin) :
pour un ESP, un `manifest.json` d'ESP Web Tools et ses images ; pour un STM32, un `.hex` ; pour un
Raspberry Pi, un `.img.xz` ; et un banc web à côté. Le site les lit et
sert les fichiers d'ESP Web Tools et le banc à leurs adresses (`<slug>/firmware/…`,
`<slug>/bench/…`), mais la page du produit ne les montre plus : son bloc INSTALL est la commande de
la fiche. Aucun mot de ces publications n'est donc ici.

## Les manuels : dans les dépôts des produits, pas ici

Le manuel d'un produit est écrit par son projet, dans son dépôt : `9_Assets/manual/`, un fichier
Markdown par onglet et par langue (la norme : § 7 de `readme-kit/guide.md`). Le site le lit, sert
ses images (`<slug>/manual/…`), et la page du produit en montre chaque onglet écrit comme un bloc
numéroté, ancré `#<onglet>`. Ici vit le
**vocabulaire des onglets** (`site.yml`, `product.manual.tabs`), le même pour tous les produits et
sa seule source : pour chaque onglet, son identifiant (le nom de son fichier), son titre et une
ligne en français qui dit ce qu'il porte (la table du § 7 du guide, qui est en français), et, sur un
seul onglet au plus, `replacesAbout: true` (l'onglet qui a pris la place de « About » : les blocs
du manuel jusqu'à lui précèdent « Measurements »). Le texte qui marque un onglet montré dans sa
langue de repli est `product.manual.fallback`. Un `.md` de `9_Assets/manual/` hors du vocabulaire est
signalé au build et n'est pas publié ; un onglet auquel il manque le français ou l'anglais, les deux
langues attendues, est publié et nommé dans l'avis de langue du produit, comme les champs de sa fiche
(§ 5 et § 7 du guide) ; une entrée mal formée de la liste fait échouer le build.

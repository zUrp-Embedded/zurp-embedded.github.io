---
Date: 2026-10-06
Dernière révision: 2027-01-02
Statut: actif — gabarit du mode d'emploi du kit (zUrp-Embedded/.github → readme-kit/README.md), en français
Référencé par: zurp-o-matic/readme-kit.mjs
Marqueurs: siteUrl (le site, sans `/` final : les adresses du site — l'avatar, les plans d'ingénieur, la plaque et la signature du pied de page, le JSON de statut et les badges de licence, `<produit>` à la place du slug, les cartes d'aperçu — s'écrivent ici), orgUrl, orgSettingsUrl, orgReadmeRepo (le dépôt du README de l'org, `owner/nom`), sheetExample et readmeSkeleton (l'exemple de fiche et le squelette de README qu'un nouveau membre copie, par leur chemin dans ce dossier : « Démarrer un projet »), placeholders (id, title : les plans d'ingénieur, `content/placeholders.yml`), placeholderSize (leur côté, en px), begin / end (kit.yml, header), footerBegin / footerEnd (kit.yml, footer) ; products (name, slug, repo, repoPath) ; espManifest, espWebToolsVersion, espChipFamilies (le nom exact du manifeste ESP, la version d'ESP Web Tools que charge le site, ses familles de puces : données au guide, qu'il n'emploie pas — le § 6 ne décrit aucun fichier de release à installer, la page n'en montrant aucun), siteRepo (le dépôt du site, `owner/nom`, à qui envoyer le signal) ; signal (le workflow de signal du kit, null quand le kit n'en écrit pas : workflow — son chemin dans un dépôt produit —, file — son nom dans ce dossier —, siteRepo, event, secret, watched — path, last : les chemins dont un push sur `main` envoie le signal, les `paths` du workflow, dans son ordre) ; check (le contrôle d'un membre en CI : workflow — le workflow complet qu'un membre copie : workflow, son chemin dans un dépôt produit, file, son nom dans ce dossier, nodeVersion, la version de Node qu'il installe —, file — le nom de l'étape dans ce dossier, pour un membre qui a déjà une CI —, folders — path, last : les dossiers d'un dépôt produit, sans `/` final, dont le build lit les workflows pour y chercher la ligne —, ci — l'un de ces workflows, une donnée au guide qu'il n'emploie pas —, source — l'adresse d'où sa ligne récupère le contrôle —, script et config — les noms du contrôle et de la configuration là-bas —, step — l'étape telle que le kit l'écrit) ; members (assets, sheet, manual : des chemins dans un dépôt produit) ; posterFormats (les formats d'une image que nomme la fiche, `poster`, `readmeImage` ou `icon`, par leur extension : ext, last) ; repoFiles (paths : path, last — les fichiers de la racine d'un dépôt que lit le moteur, ou null) ; manualTabs (le vocabulaire des onglets du manuel, `site.yml` `product.manual.tabs`, dans l'ordre de la page : id, title, holds, last pour le dernier) ; natures (les natures qu'une fiche peut déclarer dans `kinds`, résolues de la configuration, dans leur ordre : id ; custom — field, le champ qui porte le libellé, pour la nature `custom`, null pour toute autre — ; requires — ses exigences, dans l'ordre, chacune avec chaque forme en clé, null sauf la sienne : manual — le nom d'une page du manuel —, field — un champ de la fiche —, repoFile — un fichier de la racine du dépôt —, anyOf — requires, les exigences dont une suffit, de la même forme — ; manualFile — le chemin de la page qu'une `manual` nomme, `<lang>` dedans, sinon null — ; said — l'exigence en une phrase, en anglais : le guide ne s'en sert pas — ; last — ; last), releasedStatus (le statut publié, `readmeKit.releasedStatus` de `zurp-o-matic.yml` : une exigence de nature non remplie à ce statut est rangée à part au rapport du build, un avertissement du contrôle comme à tout autre statut — aucune ne le fait échouer ; null quand l'org n'en a pas), sections (id, title, titled, last) et statuses (id, last) : le vocabulaire de la fiche (une section ou un statut écrit hors de lui est publié tel qu'écrit) — placeholders, placeholderSize, espManifest, espWebToolsVersion et espChipFamilies viennent du site (`readmeKitValues` de `src/lib/interpretation.mjs`) ; toutes les autres, natures, releasedStatus, signal.watched, sheetExample et readmeSkeleton compris, viennent de la vue du moteur. Les chemins qui déclenchent le signal sont dits depuis `signal.watched`, jamais écrits à la main (§ 5). Les natures et leurs exigences sont dites depuis `natures`, jamais écrites à la main (§ 5) ; une exigence `anyOf` dans un `anyOf` est dite jusqu'à ce niveau, pas au-delà. Le § 6 change de délimiteurs (`<% %>`) le temps d'un extrait de workflow, dont les `${{ … }}` ne sont pas des marqueurs ; l'étape du contrôle (`check.step`, § 5) est posée en colonne 0, Mustache ne réindentant pas une valeur de plusieurs lignes
---

# Kit README — mode d'emploi

**Date** : 2026-10-03
**Dernière révision** : 2027-01-02
**Statut** : généré par `zurp-o-matic/readme-kit.mjs` (dépôt du site) à chaque déploiement — ne pas éditer à la main
**Référencé par** : `.github/workflows/deploy.yml` du site (job « README de l'org »), `readme-kit/README.md` du site

<!-- {{{generated}}} -->

Ce dossier (`readme-kit/` du dépôt [zUrp-Embedded/.github]({{{orgUrl}}}/.github)) et le README de
l'organisation (`profile/README.md`, même dépôt) sont **régénérés à chaque déploiement du site**
({{{siteUrl}}}), depuis le catalogue avec lequel le site vient d'être construit : noms, accroches,
slogans, statuts, sections, ordre, « based on » et liens sont ceux du site en ligne.
N'édite aucun de ces fichiers : ils sont écrasés au déploiement suivant. Pour changer un texte,
change la fiche du produit (`9_Assets/zurp.yml` de son dépôt).

Ce dossier porte aussi ce qu'un dépôt produit pose **une fois** hors de son README (§ 5) :
{{#signal}}[`{{{file}}}`]({{{file}}}), le workflow qui signale le site quand le dépôt change ;
{{/signal}}[`{{{check.workflow.file}}}`]({{{check.workflow.file}}}), le workflow qui lance le contrôle d'un membre,
ou, pour un projet qui a déjà une CI, [`{{{check.file}}}`]({{{check.file}}}), l'étape qui lance le même
contrôle ; et [`check/`](check/), le contrôle et la configuration de l'organisation, que ce workflow ou
cette étape récupère à chaque exécution, sans jeton : le dépôt `{{{orgReadmeRepo}}}` est public, et doit
le rester.

Le travail est fait par le workflow GitHub Actions `.github/workflows/deploy.yml` du dépôt du
site : construction, déploiement, puis copie du kit ici (job « README de l'org »). Il tourne à chaque
push sur `main` du site, à chaque signal{{#signal}} `{{{event}}}`{{/signal}} envoyé par un dépôt
produit (son workflow de signal : release publiée, dépubliée ou supprimée, push sur `main` qui modifie
l'un des fichiers qu'il surveille — § 5, « Le workflow de signal »), une fois par jour (ce rebuild quotidien
rattrape un signal perdu), ou à la main (onglet **Actions** du site → « Deploy to GitHub Pages » →
**Run workflow**).

## Démarrer un projet

Un nouveau projet de l'organisation commence par ce dossier. Chaque fichier ci-dessous est copié
**une fois** dans son dépôt, puis il est au projet :

1. **Sa fiche.** [`{{{sheetExample}}}`]({{{sheetExample}}}) (ce dossier) est l'**exemple de fiche** :
   chaque champ que la fiche peut porter, sous un commentaire (en anglais) qui dit ce qu'il doit
   être. Copie-le en `{{{members.sheet}}}` du dépôt, puis remplis-le : un champ obligatoire y est
   vide. Tant que `name`, `section` ou `status` l'est, le site laisse le projet hors de son
   catalogue, son rapport nommant le champ ; un autre champ obligatoire vide ou absent est signalé,
   et le projet publié sans lui. Un champ facultatif y est en commentaire, à décommenter quand il
   s'écrit. Un champ facultatif absent ne retire que lui-même : la page du projet, sa tuile, sa carte d'aperçu et sa
   ligne du README de l'organisation montrent ce que la fiche écrit, et rien à la place du reste.
   Le site ne lit jamais le fichier `.example`. Pose ensuite dans `{{{members.assets}}}/` les images que la fiche nomme, si
   elle en nomme (§ 2, « L'affiche, facultative », « L'image du README, facultative » et « L'icône, facultative »), et déclare
   les natures du projet (§ 5, « Les natures du projet »).
2. **Son README.** [`{{{readmeSkeleton}}}`]({{{readmeSkeleton}}}) (ce dossier) est le **squelette de
   README** : un README presque vide, en anglais, dont les commentaires disent où coller le bloc
   d'en-tête du produit et le bloc de pied de page (§ 2). Copie-le en `README.md` à la racine du
   dépôt ; le reste s'écrit à la main. La norme du README produit (§ 2) dit le peu qui est
   obligatoire ; tout le reste est libre. Le squelette ne montre qu'une langue : écris aussi le
   français, dans ce fichier ou dans un second (§ 2, « Un seul fichier, ou deux »).
3. **Ses workflows**, copiés tels quels : {{#signal}}[`{{{file}}}`]({{{file}}}), le workflow de signal, en
   `{{{workflow}}}` (§ 5, « Le workflow de signal »), et {{/signal}}[`{{{check.workflow.file}}}`]({{{check.workflow.file}}}), le
   workflow du contrôle, en `{{{check.workflow.workflow}}}`. Un projet qui a déjà une CI peut y coller
   l'étape de [`{{{check.file}}}`]({{{check.file}}}) à la place de ce dernier (§ 5, « Le contrôle en CI »).

**Ce que le site fait d'une fiche qui se trompe.** Seul ce qu'il ne peut pas publier laisse le
projet hors du catalogue : une fiche qui n'est pas du YAML lisible, un `name`, une `section` ou un
`status` absent ou qui n'est pas un texte, un slug qu'une page ne peut pas porter. Le reste est
publié, et dit :

- **un autre champ obligatoire absent est signalé** (un champ propre à l'organisation que
  l'exemple de fiche marque `required` : `tagline`, l'accroche de la tuile, et `category`, la case
  CLASS de la page, que chaque projet remplit ; absent ou écrit vide, le rapport du build le nomme
  et le contrôle en CI du dépôt l'écrit en avertissement, et passe ; écrit par langue, il est
  présent) : le produit est publié sans lui, et rien n'est affiché à sa place ;
- **un champ mal formé est retiré**, hors de `name`, `section` et `status` (un type faux, un texte
  vide, un texte hors de sa forme, une liste vide, une adresse qui n'est pas `https://`) : le
  produit est publié sans lui ;
- **un champ que la fiche ne connaît pas est ignoré** (une faute de frappe, un champ d'une autre
  organisation, un champ que le site déduit) : le produit est publié sans lui. Un champ que le
  projet veut se demande (« Demander une section, un onglet ou un champ de fiche », ci-dessous) ;
- **une section ou un statut écrit hors du vocabulaire est publié tel qu'écrit**, jamais remplacé
  par une autre valeur : un `status:` qui n'est aucun de
  {{#statuses}}`{{{id}}}`{{^last}}, {{/last}}{{/statuses}}, une `section:` qui n'est aucune de
  {{#sections}}`{{{id}}}`{{^last}}, {{/last}}{{/sections}}. Le site l'affiche sous son nom, après
  les valeurs connues : une telle section a son étagère sur l'accueil, titrée par sa valeur, après
  celles du catalogue (plusieurs entre elles par leur nom) ; un tel statut est dit par sa valeur
  dans la case STATUS de la page du produit et dans son badge de statut, gris. Le contrôle en CI du
  dépôt l'écrit en avertissement, et passe. Une faute de frappe se corrige dans la fiche ; une
  section que le projet veut se demande aux mainteneurs du site, un statut au responsable de
  l'organisation (« Demander une section, un onglet ou un champ de fiche », ci-dessous). Une section
  ou un statut absent, ou qui n'est pas un texte, laisse toujours le projet hors du catalogue.

**La casse ne compte pas dans `section:` et `status:`** : une valeur de ces listes écrite avec d'autres
majuscules ou minuscules est reconnue, rien n'est signalé, et le produit la porte telle que la liste
l'écrit. Un accent ou une espace, lui, compte : il fait une autre valeur, hors du vocabulaire.

Chaque cas est nommé, avec son champ, par le rapport du build du site (résumé du job `build` de son
déploiement, onglet **Actions**) et par le contrôle en CI du dépôt (§ 5, « Le contrôle en CI ») : en
erreur ce qui laisse le projet hors du catalogue, en avertissement le reste.

## Demander une section, un onglet ou un champ de fiche

Un projet peut avoir besoin d'un élément de forme que le site n'a pas : une section du catalogue, un
onglet du manuel, un champ de la fiche. Il le demande aux mainteneurs du site, en disant ce que
l'élément porterait. La règle est la même pour les trois : un élément est admis s'il remplit ces
quatre conditions.

1. **Il n'existe pas déjà sous un autre nom.** Sinon, la réponse est d'utiliser celui qui existe.
2. **Son nom est général** : il peut servir à d'autres produits que celui qui le demande.
3. **Il a ses titres en anglais et en français**, les deux langues du site.
4. **Sa place est fixée une fois pour toutes**, la même partout.

**Qui répond.** Les mainteneurs du site jugent une demande de forme : ils ajoutent
l'élément, ou répondent qu'il n'est pas admis. Une demande de fond — un nouveau statut, le rangement
d'un produit — et la contestation d'une réponse vont au responsable de l'organisation, pas aux
mainteneurs du site.

**En attendant**, le site ne traite pas les trois de la même façon : une section hors du vocabulaire
est publiée telle qu'écrite, avec un avertissement, et un champ inconnu est ignoré et signalé
(« Démarrer un projet », ci-dessus) ; un onglet hors du vocabulaire n'est pas publié, et il est
signalé (§ 7, « Demander un onglet »).

**Où la norme est écrite.** Dans la configuration du site (`zurp-o-matic.yml`, dans son dépôt) pour
ce que la machine vérifie, dans ce guide pour le reste. Entre ce guide et un autre document, ce
guide gagne.

## 1. README de l'organisation

`profile/README.md` est le README affiché sur la page de l'organisation. **Ne le modifie pas à la
main** : il est réécrit à chaque déploiement.

Le job s'authentifie avec le secret d'Actions `README_SYNC_TOKEN` du dépôt du site (jeton à accès
fin, Contents en lecture-écriture sur le seul dépôt `.github`). S'il échoue, c'est probablement le
jeton : expiré, pas encore approuvé par l'organisation, ou branche protégée dans `.github`. Le
site, lui, est déjà déployé à ce moment-là.

**Où mènent les liens.** Dans la liste des projets, la miniature (l'icône que nomme la fiche, sinon
l'affiche : § 2, « L'icône, facultative ») et le nom mènent tous deux au dépôt du produit. Le petit
badge **Website** placé en fin de ligne (après l'accroche, quand le produit en a une), et lui seul,
mène à la page du produit sur le site (`{{{siteUrl}}}/<produit>/`). Dans une section, le produit dont la
release est la plus récente vient en tête ; les produits sans release suivent, par ordre alphabétique.

## 2. En-tête et pied de page de README de chaque produit

Pour chaque produit, copie le bloc de `repos/<produit>.md` (ce dossier) **en tête** du `README.md`
de son dépôt (et de son `README.fr.md`, s'il en a un : « Un seul fichier, ou deux », plus bas). Le
bloc va du commentaire `<!-- {{{begin}}} … -->` au commentaire `<!-- {{{end}}} -->`, tous deux inclus.
Il ne contient que des adresses, dont le contenu est tenu à jour ailleurs : **il se met à jour seul**
quand le site se reconstruit (release publiée dans un dépôt, `9_Assets/` modifié). Ne le modifie pas.
Le texte du README (titre, présentation, documentation) s'écrit à la main sous le bloc, comme dans tout
dépôt.

**Quand le recoller.** Le bloc se colle une fois. Il se recolle, à la place de l'ancien et marqueurs
compris, quand celui de `repos/<produit>.md` n'est plus celui que porte le README :

- **le chemin de l'image qu'il montre a changé** : quand `readmeImage:` est
  **ajouté, changé ou retiré** ; pour un produit sans `readmeImage:`, quand son affiche est ajoutée,
  retirée ou nommée autrement (`poster:`) ; quand le fichier nommé manquait et arrive, ou l'inverse ;
- **le dépôt a changé de nom** : les adresses du bloc en viennent ;
- **le bloc collé est d'une version ancienne** : l'affiche et le badge de statut seulement, l'ancien
  badge de licence de GitHub (`![licence](https://img.shields.io/github/license/…)`), ou un ancien
  en-tête (nom, slogan, badges de licence, phrase de licence) ;
- **le bloc collé a été retouché**.

Quand l'image ou le nom change, le bloc de `repos/<produit>.md` suit au déploiement suivant du site :
recolle-le alors. Le build signale tout écart (§ 5, « Ce que le build compare au kit »). Hors de ces
cas, le « never again » de son commentaire d'ouverture vaut toujours. **Une image remplacée sous le
même nom ne demande rien** : le bloc la montre déjà.

Dans l'ordre :

- **L'image**, en chemin relatif dans le dépôt lui-même : elle s'affiche aussi dans un clone hors
  ligne. Elle mène à la page du produit sur le site. C'est celle que nomme `readmeImage:`, large de
  800 px, quand la fiche en nomme une (« L'image du README, facultative », plus bas) ; sinon
  **l'affiche** du produit, le fichier que nomme `poster:` (`9_Assets/<produit>.webp`), large de
  420 px. **Un produit publié sans l'une ni l'autre n'a pas d'image dans son bloc**, qui commence au
  badge de statut.
- **Le badge de statut**, dessiné par shields.io depuis `{{{siteUrl}}}/brand/status/<produit>.json`, que le site réécrit à
  chaque build : le statut du produit et, s'il en a une, le tag de sa dernière release.
- **Le badge de licence logicielle**, `{{{siteUrl}}}/brand/badges/<produit>/software.svg`, dessiné par le site à chaque build :
  la licence du fichier `LICENSE` à la racine du dépôt, telle que GitHub la détecte (`MIT`,
  `GPL-3.0`…).
- **Le badge de licence matérielle**, `{{{siteUrl}}}/brand/badges/<produit>/hardware.svg`, dessiné de même : la licence du
  fichier `LICENSE-HARDWARE` à la racine du dépôt, reconnue à sa première ligne, son titre officiel
  (« Open Community License (OCL v1.1) » donne `OCL v1.1`).

Un dépôt sans `LICENSE`, ou sans `LICENSE-HARDWARE`, n'affiche rien à la place du badge
correspondant : l'image existe, vide. Le badge apparaît au build du site qui suit l'arrivée du
fichier, sans toucher au README. La page du produit sur le site porte les mêmes licences, en deux
tampons « Software · … » et « Hardware · … ».

GitHub met en cache les images des README : après un build, un badge peut montrer l'ancienne valeur
pendant quelques minutes.

**Les trois images de la fiche.** Une fiche peut nommer trois images, chacune facultative, chacune pour
un endroit. Deux d'entre elles, ou les trois, peuvent nommer le même fichier.

| champ | à quoi elle sert | sans elle |
|---|---|---|
| `poster:` | l'affiche, sur le site : la tuile de l'accueil, le haut de la page du produit, sa carte d'aperçu. Elle est aussi montrée à la place de l'une ou l'autre des deux suivantes, quand le produit ne l'a pas | le site montre un plan d'ingénieur |
| `readmeImage:` | l'image de l'en-tête du README du produit | l'affiche, sinon aucune image |
| `icon:` | l'image du produit dans les tableaux de projets du README de l'organisation | l'affiche, sinon aucune image |

**L'affiche, facultative.** La fiche d'un produit peut nommer son affiche (`poster:` de
`9_Assets/zurp.yml`). Un produit sans affiche — la fiche n'en nomme pas, ou le fichier qu'elle nomme
est absent, hors de `9_Assets/`, d'un format refusé ou illisible — **est publié quand même** : le site
lui donne l'un de ses plans d'ingénieur (ci-dessous), choisi d'après son nom (`<produit>`),
toujours le même, sur sa tuile de l'accueil, en haut de sa page et dans sa carte d'aperçu ;
l'en-tête de son README n'en montre aucune (plus haut ; il montre sa `readmeImage` s'il en a une). Le
rapport du build du site et le contrôle en CI le signalent, et distinguent deux cas :

- **la fiche n'a pas de `poster:`** : un simple avis. Ce n'est pas une faute, il n'y a rien à corriger ;
- **la fiche déclare une affiche dont le fichier est absent ou illisible**, hors de `9_Assets/` ou d'un
  format refusé : c'est une faute. Pose le fichier, ou retire `poster:` de la fiche.

Aucun des deux n'empêche la publication, ni ne fait échouer le contrôle, qui écrit l'un et l'autre en
avertissement.

**Le plan d'ingénieur est l'affiche.** Chez zUrp Embedded, un outil ou une bibliothèque se montre
par son **plan d'ingénieur**, et ce plan est son affiche, pour de bon. Le site en sert une liste : des
plans ratés, avec cartouche, cotes et tampon « APPROVED », sous le slogan « Trust me, I'm an
engineer ». **Choisis le tien dans la liste** ; un produit qui n'en déclare pas en reçoit un d'après
son nom, et il est publié quand même (ci-dessus). Le bandeau « PROVISIONAL POSTER » imprimé dessus
fait partie de la blague. Carrés, {{{placeholderSize}}} px de côté, en WebP, les plans sont servis à
ces adresses, chacun dans sa version retouchée à la main (papier vieilli, cadre vissé, tampon usé ;
le dessin, les cotes et les textes gardés) quand elle existe, sinon tel que le site le dessine à
chaque build :

{{#placeholders}}
- {{{siteUrl}}}/brand/placeholders/{{{id}}}.webp ({{{title}}})
{{/placeholders}}

Une version retouchée entre par le dépôt du site : un PNG carré d'au moins {{{placeholderSize}}} px,
nommé par l'identifiant de son adresse, dans `src/assets/placeholders/<id>.png`. Dès le build
suivant, elle remplace le plan à cette adresse et partout où le site le montre (tuile de
l'accueil, haut de la page du produit, carte d'aperçu), réduite entière, jamais rognée. Un fichier
nommé par un identifiant qu'aucun plan ne porte fait échouer le build : une adresse ne naît que d'un
plan. Un plan déjà posé dans un dépôt reste celui qu'il a téléchargé : retélécharge-le pour
avoir la version retouchée.

Pour poser le tien dans ton dépôt, et que l'en-tête de son README le montre (si la fiche ne nomme pas
de `readmeImage`, plus bas) :

1. choisis-en un et télécharge-le depuis son adresse (plusieurs produits peuvent prendre le même) ;
2. pose-le dans le dépôt en `9_Assets/<produit>.webp` ;
3. nomme-le dans la fiche : `poster: <produit>.webp` (le chemin est relatif à `9_Assets/`).

Pour en changer, remplace ce fichier, au même chemin, sans toucher à la fiche ni au README. Le site
ne copie rien dans les dépôts : chaque dépôt pose le sien. Ces adresses sont stables, elles ne
changent pas de nom.

**L'image du README, facultative.** La fiche peut nommer une autre image pour l'en-tête du README du
produit, une capture de son interface par exemple : l'en-tête la montre **à la place de l'affiche**, et
plus large.

```yaml
readmeImage: <image>.png            # dans 9_Assets/, à côté de la fiche
```

- **Elle ne sert qu'à cet en-tête.** La page du produit, sa tuile de l'accueil et sa carte d'aperçu
  montrent toujours l'affiche ; le README de l'organisation, l'icône si la fiche en nomme une (plus
  bas), sinon l'affiche.
- **Ses règles sont celles de `poster:`** : un fichier de `9_Assets/`, par son chemin dans ce dossier
  (sans `/` en tête ni `..`), d'un de ces formats :
  {{#posterFormats}}`.{{{ext}}}`{{^last}}, {{/last}}{{/posterFormats}}, et dont le contenu est bien une image.
- **Une fiche qui n'en nomme pas** garde l'affiche dans son en-tête, et rien n'est signalé.
- **Quand l'image manque** — le fichier est absent du dépôt, hors de `9_Assets/`, d'un autre format ou
  illisible —, le produit est publié quand même, et son bloc est celui d'une fiche sans `readmeImage:` :
  il montre l'affiche, ou aucune image si le produit n'a pas d'affiche. Le rapport du build du site et
  le contrôle en CI le signalent, en avertissement. Pose donc l'image avant de recoller le bloc.
- **Quand recoller le bloc** : « Quand le recoller », plus haut.

**L'icône, facultative.** Une affiche réduite à la largeur d'une colonne ne se lit plus. La fiche peut
nommer une image plus simple, qui la remplace dans les tableaux de projets du README de l'organisation,
**à la place de la miniature de l'affiche** :

```yaml
icon: <icône>.png                   # dans 9_Assets/, à côté de la fiche
```

- **Elle ne sert que là.** La page du produit, sa tuile de l'accueil, sa carte d'aperçu et l'en-tête de
  son README ne la montrent pas : aucun bloc à recoller.
- **Ses règles sont celles de `poster:`** : un fichier de `9_Assets/`, par son chemin dans ce dossier
  (sans `/` en tête ni `..`), d'un de ces formats :
  {{#posterFormats}}`.{{{ext}}}`{{^last}}, {{/last}}{{/posterFormats}}, et dont le contenu est bien une image.
- **Sa taille** : le tableau la montre large de 100 px, entière, à ses proportions. Un carré de 200 px de
  côté ou plus suffit ; un fond transparent est gardé.
- **Elle peut être le fichier de l'affiche**, ou celui de `readmeImage:` : les deux champs nomment alors le
  même fichier, un usage normal.
- **Une fiche qui n'en nomme pas** garde la miniature de l'affiche dans ce tableau, et rien n'est signalé.
- **Elle s'écrit une seule fois, jamais par langue**, comme tout champ du moteur (§ 5).
- **Une icône déclarée mais inutilisable est une faute** : le fichier est absent du dépôt, hors de
  `9_Assets/`, d'un autre format ou illisible, ou le champ est écrit par langue. Le produit est publié
  quand même, sans elle. Le rapport du build du site et le contrôle en CI du dépôt la signalent, dans les
  mêmes mots ; le contrôle l'écrit en avertissement, et passe. Pose le fichier, ou retire `icon:` de la
  fiche.
- **Le tableau montre alors l'affiche**, comme pour une fiche sans `icon:` ; si le produit n'a pas
  d'affiche non plus, sa ligne n'a pas d'image.

**Le pied de page**, le même pour tous les produits. Copie le bloc de `footer.md` (ce dossier :
[`zUrp-Embedded/.github` → `readme-kit/footer.md`]({{{orgUrl}}}/.github/blob/main/readme-kit/footer.md))
**à la fin** du `README.md` de chaque dépôt, après tout le texte, **une seule fois** (et de même à la
fin de son `README.fr.md`, s'il en a un). Le bloc va du commentaire `<!-- {{{footerBegin}}} … -->` au
commentaire `<!-- {{{footerEnd}}} -->`, tous deux inclus. Il **remplace la signature écrite à la main**.
Comme l'en-tête, il ne contient que des adresses, et il **se met à jour seul**. Rien de la fiche ne le
change : il ne se recolle que s'il a été retouché. Ne le modifie pas. Dans l'ordre :

- **La plaque** zUrp Embedded, {{{siteUrl}}}/brand/zurp-plate.webp, celle qui ouvre chaque page du site (sur un fond transparent : elle se lit sur le fond clair comme sur le fond sombre de GitHub). Elle mène au site.
- **La signature**, {{{siteUrl}}}/brand/signature.png, une image que le site dessine à chaque build depuis ses
  textes (`content/site.yml` du dépôt du site : `signature` et `header.subtitle`) : changer la
  signature, c'est changer ce fichier, et tous les README suivent au build suivant (après le cache de
  GitHub, quelques minutes). Elle se lit sur le fond clair comme sur le fond sombre de GitHub.
- **Les liens** vers le site et vers l'organisation GitHub, en texte.

**Un README qui porte encore une signature écrite à la main** (`<p align="center"><sub><a
href="{{{siteUrl}}}/">zUrp Embedded</a> — a subsidiary of zUrp Industries. …</sub></p>`, ou toute
autre) : remplace-la par ce bloc, une dernière fois.

### La norme du README produit

Elle vaut pour le README à la racine du dépôt de chaque produit, en un fichier ou en deux. Les
`README.md` d'une phrase des dossiers (§ 5) n'en relèvent pas.

**Obligatoire pour tous**, et rien de plus :

1. **Les deux blocs, tels quels** : le bloc d'en-tête en haut, le bloc de pied de page à la fin
   (ci-dessus).
2. **Le nom du projet en titre**, sous le bloc d'en-tête, **puis une ligne qui dit ce que c'est**.
3. **Le français et l'anglais, avec le même contenu.**
4. **Rien qui se périme dans le texte** : ni date relative (« cette semaine »), ni numéro de version
   écrit dans la prose. Écris un état plutôt qu'une date.
5. **Les images en chemin relatif vers `9_Assets/`.** Les deux blocs, eux, gardent leurs adresses.
6. **Chaque licence dans son fichier** : la licence logicielle dans `LICENSE` ; la licence matérielle,
   quand le projet a du matériel, dans `LICENSE-HARDWARE` (« Les deux fichiers de licence », plus bas).

**Libre pour chaque projet** :

- les sections, leur ordre et leurs titres ;
- le ton ;
- la mise en page du titre : centré ou non, avec ou sans slogan, liens ou bannière ;
- un seul fichier, ou deux.

**Un README déjà écrit n'est pas à refaire.** Celui qui suit la norme précédente (sections fixées,
français puis anglais dans un seul fichier) reste conforme ; son slogan, sous le titre, tient lieu de
ligne de présentation.

**Qui écrit quoi.** Le **projet écrit le fond** de son README, dans les deux langues, et de
`9_Assets/` : sa fiche, son manuel (§ 7), ses images. **Les mainteneurs du site relisent la forme**,
avant la première publication du README et avant chaque release : la liste obligatoire ci-dessus, et
elle seule. Ils ne corrigent ni les sections, ni le ton, et ne réécrivent jamais le fond. Le projet
leur envoie ses fichiers ; ils renvoient leurs corrections. En cas de désaccord, le responsable de
l'organisation tranche. Le bloc d'en-tête et le bloc de pied de page ne sont ni écrits ni modifiés par
le projet (ci-dessus).

### Les deux fichiers de licence

`LICENSE` porte la licence **logicielle** (MIT, GPL…) : c'est celle que GitHub reconnaît et affiche
dans l'encadré « About » du dépôt. `LICENSE-HARDWARE` porte la licence **matérielle** (OCL v1.1,
CERN-OHL…), son titre officiel en première ligne. Le site ne déplace ni ne corrige aucune licence : il
affiche ce que le dépôt déclare, à l'endroit où il le déclare — une licence matérielle posée dans
`LICENSE` s'affiche comme la licence logicielle du produit.

### Un seul fichier, ou deux

**Un seul fichier**, `README.md` : une partie par langue, le français puis l'anglais, ou l'inverse. Les
deux blocs et le titre n'y sont qu'une fois. Sous le titre, une **ligne de langue** mène le lecteur à la
seconde partie, par l'ancre du titre qui ouvre cette partie, quel que soit ce titre :

```markdown
**Français** · [English below](#why-basilisk)
```

**L'ancre** est celle que GitHub donne au titre : son texte en minuscules, chaque espace remplacé par
`-`, la ponctuation retirée (`?`, `.`, `&`… ; les `-` et `_` restent), les accents gardés.

| titre qui ouvre la seconde partie | ancre |
|---|---|
| `## Why Basilisk?` | `#why-basilisk` |
| `## Why Iron Maiden?` | `#why-iron-maiden` |
| `## Pourquoi Basilisk ?` | `#pourquoi-basilisk-` (l'espace avant le `?` laisse un `-`) |
| `## Installation`, quand la première partie a déjà ce titre | `#installation-1` |

**Deux fichiers**, à la racine du dépôt : `README.md` en anglais, celui que GitHub affiche, et
`README.fr.md` en français.

- **Chacun porte les deux blocs**, l'en-tête en haut et le pied de page à la fin, les mêmes dans les
  deux, et son titre suivi de sa ligne de présentation.
- **Chacun a un lien vers l'autre**, sous le titre par exemple : `**English** · [Français](README.fr.md)`
  dans `README.md`, `[English](README.md) · **Français**` dans `README.fr.md`.
- **Le build ne compare que les blocs de `README.md`** (§ 5, « Ce que le build compare au kit »), et le
  contrôle en CI de même : un bloc absent ou ancien dans `README.fr.md` n'est pas signalé. Quand tu
  recolles un bloc, recolle-le dans les deux.

### Un exemple pour un appareil

**Tout ce qui suit est un conseil, rien n'est obligatoire** : un plan qui convient à un appareil, avec
sa carte, son boîtier et son firmware. Un projet le suit, en prend une partie, ou écrit le sien.

Le squelette, sur l'exemple de Basilisk, en un seul fichier (`…` : ce que le projet écrit) :

```markdown
<!-- {{{begin}}} … -->
… le bloc d'en-tête de repos/<produit>.md, tel quel …
<!-- {{{end}}} -->

<h1 align="center">Basilisk</h1>

<p align="center">Adaptateur Sony E pour caméras astro · Sony E adapter for astro cameras</p>

<p align="center"><strong><em>Bend the glass to your will</em></strong></p>

<p align="center">… la barre de liens …</p>

<p align="center"><strong>Français</strong> · <a href="#why-basilisk"><strong>English below</strong></a></p>

---

## Pourquoi Basilisk ?
…
## Licence
…

---

## Why Basilisk?
…
## License
…

---

<!-- {{{footerBegin}}} … -->
… le bloc de pied de page de footer.md, tel quel …
<!-- {{{footerEnd}}} -->
```

- **La tête** sert aux deux langues : le nom, la ligne qui dit ce que c'est, dans les deux langues, puis
  le slogan. La barre de liens mène au site, à la documentation (`7_Docs/`), aux releases, à
  l'organisation. Une bannière de statut peut suivre (`wip` : « Work in progress — do not build yet » ;
  `future` : « Design phase »).
- **Les deux parties** portent les mêmes sections, dans le même ordre.

**Les sections**, dans chaque langue :

| partie anglaise | partie française |
|---|---|
| `## Why <Nom>?` | `## Pourquoi <Nom> ?` |
| `## At a glance` | `## En bref` |
| `## Hardware` | `## Matériel` |
| `## Assembly` | `## Assemblage` |
| `## Software` | `## Logiciel` |
| `## Build` | `## Fabrication` |
| `## Documentation` | `## La documentation` |
| `## Status & roadmap` | `## État et feuille de route` |
| `## Credits` | `## Remerciements` |
| `## Repository layout` | `## Contenu du dépôt` |
| `## License` | `## Licence` |

- **N'écris que celles que le dépôt a de quoi remplir** : un produit qui n'a rien à assembler se passe
  d'Assembly. Ajoute celles qui manquent : Basilisk a une section `Flash`, entre `Software` et `Build`.
- **`Why <Nom>?`** dit pourquoi l'appareil existe face à son équivalent du commerce, à partir des faits
  du dépôt ; s'en moquer est permis. **`At a glance`** donne les caractéristiques.
- **`Assembly`** résume l'assemblage : les pièces, les grandes étapes. L'information brute reste dans les
  dossiers du dépôt (`1_Board/`, `2_Hardware/`, `3_3D-Models/`), le pas-à-pas complet dans l'onglet
  Assembly du manuel de la page produit (§ 7).
- **Les images** gagnent à être en WebP, à leur taille d'affichage ; l'original reste là où il est
  produit. **Le détail technique** a sa place dans `7_Docs/`.

## 3. Carte d'aperçu (Social preview) de chaque dépôt

Chaque dépôt a sa carte, 1280 × 640 px, JPEG de moins de 1 Mo, servie par le site à une URL stable.
Ouvre l'URL, enregistre l'image, puis dans le dépôt : **Settings → General → Social preview → Edit →
Upload an image…** Les cartes sont produites par le build du site : elles sont en ligne une fois le
site déployé.

| Produit | En-tête à coller | Dépôt GitHub | Carte d'aperçu à téléverser |
|---|---|---|---|
{{#products}}
| {{{name}}} | [`repos/{{{slug}}}.md`](repos/{{{slug}}}.md) | [{{{repoPath}}}]({{{repo}}}) | {{{siteUrl}}}/brand/social/{{{slug}}}.jpg |
{{/products}}

## 4. Avatar de l'organisation

L'avatar (le logo de l'organisation, entier : une case de formulaire vide et, hors d'elle à dessein, une coche
orange, sur fond brun rouille ; 480 × 480 px, PNG) est servi par le site à
{{{siteUrl}}}/brand/avatar.png : enregistre l'image, puis téléverse-la dans les **Settings** de l'organisation
({{{orgSettingsUrl}}}), rubrique **Profile picture** (**Edit → Upload a photo…**). Il est produit
par le build du site : en ligne une fois le site déployé.

## 5. Arborescence et nommage des dépôts produit

Chaque dépôt produit suit la même arborescence. Un dossier sans objet est absent ; chaque dossier
présent porte un `README.md` d'une phrase (colonne de droite, adaptée au produit). Git refuse un
fichier de plus de 100 Mo.

| dossier | contenu | phrase du `README.md` du dossier |
|---|---|---|
| `0_Datasheets/` | datasheets des composants | Les datasheets des composants utilisés (PDF du fabricant, nom d'origine). |
| `1_Board/` | fabrication de la carte électronique | Les fichiers de fabrication de la carte, tels que les sort l'outil de CAO. |
| `2_Hardware/` | mécanique hors carte : boîtier, pièces, sources de conception (STEP, F3D), nomenclature mécanique | La mécanique hors carte. |
| `3_3D-Models/` | fichiers prêts à imprimer (3MF, STL) | Les fichiers prêts à imprimer, tirés de `2_Hardware/`. |
| `4_Firmware/` | firmware : sources, build, tests | Le firmware de la carte. |
| `5_App/` | applications PC / téléphone, outils de configuration | Les applications qui parlent au produit. |
| `6_Driver/` | drivers (INDI, ASCOM…) | Les drivers. |
| `7_Docs/` | documentation du projet : protocole, notes de conception | La documentation du projet ; le README racine reste la porte d'entrée. |
| `8_References/` | documents de référence externes (normes, projets amont) | Ce que le projet consulte, pas ce qu'il produit. |
| `9_Assets/` | images des README et de la doc ; vitrine du site (`zurp.yml` et, s'il en a une, l'affiche, le plan d'ingénieur choisi dans la liste du site : § 2) ; l'image de l'en-tête de son README et l'icône du README de l'organisation, si sa fiche en nomme (§ 2) ; manuel du produit, publié par le site (`manual/`, § 7) | Les ressources pour l'extérieur, et la vitrine lue par le site. |

Hors de cette arborescence, chaque dépôt produit porte ce que donne ce kit pour ses workflows, posé
une fois et jamais retouché : {{#signal}}le workflow de signal, `{{{workflow}}}` (plus bas, « Le
workflow de signal »), et {{/signal}}le workflow du contrôle d'un membre, `{{{check.workflow.workflow}}}`,
ou son étape dans la CI que le projet a déjà (plus bas, « Le contrôle en CI »).

### Fichiers de carte (`1_Board/`)

`<Produit>-v<version>_<n>-<Nature>.<ext>`, où `n` dit la nature du fichier :

| n | fichier | exemple |
|---|---|---|
| 0 | fiche de la carte, texte | `Basilisk-v1.0b_0-README.txt` |
| 1 | schéma, PDF et PNG | `…_1-Schematics.pdf`, `…_1-Schematics.png` |
| 2 | vues : 3D (PNG + STEP), dessus, dessous | `…_2-view_3D.png`, `…_2-view_3D.step`, `…_2-view_top.png`, `…_2-view_bot.png` |
| 3 | Gerber RS-274X + perçages Excellon, zippés | `…_3-Gerber.zip` |
| 4 | nomenclature (références LCSC) | `…_4-BoM.xlsx` |
| 5 | placement, coordonnées en mm | `…_5-PnP.xlsx` |

**Plusieurs cartes** : un sous-dossier par carte, `1_Board/<Carte>/` (ex. `1_Board/Main-board/`,
`1_Board/SHC/`). Le nom de la carte entre dans le préfixe :
`<Produit>-<Carte>-v<version>_<n>-<Nature>.<ext>`. Une carte unique reste à plat dans `1_Board/`.

Modèle de la fiche `_0-README.txt` :

```
<Produit> - <Carte> v<X.Y>
zUrp Embedded - lordzurp.dev@gmail.com
Projet : <lien EasyEDA/OSHWLab>   Repo : <lien GitHub>

FICHIERS
  1-Schematics.pdf   schéma
  2-Views            vues dessus / dessous / 3D
  3-Gerber.zip       Gerbers RS-274X + perçages Excellon
  4-BoM.xlsx         nomenclature, références LCSC
  5-PnP.xlsx         placement, coordonnées en mm

PCB
  Couches      : <n>
  Dimensions   : <L> x <l> mm
  Épaisseur    : <mm>
  Cuivre       : <oz>
  Vernis       : <couleur>      Sérigraphie : <couleur>
  Finition     : <HASL ROHS / ENIG>

ASSEMBLAGE
  Face         : <dessus uniquement / deux faces>
  Composants   : <n> lignes BoM, <n> placements
  Non montés   : <n>

POINTS D'ATTENTION
  - <à remplir>
```

### Les natures du projet (`kinds`)

La fiche (`{{{members.sheet}}}`) dit ce qu'est le projet : ses **natures**, dans
le champ facultatif `kinds`, une liste. Voici celles de l'organisation, chacune avec son
**exigence**, ce que le dépôt doit porter pour la tenir. **Aucune nature n'a d'exigence
aujourd'hui** : l'organisation n'en déclare pas d'avance (pas de section `natures` dans la
configuration du site), et le tableau dit « aucune » pour chacune ; un projet qui a besoin d'une
exigence la demande aux mainteneurs du site.

| nature | exigence |
|---|---|
{{#natures}}
| `{{{id}}}` | {{#custom}}aucune : la nature d'un projet que les autres ne disent pas ; la fiche porte son libellé, le champ `{{{field}}}`{{/custom}}{{^custom}}{{^requires}}aucune{{/requires}}{{#requires}}{{#manual}}une page `{{{manual}}}` du manuel : `{{{manualFile}}}`{{/manual}}{{#field}}le champ `{{{field}}}` de la fiche{{/field}}{{#repoFile}}le fichier `{{{repoFile}}}` à la racine du dépôt{{/repoFile}}{{#anyOf}}au choix, {{#requires}}{{#manual}}une page `{{{manual}}}` du manuel : `{{{manualFile}}}`{{/manual}}{{#field}}le champ `{{{field}}}` de la fiche{{/field}}{{#repoFile}}le fichier `{{{repoFile}}}` à la racine du dépôt{{/repoFile}}{{#anyOf}}l'un de ceux-ci : {{#requires}}{{#manual}}une page `{{{manual}}}` du manuel : `{{{manualFile}}}`{{/manual}}{{#field}}le champ `{{{field}}}` de la fiche{{/field}}{{#repoFile}}le fichier `{{{repoFile}}}` à la racine du dépôt{{/repoFile}}{{^last}}, ou {{/last}}{{/requires}}{{/anyOf}}{{^last}}, **ou** {{/last}}{{/requires}}{{/anyOf}}{{^last}} ; **et** {{/last}}{{/requires}}{{/custom}} |
{{/natures}}

Une page du manuel tient l'exigence quand elle est lisible et pas vide une fois son en-tête `---`
retiré ; une seule langue suffit. Des champs facultatifs vont avec `kinds` :

{{#natures}}
{{#custom}}
- **`{{{field}}}`** — un texte non vide, le libellé de la nature `{{{id}}}` (ce qu'est le projet) :
  écrit quand `kinds` porte `{{{id}}}`, et seulement alors ;
{{/custom}}
{{/natures}}
- **`url`** — une adresse `https://`, la page du projet ;
- **`docs`** — une adresse `https://`, la documentation du projet, là où elle vit.

```yaml
kinds: [<nature>, <nature>]        # des natures du tableau ; [] : aucune nature déclarée
{{#natures}}
{{#custom}}
# {{{field}}}: <ce qu'est le projet>  # seulement quand kinds porte {{{id}}}
{{/custom}}
{{/natures}}
# url: https://…                   # la page du projet
# docs: https://…                  # sa documentation, là où elle vit
```

Ce qu'en font le build du site et le contrôle en CI (plus bas, « Le contrôle en CI ») :

- **Un champ mal formé est retiré**, comme tout champ facultatif de la fiche : `kinds` qui n'est pas
  une liste ou qui porte une nature vide, {{#natures}}{{#custom}}`{{{field}}}` vide, {{/custom}}{{/natures}}`url`
  ou `docs` qui n'est pas une adresse `https://`. Le build publie le produit sans ce champ, et son
  rapport le nomme ; le contrôle l'écrit en avertissement.
- **Une faute de déclaration n'écarte pas le produit, et ne fait pas échouer le contrôle, quel que
  soit le statut du projet** : une nature inconnue, une nature écrite deux fois{{#natures}}{{#custom}},
  `{{{id}}}` dans `kinds` sans le champ `{{{field}}}`, ou le champ `{{{field}}}` sans `{{{id}}}` dans
  `kinds`{{/custom}}{{/natures}}. Le build publie le produit avec ses natures telles qu'écrites, son
  rapport signale la faute, et le contrôle l'écrit en avertissement.
- **Une exigence non remplie n'écarte jamais le produit, et ne fait jamais échouer le contrôle,
  quel que soit le statut du projet** : le contrôle l'écrit en avertissement, et le build publie le
  produit quand même, son rapport signalant l'exigence non remplie{{#releasedStatus}} — au statut
  publié, `{{{releasedStatus}}}`, il la range à part{{/releasedStatus}}.
- **Aucune nature déclarée** (`kinds` absent ou vide) : un avertissement du contrôle, jamais un
  échec.

**Le contrôle lit le manuel comme le moteur, pas comme le site.** Une page qu'exige une nature tient
son exigence même quand son nom n'est pas un onglet du site (§ 7) : le site ne la publie pas, et son
build la signale.

### Les données facultatives de la fiche (`9_Assets/zurp.yml`)

La fiche d'un produit peut porter, en plus de ses champs habituels, trois données **facultatives**
que la page du produit montre : **ses mesures** (`measurements`), **l'état de son dossier**
(`fileStatus`) et **sa commande d'installation** (`installCommand`). Une fiche sans aucune des trois
reste valide : une lib sans mesures publiées reste publiée.

```yaml
measurements:
  # illustrative: true              # facultatif : des données de test, pas des mesures (plus bas)
  conditions:                       # les cinq, obligatoires dès qu'il y a des mesures
    machine: ESP32-S3 at 240 MHz, ESP-IDF 5.3
    runs: 50                        # le nombre de passes, un entier ≥ 1
    statistic: median               # la statistique retenue sur les passes
    date: 2026-11-20                # AAAA-MM-JJ
    commit: '3f9c2e1'               # le commit mesuré, entre guillemets
  results:
    - quantity: Decode time, 1 KB document    # ce qui est mesuré
      value: 412                              # un nombre
      unit: µs
      protocol: BENCHMARKS.md#decode          # obligatoire : voir plus bas
      reference:                              # facultatif : la comparaison
        name: ArduinoJson 7
        value: 1030                           # dans la même unité
        better: lower                         # lower : plus bas est mieux ; higher : plus haut est mieux
    - quantity: Peak RAM, 1 KB document
      value: 312
      unit: bytes
      protocol: 7_Docs/footprint.md#ram       # sans comparaison : le cas normal d'une lib neuve

fileStatus:                         # une liste d'entrées, chacune un état et un texte
  - state: done                     # done | in-progress | not-started | out-of-scope
    text: Streaming parser, objects and arrays nested 32 deep.
  - state: out-of-scope
    text: A DOM.

installCommand: pio pkg install --library "zurp-embedded/gremlin"
```

- **Une mesure** dit ce qui est mesuré (`quantity`), sa valeur (`value`, un nombre) et son unité
  (`unit`), et la référence de son **protocole** (`protocol`). Les **conditions** (`conditions`)
  valent pour toutes les mesures de la fiche : la machine, le nombre de passes, la statistique
  retenue, la date et le commit mesuré. Un commit fait de chiffres seuls serait lu comme un nombre :
  écris-le entre guillemets.
- **Pas de protocole, pas de ligne.** Le protocole est un chemin dans le dépôt du produit, depuis sa
  racine (`BENCHMARKS.md#decode`, `7_Docs/footprint.md`), sans `/` en tête ni `..`, ou une adresse
  `https://`. Le site en fait un lien (le fichier sur GitHub, ou l'adresse) : il ne lit jamais le
  fichier, et ne vérifie pas qu'il existe. Une mesure sans protocole n'est pas publiée.
- **La comparaison est facultative** (`reference`) : le nom d'un projet de référence, sa valeur dans
  la même unité, et le sens qui gagne. Une lib neuve n'a pas d'amont : une mesure sans comparaison
  est un cas normal, pas un manque. Les deux valeurs d'une comparaison sont strictement positives.
- **L'écart à la référence n'est jamais écrit dans la fiche : le site le déduit** des deux valeurs,
  pour qu'il ne les contredise jamais. Il en tire le facteur (la plus grande valeur sur la plus
  petite, au moins 1) et le côté qui gagne, le produit ou la référence. **Quand le facteur s'affiche
  « ×1.0 »** (« ×1,0 » en français), c'est-à-dire quand la plus grande valeur dépasse la plus petite
  de moins de 5 %, la page annonce une égalité (« Tie », « Égalité ») et ne nomme aucun gagnant ; dès
  « ×1.1 », elle le nomme. Une mesure qui écrit elle-même un écart (`factor`, `winner`, `gap`,
  `comparison`) n'est pas publiée.
- **L'état du dossier** est une liste d'entrées : chacune a un état, `done` (fait), `in-progress`
  (en cours), `not-started` (pas commencé) ou `out-of-scope` (hors champ), et un texte.
- **La commande d'installation** est un texte, la commande telle que l'utilisateur la tape.
- **Des données de test se déclarent** : `illustrative: true`, dans le bloc `measurements` (à côté
  de `conditions`). Pose-le tant que les chiffres de la fiche ne sont pas des mesures — un jeu de
  test, de la forme d'une mesure, posé avant que la lib ait son banc. La page du produit montre
  alors ses chiffres, avec l'écart toujours déduit, mais elle porte sur la fiche de mesure la
  mention `ILLUSTRATIVE DATA — NOT A MEASUREMENT` et, dans la section des mesures, le tampon
  SPECIMEN à la place du tampon MEASURED, qu'elle ne porte jamais. Retire-le (ou écris
  `illustrative: false`, la même chose) le jour où ce sont de vraies mesures, rejouables par leur
  protocole. Absent, il vaut `false`. Des données de test nomment des références fictives
  (`Lorem Stack 1.0`), jamais un projet réel : des chiffres inventés contre un vrai projet seraient une fausse affirmation sur lui. Toute autre valeur que `true` ou `false`
  (`yes`, `'true'`, `1`) écarte toutes les mesures de la fiche, que le rapport du catalogue nomme :
  un jeu dont on ne sait pas s'il est mesuré n'est publié ni comme mesure, ni comme test.

Une donnée fautive ne retire jamais le produit du site : une mesure ou une entrée mal formée
(valeur qui n'est pas un nombre, comparaison incomplète, état inconnu, champ inconnu), une mesure
sans protocole, des conditions incomplètes ou un `illustrative` qui n'est ni `true` ni `false`
(aucune mesure n'est alors publiée) ne sont pas publiées,
et le rapport du catalogue (résumé du job `build` du déploiement du site, onglet **Actions**) les
nomme, avec le dépôt et le champ. Le reste de la fiche est publié.

### Une fiche en plusieurs langues

Chaque champ de la fiche propre à l'organisation — `tagline`, `slogan`, `category`, `description`,
`basedOn`, `posterAlt`, et les trois données ci-dessus — s'écrit une fois, ou **une fois par
langue** : sous le champ, une ligne par langue, son étiquette de langue (`en`, `fr`, `pt-BR`…) puis
sa valeur. Les champs du moteur (`name`, `section`, `status`, `poster`, `readmeImage`, `icon`) s'écrivent
une fois. Le site n'affiche `description` nulle part : il est inutile de l'écrire (une fiche qui l'écrit déjà peut le
garder).

```yaml
tagline:
  en: Sleek but deadly Sony E adapter for astro cameras.
  fr: Adaptateur Sony E élégant mais redoutable pour caméras astro.
category:
  en: Adapter
  fr: Adaptateur
```

- **La page porte toutes les langues** d'un champ écrit par langue, et le lecteur en voit une :
  celle qu'il a choisie avec le bouton des langues, sinon celle de son navigateur, sinon l'anglais,
  la langue du site, sinon la première que le champ écrit. Son choix est retenu d'une page à
  l'autre. Sans JavaScript, la page montre l'anglais, sinon la première langue écrite.
- **Le bouton des langues** est sur chaque page, en haut de la page : le site écrit ses propres
  textes en anglais et en français, et toute page porte donc ces deux langues, que la fiche soit
  écrite une fois ou par langue. Un seul choix vaut pour toute la page, les textes du site comme
  les champs de la fiche.
- **Ce qui ne peut pas changer avec le lecteur** — la description de la page pour les moteurs de
  recherche, la carte d'aperçu (§ 3), dessinée au build — prend l'anglais, sinon la première langue
  écrite.
- **Le README de l'organisation** écrit toutes les langues d'un champ (l'accroche, « based on »),
  dans l'ordre de la fiche, séparées par ` / `.
- **Les trois données** (`measurements`, `fileStatus`, `installCommand`) s'écrivent de même, chaque
  langue étant la donnée entière ; chaque langue est jugée seule : une langue fautive n'est pas
  publiée, et le rapport du catalogue la nomme (`measurements.fr`), les autres le sont. La page en
  porte une version par langue — la fiche de mesure, le tableau, ses conditions et son tampon,
  l'état du dossier, la commande d'installation —, ses sections une seule fois.
- **Le français et l'anglais sont attendus**, dans la fiche comme dans le manuel (§ 7, « La
  langue »). Une langue absente n'arrête rien : le produit est publié en entier, le lecteur voit la
  langue qui existe, et le rapport du build du site (résumé du job `build` de son déploiement,
  onglet **Actions**) le signale, en un seul avis par produit, qui nomme les champs et les onglets
  concernés et la langue absente. Pour la fiche, l'avis compte :
  - un champ écrit par langue, sans le français ou sans l'anglais ;
  - `tagline`, `measurements` et `fileStatus` écrits une seule fois, sans langue.

  Il ne compte jamais `installCommand`, une commande, ni `description`,
  ni un champ absent ; `slogan`,
  `category`, `basedOn` et `posterAlt` peuvent s'écrire une seule fois : un nom ou une blague vaut
  souvent dans toutes les langues. Une étiquette régionale vaut sa langue (`fr-CA` est du français).
  **Le contrôle en CI du dépôt ne donne pas cet avis** : seul le rapport du build du site le porte.
- **Une langue fautive** (une étiquette qui n'en est pas une) écarte le champ entier, signalé, comme
  un champ mal formé.

### Le workflow de signal

{{#signal}}
Le site relit ses dépôts produit à chaque déploiement ; un dépôt lui dit qu'il a changé en lui
envoyant un signal. Copie [`{{{file}}}`]({{{file}}}) (ce dossier) **tel quel** en `{{{workflow}}}`
du dépôt produit, **une seule fois**, et ne l'édite pas : le kit le tient à jour ici. À chaque
release publiée, dépubliée ou supprimée, et à chaque push sur `main` qui touche l'un des chemins
listés plus bas, il envoie l'événement `{{{event}}}` au dépôt du site,
[{{{siteRepo}}}](https://github.com/{{{siteRepo}}}), avec le secret de l'organisation `{{{secret}}}`
(un jeton autorisé à envoyer un événement à ce dépôt), que le dépôt produit doit pouvoir lire. Le
workflow de release du § 6 envoie le même signal, avec le même secret.

Un push sur `main` l'envoie quand il modifie un fichier de l'un de ces chemins, comme GitHub Actions
lit les `paths` d'un workflow (`*` : tout caractère sauf `/` ; `**` : tout caractère ; `[…]` : l'un
des caractères listés) :

{{#watched}}
- `{{{path}}}`
{{/watched}}

Un push qui ne change qu'un autre workflow, `{{{check.workflow.workflow}}}` compris, n'envoie rien : le
site le lit à son déploiement suivant.
{{/signal}}
{{^signal}}
Le kit n'écrit aucun workflow de signal : il ne connaît pas le dépôt du site. Un dépôt produit
attend le déploiement suivant du site.
{{/signal}}

### Le contrôle en CI

Le contrôle d'un membre dit, dans la CI du dépôt produit, ce que le build du site fera de lui : sa
fiche, les images qu'elle nomme, son manuel, les natures qu'il déclare et leurs exigences (plus haut, « Les
natures du projet »), et ses écarts au kit (plus bas, « Ce que le build compare au kit »). Il n'est pas copié dans le dépôt : chaque déploiement du site le publie dans
[`check/`](check/) (ce dossier), avec la configuration de l'organisation qu'il lit, et la CI les
récupère à chaque exécution.

**Un projet sur GitHub** copie [`{{{check.workflow.file}}}`]({{{check.workflow.file}}}) (ce dossier) **une
seule fois**, **tel quel**, en `{{{check.workflow.workflow}}}`. Ce workflow est complet : à chaque push et à
chaque pull request, il récupère le dépôt, installe Node {{{check.workflow.nodeVersion}}} et lance le contrôle. Il ne demande
aucun secret, et n'a que le droit de lire le dépôt. Ses textes sont en anglais.

**Un projet qui a déjà une CI** peut y coller l'étape de [`{{{check.file}}}`]({{{check.file}}}) à la place,
**une seule fois**, sous les `steps:` d'un job qui a récupéré le dépôt (checkout) ; il lui faut `node`,
version {{{check.workflow.nodeVersion}}} ou plus récente. Un projet dont la CI porte déjà cette étape n'a rien à faire.

```yaml
{{{check.step}}}
```

**Ne modifie pas la ligne du contrôle**, la même dans le workflow et dans l'étape, et pour tous les
dépôts produit. Le build la cherche, telle quelle, dans les fichiers `.yml` et `.yaml` de
{{#check.folders}}`{{{path}}}/`{{^last}} et de {{/last}}{{/check.folders}}, placés directement dans ces dossiers, jamais dans un
sous-dossier. Il ne signale un projet que si aucun de ces fichiers ne la porte (plus bas, « Ce que le
build compare au kit »). À chaque exécution, elle récupère `{{{check.script}}}` et `{{{check.config}}}` à <{{{check.source}}}> (les fichiers bruts de
GitHub, jamais son API, sans jeton), puis contrôle le dépôt :

- **elle échoue** quand le contrôle trouve une erreur, son journal nommant le fichier et le champ :
  ce pour quoi le build écarterait le produit — sa fiche (illisible, ou son `name`, sa `section` ou
  son `status` absent ou qui n'est pas un texte), son slug —, et rien d'autre ; elle échoue aussi quand la configuration de l'organisation est
  refusée ;
- **elle passe** sinon, les avertissements dans son journal : ce que le build publierait sans, ou
  tel qu'écrit (un champ obligatoire absent, un champ mal formé, un champ inconnu, une section ou un
  statut hors du vocabulaire : « Démarrer un projet »), une fiche sans `poster:` (un simple avis : § 2,
  « L'affiche, facultative »), une affiche, une image du README ou une icône absente,
  illisible ou dont l'extension n'est pas le format de ses octets, une faute de déclaration des natures, une exigence de nature
  non remplie, à tout statut, aucune nature déclarée, un fichier ou une image du manuel, et les écarts
  au kit (plus bas), avec les mots du rapport du build. Quand il ne peut pas lire un fichier du kit
  qu'il compare, il le dit (`kit comparison not run`, en le nommant) et contrôle le reste. Un dépôt
  sans `{{{members.sheet}}}` n'est pas un membre : le contrôle le dit en une ligne, et passe ;
- **quand le contrôle ne peut pas être récupéré** (pas de réseau, GitHub injoignable, une erreur
  HTTP, plus de 60 secondes), elle avertit que **no check ran** (`NO CHECK RAN` dans son journal), et
  passe : aucun contrôle n'a tourné, ce vert ne dit rien du dépôt.

**Un changement des règles met jusqu'à 5 minutes** à atteindre la CI des dépôts produit : GitHub
garde un fichier brut en cache 5 minutes. Rien ne change dans le dépôt : l'exécution suivante
récupère les fichiers à nouveau.

### Ce que le build compare au kit

À chaque build, le site compare chaque dépôt produit publié à ce kit. Chaque écart est signalé, avec
le dépôt et le fichier, dans le journal de l'étape « README kit » et le résumé du job `build` du
déploiement du site (onglet **Actions**). **Un écart n'empêche jamais la publication du produit**,
et ne fait jamais échouer le build : le produit est publié quand même. Les écarts :

- `README.md` absent, ou sans le bloc d'en-tête de son produit (§ 2), ou avec ce bloc retouché, ou
  resté celui d'une autre image (§ 2, « Quand le recoller ») ; `README.fr.md`, quand le projet en a un,
  n'est pas lu ;
- de même pour le bloc de pied de page (§ 2) ;
{{#signal}}
- `{{{workflow}}}` absent, ou différent de [`{{{file}}}`]({{{file}}}) (plus haut, « Le workflow de
  signal ») ;
{{/signal}}
- la ligne du contrôle absente de tous les fichiers `.yml` et `.yaml` placés directement dans
  {{#check.folders}}`{{{path}}}/`{{^last}} et {{/last}}{{/check.folders}} (plus haut, « Le contrôle en CI »).

**Les blocs du README{{#signal}} et le workflow de signal{{/signal}} sont comparés tels quels** : une différence est un écart,
même dans un commentaire, même une fin de ligne. **Du workflow du contrôle, seule la ligne est
comparée** : le reste du fichier peut différer du kit. Pour refermer un écart, recolle le bloc ou
l'étape, ou recopie le workflow. Le contrôle en CI du dépôt dit les mêmes écarts, avec
les mêmes mots, en avertissement (plus haut, « Le contrôle en CI ») : inutile d'attendre le rapport
du site pour les voir.

## 6. Publier un logiciel

Un produit publie le logiciel de sa carte dans une release GitHub, construite par GitHub Actions.
Voici ce que la page du produit en montre aujourd'hui, et rien de plus :

- **le tag de la release.** Le site lit la plus récente release publiée du produit (brouillons
  exclus, prereleases comprises) ; la page du produit montre son tag dans son cartouche
  (« REVISION »), ou « No release » quand le produit n'en a aucune ;
- **la commande d'installation.** La page du produit montre la commande de sa fiche,
  `installCommand` (§ 5, « Les données facultatives de la fiche »), telle qu'écrite, à copier ; une
  fiche sans `installCommand` n'en montre aucune ;
- **aucun fichier de release à installer.** La page n'affiche aucun des fichiers attachés à une
  release : ni firmware, ni image de carte, ni binaire, ni bouton qui installe depuis le navigateur.

### Publier quelque chose à installer

Un produit qui veut publier, depuis sa page, quelque chose à installer — un firmware, une image de
carte, un binaire — **le signale aux mainteneurs du site avant de publier**, en disant ce qu'il
publie, pour quelle carte, et comment on l'installe. Le site ajoute ce qu'il faut — à la page du
produit, et à ce guide, qui dira alors comment nommer et décrire ces fichiers — : rien n'est
construit d'avance. Tant que ce n'est pas fait, une release peut porter ces fichiers, mais la page
du produit ne les montre pas.

Un produit qui tourne sous le firmware d'un projet amont **ne publie rien** : il n'a rien à
signaler.

### Le workflow de release

1. **Un tag semver** (`v1.2.0`), poussé sur le dépôt, lance le workflow de release.
2. **GitHub Actions construit** les fichiers, **crée la release** et les y attache, avec
   `softprops/action-gh-release`.
3. **Le workflow envoie ensuite le signal{{#signal}} `{{{event}}}`{{/signal}}** au site{{#signal}}, avec
   `{{{secret}}}`{{/signal}}, le secret de l'org qu'utilise déjà le workflow de signal du dépôt (§ 5,
   « Le workflow de signal »). Le workflow de signal l'a déjà envoyé à la publication de la release ;
   celui-ci le renvoie une fois la release construite, pour que le build qui suit la lise telle
   qu'elle est publiée.

{{=<% %>=}}
<%#signal%>
```yaml
on:
  push:
    tags: ['v*.*.*']

permissions:
  contents: write

jobs:
  release:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      # … construire les fichiers de la release dans out/ …
      - name: Release
        uses: softprops/action-gh-release@v2
        with:
          files: out/*
      - name: Signal the site (<%& event %>)
        env:
          GH_TOKEN: ${{ secrets.<%& secret %> }}
        run: gh api repos/<%& siteRepo %>/dispatches -f event_type=<%& event %>
```
<%/signal%>
<%={{ }}=%>

{{#signal}}
Le signal à la main, avec `gh` connecté sous un compte qui peut écrire dans le dépôt du site :
`gh api repos/{{{siteRepo}}}/dispatches -f event_type={{{event}}}` — ou, dans l'onglet **Actions**
du site, « Deploy to GitHub Pages » → **Run workflow**.
{{/signal}}
{{^signal}}
Le déploiement à la main : dans l'onglet **Actions** du site, « Deploy to GitHub Pages » → **Run
workflow**.
{{/signal}}

## 7. Le manuel d'un produit

La page d'un produit sur le site est sa **documentation d'utilisation** et sa vitrine : elle montre
son **manuel d'assemblage et d'utilisation** ; son README est la documentation de ses développeurs,
qui présente le projet et le contenu du dépôt. Le projet écrit le fond du manuel ; le site en tient
la forme : mêmes onglets, mêmes titres, même style sur toutes les pages. Ce qui s'écarte de cette
norme est signalé au build, jamais corrigé en silence.

Chaque onglet que le projet écrit est **un bloc de la page du produit**, numéroté comme les sections
de sa fiche (« Measurements », « File status ») et titré par le site. Les blocs se suivent dans
l'ordre du vocabulaire (ci-dessous) : le premier onglet d'abord — ce qu'est le produit —, puis les
mesures de la fiche, puis les autres onglets, puis l'état du dossier. **La page montre un bloc à la
fois** : chaque bloc a son onglet de classement, dans une bande qui reste collée sous la barre du
site pendant la lecture (dans une fenêtre peu haute, comme un téléphone couché, elle défile avec la
page pour laisser la place au texte), et l'onglet ouvert est celui du bloc affiché. Le bloc affiché est celui que
nomme l'ancre de l'adresse (plus bas), ou celui qui contient la cible de l'ancre ; à défaut, le
premier bloc de la page. Le choix marche sans JavaScript (seul le choix de la langue en demande, plus
bas) ; les autres blocs restent dans la page, masqués, et la recherche du navigateur ne trouve que le
texte du bloc affiché.

### Les fichiers

Les onglets forment un **vocabulaire commun**, tenu par les mainteneurs du site et le même pour
tous les produits. Le voici, dans l'ordre de la page ; chaque onglet est un fichier de
`9_Assets/manual/`, au nom fixe, facultatif pour le site — une nature du projet peut en exiger un
(§ 5, « Les natures du projet ») :

| onglet | fichier | ce qu'il porte |
|---|---|---|
{{#manualTabs}}
| {{{title}}} | `{{{id}}}.<langue>.md` | {{{holds}}} |
{{/manualTabs}}

- **Seuls ces noms sont publiés**, et seulement rangés directement dans `9_Assets/manual/`. Un
  fichier `.md` de ce dossier dont le nom n'est pas `<onglet>.<langue>.md`, avec un onglet de ce
  vocabulaire, n'est pas publié, et il est **signalé
  au build** (voir plus bas) : `api.en.md`, `notes.en.md`, `Overview.md`, `setup.md`… Un tel
  fichier peut pourtant tenir l'exigence d'une nature, sans être publié (§ 5, « Les natures du
  projet »).
- **Un sous-dossier de `9_Assets/manual/` n'est pas lu** : ses fichiers ne sont ni publiés ni
  signalés, même au nom d'un onglet.
- **Les titres des onglets sont ceux du site**, pas ceux du projet : le fichier n'en porte pas.
- **Un onglet sans fichier n'apparaît pas** : la page n'a pas son bloc. Un produit sans aucun
  fichier de manuel a une page sans bloc de manuel : sa fiche seule.

### La langue

Chaque onglet s'écrit dans une langue ou plusieurs, un fichier par langue : `<onglet>.en.md`,
`<onglet>.fr.md`… — toute langue écrite comme une étiquette de langue (`en`, `fr`, `pt-BR`). **Le
site publie toutes les langues livrées** : aucun fichier n'est écarté pour sa langue, et les images
de chacun sont servies.

- **Un onglet écrit en deux langues ou plus** : son bloc les porte toutes, et le lecteur en voit une,
  comme pour un champ de la fiche écrit par langue (§ 5, « Une fiche en plusieurs langues ») —
  celle qu'il a choisie avec le bouton des langues, sinon celle de son navigateur, sinon l'anglais,
  sinon la première que l'onglet écrit ; sans JavaScript, l'anglais, sinon la première.
- **Un onglet écrit dans une seule langue** est montré dans cette langue à tout lecteur. Écrit dans
  une autre langue que l'anglais, une ligne en tête de son bloc le dit, pour les langues dont le site
  a la phrase (aujourd'hui le français) : le site est en anglais.
- **Le français et l'anglais sont attendus** : écris chaque onglet dans les deux. Une langue absente
  n'arrête rien : l'onglet est publié dans la langue qui existe, et le rapport du build du site le
  signale (plus bas, « Ce que le site signale »).

### Le Markdown

- **Un en-tête facultatif** entre deux lignes `---`, en tête du fichier (date, statut…) : il n'est
  jamais affiché.
- **Pas de titre de niveau 1** (`# …`) : le site pose le nom du produit et le titre du bloc. Les
  sections commencent à `##`. La page range les titres du fichier sous le titre du bloc : le
  premier titre du fichier prend le niveau juste en dessous, et chaque titre se range un niveau
  sous le plus proche titre de niveau supérieur qui le précède, sans sauter de niveau (un `##`
  suivi d'un `####` donne deux niveaux qui se suivent). Un `#` est rangé de la même façon, sous le
  titre du bloc, jamais au niveau du nom du produit (un `#` suivi d'un `##` donne deux niveaux,
  l'un sous l'autre), et il est signalé.
- **Pas de HTML** : une balise écrite dans un manuel s'affiche en texte, elle n'est pas interprétée.
  Tout ce qui se met en forme passe par le Markdown.
- **Les liens** : un lien vers un autre fichier du manuel (`[Setup](setup.en.md)`) mène au bloc de
  son onglet, sur la même page, et l'affiche ; un lien vers un titre — du même fichier
  (`[câblage](#câblage)`) ou d'un autre fichier du manuel (`[câblage](setup.fr.md#câblage)`) — mène à
  ce titre (« Les ancres », plus bas) ; un lien relatif vers un autre fichier du dépôt
  (`[schéma](../../1_Board/…pdf)`, relatif au fichier `.md`), ou vers un fichier du manuel que la
  page ne montre pas, mène à ce fichier sur GitHub ; un lien absolu (`https://…`) est inchangé.

### Les images

- **Relatives au fichier `.md`** (`![légende](images/vue.png)`, depuis `9_Assets/manual/`), et
  **seulement sous `9_Assets/`** : une image ailleurs dans le dépôt, ou en ligne, n'est pas affichée.
- **PNG, JPEG, WebP ou AVIF.** Le site les décode et les sert lui-même, réencodées en WebP : aucune
  image de plus de 600 Ko dans le site construit. Une source plus lourde passe, mais elle alourdit le
  dépôt : vise moins de 1 Mo, 1600 px de large au plus (le site ne sert pas plus large).
- **Une image est écartée** dans l'un de ces cas ; elle n'est pas affichée, elle est signalée, et la page
  et le reste du manuel sont publiés :
  - elle est absente du dépôt : un chemin faux, un fichier pas encore poussé ;
  - elle est hors de `9_Assets/` : `../../1_Board/vue.png` ;
  - elle est donnée par une adresse du web, `https://…` : un badge, par exemple ;
  - elle est d'un autre format que ceux ci-dessus : `.svg`, `.gif` ;
  - elle est illisible : un fichier abîmé, ou qui n'est pas une image.
- **Seules les images d'un fichier d'un onglet sont servies**, dans toutes ses langues : une image
  du dossier qu'aucun fichier d'un onglet n'affiche n'est pas publiée.

### Les ancres

Chaque onglet a son ancre, stable, son nom de fichier sans la langue : {{#manualTabs}}`{{{siteUrl}}}/<slug>/#{{{id}}}`{{^last}}, {{/last}}{{/manualTabs}}.
Elle mène à son bloc sur la page du produit et l'affiche, quand le produit écrit cet onglet ; une
ancre posée dans un bloc (`#conditions`, la phrase des conditions de mesure) affiche ce bloc.

**Un titre du manuel se vise par l'ancre que GitHub lui donne** : son texte en minuscules, chaque
espace remplacé par `-`, la ponctuation retirée, les accents gardés, puis `-1`, `-2`… pour un titre au
même texte qu'un titre précédent du fichier. `## Câblage` donne `#câblage`, le deuxième `#câblage-1`.
Le même lien marche donc sur GitHub et sur la page, où il affiche le bloc du titre :

- `[câblage](#câblage)` vise un titre du **même fichier**, donc de la même langue. Un titre l'emporte
  sur l'ancre d'un bloc du même nom ; sans titre de ce nom, le lien mène à l'ancre de la page (celle d'un
  onglet, `#measurements`, `#conditions`…) ;
- **une ancre qui ne correspond à rien** — ni un titre du fichier, ni une ancre de la page — n'arrête
  rien : le texte du lien est affiché sans lien, et le rapport du build le signale ;
- `[câblage](setup.fr.md#câblage)` vise un titre d'un **autre fichier** du manuel. Si ce fichier n'a pas
  ce titre, ou si aucun lecteur ne voit les deux textes ensemble (un lien d'un texte anglais vers le
  fichier français d'un onglet écrit dans les deux langues), le lien affiche le bloc de l'onglet. Depuis un
  onglet écrit dans une seule langue, le lecteur de l'autre langue arrive comme par une adresse partagée,
  ci-dessous.

**L'adresse d'un titre se partage**, dans les deux langues. Dans la barre d'adresse, son ancre porte
l'onglet et la langue : `#setup.fr.câblage`. Le lecteur garde sa langue, quelle que soit celle de
l'adresse :

- s'il lit l'onglet dans la langue de l'adresse, il arrive au titre ;
- s'il le lit dans une autre, il arrive au titre de même place dans sa version, **à condition que les deux
  fichiers aient autant de titres, dans le même ordre, chacun du même niveau** (`##` face à `##`, `###`
  face à `###`) ; leur texte, lui, est traduit. Sinon, il arrive au début de l'onglet. Rien ne vérifie que
  deux titres de même place disent la même chose : garde les sections dans le même ordre ;
- sans JavaScript, la page est en anglais : l'adresse d'un titre français affiche l'onglet, sans arriver à
  la section, si l'onglet est aussi écrit en anglais.

**L'adresse d'un titre change quand le titre change** : un ancien lien mène alors en haut de la page. Pour
un lien qui doit durer, vise l'onglet, dont l'adresse reste stable.

Un produit qui a
quelque chose à installer (§ 6) n'a pas de bloc Setup pour autant : seul un fichier `setup.*.md` en
fait un.

### Demander un onglet

Un dépôt qui a besoin d'une page de manuel que le site n'affiche pas — un onglet absent du
vocabulaire — ne l'invente pas : il le signale aux mainteneurs du site, en disant
ce que la page porterait. L'onglet est admis, ou non, selon la règle commune (« Demander une
section, un onglet ou un champ de fiche », avant le § 1). Une fois qu'il est au vocabulaire, le
projet écrit son fichier, et le site le publie au build suivant.

Tant que l'onglet n'existe pas, son fichier est signalé au build et n'est pas publié : le reste
du manuel l'est.

### Ce que le site signale

Le rapport du catalogue (résumé du job `build` du déploiement du site, onglet **Actions**) dit, par
produit, quels fichiers de manuel ont été lus et dans quelle langue, puis chaque problème de manuel,
en nommant le dépôt et le fichier :

- un fichier hors vocabulaire : un `.md` de `9_Assets/manual/` dont le nom n'est pas celui d'un
  onglet ; un onglet que le projet veut se demande (« Demander une section, un onglet ou un champ de
  fiche », avant le § 1) ;
- une image écartée : absente, hors de `9_Assets/`, donnée par une adresse du web, d'un autre format ou
  illisible (« Les images », plus haut) ;
- un titre de niveau 1 (`# …`) ;
- un lien `#…` vers une ancre qui n'existe pas (« Les ancres », plus haut) : le fichier et l'ancre. Le
  contrôle en CI du dépôt ne le dit pas ;
- un fichier illisible (pas du texte UTF-8) ;
- un onglet sans fichier en français ou sans fichier en anglais : l'onglet et la langue absente,
  dans le seul avis de langue du produit, avec les champs de sa fiche (§ 5, « Une fiche en plusieurs
  langues »). Le contrôle en CI du dépôt ne le dit pas.

Aucun de ces problèmes ne retire le produit du site ni n'interrompt le build : le site publie, le
rapport signale, et la correction se fait dans le dépôt du produit.

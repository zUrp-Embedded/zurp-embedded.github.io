# Kit README — où le trouver

**Date** : 2026-10-03
**Dernière révision** : 2026-12-30
**Statut** : actif — page fixe, sans donnée du catalogue
**Référencé par** : `zurp-o-matic/readme-kit.mjs`, `.github/workflows/deploy.yml`, `content/README.md`

Le kit README (README de l'organisation, en-tête de README de chaque produit, pied de page commun
des README produit, mode d'emploi) n'est
plus commité dans ce dépôt. Une partie du catalogue est lue sur GitHub au moment du build (fiches
`9_Assets/zurp.yml` et releases des dépôts produit) : un fichier commité ici ne pourrait plus être la
vérité du README de l'organisation, il divergerait sans bruit du site en ligne.

**Il est régénéré à chaque déploiement du site**, depuis le catalogue avec lequel le site vient
d'être construit, par le workflow GitHub Actions `.github/workflows/deploy.yml` (job « README de
l'org »), et copié dans le dépôt [zUrp-Embedded/.github](https://github.com/zUrp-Embedded/.github) :

| Quoi | Où |
|---|---|
| README de l'organisation (affiché sur la page de l'org) | [`profile/README.md`](https://github.com/zUrp-Embedded/.github/blob/main/profile/README.md) |
| **En-tête de README de chaque produit**, à coller **une fois** en tête du README de son dépôt (que des adresses : il se met à jour seul ; il se recolle quand il n'est plus celui du kit, surtout quand la fiche nomme une autre image pour lui ; tous les cas : § 2 du mode d'emploi, « Quand le recoller ») | [`readme-kit/repos/<produit>.md`](https://github.com/zUrp-Embedded/.github/tree/main/readme-kit/repos) |
| **Pied de page des README produit**, le même pour tous, à coller **une fois** à la fin du README de chaque dépôt, à la place de la signature écrite à la main (la plaque et la signature, servies par le site, et les liens vers le site et l'org : il se met à jour seul) | [`readme-kit/footer.md`](https://github.com/zUrp-Embedded/.github/blob/main/readme-kit/footer.md) |
| Mode d'emploi complet (en-têtes, pied de page, cartes d'aperçu, avatar, liens) | [`readme-kit/README.md`](https://github.com/zUrp-Embedded/.github/blob/main/readme-kit/README.md) |
| **Exemple de fiche**, que copie un nouveau projet en `9_Assets/zurp.yml` de son dépôt (chaque champ sous un commentaire qui dit ce qu'il doit être ; gabarit du moteur, en anglais) | [`readme-kit/9_Assets/zurp.yml.example`](https://github.com/zUrp-Embedded/.github/blob/main/readme-kit/9_Assets/zurp.yml.example) |
| **Squelette de README**, que copie un nouveau projet en `README.md` (il dit où coller l'en-tête et le pied de page ; gabarit du moteur, en anglais) | [`readme-kit/member-readme.md`](https://github.com/zUrp-Embedded/.github/blob/main/readme-kit/member-readme.md) |
| **Workflow du contrôle**, le même pour tous, qu'un dépôt produit copie **une fois**, tel quel, en `.github/workflows/zurp-check.yml` : sa ligne récupère le contrôle et la configuration ci-dessous à chaque run, et contrôle le dépôt ; un changement de règles y arrive en 5 minutes au plus (le cache de `raw.githubusercontent.com`) ; gabarit du moteur, en anglais | [`readme-kit/zurp-check.yml`](https://github.com/zUrp-Embedded/.github/blob/main/readme-kit/zurp-check.yml) |
| **Étape de CI du contrôle**, la même ligne pour un dépôt produit qui a déjà une CI, à coller **une fois** dans un workflow de `.github/workflows/` ou de `.gitea/workflows/`, à la place du workflow ci-dessus | [`readme-kit/member-check.yml`](https://github.com/zUrp-Embedded/.github/blob/main/readme-kit/member-check.yml) |
| **Le contrôle d'un membre** (un seul fichier, `node` le lance seul) et **la configuration de l'org** qu'il lit (`zurp-o-matic.yml`, tel quel) | [`readme-kit/check/`](https://github.com/zUrp-Embedded/.github/tree/main/readme-kit/check) |

**Pour changer un texte ou la mise en page du kit**, édite ses gabarits, `content/readme-kit/`
(README de l'org, en-tête produit, pied de page produit, mode d'emploi ; le workflow de signal, le
workflow et l'étape du contrôle, l'exemple de fiche et le squelette de README sont les gabarits du moteur), et les textes qu'il partage avec le site dans
`content/` (accroche, pitch, signature, titres des sections, statuts) :
`content/README.md` dit ce qui est où. Aucun code à toucher.

Rien à lancer sur ta machine. Pour régénérer sans rien changer : onglet **Actions** du dépôt du site
→ « Deploy to GitHub Pages » → **Run workflow** (le kit suit chaque déploiement, y compris ceux
qu'envoie un dépôt produit à sa release).

Pour le voir en local après un build : `ZURP_CATALOG=simulator npm run build && npm run readme-kit`
écrit le kit dans `.zurp-catalog/readme-kit/` (ignoré par git), depuis le catalogue du simulateur.

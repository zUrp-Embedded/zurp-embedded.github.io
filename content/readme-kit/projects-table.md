---
Date: 2026-10-06
Dernière révision: 2027-01-01
Statut: actif — le tableau d'une liste de projets du README de l'organisation (une ligne par produit)
Référencé par: content/readme-kit/org-readme.md ({{> projects}}), zurp-o-matic/readme-kit.mjs
Marqueurs: par produit — name, slug, tagline, basedOn (chacun écrit par langue dans la fiche : toutes ses langues, dans l'ordre de la fiche, séparées par ` / ` ; `{{#inLang}}fr|…{{/inLang}}` en vise une), repo, posterPath (nul pour un produit publié sans affiche : sa ligne n'a pas de miniature, le site ne sert pas `brand/posters/<slug>.webp` pour lui) (chaque champ d'un produit, vide quand il est absent : jamais la valeur du même nom du README de l'organisation) ; icon (l'image que nomme la fiche pour ce tableau, facultative : le nom écrit, pas le sort de l'image ; écrite, le site sert toujours `brand/icons/<slug>.webp`, et y met l'affiche, ou à défaut un plan d'ingénieur, quand l'image est inutilisable) ; siteUrl (le site, sans `/` final) — la page du produit, `{{{siteUrl}}}/{{{slug}}}/`, et sa miniature, `{{{siteUrl}}}/brand/icons/{{{slug}}}.webp` pour un produit dont la fiche écrit `icon`, sinon `{{{siteUrl}}}/brand/posters/{{{slug}}}.webp`
Note: l'icône remplace la miniature de l'affiche ; son texte alternatif est le nom seul, vrai quelle que soit l'image servie. La miniature et le nom mènent à la page du produit sur le site ; le petit badge GitHub, et lui seul, mène au dépôt. L'accroche est facultative (`zurp-o-matic.yml`) : sans elle, la ligne n'a ni l'accroche ni le « — » qui l'introduit.
---

<table>
{{#products}}
<tr>
<td width="112">{{#icon}}<a href="{{{siteUrl}}}/{{{slug}}}/"><img src="{{{siteUrl}}}/brand/icons/{{{slug}}}.webp" alt="{{name}}" width="100"></a>{{/icon}}{{^icon}}{{#posterPath}}<a href="{{{siteUrl}}}/{{{slug}}}/"><img src="{{{siteUrl}}}/brand/posters/{{{slug}}}.webp" alt="{{name}} poster" width="100"></a>{{/posterPath}}{{/icon}}</td>
<td><b><a href="{{{siteUrl}}}/{{{slug}}}/">{{name}}</a></b>{{#tagline}} — {{tagline}}{{/tagline}} <a href="{{{repo}}}"><img src="https://img.shields.io/badge/-GitHub-181717?logo=github" alt="GitHub repository"></a>{{#basedOn}}<br><sub>Based on {{basedOn}}</sub>{{/basedOn}}</td>
</tr>
{{/products}}
</table>

---
Date: 2026-10-06
Dernière révision: 2027-01-02
Statut: actif — le tableau d'une liste de projets du README de l'organisation (une ligne par produit)
Référencé par: content/readme-kit/org-readme.md ({{> projects}}), zurp-o-matic/readme-kit.mjs
Marqueurs: par produit — name, slug, tagline, basedOn (chacun écrit par langue dans la fiche : toutes ses langues, dans l'ordre de la fiche, séparées par ` / ` ; `{{#inLang}}fr|…{{/inLang}}` en vise une), repo, posterPath (nul pour un produit publié sans affiche : sa ligne n'a pas de miniature, le site ne sert pas `brand/posters/<slug>.webp` pour lui) (chaque champ d'un produit, vide quand il est absent : jamais la valeur du même nom du README de l'organisation) ; iconPath (l'icône, l'image que nomme `icon` dans la fiche pour ce tableau, par son chemin dans le dépôt ; nul quand la fiche n'en nomme pas, ou en nomme une inutilisable : le site ne sert `brand/icons/<slug>.webp` que pour un produit qui a une icône) ; siteUrl (le site, sans `/` final) — la page du produit, `{{{siteUrl}}}/{{{slug}}}/`, et sa miniature, `{{{siteUrl}}}/brand/icons/{{{slug}}}.webp` pour un produit qui a une icône, sinon, s'il a une affiche, `{{{siteUrl}}}/brand/posters/{{{slug}}}.webp`
Note: l'icône remplace la miniature de l'affiche ; son texte alternatif est le nom seul. Un produit sans icône ni affiche n'a pas d'image. La miniature et le nom mènent au dépôt du produit ; le petit badge « Website », et lui seul, mène à sa page sur le site. L'accroche est facultative (`zurp-o-matic.yml`) : sans elle, la ligne n'a ni l'accroche ni le « — » qui l'introduit.
---

<table>
{{#products}}
<tr>
<td width="112">{{#iconPath}}<a href="{{{repo}}}"><img src="{{{siteUrl}}}/brand/icons/{{{slug}}}.webp" alt="{{name}}" width="100"></a>{{/iconPath}}{{^iconPath}}{{#posterPath}}<a href="{{{repo}}}"><img src="{{{siteUrl}}}/brand/posters/{{{slug}}}.webp" alt="{{name}} poster" width="100"></a>{{/posterPath}}{{/iconPath}}</td>
<td><b><a href="{{{repo}}}">{{name}}</a></b>{{#tagline}} — {{tagline}}{{/tagline}} <a href="{{{siteUrl}}}/{{{slug}}}/"><img src="https://img.shields.io/badge/-Website-181717" alt="Website"></a>{{#basedOn}}<br><sub>Based on {{basedOn}}</sub>{{/basedOn}}</td>
</tr>
{{/products}}
</table>

// Content collections: `repoProducts`, the products read from the organisation's repositories
// (their sheet, poster, releases, the files of their root, manual).
//
// The loader (zurp-o-matic/catalog/loader.mjs) reads the source named by ZURP_CATALOG (simulator |
// github, no default) and validates every sheet with messages naming the repository and the field
// (zurp-o-matic/catalog/read.mjs). The schema of the collection is the engine's schema of a product
// (zurp-o-matic/catalog/schema.mjs): its base and the organisation's own fields (`sheetFields` of
// zurp-o-matic.yml); a section or a status out of that configuration's vocabulary is a product's
// all the same, as written, said by a notice of the catalog report (`sheet-off-vocabulary`). The tabs of the
// manual are none of the schema's: it takes a file of the manual under any name, and the site shows
// those of its vocabulary (src/lib/manual.mjs). No field of a product is declared here: the sheet
// is validated by that same schema and a snapshot read back is checked against it, so no field of a
// product is dropped here in silence. The three data of the « Bureau of Measures » are opaque
// there, as the sheet writes them: the site judges them when it reads the catalog
// (src/data/catalog.ts, src/lib/interpretation.mjs), against the schema the pages read them with
// (src/lib/sheet-data.mjs, sheetDataSchema). The poster becomes an image import with image().
// Once the engine has read the catalog, the icon each sheet names for the organisation README is read
// too (src/lib/product-icons.mjs, `withIcons`): kept beside the snapshot, not in the collection.
// The site never reads this collection directly: it reads the full catalog (src/data/catalog.ts),
// this collection in display order.
import { defineCollection } from 'astro:content';
import { repoProductsLoader } from '../zurp-o-matic/catalog/loader.mjs';
import { collectionSchema } from '../zurp-o-matic/catalog/schema.mjs';
import { readConfig } from '../zurp-o-matic/config.mjs';
import { withIcons } from './lib/product-icons.mjs';

// The configuration of the site's root: the working directory, as for content/ (src/lib/content.mjs).
const zurpConfig = readConfig(process.cwd());

const repoProducts = defineCollection({
  loader: withIcons(repoProductsLoader(), zurpConfig),
  schema: ({ image }) => collectionSchema(zurpConfig, image()),
});

export const collections = { repoProducts };

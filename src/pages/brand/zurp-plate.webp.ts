// SOURCE: zurp-astronomics-site — stable URL /brand/zurp-plate.webp: the zUrp Astronomics enamel plate, README footer size
// AUTHOR: engineer
// DATE: 2026-10-20
// STATUS: active — ticket #115
//
// Published at https://zurp-embedded.github.io/brand/zurp-plate.webp — 800 px wide WebP (a ~400 px
// display at double density), rendered at build time from src/assets/brand/zurp-embedded-badge.png,
// the zUrp Embedded badge (2170 × 725, the human's drawing, never retouched) that heads the home page
// (src/pages/index.astro): scaled to the width, its proportions kept, nothing cropped. Linked by the footer block
// pasted once in each product repository (content/readme-kit/product-footer.md): never move or
// rename it. Convention: src/lib/brand-images.ts.
import type { APIRoute } from 'astro';
import plate from '../../assets/brand/zurp-embedded-badge.png';
import { BRAND_PLATE_WIDTH, brandWebp } from '../../lib/brand-images';

export const GET: APIRoute = () => brandWebp(plate, BRAND_PLATE_WIDTH, 80);

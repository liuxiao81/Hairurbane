import type { APIRoute } from 'astro';
import { PRODUCTS, getCollection } from '~/data/hair/products';
import { SITE } from '~/data/hair/site';

export function getStaticPaths() {
  return PRODUCTS.map((product) => ({ params: { slug: product.slug }, props: { product } }));
}

export const GET: APIRoute = ({ props }) => {
  const p = props.product as (typeof PRODUCTS)[number];
  const collection = getCollection(p.collection);
  const lines: string[] = [];
  lines.push(`# ${p.name}`);
  lines.push('');
  lines.push(`**Collection:** ${collection.name}`);
  lines.push(`**SKU:** ${p.code}`);
  lines.push('');
  lines.push('## Summary');
  lines.push(p.summary);
  lines.push('');
  lines.push('## Description');
  for (const para of p.description) lines.push(para);
  lines.push('');
  lines.push('## Specifications');
  lines.push(`- Base design: ${p.baseDesign}`);
  lines.push(`- Density: ${p.density}`);
  lines.push(`- Hair length: ${p.hairLength}`);
  lines.push(`- Hair type: ${p.hairType}`);
  lines.push(`- Hair wave: ${p.hairWave}`);
  lines.push(`- Hair style: ${p.hairStyle}`);
  if (p.knotting) lines.push(`- Knotting: ${p.knotting}`);
  if (p.lifespan) lines.push(`- Expected lifespan: ${p.lifespan}`);
  lines.push(`- Sizes: ${p.sizes.join(', ')}`);
  lines.push('');
  lines.push('## Features');
  for (const f of p.features) lines.push(`- ${f}`);
  lines.push('');
  lines.push('## Best For');
  for (const b of p.bestFor) lines.push(`- ${b}`);
  lines.push('');
  lines.push('## Links');
  lines.push(`- Product page: ${SITE.domain}/products/${p.slug}/`);
  lines.push(`- Collection: ${SITE.domain}/collections/${collection.slug}/`);
  lines.push(`- Contact: ${SITE.domain}/contact/`);
  lines.push('');
  lines.push(`Source: ${SITE.domain}/products/${p.slug}/`);
  lines.push('');
  return new Response(lines.join('\n'), { headers: { 'Content-Type': 'text/markdown; charset=utf-8' } });
};

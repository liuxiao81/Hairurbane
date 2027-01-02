import type { APIRoute } from 'astro';
import { SITE } from '~/data/hair/site';
import { PRODUCTS } from '~/data/hair/products';
import { HAIR_GUIDES } from '~/data/hair/guides';

export const GET: APIRoute = () => {
  const lines: string[] = [];
  lines.push('# HAIR URBANE Markdown Index');
  lines.push('');
  lines.push('## Products');
  for (const p of PRODUCTS) lines.push(`- [${p.name}](${SITE.domain}/llms/products/${p.slug})`);
  lines.push('');
  lines.push('## Guides');
  for (const g of HAIR_GUIDES) lines.push(`- [${g.title}](${SITE.domain}/llms/guides/${g.slug})`);
  lines.push('');
  lines.push('## Site');
  lines.push(`- [Full overview](${SITE.domain}/llms.txt)`);
  lines.push(`- [Full knowledge](${SITE.domain}/llms-full.txt)`);
  lines.push('');
  return new Response(lines.join('\n'), { headers: { 'Content-Type': 'text/markdown; charset=utf-8' } });
};

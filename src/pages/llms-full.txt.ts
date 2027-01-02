import type { APIRoute } from 'astro';
import { SITE } from '~/data/hair/site';
import { COLLECTIONS, PRODUCTS } from '~/data/hair/products';
import { HAIR_GUIDES } from '~/data/hair/guides';
import { FAQ_GROUPS } from '~/data/hair/faq';

export const GET: APIRoute = () => {
  const lines: string[] = [];
  lines.push('# HAIR URBANE — Full Site Knowledge');
  lines.push(`> Site: ${SITE.domain}`);
  lines.push('');
  lines.push('## About HAIR URBANE');
  lines.push(`${SITE.name} (${SITE.legalName}) crafts premium men's human hair systems — lace, skin and hybrid bases in 64 natural shades. Hand-tied quality, fair pricing and worldwide delivery.`);
  lines.push(`Office: ${SITE.officeAddress}`);
  lines.push(`Factory: ${SITE.factoryAddress}`);
  lines.push(`Email: ${SITE.email} · WhatsApp: ${SITE.whatsapp}`);
  lines.push('');
  lines.push('## Site Pages');
  lines.push(`- Home: ${SITE.domain}/`);
  lines.push(`- Products: ${SITE.domain}/products/`);
  lines.push(`- Hair Colors: ${SITE.domain}/hair-colors/`);
  lines.push(`- Guides: ${SITE.domain}/guides/`);
  lines.push(`- Custom Order: ${SITE.domain}/custom-order/`);
  lines.push(`- Salon Wholesale: ${SITE.domain}/salon-wholesale/`);
  lines.push(`- About: ${SITE.domain}/about/`);
  lines.push(`- FAQ: ${SITE.domain}/faq/`);
  lines.push(`- Contact: ${SITE.domain}/contact/`);
  lines.push(`- Shipping & Returns: ${SITE.domain}/shipping-returns/`);
  lines.push('');
  lines.push('## Collections');
  for (const c of COLLECTIONS) {
    lines.push(`### ${c.name}`);
    lines.push(`${c.description}`);
    lines.push(`URL: ${SITE.domain}/collections/${c.slug}/`);
    lines.push('');
  }
  lines.push('## Products');
  for (const p of PRODUCTS) {
    lines.push(`### ${p.name}`);
    lines.push(`${p.summary}`);
    lines.push(`- Base: ${p.baseDesign}`);
    lines.push(`- Density: ${p.density}`);
    lines.push(`- Hair length: ${p.hairLength}`);
    lines.push(`- Hair type: ${p.hairType}`);
    lines.push(`- Sizes: ${p.sizes.join(', ')}`);
    lines.push(`- URL: ${SITE.domain}/products/${p.slug}/`);
    lines.push('');
  }
  lines.push('## Hair Colours');
  lines.push('HAIR URBANE offers a 64-shade natural colour chart including black, browns, grey blends, ash, blonde and auburn tones.');
  lines.push(`Colour chart: ${SITE.domain}/hair-colors/`);
  lines.push('');
  lines.push('## Guides');
  for (const g of HAIR_GUIDES) {
    lines.push(`### ${g.title}`);
    lines.push(g.description);
    for (const s of g.sections) {
      lines.push(`**${s.heading}**`);
      for (const p of s.paragraphs) lines.push(p);
    }
    lines.push(`URL: ${SITE.domain}/guides/${g.slug}/`);
    lines.push('');
  }
  lines.push('## FAQ');
  for (const group of FAQ_GROUPS) {
    lines.push(`### ${group.title}`);
    for (const item of group.items) {
      lines.push(`**Q: ${item.q}**`);
      lines.push(item.a.join(' '));
      lines.push('');
    }
  }
  return new Response(lines.join('\n'), { headers: { 'Content-Type': 'text/markdown; charset=utf-8' } });
};

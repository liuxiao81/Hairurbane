import type { APIRoute } from 'astro';
import { HAIR_GUIDES } from '~/data/hair/guides';
import { SITE } from '~/data/hair/site';

export function getStaticPaths() {
  return HAIR_GUIDES.map((guide) => ({ params: { slug: guide.slug }, props: { guide } }));
}

export const GET: APIRoute = ({ props }) => {
  const g = props.guide as (typeof HAIR_GUIDES)[number];
  const lines: string[] = [];
  lines.push(`# ${g.title}`);
  lines.push('');
  lines.push(g.description);
  lines.push('');
  for (const section of g.sections) {
    lines.push(`## ${section.heading}`);
    for (const para of section.paragraphs) lines.push(para);
    lines.push('');
  }
  lines.push('## Links');
  lines.push(`- Guide page: ${SITE.domain}/guides/${g.slug}/`);
  lines.push(`- Products: ${SITE.domain}/products/`);
  lines.push(`- Contact: ${SITE.domain}/contact/`);
  lines.push('');
  return new Response(lines.join('\n'), { headers: { 'Content-Type': 'text/markdown; charset=utf-8' } });
};

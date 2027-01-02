// HTML rendering helpers for the public news worker. Posts are plain markdown
// (headings, paragraphs, bold/italic, links, images, lists, blockquote, hr,
// code) — enough to render the existing 21 posts without a heavy MDX pipeline.

export const LANGS = ['en', 'fr', 'de', 'es', 'pt', 'ar', 'it', 'ru', 'pl', 'nl', 'sv', 'no', 'el', 'fi', 'da'];

// Hero heading + subtitle per locale (mirrors src/i18n/generated/pages/news.ts).
export const NEWS_UI: Record<string, { title: string; subtitle: string }> = {
  en: {
    title: 'News',
    subtitle: "The latest from HAIR URBANE — product launches, company updates, and men's hair system guides",
  },
  fr: {
    title: 'Actualités',
    subtitle:
      "Les dernières nouveautés de HAIR URBANE — lancements de produits, mises à jour de l'entreprise et guides du système capillaire pour hommes",
  },
  de: {
    title: 'Neuigkeiten',
    subtitle: "Das Neueste von HAIR URBANE – Produkteinführungen, Unternehmensaktualisierungen und Ratgeber zum Haarsystem für Männer",
  },
  es: {
    title: 'Noticias',
    subtitle: "Lo último de HAIR URBANE: lanzamientos de productos, actualizaciones de la empresa y guías de sistemas capilares para hombres",
  },
  pt: {
    title: 'Notícias',
    subtitle:
      "Novidades da HAIR URBANE — lançamentos de produtos, atualizações da empresa e guias de sistemas capilares masculinos",
  },
  ar: {
    title: 'الأخبار',
    subtitle: "الأحدث من HAIR URBANE - إطلاق المنتجات وتحديثات الشركة وأدلة نظام الشعر للرجال",
  },
  it: {
    title: 'Novità',
    subtitle: "Le ultime novità da HAIR URBANE: lanci di prodotti, aggiornamenti aziendali e guide sui sistemi capillari maschili",
  },
  ru: {
    title: 'Новости',
    subtitle: "Последние новости от HAIR URBANE — презентации продуктов, новости компании и руководства по системам мужских волос.",
  },
  pl: {
    title: 'Aktualności',
    subtitle: "Najnowsze informacje od HAIR URBANE — premiery produktów, aktualizacje firmy i przewodniki po systemach pielęgnacji włosów dla mężczyzn",
  },
  nl: {
    title: 'Nieuws',
    subtitle:
      "Het laatste nieuws van HAIR URBANE: productlanceringen, bedrijfsupdates en handleidingen voor haarsystemen voor mannen",
  },
  sv: {
    title: 'Nyheter',
    subtitle:
      "Det senaste från HAIR URBANE — produktlanseringar, företagsuppdateringar och guider för mäns hårsystem",
  },
  no: {
    title: 'Nyheter',
    subtitle:
      "Det siste fra HAIR URBANE — produktlanseringer, firmaoppdateringer og veiledninger for menns hårsystem",
  },
  el: {
    title: 'Νέα',
    subtitle:
      "Το πιο πρόσφατο από το HAIR URBANE — λανσάρισμα προϊόντων, ενημερώσεις εταιρείας και οδηγοί συστήματος ανδρικών μαλλιών",
  },
  tr: {
    title: 'Haberler',
    subtitle: "HAIR URBANE'den en son haberler — ürün lansmanları, şirket güncellemeleri ve erkek saç sistemi kılavuzları",
  },
  fi: {
    title: 'Uutiset',
    subtitle: "Uusimmat HAIR URBANE -tuotelanseeraukset, yrityspäivitykset ja miesten hiusjärjestelmäoppaat",
  },
  cs: {
    title: 'Novinky',
    subtitle: "Nejnovější od HAIR URBANE – uvádění produktů na trh, aktualizace společnosti a průvodce systémem pro pánské vlasy",
  },
  da: {
    title: 'Nyheder',
    subtitle: "Det seneste fra HAIR URBANE — produktlanceringer, virksomhedsopdateringer og guider til mænds hårsystem",
  },
  ro: {
    title: 'Noutăți',
    subtitle:
      "Cele mai recente de la HAIR URBANE — lansări de produse, actualizări ale companiei și ghiduri pentru sistemul de păr pentru bărbați",
  },
  th: {
    title: 'ข่าวสาร',
    subtitle: "ข้อมูลล่าสุดจาก HAIR URBANE — การเปิดตัวผลิตภัณฑ์ ข้อมูลอัปเดตของบริษัท และระบบคำแนะนำเกี่ยวกับระบบเส้นผมของผู้ชาย",
  },
};

export function escapeHtml(s: string): string {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function escapeAttr(s: string): string {
  return escapeHtml(s).replace(/'/g, '&#39;');
}

function inline(text: string): string {
  return text
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/(^|[^*])\*([^*]+)\*(?!\*)/g, '$1<em>$2</em>')
    .replace(/\[([^\]]+)\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g, '<a href="$2">$1</a>')
    .replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, '');
}

export interface MarkdownResult {
  html: string;
  safeLinks: { href: string; text: string }[];
}

// NOTE: links are intentionally returned for the llms/`markdown`-flavored
// endpoints; `renderMarkdown` itself just produces HTML.
export function renderMarkdown(md: string): MarkdownResult {
  const safeLinks: { href: string; text: string }[] = [];
  const lines = String(md ?? '').split(/\r?\n/);
  const out: string[] = [];
  let para: string[] = [];
  let list: string[] = [];
  let listTag = 'ul';
  let code: string[] | null = null;

  const flushPara = () => {
    if (para.length) {
      out.push(`<p>${inline(para.join(' '))}</p>`);
      para = [];
    }
  };
  const flushList = () => {
    if (list.length) {
      out.push(`<${listTag}>${list.map((li) => `<li>${li}</li>`).join('')}</${listTag}>`);
      list = [];
    }
  };

  for (const raw of lines) {
    if (code !== null) {
      if (raw.trim().startsWith('```')) {
        out.push(`<pre><code>${escapeHtml(code.join('\n'))}</code></pre>`);
        code = null;
      } else code.push(raw);
      continue;
    }
    const line = raw.trim();

    if (line.startsWith('```')) {
      flushPara();
      flushList();
      code = [];
      continue;
    }
    if (/^#{1,6}\s/.test(line)) {
      flushPara();
      flushList();
      const level = line.match(/^#+/)![0].length;
      out.push(`<h${level}>${inline(line.replace(/^#+\s*/, ''))}</h${level}>`);
      continue;
    }
    if (/^(>+\s?)/.test(line)) {
      flushPara();
      flushList();
      out.push(`<blockquote>${inline(line.replace(/^>\s?/, ''))}</blockquote>`);
      continue;
    }
    if (line === '---' || line === '***' || line === '___') {
      flushPara();
      flushList();
      out.push('<hr />');
      continue;
    }
    if (/^[-*+]\s+/.test(line)) {
      flushPara();
      if (listTag !== 'ul') {
        flushList();
        listTag = 'ul';
      }
      list.push(inline(line.replace(/^[-*+]\s+/, '')));
      continue;
    }
    if (/^\d+\.\s+/.test(line)) {
      flushPara();
      if (listTag !== 'ol') {
        flushList();
        listTag = 'ol';
      }
      list.push(inline(line.replace(/^\d+\.\s+/, '')));
      continue;
    }
    if (line === '') {
      flushPara();
      flushList();
      continue;
    }
    para.push(raw.trim());
  }
  flushPara();
  flushList();
  if (code !== null) out.push(`<pre><code>${escapeHtml(code.join('\n'))}</code></pre>`);

  return { html: out.join('\n'), safeLinks };
}

export function sanitizeUrl(u: string): string {
  const s = String(u ?? '').trim();
  if (/^(https?:|mailto:|tel:)/.test(s) || s.startsWith('/')) return s;
  return '';
}

export function toSlug(s: string): string {
  return s
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

export const categorySlug = toSlug;
export const tagSlug = toSlug;

export function readingTime(body: string): number {
  // 泰文无词间空格：空白分词低估 ~4-5 倍；泰文字符按 5 字符/词折算（与 generate-sitemaps 同口径）
  const thaiChars = ((body || '').match(/[\u0E00-\u0E7F]/g) || []).length;
  const words = thaiChars
    ? Math.floor(thaiChars / 5) + (body || '').replace(/[\u0E00-\u0E7F]/g, ' ').trim().split(/\s+/).filter(Boolean).length
    : (body || '').trim().split(/\s+/).filter(Boolean).length;
  if (words === 0) return 1;
  return Math.max(1, Math.round(words / 200));
}

export function excerptFromBody(body: string, len = 200): string {
  const text = (body || '')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/[#*`_>[\]()]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return text.length > len ? text.slice(0, len).trimEnd() + '…' : text;
}

export function formatDate(d: Date, lang = 'en'): string {
  if (Number.isNaN(d.getTime())) return '';
  try {
    return new Intl.DateTimeFormat(lang === 'ar' ? 'ar' : lang, {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }).format(d);
  } catch {
    return d.toISOString().slice(0, 10);
  }
}

export function isoDate(d: Date): string {
  return Number.isNaN(d.getTime()) ? '' : d.toISOString();
}

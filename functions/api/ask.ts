import { FAQ_FLAT } from '../../src/data/hair/faq';

interface FaqEntry {
  id: string;
  question: string;
  answer: string;
  keywords: string[];
  url: string;
}

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 2);
}

const FAQ_CORPUS: FaqEntry[] = FAQ_FLAT.map((item, index) => {
  const answer = item.a.join(' ');
  return {
    id: `hair-faq-${index + 1}`,
    question: item.q,
    answer,
    keywords: tokenize(`${item.q} ${answer}`).slice(0, 20),
    url: '/faq/',
  };
});

function scoreEntry(entry: FaqEntry, query: string): number {
  const q = query.toLowerCase();
  const words = tokenize(q);
  let score = 0;
  if (entry.question.toLowerCase().includes(q)) score += 10;
  for (const w of words) {
    if (entry.question.toLowerCase().includes(w)) score += 3;
    if (entry.keywords.includes(w)) score += 1;
  }
  return score;
}

export const onRequestPost: (...args: any[]) => any = async (context: any) => {
  const { request } = context;
  const body = (await request.json().catch(() => ({}))) as { question?: string; q?: string };
  const question = String(body.question || body.q || '').trim();
  if (!question) {
    return Response.json({ error: 'Please provide a question.' }, { status: 400 });
  }
  const top = FAQ_CORPUS.map((entry) => ({ entry, score: scoreEntry(entry, question) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .filter((x) => x.score > 0);

  if (top.length === 0) {
    return Response.json({
      answer: 'We could not find an exact answer. Please contact HAIR URBANE at info@hairurbane.com or on WhatsApp +86 18605323016 for help.',
      sources: [],
    });
  }
  return Response.json({
    answer: top[0].entry.answer,
    sources: top.map((x) => ({ title: x.entry.question, url: x.entry.url })),
  });
};

export const onRequest: (...args: any[]) => any = async (context: any) => {
  const { request } = context;
  return Response.json({ error: `Method ${request.method} not allowed. Use POST.` }, { status: 405 });
};

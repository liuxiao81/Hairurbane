export interface HairGuideSection {
  heading: string;
  paragraphs: string[];
}

export interface HairGuide {
  slug: string;
  title: string;
  description: string;
  sections: HairGuideSection[];
}

export const HAIR_GUIDES: HairGuide[] = [
  {
    slug: 'how-to-choose-a-hair-system',
    title: 'How to Choose a Hair System',
    description:
      "Five important factors when choosing a men's hair system: base size, base material, hair color, density, and hair length and texture.",
    sections: [
      {
        heading: 'Base size',
        paragraphs: [
          'Measure the area you want to cover, both from the front hairline to the crown and across the widest width.',
          'Choose a base size that covers the thinning area comfortably and blends with your natural hair.',
        ],
      },
      {
        heading: 'Base material',
        paragraphs: [
          'Lace is lightweight and breathable, skin (poly) offers a realistic scalp appearance, mono is durable, and hybrid combines two materials for balance.',
        ],
      },
      {
        heading: 'Hair color and density',
        paragraphs: [
          'Match your natural hair color as closely as possible from 64 natural shades. Choose a density that merges naturally with your existing hair.',
        ],
      },
      {
        heading: 'Hair length, wave and texture',
        paragraphs: [
          'Consider your preferred hairstyle and daily styling routine. HAIR URBANE systems use 100% Remy human hair with a natural wave and free-style cut.',
        ],
      },
    ],
  },
  {
    slug: 'how-to-measure-your-head',
    title: 'How to Measure Your Head for a Hair System',
    description:
      "A simple guide to measuring the length and width of your coverage area for a men's hair system, with standard base sizes and fitting tips.",
    sections: [
      {
        heading: 'Measure length',
        paragraphs: [
          'Measure from the front hairline to the whorl at the back of the crown using a flexible measuring tape.',
        ],
      },
      {
        heading: 'Measure width',
        paragraphs: ['Measure the widest area from temple to temple over the top of the head.'],
      },
      {
        heading: 'Standard base sizes',
        paragraphs: ['Common sizes include 6"x8", 6"x9", 7"x9" and 8"x10". Measure twice and contact us if you are between sizes.'],
      },
    ],
  },
  {
    slug: 'hair-system-base-materials',
    title: 'Hair System Base Materials Explained',
    description:
      "Lace, skin/poly, mono and hybrid bases compared: breathability, natural look, durability and maintenance for men's hair systems.",
    sections: [
      {
        heading: 'Lace',
        paragraphs: [
          'Lace is lightweight and breathable. Swiss lace is the most breathable; French lace is a balanced, durable choice.',
        ],
      },
      {
        heading: 'Skin (poly)',
        paragraphs: [
          'Thin polyurethane blends with the scalp for a realistic appearance, especially with slicked-back or exposed styles, and is easy to clean.',
        ],
      },
      {
        heading: 'Mono and hybrid',
        paragraphs: [
          'Fine mono provides strength and shape retention. Hybrid bases combine a breathable centre with a secure PU or mono perimeter.',
        ],
      },
    ],
  },
  {
    slug: 'hair-system-care',
    title: 'Hair System Care & Maintenance',
    description:
      'Simple care habits for your men\'s human hair system: gentle washing, attachment and removal, styling, storage and extending lifespan.',
    sections: [
      {
        heading: 'Washing',
        paragraphs: [
          'Use lukewarm water and a mild, sulfate-free shampoo. Gently wash the hair without rubbing or twisting the base, rinse thoroughly and air-dry.',
        ],
      },
      {
        heading: 'Attachment and removal',
        paragraphs: [
          'Clean and dry the scalp and base before applying tape or adhesive. Use a release agent and peel slowly when removing.',
        ],
      },
      {
        heading: 'Styling and storage',
        paragraphs: [
          'Use low heat and a heat protectant when styling. Store the system on a stand or in a box away from direct heat and sunlight.',
        ],
      },
    ],
  },
];

export function getHairGuide(slug: string): HairGuide | undefined {
  return HAIR_GUIDES.find((guide) => guide.slug === slug);
}

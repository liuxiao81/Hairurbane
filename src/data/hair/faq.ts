export interface FAQItem {
  q: string;
  a: string[];
}

export interface FAQGroup {
  id: string;
  title: string;
  items: FAQItem[];
}

export const FAQ_GROUPS: FAQGroup[] = [
  {
    id: 'basics',
    title: '1. Hair System Basics',
    items: [
      {
        q: 'What is a men’s hair system?',
        a: [
          'A men’s hair system is a non-surgical hair replacement solution designed to cover areas of thinning hair or hair loss. It consists of human hair attached to a specially constructed base and is secured to the scalp using suitable hair system tape, adhesive, or other attachment methods.',
          'It offers a flexible way to restore the appearance of fuller hair without surgery.',
        ],
      },
      {
        q: 'Is a hair system the same as a toupee or wig?',
        a: [
          'Hair system, toupee, and hairpiece are often used to describe similar products.',
          'A modern men’s hair system is generally designed to cover a specific area of the scalp and blend with your existing hair for a natural-looking appearance.',
        ],
      },
      {
        q: 'Who can wear a men’s hair system?',
        a: [
          'Men experiencing thinning hair, a receding hairline, or hair loss in specific areas may consider a hair system.',
          'The most suitable option depends on your coverage needs, scalp condition, lifestyle, and personal preferences.',
        ],
      },
      {
        q: 'Will a hair system look natural?',
        a: [
          'A well-selected and properly fitted hair system can create a very natural-looking appearance.',
          'The final result depends on several factors, including hair color, density, base material, hairline design, and professional cutting and styling.',
        ],
      },
    ],
  },
  {
    id: 'choosing',
    title: '2. Choosing Your Hair System',
    items: [
      {
        q: 'How do I choose the right hair system?',
        a: [
          'We recommend considering five important factors:',
          'Base size — make sure the system covers your desired area. Base material — choose according to your preferences for breathability, appearance, and maintenance. Hair color — match your natural hair as closely as possible. Hair density — select a density that blends naturally with your existing hair. Hair length and texture — consider your preferred hairstyle and daily styling needs.',
          'If you’re unsure, contact us before placing your order. We’re happy to help.',
        ],
      },
      {
        q: 'How do I measure my head for a hair system?',
        a: [
          'Measure the length and width of the area you want to cover. Use a flexible measuring tape and follow the natural shape of your scalp. Make sure the measurement covers the entire thinning or hair loss area.',
          'For a more accurate fit, we recommend leaving a small margin around the coverage area.',
        ],
      },
      {
        q: 'What is the difference between lace, skin, and mono bases?',
        a: [
          'Different base materials offer different wearing experiences.',
          'Lace Base: lightweight and breathable, with a soft and natural-looking appearance. Skin / Poly Base: smooth and thin, offering a realistic scalp-like appearance and convenient cleaning. Mono Base: a mesh construction known for its strength and durability.',
          'The best choice depends on your priorities and wearing habits.',
        ],
      },
      {
        q: 'How do I choose the right hair color?',
        a: [
          'Choose a color that blends naturally with your existing side and back hair.',
          'We recommend comparing hair colors under natural daylight rather than relying only on screen images, as display settings and lighting can affect color appearance. If you’re uncertain, contact us for assistance before ordering.',
        ],
      },
      {
        q: 'How do I choose the right hair density?',
        a: [
          'Hair density refers to how much hair is ventilated into the base.',
          'A suitable density should complement your age, hairstyle, natural hair, and desired appearance. For a more natural result, we generally recommend avoiding unnecessarily high density.',
        ],
      },
    ],
  },
  {
    id: 'quality',
    title: '3. Hair Quality & Construction',
    items: [
      {
        q: 'Are HAIR URBANE hair systems made from real human hair?',
        a: [
          'HAIR URBANE focuses on men’s human hair systems.',
          'Please refer to each product page for the specific hair type and product specifications.',
        ],
      },
      {
        q: 'Can I cut, style, or curl my hair system?',
        a: [
          'Yes. Human hair systems can generally be cut and styled similarly to natural hair. You can use suitable styling products and moderate heat when necessary. However, excessive heat may cause dryness or damage.',
          'For the best result, we recommend having your first haircut and styling completed by a professional stylist familiar with hair systems.',
        ],
      },
      {
        q: 'Can I dye or bleach my hair system?',
        a: [
          'Human hair systems may be suitable for certain color treatments, but chemical processing can affect hair quality and shorten its lifespan.',
          'We recommend consulting a professional before coloring your system. Bleaching and major color changes should be approached with particular care.',
        ],
      },
      {
        q: 'Is some hair shedding normal?',
        a: [
          'A small amount of shedding may occur during normal handling and maintenance.',
          'However, excessive shedding or noticeable thinning may indicate damage or improper care. Handle your system gently and avoid unnecessary pulling or aggressive brushing.',
        ],
      },
    ],
  },
  {
    id: 'wearing',
    title: '4. Wearing & Attachment',
    items: [
      {
        q: 'How do I attach a hair system?',
        a: [
          'Hair systems can generally be attached using hair system tape or liquid adhesive, depending on the base construction and your personal preference.',
          'Before application: clean and dry the scalp; prepare the hair system and attachment area; apply a compatible tape or adhesive according to its instructions; position the system carefully; secure it in place and allow the adhesive to set as directed.',
          'If you’re a first-time wearer, we recommend professional assistance for your initial installation.',
        ],
      },
      {
        q: 'Can I wear my hair system every day?',
        a: [
          'Yes. Many hair systems are designed for regular daily wear.',
          'However, wearing comfort and maintenance requirements depend on the base material, attachment method, scalp condition, and lifestyle.',
        ],
      },
      {
        q: 'Can I shower, swim, or exercise while wearing a hair system?',
        a: [
          'These activities may be possible, depending on your attachment method and adhesive.',
          'Sweat, moisture, heat, and friction can affect attachment performance. Always follow the instructions for your adhesive and allow sufficient bonding time before water exposure or strenuous activity.',
        ],
      },
      {
        q: 'Can I sleep with my hair system on?',
        a: [
          'Many people sleep while wearing their hair systems.',
          'To minimize friction and tangling, consider using a soft pillowcase and keeping your hair in a comfortable style before sleeping.',
        ],
      },
    ],
  },
  {
    id: 'care',
    title: '5. Care & Maintenance',
    items: [
      {
        q: 'How do I wash my hair system?',
        a: [
          'For better care: gently detangle the hair before washing; use lukewarm or cool water; apply a mild shampoo suitable for human hair systems; avoid excessive rubbing, twisting, or pulling; rinse gently and apply suitable conditioner when appropriate; pat dry gently and allow the hair to dry naturally when possible.',
          'Always follow the care instructions for your specific product.',
        ],
      },
      {
        q: 'How long does a men’s hair system last?',
        a: [
          'The lifespan of a hair system varies depending on its base material, hair quality, wearing frequency, attachment method, and maintenance routine.',
          'With proper care, you can help maintain its appearance and extend its usable life. There is no single lifespan that applies to every hair system.',
        ],
      },
      {
        q: 'How often should I clean and reattach my hair system?',
        a: [
          'Maintenance frequency depends on your scalp condition, adhesive, activity level, climate, and wearing habits.',
          'Check the attachment regularly and follow the recommended maintenance instructions for your specific adhesive and hair system.',
        ],
      },
      {
        q: 'How can I extend the lifespan of my hair system?',
        a: [
          'We recommend: avoiding excessive heat styling; using suitable hair care products; brushing gently and avoiding unnecessary pulling; keeping the base clean; following proper attachment and removal procedures; and storing the system carefully when not in use.',
        ],
      },
    ],
  },
  {
    id: 'orders',
    title: '6. Orders, Customization & Shipping',
    items: [
      {
        q: 'Do you offer ready-to-ship and custom hair systems?',
        a: [
          'Yes. HAIR URBANE offers both ready-to-ship products and customization options.',
          'Ready-to-ship systems are suitable for customers who prefer available standard specifications. Custom systems allow you to select specifications according to your individual requirements. Available customization options may vary by product.',
        ],
      },
      {
        q: 'What information do I need to provide for a custom order?',
        a: [
          'Depending on your selected product, customization may involve: base size and construction; hair color; hair length; hair density; hair texture or curl; and other specific requirements.',
          'Our team will help confirm the available options and specifications before production.',
        ],
      },
      {
        q: 'How long does a custom order take?',
        a: [
          'Custom production requires additional time compared with ready-to-ship products.',
          'The production timeline depends on the specifications, materials, and order requirements. Please refer to the estimated processing time provided during your order confirmation.',
        ],
      },
      {
        q: 'Do you ship internationally?',
        a: [
          'HAIR URBANE serves customers in international markets.',
          'Available shipping destinations, shipping methods, delivery estimates, and applicable charges will be displayed during checkout or confirmed by our customer support team.',
        ],
      },
      {
        q: 'How can I track my order?',
        a: [
          'Once your order has been shipped, tracking information will be provided through your shipping notification email when available.',
          'You can use the tracking number to check the latest delivery updates.',
        ],
      },
      {
        q: 'Will I need to pay customs duties or import taxes?',
        a: [
          'International orders may be subject to customs duties, import taxes, or other fees depending on the destination country’s regulations.',
          'Any applicable charges and payment responsibilities are subject to our shipping policy and local customs requirements.',
        ],
      },
    ],
  },
  {
    id: 'returns',
    title: '7. Returns & Customer Support',
    items: [
      {
        q: 'Can I return or exchange my hair system?',
        a: [
          'Return and exchange eligibility depends on the product type and its condition.',
          'For hygiene and product protection reasons, certain restrictions may apply to used, cut, altered, or customized hair systems. Please review our Return & Refund Policy before placing an order.',
        ],
      },
      {
        q: 'What should I do if I receive a damaged or incorrect product?',
        a: [
          'If your order arrives damaged or does not match the confirmed order specifications, please contact us as soon as possible.',
          'Include your order number, a description of the issue, and clear photos or videos so our team can review the situation and assist you.',
        ],
      },
      {
        q: 'How can I contact HAIR URBANE?',
        a: [
          'We’re happy to help with product selection, customization, order inquiries, and after-sales support.',
          'Please reach out through our Contact Us page or the customer support email listed on our website. We’ll do our best to assist you.',
        ],
      },
    ],
  },
];

export const FAQ_FLAT = FAQ_GROUPS.flatMap((group) => group.items);

export type CollectionKey = 'hybrid' | 'mono' | 'lace' | 'skin';

export interface Collection {
  key: CollectionKey;
  slug: string;
  name: string;
  shortName: string;
  tagline: string;
  description: string;
  image: string;
}

export interface Product {
  slug: string;
  code: string;
  name: string;
  collection: CollectionKey;
  tagline: string;
  summary: string;
  description: string[];
  baseDesign: string;
  baseThickness?: string;
  density: string;
  hairLength: string;
  hairType: string;
  hairWave: string;
  hairStyle: string;
  knotting?: string;
  lifespan?: string;
  sizes: string[];
  colorNote?: string;
  features: string[];
  bestFor: string[];
  imageCount: number;
}

export const COLLECTIONS: Collection[] = [
  {
    key: 'hybrid',
    slug: 'hybrid-hair-systems',
    name: 'Hybrid Hair Systems',
    shortName: 'Hybrid',
    tagline: 'Lace breathability with a secure PU or mono edge',
    description:
      'Hybrid bases combine a breathable lace or silk centre with a thin-skin or poly perimeter. They balance natural airflow with dependable tape or glue hold — a practical choice for everyday wear and active lifestyles.',
    image: '/images/products/australia/1.webp',
  },
  {
    key: 'mono',
    slug: 'mono-hair-systems',
    name: 'Mono Hair Systems',
    shortName: 'Mono',
    tagline: 'Durable fine-mono construction for long-term wear',
    description:
      'Fine mono bases are known for strength and shape retention. Our mono systems pair a breathable mono centre with lace or poly edges, giving you a durable foundation with a natural-looking hairline.',
    image: '/images/products/bond/1.webp',
  },
  {
    key: 'lace',
    slug: 'lace-hair-systems',
    name: 'Lace Hair Systems',
    shortName: 'Lace',
    tagline: 'Maximum breathability and an undetectable front',
    description:
      'Full lace systems are ultra-light and highly breathable, letting heat and moisture escape freely. Hand-tied strands move naturally, and bleached front knots create a clean, realistic exposed hairline.',
    image: '/images/products/french-lace/1.webp',
  },
  {
    key: 'skin',
    slug: 'skin-hair-systems',
    name: 'Skin (Poly) Hair Systems',
    shortName: 'Skin / Poly',
    tagline: 'Ultra-realistic scalp appearance, easy to clean',
    description:
      'Full skin systems use a thin polyurethane base that blends seamlessly with the scalp. They offer the most realistic look for slicked-back or exposed styles and are simple to attach, clean and maintain.',
    image: '/images/products/mirage-0406/1.webp',
  },
];

const ALL_COLORS_NOTE = 'Available in our full 64-shade color chart, including custom grey blends.';

export const PRODUCTS: Product[] = [
  {
    slug: 'australia',
    code: 'Australia',
    name: 'Australia Hybrid Hair System',
    collection: 'hybrid',
    tagline: 'French lace centre with a PU perimeter for strong hold',
    summary:
      'A lightweight French lace centre with a thin PU perimeter — designed for active wear when secure bonding and durability matter most.',
    description: [
      'Australia pairs a super-soft, breathable French lace centre with a PU perimeter that makes tape or glue application easy and clean. Hair is hand-tied into the base for natural movement and a realistic direction.',
      'The invisible front hairline looks natural in any setting, while the PU edge delivers a reliable, long-lasting bond. It is user-friendly to attach, easy to wash and straightforward to maintain.',
    ],
    baseDesign: 'French lace centre with PU perimeter',
    density: '120% / 130%',
    hairLength: '6"',
    hairType: '100% Remy natural Indian human hair',
    hairWave: '30mm wave / straight',
    hairStyle: 'Free style / fashion men\'s haircut',
    knotting: 'Hand-tied with invisible front hairline',
    lifespan: 'Expected 3–6 months with proper care',
    sizes: ['6"x8"', '6"x9"', '7"x9"', '8"x10"'],
    colorNote: 'Popular shades: #1B, #1B10, #1B20, #1B30, #2, #3, #4, #5, #6 — full 64-color chart available.',
    features: [
      'Super soft and lightweight French lace base for all-day breathability',
      'PU perimeter for secure, easy-to-clean tape or adhesive bonding',
      'Invisible hairline for a natural look in every setting',
      'Hand-tied 100% human hair with natural 30mm wave',
      'Available in multiple base sizes and densities',
    ],
    bestFor: ['Active wearers', 'Secure bonding', 'Daily wear', 'First-time buyers who want an easy-care base'],
    imageCount: 6,
  },
  {
    slug: 'bio',
    code: 'BIO',
    name: 'BIO Lace Front Thin Skin Hair System',
    collection: 'hybrid',
    tagline: 'Bleached French lace front with a 0.08mm skin body',
    summary:
      'A breathable French lace front with bleached knots and a thin-skin body — a natural hairline with practical durability.',
    description: [
      'BIO combines a French lace front with a 0.08mm thin-skin PU body. The lace front creates a soft, breathable hairline while the skin body provides a smooth, scalp-like appearance across the top.',
      'Hand-tied Remy Indian human hair is styled free-style at 6 inches with a natural 30mm wave. BIO is a balanced hybrid for wearers who want realism at the front and easy maintenance across the base.',
    ],
    baseDesign: 'French lace front, 0.08mm thin-skin PU body',
    baseThickness: '0.08mm body',
    density: '120%',
    hairLength: '6"',
    hairType: '100% Remy Indian human hair',
    hairWave: '30mm wave / straight',
    hairStyle: 'Free style',
    knotting: 'Bleached knots at lace front, hand-tied',
    lifespan: 'Disposable-program wearers often use 2–4 systems per year',
    sizes: ['8"x10"'],
    colorNote: 'Popular shades: #1B, #2, #3, #4, #5, #6, #7, #1B10, #1B20, #1B40, #1B50 — full 64-color chart available.',
    features: [
      'French lace front with bleached knots for a natural hairline',
      'Thin 0.08mm PU body for a realistic scalp appearance',
      'Hand-tied Remy human hair with natural wave',
      'Breathable at the front with easy-care skin body',
    ],
    bestFor: ['Natural hairline', 'First-time wearers', 'Everyday wear', 'Balanced comfort and durability'],
    imageCount: 5,
  },
  {
    slug: 'hollywood',
    code: 'Hollywood',
    name: 'Hollywood Hybrid Hair System',
    collection: 'hybrid',
    tagline: 'Breathable lace centre with a 1" thin-skin perimeter',
    summary:
      'Full lace centre with a 1" thin-skin perimeter and ½" lace front — airflow where you need it, structure where it counts.',
    description: [
      'Hollywood features a full lace centre surrounded by a 1-inch thin-skin perimeter and a ½-inch lace front with bleached knots. The lace centre keeps the scalp cool, while the PU perimeter works perfectly with tape or glue for a secure, long-lasting hold.',
      'A freestyle base lets you wear it slicked back, side-parted or forward. Available in 6x8, 7x9 and 8x10 sizes to suit different coverage needs.',
    ],
    baseDesign: 'Full lace centre, 1" thin-skin perimeter, ½" lace front',
    density: '120%',
    hairLength: '6"',
    hairType: '100% Remy Indian human hair',
    hairWave: '30mm wave',
    hairStyle: 'Free style — slick back, side part or forward',
    knotting: 'Bleached knots at front lace',
    lifespan: 'Expected 3–6 months with proper care',
    sizes: ['6"x8"', '7"x9"', '8"x10"'],
    colorNote: 'Popular shades: #1B, #2, #3, #4, #5, #6, #7, #1B10, #1B20, #1B40, #1B50 — full 64-color chart available.',
    features: [
      'Hybrid base construction: lace centre for airflow, PU perimeter for structure',
      'Breathable lace centre keeps the scalp cool and comfortable all day',
      '1" lace front with bleached knots creates a clean, natural hairline',
      'PU perimeter for easy tape or glue attachment',
      'Freestyle versatility — wear it slicked back, side part or forward',
    ],
    bestFor: ['Warm climates', 'Exposed hairstyles', 'Active daily wear', 'Wearers who want airflow plus strong hold'],
    imageCount: 6,
  },
  {
    slug: 'i-lace',
    code: 'iLace',
    name: 'iLace Silk Top Hair System',
    collection: 'hybrid',
    tagline: 'Invisible silk top with Swiss lace front and injected lace body',
    summary:
      'An invisible silk top with a Swiss lace front and injection lace body — a breathable, natural-looking hairline for any occasion.',
    description: [
      'iLace blends a silk top with an injection lace body, a Swiss lace front and a poly-with-gauze TSB edge. The silk top creates an undetectable scalp appearance, while the lace front and body keep the system breathable.',
      'Indian Remy human hair is hand-tied at 6 inches with a natural wave and medium 130% density. Available in sizes from 5x7 up to 8x10.',
    ],
    baseDesign: 'Silk top, injection lace body, Swiss lace front, poly with gauze in TSB',
    density: 'Medium — 130%',
    hairLength: '6" (15cm)',
    hairType: '100% Remy Indian human hair',
    hairWave: 'Natural wave (30mm)',
    hairStyle: 'Free style',
    knotting: 'Injected lace with Swiss lace front',
    lifespan: 'Expected 3–6 months with proper care',
    sizes: ['5"x7"', '6"x8"', '6"x9"', '7"x9"', '7"x10"', '8"x10"'],
    colorNote: 'Popular shades: #1, #1B, #2, #3, #4, #5, #6, #7 — full 64-color chart available.',
    features: [
      'Invisible silk top for a realistic scalp look',
      'Breathable Swiss lace front and injection lace body',
      'Poly with gauze at the TSB edge for added stability',
      'Medium 130% density with natural wave movement',
      'Wide range of sizes from 5x7 to 8x10',
    ],
    bestFor: ['Wearers who want an invisible top', 'Sensitive scalps', 'Everyday breathable wear', 'Exposed hairstyles'],
    imageCount: 5,
  },
  {
    slug: 'm-lace',
    code: 'M-Lace',
    name: 'M-Lace Silk Base Hair System',
    collection: 'hybrid',
    tagline: 'Silk top with a 3/4" poly perimeter and folded lace front',
    summary:
      'Injected silk base with a PU perimeter and a folded French lace front edge — natural, invisible and easy to attach.',
    description: [
      'M-Lace uses an injected silk top with an invisible hairline, a 3/4-inch poly perimeter and a 1/8-inch folded French lace front edge. The silk base creates a realistic scalp appearance, while the poly perimeter makes attachment simple and secure.',
      'Indian Remy human hair is hand-tied at 6 inches with a natural 30mm wave, styled free-style at medium 120–130% density.',
    ],
    baseDesign: 'Silk top, injection lace body, 3/4" poly perimeter, 1/8" folded French lace front',
    density: 'Medium — 120%–130%',
    hairLength: '6"',
    hairType: '100% Remy Indian human hair',
    hairWave: 'Natural wave 30mm',
    hairStyle: 'Free style',
    knotting: 'Injected silk base with folded lace edge',
    lifespan: 'Expected 3–6 months with proper care',
    sizes: ['6"x8"', '6"x9"', '7"x9"', '7"x10"', '8"x10"'],
    colorNote: 'Popular shade: #1B — full 64-color chart available on request.',
    features: [
      'Injected silk base for an invisible, natural hairline',
      '3/4" poly perimeter for easy attachment and cleaning',
      '1/8" folded French lace front edge',
      'Medium 120–130% density with natural 30mm wave',
      'Five base sizes available',
    ],
    bestFor: ['Invisible hairline', 'Easy tape or glue application', 'Daily wear', 'Wearers who prefer a silk top'],
    imageCount: 5,
  },
  {
    slug: 'q6',
    code: 'Q6',
    name: 'Q6 Lace Front PU Hair System',
    collection: 'hybrid',
    tagline: 'French lace front with a PU back and sides',
    summary:
      'A breathable French lace front with PU back and sides — natural hairline, easy maintenance and a secure fit.',
    description: [
      'Q6 features a French lace front with PU along the back and sides. The French lace is super soft and breathable for all-day comfort, while the PU edges make the system easy to apply, clean and maintain.',
      'Hand-tied human hair at 6 inches with a 30mm wave or straight texture, available in 120% or 130% density and sizes from 6x8 to 8x10.',
    ],
    baseDesign: 'French lace front with PU back and sides',
    density: '120% / 130%',
    hairLength: '6"',
    hairType: '100% Remy human hair',
    hairWave: '30mm wave / straight',
    hairStyle: 'Free style / fashion men\'s haircut',
    knotting: 'Hand-tied with invisible front hairline',
    lifespan: 'Expected 3–6 months with proper care',
    sizes: ['6"x8"', '6"x9"', '7"x9"', '7"x10"', '8"x10"'],
    colorNote: 'Popular shades: #1B, #1B10, #1B20, #1B30, #2, #3, #4, #5, #6 — full 64-color chart available.',
    features: [
      'Super soft, lightweight French lace front for breathability',
      'PU back and sides for easy attachment and cleaning',
      'Invisible hairline with natural look at any scene',
      'Hand-tied Remy human hair, 6" length',
      'Multiple size and density options',
    ],
    bestFor: ['Daily wear', 'Easy maintenance', 'Natural front hairline', 'Value-focused buyers'],
    imageCount: 8,
  },
  {
    slug: 'bond',
    code: 'Bond',
    name: 'Bond Fine Mono PU Hair System',
    collection: 'mono',
    tagline: 'Fine mono body with a 3-layer poly edge for full-head bonding',
    summary:
      'Fine mono centre with a scalloped poly front and 3-layer poly sides and back — built for full-head bonding and multi-day wear.',
    description: [
      'Bond features a 4"x5" fine mono body with a 1.5-inch poly-with-gauze scalloped front and poly-coated sides and back formed into three layers. The result is a strong, breathable base that holds its shape.',
      'Hand-tied Remy Indian human hair at 6 inches with 120–130% density. Bond is suited to full-head bonding, daily dabber wear for one to several days; perimeter bonding is not suggested.',
    ],
    baseDesign: '1.5" poly with gauze scalloped front, 4"x5" fine mono body, 3-layer poly sides and back',
    density: '120% / 130%',
    hairLength: '6"',
    hairType: '100% Remy natural Indian human hair',
    hairWave: '30mm wave / straight',
    hairStyle: 'Free style / fashion men\'s haircut',
    knotting: 'Hand-tied',
    lifespan: 'Disposable-program wearers often use 2–4 systems per year',
    sizes: ['8"x10"'],
    colorNote: 'Popular shades: #1, #1B, #1B10, #1B20, #1B30, #1B40, #1B50, #2, #3, #4, #5 — full 64-color chart available.',
    features: [
      'Fine mono body for strength and breathability',
      'Scalloped poly front with gauze for a soft hairline',
      '3-layer poly sides and back for durable full-head bonding',
      'Hand-tied Remy human hair with natural 30mm wave',
      'Recommended for full-head bond and multi-day wear',
    ],
    bestFor: ['Full-head bonding', 'Multi-day wear', 'Long-term durability', 'Active lifestyles'],
    imageCount: 6,
  },
  {
    slug: 'p2-3-8',
    code: 'P2-3-8',
    name: 'P2-3-8 Mono Lace Hair System',
    collection: 'mono',
    tagline: 'Fine mono body with poly perimeter and bleached lace front',
    summary:
      'Fine mono with a 3/4"–1" poly-with-gauze perimeter and a ½" French lace front — natural, durable and easy to wear.',
    description: [
      'P2-3-8 combines a fine mono body with a 3/4"–1" poly-with-gauze perimeter and a ½" French lace front with bleached knots. The mono body is durable, while the lace front creates a natural, exposed hairline.',
      'Indian Remy human hair at 6 inches with 130% density. Grey hair is synthetic except at 65%+ grey blends, where human grey is used.',
    ],
    baseDesign: 'Fine mono with 3/4"–1" poly with gauze perimeter and ½" French lace front',
    density: 'Medium — 130%',
    hairLength: '6"',
    hairType: '100% Remy Indian human hair (human grey at 65%+)',
    hairWave: '30mm wave',
    hairStyle: 'Free style',
    knotting: 'Bleached knots in front',
    lifespan: 'Expected 3–6 months with proper care',
    sizes: ['6"x8"', '6"x9"', '7"x9"', '7"x10"', '8"x10"'],
    colorNote: 'Popular shade: #1B — full 64-color chart available.',
    features: [
      'Fine mono body for durable daily wear',
      '3/4"–1" poly-with-gauze perimeter for secure hold',
      '½" French lace front with bleached knots',
      'Natural 30mm wave and freestyle styling',
      'Medium 130% density',
    ],
    bestFor: ['Durable everyday wear', 'Natural front hairline', 'Wearers who want mono strength'],
    imageCount: 5,
  },
  {
    slug: 'versalite',
    code: 'Versalite',
    name: 'Versalite Lace Front Mono Hair System',
    collection: 'mono',
    tagline: 'Swiss lace front and mono top with skin perimeter',
    summary:
      'A versatile mono system with a lace front, mono top and skin perimeter — practical durability with stylish comfort for everyday wear.',
    description: [
      'Versalite combines a mono top with a lace front and skin perimeter. The mono top ensures a natural appearance, while the lace front enhances breathability and the skin perimeter secures a comfortable fit.',
      'Indian Remy human hair at 6 inches with a slight 30mm wave and medium-light to medium 130% density. Ideal for daily wear, it balances durability with comfortable all-day styling.',
    ],
    baseDesign: 'Mono top with Swiss lace front and skin (PU) perimeter',
    density: 'Medium-light to medium — 130%',
    hairLength: '6"',
    hairType: '100% Remy Indian human hair',
    hairWave: '30mm slight wave',
    hairStyle: 'Free style',
    knotting: 'Hand-tied',
    lifespan: 'Expected 3–6 months with proper care',
    sizes: ['8"x10"'],
    colorNote: 'Popular shades: #1B, #2, #3, #4, #5, #6, #1B10, #1B30, #1B40, #1B50 — full 64-color chart available.',
    features: [
      'Mono top for a natural appearance and reliable durability',
      'Swiss lace front for breathability and a realistic hairline',
      'Skin perimeter for a comfortable, secure fit',
      '130% density with slight 30mm wave',
      'Ideal for everyday wear and easy styling',
    ],
    bestFor: ['Everyday wear', 'Daily durability', 'Comfort-first buyers', 'Natural front hairline'],
    imageCount: 7,
  },
  {
    slug: 'french-lace',
    code: 'French Lace',
    name: 'Full French Lace Hair System',
    collection: 'lace',
    tagline: 'Breathable full French lace base with bleached front knots',
    summary:
      'A premium full French lace system built for natural realism, strong durability and high breathability — made for active, everyday wear.',
    description: [
      'The full French lace base provides high breathability and a soft, lightweight wearing experience. A reinforced stitching structure improves durability and helps maintain a stable fit over time.',
      'At 110% density the system delivers natural fullness with everyday styling versatility, while bleached front knots enhance scalp realism for an undetectable hairline. Indian human hair at 6 inches with a 30mm natural wave.',
    ],
    baseDesign: 'Full French lace',
    density: '110%',
    hairLength: '6"',
    hairType: 'Indian human hair',
    hairWave: '30mm natural wave',
    hairStyle: 'Free hair style',
    knotting: 'Bleached front knots',
    lifespan: 'Expected 3–6 months with proper care',
    sizes: ['8"x10"'],
    colorNote: 'Popular shades: #1, #1B, #2, #3, #4, #5, #6, #7 — full 64-color chart available.',
    features: [
      'Full French lace base for high breathability',
      'Soft and lightweight — comfortable for everyday wear',
      'Reinforced stitching for improved durability',
      'Bleached front knots for a realistic hairline',
      '110% density with natural 30mm wave',
    ],
    bestFor: ['Active everyday wear', 'Hot or humid climates', 'Exposed hairline styles', 'Maximum breathability'],
    imageCount: 6,
  },
  {
    slug: 'swiss-lace',
    code: 'Swiss Lace',
    name: 'Full Swiss Lace Hair System',
    collection: 'lace',
    tagline: 'The most breathable full lace base — ultra-light and soft',
    summary:
      'Full Swiss lace — ultra-light, soft and highly breathable, with 90% density and hand-tied hair for natural movement.',
    description: [
      'The full Swiss lace base is ultra-light, soft and highly breathable, releasing heat and moisture in hot or humid environments. Hand-tied hair moves naturally with realistic texture.',
      'Bleached knots at the front (except #1 and #1C) create a clean exposed hairline. Light-to-medium 90% density keeps the look natural and never bulky; expected lifespan is 3–4 months with proper care.',
    ],
    baseDesign: 'Full Swiss lace — breathable and soft',
    density: '90% (light–medium)',
    hairLength: '6"',
    hairType: 'Indian human hair',
    hairWave: 'Slight wave 30mm',
    hairStyle: 'Free hair style',
    knotting: 'Bleached knots at front (except #1 and #1C)',
    lifespan: 'Expected 3–4 months with proper care',
    sizes: ['8"x10"'],
    colorNote: 'Popular shades: #1, #1B, #2, #3, #4, #5, #6, #7 — full 64-color chart available.',
    features: [
      'Full Swiss lace base — ultra-light, soft and highly breathable',
      'Excellent heat and moisture release in hot or humid climates',
      'Hand-tied hair for natural movement and realistic texture',
      'Bleached knots at the front for a cleaner exposed hairline',
      'Light–medium 90% density — natural, breathable, never bulky',
    ],
    bestFor: ['Hot or humid environments', 'Long-hour wearers', 'Sensitive scalps', 'Maximum airflow'],
    imageCount: 6,
  },
  {
    slug: 'cng0204',
    code: 'CNG0204',
    name: '0.03mm Super Thin Skin Hair System',
    collection: 'skin',
    tagline: 'Ultra-transparent skin base for the most natural look',
    summary:
      'A 0.03mm super thin skin system with a V-loop knotless hairline — virtually invisible on the scalp, ideal for slicked-back styles.',
    description: [
      'CNG0204 uses an ultra-transparent 0.03mm skin base that blends seamlessly with the scalp, making it virtually invisible. It is designed for wearers who demand the most natural look.',
      'V-loop knotless ventilation creates an exposed hairline that looks completely natural, especially with slicked-back hairstyles. Remy human hair at 6 inches; base sizes from 5x7 to 8x10, and custom sizes are available on request.',
    ],
    baseDesign: 'Full super thin skin',
    baseThickness: '0.03mm',
    density: 'Light–medium (approx. 90%)',
    hairLength: '6"',
    hairType: '100% Remy human hair',
    hairWave: '30mm wave',
    hairStyle: 'Free style',
    knotting: 'V-loop knotless',
    lifespan: 'Expected 2–3 months with proper care',
    sizes: ['5"x7"', '6"x8"', '6"x9"', '7"x9"', '7"x10"', '8"x10"', 'Custom size available'],
    colorNote: 'Popular shades: #1, #1B, #2, #3, #4, #5, #6, #7, #17, #18, #20, #22R, #60R, #613 — full 64-color chart available.',
    features: [
      '0.03mm ultra-thin skin base for a virtually invisible hairline',
      'V-loop knotless ventilation for a seamless front transition',
      'Super realistic appearance for slicked-back or exposed styles',
      'Custom base sizes available on request',
      'Remy human hair with natural 30mm wave',
    ],
    bestFor: ['Slicked-back styles', 'Maximum realism', 'Short-term daily wear', 'Wearers with low activity levels'],
    imageCount: 6,
  },
  {
    slug: '0406v',
    code: '0406V',
    name: '0.04–0.06mm Thin Skin V-Loop Hair System',
    collection: 'skin',
    tagline: 'Soft PU thin skin with knotless V-loop, 110% density',
    summary:
      'A 0.04–0.06mm full PU thin skin base with V-loop knotless ventilation — soft, comfortable and natural, designed to last up to 4–6 months.',
    description: [
      'The 0406V base is made of soft PU material, providing comfort and an invisible front hairline. Crafted with premium Remy hair, it gives a natural look and feel for the wearer.',
      'Equipped with a V-loop knotless ventilation for easy styling and customization. Base sizes include 6x8 (15x20cm), 7x9 (18x23cm) and 8x10 (20x25cm); usable life is expected to be 3–6 months with proper care.',
    ],
    baseDesign: 'Full PU thin skin',
    baseThickness: '0.04–0.06mm',
    density: '100% / 110%',
    hairLength: '6"',
    hairType: '100% Remy human hair',
    hairWave: '30mm wave',
    hairStyle: 'Free style',
    knotting: 'V-loop knotless',
    lifespan: '3–6 months',
    sizes: ['5"x7"', '6"x8" (15×20cm)', '6"x9"', '7"x9" (18×23cm)', '7"x10"', '8"x10" (20×25cm)'],
    colorNote: 'Popular shades: #1, #1B, #2, #3, #4, #5, #6, #7, #17, #18, #20, #22R, #60R, #613 — full 64-color chart available.',
    features: [
      'Soft PU thin skin base for comfort and an invisible hairline',
      'Premium Remy hair for a natural look and feel',
      'V-loop knotless ventilation for easy styling',
      'Designed to last up to 4–6 months',
      'Available in multiple sizes with free-style styling',
    ],
    bestFor: ['Everyday realism', 'Slicked-back styles', 'Comfort seekers', 'Beginner-friendly wear'],
    imageCount: 4,
  },
  {
    slug: 'skin-v-0810',
    code: 'Skin V 0810',
    name: '0.08–0.10mm Full Skin V-Loop Hair System',
    collection: 'skin',
    tagline: 'Full skin base, all V-looped, 120% density, cut to any size',
    summary:
      'A 0.08–0.10mm full thin-skin base, all V-looped for a seamless natural transition — durable, realistic and easy to cut to size.',
    description: [
      'Skin V 0810 has a 0.08–0.10mm skin base, all V-looped for a seamless, natural transition. The slightly thicker skin adds durability while retaining an invisible hairline.',
      'Indian human hair at 6 inches with a slight 30mm wave and 120% density. The 8"x10" base can be cut to any size, shaped with a CC contour hairline and styled free-style.',
    ],
    baseDesign: 'Full skin V-loop',
    baseThickness: '0.08–0.10mm',
    density: '120%',
    hairLength: '6"',
    hairType: 'Indian human hair',
    hairWave: 'Slight wave 30mm',
    hairStyle: 'Free hair style',
    knotting: 'All V-looped',
    lifespan: 'Expected 3–6 months with proper care',
    sizes: ['5"x7"', '6"x8"', '6"x9"', '7"x9"', '7"x10"', '8"x10" (cuttable)'],
    colorNote: 'Popular shades: #1, #1B, #2, #3, #4, #5, #6, #7, #17, #18, #20, #22R, #60R, #613 — full 64-color chart available.',
    features: [
      '0.08–0.10mm skin base for added durability',
      'All V-looped for a seamless, natural transition',
      '120% density with natural 30mm wave',
      '8"x10" base can be cut to any size',
      'CC contour hairline for a natural front',
    ],
    bestFor: ['Longer wear life', 'Cut-to-size flexibility', 'Realistic hairline', 'Daily wear'],
    imageCount: 6,
  },
  {
    slug: 'mirage-0406',
    code: 'Mirage 0406',
    name: 'Mirage 0406 Super Thin Skin Hair System',
    collection: 'skin',
    tagline: 'Ultra-thin 0.04–0.06mm skin with V-looped hairline',
    summary:
      'Ultra-thin 0.04–0.06mm full skin base with a V-looped front hairline and single-knotted base — a natural, beginner-friendly choice.',
    description: [
      'Mirage 0406 has an ultra-thin 0.04–0.06mm full skin base — lightweight with minimal foreign-body sensation. 100% medium-light density looks natural and age-appropriate, never bulky.',
      'Zone-optimized ventilation uses a knotless V-loop front hairline for a seamless skin-to-scalp transition, combined with reinforced single-knotted areas for everyday reliability. Expected lifespan is 2–3 months under normal daily wear.',
    ],
    baseDesign: 'Full super thin skin',
    baseThickness: '0.04–0.06mm',
    density: '100% (medium-light)',
    hairLength: '6"',
    hairType: 'Indian human hair',
    hairWave: 'Body wave — 30mm',
    hairStyle: 'Free hair style',
    knotting: 'V-looped hairline, single split knots in base',
    lifespan: '2–3 months under normal daily wear (4–6 pieces/year plan)',
    sizes: ['5"x7"', '6"x8"', '6"x9"', '7"x9"', '7"x10"', '8"x10"'],
    colorNote: 'Popular shades: #1, #1B, #2, #3, #4, #5, #6, #7, #17, #18, #20, #22R, #60R, #613 — full 64-color chart available.',
    features: [
      'Ultra-thin 0.04–0.06mm full skin base — lightweight and comfortable',
      '100% medium-light density — natural, age-appropriate, never bulky',
      'V-looped front hairline for a seamless, realistic transition',
      'Single-knotted base for everyday reliability',
      'Works with most hairstyles and is a great choice for starters',
    ],
    bestFor: ['Visual realism', 'Clean hairlines', 'Slick-back or exposed styles', 'First-time wearers'],
    imageCount: 6,
  },
  {
    slug: 'mirage-0608',
    code: 'Mirage 0608',
    name: 'Mirage 0608 Single-Knotted Thin Skin Hair System',
    collection: 'skin',
    tagline: '0.06–0.08mm thin skin, single-knotted top and back for durability',
    summary:
      'A 0.06–0.08mm single-knotted thin-skin system with a V-looped hairline — invisible realism with added reliability and less shedding.',
    description: [
      'Mirage 0608 has a 0.06–0.08mm skin base — secure yet still lightweight. A V-looped front hairline creates a seamless natural transition, while single-knotted implantation across the top and back improves durability and reduces shedding.',
      'Natural medium 110% density looks realistic, clean and never bulky. It offers a stronger structure than fully V-looped systems, with an expected lifespan of 3–4 months with proper care.',
    ],
    baseDesign: 'Full single-knotted thin skin',
    baseThickness: '0.06–0.08mm',
    density: '110% (medium)',
    hairLength: '6"',
    hairType: 'Indian human hair',
    hairWave: 'Slight wave 30mm',
    hairStyle: 'Free hair style',
    knotting: 'V-looped front hairline, single-knotted top and back',
    lifespan: 'Expected 3–4 months with proper care',
    sizes: ['5"x7"', '6"x8"', '6"x9"', '7"x9"', '7"x10"', '8"x10" (cuttable)'],
    colorNote: 'Popular shades: #1, #1B, #2, #3, #4, #5, #6, #7, #17, #18, #20, #22R, #60R, #613 — full 64-color chart available.',
    features: [
      '0.06–0.08mm thinner skin base — secure yet lightweight',
      'V-looped front hairline for a seamless natural transition',
      'Single-knotted top and back for durability and reduced shedding',
      'Natural medium 110% density — realistic and not bulky',
      'Stronger structure than fully V-looped systems',
    ],
    bestFor: ['Longer wear life', 'Realism with durability', 'Daily wear', 'Wearers who want less shedding'],
    imageCount: 5,
  },
  {
    slug: 'iskin-010-012',
    code: 'iSkin',
    name: 'iSkin 0.10–0.12mm Injection Full Skin Hair System',
    collection: 'skin',
    tagline: 'Durable injection full skin base with scalloped front',
    summary:
      'A durable 0.10–0.12mm injection full-skin base with a scalloped front and 120–130% density — strong, stable and easy to style.',
    description: [
      'iSkin uses a full 0.10–0.12mm skin base that provides strong durability and stable shape retention. The scalloped front design softens the hairline for a more natural transition, and the transparent PU front blends well with skin.',
      'Remy hair at 6 inches with 30mm wave or straight texture. Designed for easy cutting and styling into a broad range of natural hairstyles, with sizes from 5x7 to 8x10.',
    ],
    baseDesign: 'Full injection skin with scalloped front',
    baseThickness: '0.10–0.12mm',
    density: '120%–130%',
    hairLength: '6"',
    hairType: '100% Remy human hair',
    hairWave: '30mm wave / straight',
    hairStyle: 'Free style / fashion men\'s haircut',
    knotting: 'Injection full skin',
    lifespan: 'Expected 4–6 months with proper care',
    sizes: ['5"x7"', '6"x8"', '6"x9"', '7"x9"', '7"x10"', '8"x10"'],
    colorNote: 'Popular shades: #1B, #2, #3, #4, #5, #1B10, #1B20, #1B30, #1B40, #1B50, #1B65, #1B80 — full 64-color chart available.',
    features: [
      'Full 0.10–0.12mm skin base for strong durability and shape retention',
      'Scalloped front design softens the hairline',
      'Transparent PU front blends well with skin',
      '120–130% density for a fuller, defined hairstyle',
      'Easy to cut and style into many natural haircuts',
    ],
    bestFor: ['Long-term daily use', 'Fuller hairstyles', 'Durability seekers', 'Easy styling'],
    imageCount: 5,
  },
];

export function getCollection(key: CollectionKey): Collection {
  const c = COLLECTIONS.find((item) => item.key === key);
  if (!c) throw new Error(`Unknown collection: ${key}`);
  return c;
}

export function getProduct(slug: string): Product | undefined {
  return PRODUCTS.find((p) => p.slug === slug);
}

export function productsByCollection(key: CollectionKey): Product[] {
  return PRODUCTS.filter((p) => p.collection === key);
}

export function productImages(product: Product): string[] {
  return Array.from({ length: product.imageCount }, (_, i) => `/images/products/${product.slug}/${i + 1}.webp`);
}

export { ALL_COLORS_NOTE };

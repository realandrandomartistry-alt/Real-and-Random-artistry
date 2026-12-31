export type ProductCategory = 'cards' | 'bookmarks' | 'sets';
export type FilterCategory = 'all' | ProductCategory;

export type ServiceIcon = 'mail' | 'bookmark' | 'palette' | 'gift' | 'sparkles';

export interface Product {
  id: string;
  name: string;
  category: ProductCategory;
  categoryLabel: string;
  price: number;
  size: string;
  shortDescription: string;
  description: string;
  medium: string;
  paper: string;
  editionNote: string;
  image: string;
  alt: string;
  available?: boolean;
  featured?: boolean;
  sortOrder?: number;
}

export interface GalleryItem {
  id: string;
  productId: string;
  title: string;
  caption: string;
  image: string;
  alt: string;
  tintColor: string;
  accentGlow: string;
  visible?: boolean;
  featured?: boolean;
  sortOrder?: number;
}

export interface ServiceItem {
  id: string;
  icon: ServiceIcon;
  title: string;
  description: string;
  image?: string;
  sortOrder?: number;
}

export interface HomeContent {
  bannerUrl: string;
  bannerAlt: string;
  locationShort: string;
  heroHeading: string;
  heroDescription: string;
  featuredProductId: string;
  productsKicker: string;
  productsHeading: string;
  galleryKicker: string;
  galleryHeading: string;
}

export interface AboutContent {
  kicker: string;
  heading: string;
  description: string;
  image: string;
  imageAlt: string;
}

export interface ContactContent {
  name: string;
  tagline: string;
  locationShort: string;
  address: string;
  serviceArea: string;
  phoneDisplay: string;
  phoneRaw: string;
  phoneShort: string;
  hours: string;
  email: string;
  instagramHandle: string;
  instagramUrl: string;
  contactKicker: string;
  contactHeading: string;
  contactDescription: string;
}

export interface AuditLogEntry {
  id: string;
  action: 'create' | 'update' | 'delete' | 'seed';
  entityType: 'product' | 'gallery' | 'service' | 'home' | 'about' | 'contact' | 'catalog';
  entityId: string;
  summary: string;
  actorUid: string;
  actorEmail: string;
  createdAtMs: number;
}

export interface CartItem {
  productId: string;
  qty: number;
}

export const STUDIO_INFO = {
  name: 'Real and Random',
  tagline: 'a little art, a little wonder.',
  locationShort: 'Home-Based Studio · Jabalpur 482003',
  address: 'H.I.G.-D-19, Jabalpur',
  serviceArea: '482003',
  phoneDisplay: '+91 7999006448',
  phoneRaw: '917999006448',
  phoneShort: '7999006448',
  hours: 'Open 24 hours',
  email: 'realandrandomartistristry@gmail.com',
  instagramHandle: '@realandrandom.artistry',
  instagramUrl: 'https://instagram.com/realandrandom.artistry',
  logoUrl: '/assets/aistudio/IMG-20261230-WA0023_60fb86ac.jpg',
} as const;

export const PRODUCTS: Product[] = [
  {
    id: 'autumn-card',
    name: 'Autumn Card',
    category: 'cards',
    categoryLabel: 'Greeting cards',
    price: 700,
    size: '17.5cm × 25cm',
    shortDescription: 'Evokes the quiet warmth and colours of the autumn season.',
    description:
      'Designed to evoke the autumn aesthetic and remind you of the beauty of the autumn season. Hand-painted on textured ochre paper featuring a warm latte, knit sleeves, autumn leaves, and pumpkins.',
    medium: 'Hand-painted watercolor & ink',
    paper: '300gsm textured cotton card stock',
    editionNote: 'Made to order · Includes matching envelope',
    image: '/images/autumn-card.jpg',
    alt: 'Autumn Card — handmade painted greeting card titled The Quiet Days of Autumn',
  },
  {
    id: 'christmas-living-room-card',
    name: 'Merry Christmas Living Room',
    category: 'cards',
    categoryLabel: 'Greeting cards',
    price: 650,
    size: '15cm × 20cm',
    shortDescription:
      'Warm hand-painted fireside room with tree, wreath, and festive rug.',
    description:
      'Cozy hand-painted holiday card depicting a glowing Christmas tree, fireplace, stockings, red sofa, and hand-lettered Merry Christmas greeting on heavyweight textured paper.',
    medium: 'Watercolor & gold shimmer highlights',
    paper: 'Heavyweight textured art stock',
    editionNote: 'One-of-a-kind hand-painted card',
    image: '/images/christmas-living-room-flatlay.jpg',
    alt: 'Merry Christmas Living Room hand-painted greeting card',
  },
  {
    id: 'new-year-toast-card',
    name: 'Happy New Year Toast Card',
    category: 'cards',
    categoryLabel: 'Greeting cards',
    price: 600,
    size: '15cm × 20cm',
    shortDescription:
      'Vibrant green floral card celebrating fresh beginnings with raised glasses.',
    description:
      'Hand-painted New Year greeting card framed with colorful florals and three raised toast glasses over a fresh botanical green watercolor wash.',
    medium: 'Watercolor, colored pencil & ink',
    paper: '300gsm watercolor card stock',
    editionNote: 'Custom message can be added inside',
    image: '/images/new-year-toast-card.jpg',
    alt: 'Happy New Year Toast hand-painted green floral greeting card',
  },
  {
    id: 'christmas-baubles-card',
    name: 'Christmas Baubles Fold Card',
    category: 'cards',
    categoryLabel: 'Greeting cards',
    price: 680,
    size: '15cm × 20cm',
    shortDescription:
      'Crimson painted inside spread with 3D ribbon ornaments and wishes.',
    description:
      'Double-fold holiday greeting card painted rich crimson inside, complete with hand-cut painted ornaments tied on a satin green ribbon beside handwritten season wishes.',
    medium: 'Acrylic wash, metallic accents & ribbon',
    paper: 'Heavyweight folding card stock',
    editionNote: 'Personalized greeting message available',
    image: '/images/christmas-baubles-inside.jpg',
    alt: 'Christmas Baubles inside card spread with hanging ribbon ornaments',
  },
  {
    id: 'christmas-cards-trio',
    name: 'Festive Christmas Cards Trio',
    category: 'cards',
    categoryLabel: 'Greeting cards',
    price: 950,
    size: 'Set of 3 + Bookmark',
    shortDescription:
      'Golden bells, blush rose, and lavender candle cards with berry bookmark.',
    description:
      'A curated trio of hand-painted holiday cards in warm ochre, rosy coral, and soft lavender—featuring bells, candlelit holly, and handwritten wishes, paired with a green berry bookmark.',
    medium: 'Watercolor washes & handwritten calligraphy',
    paper: 'Textured cotton folding stock',
    editionNote: 'Includes matching holly bookmark',
    image: '/images/christmas-cards-trio.jpg',
    alt: 'Trio of hand-painted Christmas cards with holly berry bookmark',
  },
  {
    id: 'fruit-bookmarks-set',
    name: 'Fruit & Floral Bookmarks Set',
    category: 'bookmarks',
    categoryLabel: 'Bookmarks',
    price: 520,
    size: '5cm × 15cm · Set of 4',
    shortDescription:
      'Watermelon, citrus orange, plaid orchard, and floral quote bookmarks.',
    description:
      'Set of four vibrant hand-painted bookmarks tied with satin ribbons—featuring juicy watermelon, citrus orange slices, green plaid oranges, and a "Good Books, Happy Days" floral piece.',
    medium: 'Watercolor & fine liner ink',
    paper: '300gsm cold-press cotton paper',
    editionNote: 'Finished with orange & red satin ribbons',
    image: '/images/fruit-bookmarks-set.jpg',
    alt: 'Set of four hand-painted fruit and floral bookmarks with satin ribbons',
  },
  {
    id: 'good-vibes-bookmark',
    name: 'Good Vibes Only Bookmark',
    category: 'bookmarks',
    categoryLabel: 'Bookmarks',
    price: 240,
    size: '5cm × 15cm',
    shortDescription:
      'Fresh green botanical bookmark with lavender glass and orange ribbon.',
    description:
      'Hand-painted keepsake bookmark featuring magenta and violet florals, delicate lettering, and a soft lavender glass motif topped with a burnt-orange ribbon.',
    medium: 'Watercolor & hand lettering',
    paper: '300gsm heavyweight art paper',
    editionNote: 'Individual handmade piece',
    image: '/images/good-vibes-bookmark.jpg',
    alt: 'Good Vibes Only hand-painted floral green bookmark with orange ribbon',
  },
  {
    id: 'blueberry-plaid-bookmark',
    name: 'Blueberry Plaid Bookmark',
    category: 'bookmarks',
    categoryLabel: 'Bookmarks',
    price: 220,
    size: '5cm × 15cm',
    shortDescription:
      'Soft sage grid watercolor bookmark dotted with painted blueberries.',
    description:
      'Playful sage-green checked bookmark speckled with hand-painted blueberry clusters and leaves, finished with a sleek black ribbon tie.',
    medium: 'Watercolor & gouache detailing',
    paper: '300gsm rounded-corner paper',
    editionNote: 'Lightly sealed for daily reading',
    image: '/images/blueberry-plaid-bookmark.jpg',
    alt: 'Blueberry Plaid hand-painted green watercolor bookmark with black ribbon',
  },
  {
    id: 'holly-berry-bookmark',
    name: 'Holly & Berry Bookmark',
    category: 'bookmarks',
    categoryLabel: 'Bookmarks',
    price: 220,
    size: '5cm × 15cm',
    shortDescription:
      'Winter green watercolor bookmark painted with red berries and snowflakes.',
    description:
      'Festive forest-green bookmark adorned with tiny crimson berry clusters, white snowflakes, and a warm orange satin ribbon tie.',
    medium: 'Watercolor & opaque white accents',
    paper: '300gsm cold-press art stock',
    editionNote: 'Seasonal small-batch bookmark',
    image: '/images/holly-berry-bookmark.jpg',
    alt: 'Holly and Berry winter watercolor bookmark with orange ribbon',
  },
  {
    id: 'autumn-maple-bookmark',
    name: 'Autumn Maple Leaf Bookmark',
    category: 'bookmarks',
    categoryLabel: 'Bookmarks',
    price: 220,
    size: '5cm × 15cm',
    shortDescription:
      'Warm ochre plaid bookmark decorated with hand-painted fall maple leaves.',
    description:
      'Cozy textured bookmark painted in amber grid checks with falling crimson and golden maple leaves, finished with an orange ribbon.',
    medium: 'Watercolor & textured wash',
    paper: 'Textured handmade cotton paper',
    editionNote: 'Pairs with the Autumn Card',
    image: '/images/autumn-maple-bookmark.jpg',
    alt: 'Autumn Maple Leaf ochre plaid handmade bookmark with orange ribbon',
  },
  {
    id: 'christmas-bauble-set',
    name: 'Christmas Card & Bauble Set',
    category: 'sets',
    categoryLabel: 'Gift sets',
    price: 820,
    size: 'Card + Bookmark',
    shortDescription:
      'Merry Christmas living room card paired with a ribbon bauble ornament.',
    description:
      'Festive gift pairing combining the hand-painted Merry Christmas living room card and a matching die-cut stack of painted ornaments on a dark green satin ribbon.',
    medium: 'Watercolor, metallic paint & satin ribbon',
    paper: 'Heavyweight art card stock',
    editionNote: 'Gift-ready seasonal pairing',
    image: '/images/christmas-bauble-bookmark-set.jpg',
    alt: 'Christmas living room greeting card paired with bauble ornament bookmark',
  },
  {
    id: 'new-year-gift-set',
    name: 'New Year Celebration Gift Set',
    category: 'sets',
    categoryLabel: 'Gift sets',
    price: 780,
    size: 'Card + Bookmark',
    shortDescription:
      'Happy New Year toast card paired with the Good Vibes Only bookmark.',
    description:
      'A joyful green-and-floral New Year gift duo featuring the hand-painted Toast greeting card alongside the matching Good Vibes Only ribbon bookmark.',
    medium: 'Watercolor, ink & ribbon',
    paper: '300gsm watercolor stock',
    editionNote: 'Order via WhatsApp with custom note',
    image: '/images/new-year-gift-set.jpg',
    alt: 'New Year greeting card and Good Vibes Only bookmark gift set',
  },
  {
    id: 'fireplace-christmas-set',
    name: 'Cozy Fireplace Card & Bookmark',
    category: 'sets',
    categoryLabel: 'Gift sets',
    price: 850,
    size: 'Card + Bookmark',
    shortDescription:
      'Peeking doorway Christmas fireplace card paired with berry bookmark.',
    description:
      'Warm storytelling Christmas card illustrating a decorated living room through an open wooden doorway, paired with the hand-painted Holly & Berry ribbon bookmark.',
    medium: 'Watercolor & fine ink detail',
    paper: 'Heavyweight textured stock',
    editionNote: 'Includes orange-ribbon berry bookmark',
    image: '/images/fireplace-christmas-set.jpg',
    alt: 'Cozy fireplace doorway Christmas card paired with green berry bookmark',
  },
];

export const PRODUCT_MAP: Record<string, Product> = Object.fromEntries(
  PRODUCTS.map((p) => [p.id, p])
);

// All 15 authentic photos extracted from the studio PDF for the swipeable 3D Gradient Carousel
export const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: 'gal-autumn',
    productId: 'autumn-card',
    title: 'Autumn Card',
    caption: 'The Quiet Days of Autumn · 17.5 × 25cm',
    image: '/images/autumn-card.jpg',
    alt: 'The Quiet Days of Autumn handmade greeting card',
    tintColor: '#EFE6DA',
    accentGlow: 'rgba(194, 125, 56, 0.28)',
  },
  {
    id: 'gal-christmas-set',
    productId: 'christmas-bauble-set',
    title: 'Christmas Card & Bauble Set',
    caption: 'Living Room Card + Ribbon Ornament',
    image: '/images/christmas-bauble-bookmark-set.jpg',
    alt: 'Merry Christmas card with hand-painted bauble ornament bookmark',
    tintColor: '#F0E4DC',
    accentGlow: 'rgba(176, 78, 56, 0.26)',
  },
  {
    id: 'gal-fruit-bookmarks',
    productId: 'fruit-bookmarks-set',
    title: 'Fruit & Floral Bookmarks',
    caption: 'Set of 4 Hand-Painted Bookmarks',
    image: '/images/fruit-bookmarks-set.jpg',
    alt: 'Four hand-painted bookmarks held outdoors with satin ribbons',
    tintColor: '#E7EFE3',
    accentGlow: 'rgba(116, 152, 86, 0.26)',
  },
  {
    id: 'gal-new-year-set',
    productId: 'new-year-gift-set',
    title: 'New Year Gift Set',
    caption: 'Toast Card + Good Vibes Bookmark',
    image: '/images/new-year-gift-set.jpg',
    alt: 'Happy New Year card paired with Good Vibes Only bookmark',
    tintColor: '#E6EFE0',
    accentGlow: 'rgba(112, 162, 82, 0.26)',
  },
  {
    id: 'gal-blueberry',
    productId: 'blueberry-plaid-bookmark',
    title: 'Blueberry Plaid Bookmark',
    caption: 'Watercolor Grid · Black Ribbon',
    image: '/images/blueberry-plaid-bookmark.jpg',
    alt: 'Blueberry Plaid green watercolor bookmark',
    tintColor: '#E2EBE7',
    accentGlow: 'rgba(72, 118, 138, 0.25)',
  },
  {
    id: 'gal-fireplace',
    productId: 'fireplace-christmas-set',
    title: 'Cozy Fireplace Set',
    caption: 'Doorway Card + Holly Bookmark',
    image: '/images/fireplace-christmas-set.jpg',
    alt: 'Cozy Christmas doorway fireplace card and berry bookmark',
    tintColor: '#EDE5DC',
    accentGlow: 'rgba(146, 98, 58, 0.26)',
  },
  {
    id: 'gal-autumn-maple',
    productId: 'autumn-maple-bookmark',
    title: 'Autumn Maple Bookmark',
    caption: 'Ochre Plaid · Textured Paper',
    image: '/images/autumn-maple-bookmark.jpg',
    alt: 'Autumn maple leaf plaid bookmark with orange ribbon',
    tintColor: '#F1E7D5',
    accentGlow: 'rgba(204, 132, 54, 0.28)',
  },
  {
    id: 'gal-baubles-inside',
    productId: 'christmas-baubles-card',
    title: 'Christmas Baubles Inside',
    caption: 'Crimson Spread · 3D Ribbon Ornaments',
    image: '/images/christmas-baubles-inside.jpg',
    alt: 'Inside view of crimson Christmas baubles greeting card',
    tintColor: '#F2E0DE',
    accentGlow: 'rgba(186, 56, 52, 0.25)',
  },
  {
    id: 'gal-new-year-card',
    productId: 'new-year-toast-card',
    title: 'Happy New Year Card',
    caption: 'Floral Toast · 15 × 20cm',
    image: '/images/new-year-toast-card.jpg',
    alt: 'Happy New Year Toast hand-painted green floral card',
    tintColor: '#E5EFE0',
    accentGlow: 'rgba(128, 168, 80, 0.25)',
  },
  {
    id: 'gal-christmas-trio',
    productId: 'christmas-cards-trio',
    title: 'Festive Cards Trio',
    caption: 'Ochre, Blush & Lavender Set',
    image: '/images/christmas-cards-trio.jpg',
    alt: 'Three hand-painted Christmas cards with holly bookmark',
    tintColor: '#EAE4EC',
    accentGlow: 'rgba(142, 108, 152, 0.24)',
  },
  {
    id: 'gal-good-vibes',
    productId: 'good-vibes-bookmark',
    title: 'Good Vibes Only',
    caption: 'Green Floral Bookmark · 5 × 15cm',
    image: '/images/good-vibes-bookmark.jpg',
    alt: 'Good Vibes Only hand-painted floral bookmark',
    tintColor: '#E5EEE0',
    accentGlow: 'rgba(116, 154, 78, 0.26)',
  },
  {
    id: 'gal-holly-berry',
    productId: 'holly-berry-bookmark',
    title: 'Holly & Berry Bookmark',
    caption: 'Winter Green · Orange Ribbon',
    image: '/images/holly-berry-bookmark.jpg',
    alt: 'Holly and berry painted bookmark with orange ribbon',
    tintColor: '#E1EAE2',
    accentGlow: 'rgba(72, 122, 82, 0.26)',
  },
  {
    id: 'gal-christmas-flatlay',
    productId: 'christmas-living-room-card',
    title: 'Merry Christmas Card',
    caption: 'Studio Flat-Lay · 15 × 20cm',
    image: '/images/christmas-living-room-flatlay.jpg',
    alt: 'Flat-lay view of Merry Christmas living room card',
    tintColor: '#EFE4D8',
    accentGlow: 'rgba(182, 104, 58, 0.26)',
  },
  {
    id: 'gal-christmas-handheld',
    productId: 'christmas-living-room-card',
    title: 'Merry Christmas (Close-Up)',
    caption: 'Hand-Painted Details & Shimmer',
    image: '/images/christmas-living-room-card.jpg',
    alt: 'Handheld close-up of Merry Christmas living room card',
    tintColor: '#EFE5DB',
    accentGlow: 'rgba(176, 86, 56, 0.24)',
  },
  {
    id: 'gal-good-vibes-detail',
    productId: 'good-vibes-bookmark',
    title: 'Good Vibes (Ribbon Detail)',
    caption: 'Hand-Lettered Quote & Ribbon Tie',
    image: '/images/good-vibes-bookmark-detail.jpg',
    alt: 'Detail view of Good Vibes Only bookmark showing orange satin ribbon',
    tintColor: '#E4EDE0',
    accentGlow: 'rgba(108, 146, 84, 0.25)',
  },
];

export const FILTER_TABS: { id: FilterCategory; label: string }[] = [
  { id: 'all', label: 'All Works' },
  { id: 'cards', label: 'Greeting Cards' },
  { id: 'bookmarks', label: 'Bookmarks' },
  { id: 'sets', label: 'Gift Sets' },
];

export const SERVICES: ServiceItem[] = [
  {
    id: 'handmade-cards',
    icon: 'mail',
    title: 'Handmade Cards',
    description:
      'Custom-sized greeting cards with personalized notes and seasonal watercolor themes.',
    image: '',
    sortOrder: 0,
  },
  {
    id: 'artisan-bookmarks',
    icon: 'bookmark',
    title: 'Artisan Bookmarks',
    description:
      'Thick textured paper bookmarks painted with botanicals, quotes, and keepsake tassels.',
    image: '',
    sortOrder: 1,
  },
  {
    id: 'original-paintings',
    icon: 'palette',
    title: 'Original Paintings',
    description:
      'Small-batch landscapes and bespoke commissions ready to frame for your space.',
    image: '',
    sortOrder: 2,
  },
];

export const DEFAULT_HOME_CONTENT: HomeContent = {
  bannerUrl: STUDIO_INFO.logoUrl,
  bannerAlt: 'Real and Random — a little art, a little wonder.',
  locationShort: STUDIO_INFO.locationShort,
  heroHeading: 'Thoughtfully crafted cards, bookmarks & paintings.',
  heroDescription:
    'We are a home-based creative business specializing in handmade greeting cards, bookmarks, and paintings. Each piece is painted and assembled by hand to bring a personal touch to every occasion.',
  featuredProductId: 'autumn-card',
  productsKicker: 'Handmade Catalog',
  productsHeading: 'Original Works for Sale',
  galleryKicker: 'Studio Gallery',
  galleryHeading: 'Recent Pieces from the Desk',
};

export const DEFAULT_ABOUT_CONTENT: AboutContent = {
  kicker: 'About Us',
  heading: 'A quiet studio in Jabalpur, crafted by hand.',
  description:
    'Real and Random began with a simple love for paper, pigments, and personal keepsakes. From our home studio at H.I.G.-D-19, we create one-of-a-kind greeting cards, bookmarks, and paintings meant to be held, gifted, and treasured.',
  image: '',
  imageAlt: 'Real and Random handmade studio',
};

export const DEFAULT_CONTACT_CONTENT: ContactContent = {
  name: STUDIO_INFO.name,
  tagline: STUDIO_INFO.tagline,
  locationShort: STUDIO_INFO.locationShort,
  address: STUDIO_INFO.address,
  serviceArea: STUDIO_INFO.serviceArea,
  phoneDisplay: STUDIO_INFO.phoneDisplay,
  phoneRaw: STUDIO_INFO.phoneRaw,
  phoneShort: STUDIO_INFO.phoneShort,
  hours: STUDIO_INFO.hours,
  email: STUDIO_INFO.email,
  instagramHandle: STUDIO_INFO.instagramHandle,
  instagramUrl: STUDIO_INFO.instagramUrl,
  contactKicker: 'Contact & Orders',
  contactHeading: 'Commission a piece or order directly.',
  contactDescription:
    'Have a special occasion in mind? Reach out on WhatsApp for custom greeting cards, bulk bookmarks, or original paintings. We are open 24 hours for online enquiries.',
};

export function formatINR(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}`;
}

export function buildWhatsAppUrl(
  message: string,
  phoneRaw: string = STUDIO_INFO.phoneRaw
): string {
  const digitsOnly = phoneRaw.replace(/\D/g, '') || STUDIO_INFO.phoneRaw;
  return `https://wa.me/${digitsOnly}?text=${encodeURIComponent(message)}`;
}

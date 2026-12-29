export type ProductCategory = 'cards' | 'bookmarks' | 'paintings';
export type FilterCategory = 'all' | ProductCategory;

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
  logoUrl:
    'https://lh3.googleusercontent.com/aida/ALJJyrCp4z2myjdlM-OYasMcBO_Z6oQOB299-Y3heU75BZjT0gFi_wJbjmuTNSIbeMjCTbkhPOxg-bJKhoumhRGbvGhjjksXKZFMYOZJrp9La0iXggm43jaMTiEq5A3amGTp8AdNl4bmeLD_XzVXRBlRqGwgFmYSn0OhnJx_R1xtWzMt3NTYofJw9dteN1QOibvoPzPZTTQt2PquxksEFcjLs1BhMzyIqQQ6tU44A_dTEXYqUAHyWil1dKJJfymLsUKm',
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
      'Designed to evoke the autumn aesthetic and remind you of the beauty of the autumn season. Each card is hand-painted and assembled individually, making it a warm keepsake for thoughtful notes and seasonal gifting.',
    medium: 'Hand-painted watercolor & ink',
    paper: '300gsm textured cotton card stock',
    editionNote: 'Made to order · Includes matching envelope',
    image:
      'https://lh3.googleusercontent.com/aida/ALJJyrDegUrrde0Erc0p333QEyBIUIzLk934E_drufD8E7Zq7naaLIigoMTqWVwZpbSF2FmOuuVZHYCclgUZq2CoEpVbapzUNGYDkM4x4S7DLbvHgpQRQ_G0fb9-ONwe8IbvS740hZUbbSXDN6oG92w7c57dXhG-vF8B9haIaPdbUxZBXEnuJN24ffcfbm7LbrdCTnCTLrWm5WRiywKyD5ryk6qviwy39O5cbRg5irpm-sqvd69rq3Y',
    alt: 'Autumn Card — handmade painted greeting card titled The Quiet Days of Autumn',
  },
  {
    id: 'botanical-card',
    name: 'Botanical Fold Card',
    category: 'cards',
    categoryLabel: 'Greeting cards',
    price: 550,
    size: '15cm × 20cm',
    shortDescription:
      'Hand-painted terracotta and slate floral fold on textured cotton paper.',
    description:
      'Hand-painted terracotta and slate floral fold on textured cotton paper. Ideal for birthdays, thank-you notes, or quiet celebrations that deserve a personal touch.',
    medium: 'Watercolor & fine brush detailing',
    paper: 'Textured cotton folding stock',
    editionNote: 'One-of-a-kind hand-painted variations',
    image:
      'https://lh3.googleusercontent.com/aida/ALJJyrDbINt2GQBt75mD-B1FVEUG10K9zhQpOycivvDJeQsXsJuYWfcntkiNrwsKnJ0qkuqwp1UbkGLzfvJzf6CPntd8UJufpq92d2ZK6SfcGNbqB2H4cqvZ80835Fr3xMkObU-bA1TqVangQ-VCkmSG9sZNkiK1P4dpW_wcoAME0Rf55fp2m10SjD92e2RjRJ3zAZ_D55e2hUVIpSlpJGyEVkuDg9zrOxX8H5kB02suGkFepX8vV6XR-kEbmQpxKJPkyQ',
    alt: 'Botanical Fold Greeting Card with hand-painted floral motif',
  },
  {
    id: 'wildflower-bookmark',
    name: 'Wildflower Bookmark',
    category: 'bookmarks',
    categoryLabel: 'Bookmarks',
    price: 280,
    size: '5cm × 15cm',
    shortDescription:
      'Heavyweight 300gsm watercolor bookmark painted with delicate sage leaves.',
    description:
      'Heavyweight 300gsm watercolor bookmark painted with delicate sage leaves. Sealed lightly against gentle everyday handling so it stays crisp between the pages of your favourite books.',
    medium: 'Botanical watercolor',
    paper: '300gsm heavyweight cold-press paper',
    editionNote: 'Small-batch hand-cut piece',
    image:
      'https://lh3.googleusercontent.com/aida/ALJJyrDpC09l6xHpKI95RSgB1gPqWtJCTMD6Yqtp-hUXqm_RHGiSbRDPP4shjR3rAOm4zbqlnjH6gzyfyPmhdk2JIUyFOUYOUwlfFn_XJhs1nmPRlY6a4QRGZrsTXkd3IDkHi8FwCcw0T1SNXpMzeZxNvDgcQj8JiG5X2rlwoqxjS9-s3ZF_UwpSAXwT8AxgQ8IvpqMmHu0bWzkLUduCDUcxDHq8NMdrqmj-N_nCT2gRCg61rcxiz_ASmcQmNugpy0A',
    alt: 'Wildflower Pressed Bookmark painted with delicate sage leaves',
  },
  {
    id: 'misty-hills',
    name: 'Misty Hills Study',
    category: 'paintings',
    categoryLabel: 'Paintings',
    price: 1850,
    size: '21cm × 29.7cm',
    shortDescription:
      'Original gouache and watercolor landscape signed on cold-press cotton paper.',
    description:
      'Original gouache and watercolor landscape signed on cold-press cotton paper. A quiet atmospheric study sized for standard A4 framing in reading corners, desks, or gallery walls.',
    medium: 'Gouache & watercolor original',
    paper: 'Cold-press cotton paper (A4)',
    editionNote: 'Single signed original · Ships flat-packed',
    image:
      'https://lh3.googleusercontent.com/aida/ALJJyrAqN3nE_uyoUdxCT008Md9C9VEJFBS9qsMWgnFLdCBb95LNT6HoqPyzOzS0P4ADQSYAbGyUNpIwD71XKaGEzADWmJkryX0Zvk4uKooy4vSzfvC8gsiimcvJbDzBz2Sk0ijkkwlpb_1V0Qr6G8SPNSesRlJf1GqKCbCCA25HdLI_FGCd2VpuoeJUf3sVr7D4JdhWMz-ECPM4INJYPsoOIyZnLIJ9-pqWX7YChZtvjkdq_UrDOwJLwcHI7EI',
    alt: 'Misty Hills Study original gouache and watercolor landscape painting',
  },
];

export const PRODUCT_MAP: Record<string, Product> = Object.fromEntries(
  PRODUCTS.map((p) => [p.id, p])
);

export const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: 'gal-autumn',
    productId: 'autumn-card',
    title: 'Autumn Card',
    caption: 'Autumn Card · 17.5 × 25cm',
    image: PRODUCT_MAP['autumn-card'].image,
    alt: 'The Quiet Days of Autumn card',
    tintColor: '#EFE6DA',
    accentGlow: 'rgba(194, 125, 56, 0.24)',
  },
  {
    id: 'gal-wildflower',
    productId: 'wildflower-bookmark',
    title: 'Wildflower Bookmark',
    caption: 'Wildflower Bookmark · 5 × 15cm',
    image: PRODUCT_MAP['wildflower-bookmark'].image,
    alt: 'Wildflower watercolor bookmark',
    tintColor: '#E4ECE6',
    accentGlow: 'rgba(74, 122, 95, 0.22)',
  },
  {
    id: 'gal-misty',
    productId: 'misty-hills',
    title: 'Misty Hills Study',
    caption: 'Misty Hills Study · 21 × 29.7cm',
    image: PRODUCT_MAP['misty-hills'].image,
    alt: 'Misty Hills gouache painting',
    tintColor: '#DFE7EA',
    accentGlow: 'rgba(16, 61, 70, 0.22)',
  },
  {
    id: 'gal-botanical',
    productId: 'botanical-card',
    title: 'Botanical Fold Card',
    caption: 'Botanical Fold Card · 15 × 20cm',
    image: PRODUCT_MAP['botanical-card'].image,
    alt: 'Botanical Fold Card',
    tintColor: '#EFE4DE',
    accentGlow: 'rgba(160, 92, 68, 0.22)',
  },
];

export const FILTER_TABS: { id: FilterCategory; label: string }[] = [
  { id: 'all', label: 'All Works' },
  { id: 'cards', label: 'Greeting Cards' },
  { id: 'bookmarks', label: 'Bookmarks' },
  { id: 'paintings', label: 'Paintings' },
];

export const SERVICES = [
  {
    id: 'handmade-cards',
    icon: 'mail' as const,
    title: 'Handmade Cards',
    description:
      'Custom-sized greeting cards with personalized notes and seasonal watercolor themes.',
  },
  {
    id: 'artisan-bookmarks',
    icon: 'bookmark' as const,
    title: 'Artisan Bookmarks',
    description:
      'Thick textured paper bookmarks painted with botanicals, quotes, and keepsake tassels.',
  },
  {
    id: 'original-paintings',
    icon: 'palette' as const,
    title: 'Original Paintings',
    description:
      'Small-batch landscapes and bespoke commissions ready to frame for your space.',
  },
];

export function formatINR(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}`;
}

export function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/${STUDIO_INFO.phoneRaw}?text=${encodeURIComponent(message)}`;
}

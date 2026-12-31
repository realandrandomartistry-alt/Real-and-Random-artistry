import { CartItem, PRODUCT_MAP, Product, buildWhatsAppUrl } from './catalog';

export interface QuickChatCategory {
  id: string;
  label: string;
  questions: { id: string; text: string }[];
}

export const QUICK_CHAT_CATEGORIES: QuickChatCategory[] = [
  {
    id: 'product-enquiry',
    label: 'Product Enquiry',
    questions: [
      { id: 'available', text: 'Is this product currently available?' },
      { id: 'details', text: 'Can you share more details about this product?' },
      { id: 'photos', text: 'Can you share more photos of this product?' },
      { id: 'price', text: 'What is the exact price of this product?' },
    ],
  },
  {
    id: 'customization',
    label: 'Customization',
    questions: [
      { id: 'customize', text: 'Can I customize this product?' },
      { id: 'color-design', text: 'Can I request a different colour or design?' },
      {
        id: 'requirements',
        text: 'Can you make this product according to my requirements?',
      },
    ],
  },
  {
    id: 'delivery',
    label: 'Delivery',
    questions: [
      { id: 'delivery-charges', text: 'What are the delivery charges?' },
      { id: 'delivery-time', text: 'How long will delivery take?' },
      { id: 'delivery-location', text: 'Do you deliver to my location?' },
    ],
  },
  {
    id: 'other',
    label: 'Other Enquiries',
    questions: [
      { id: 'gift-packaging', text: 'Do you offer gift packaging?' },
      { id: 'bulk-discount', text: 'Do you offer discounts on bulk orders?' },
      { id: 'return-policy', text: 'What is your return and exchange policy?' },
      { id: 'talk-seller', text: 'Can I talk directly with the seller?' },
    ],
  },
];

export const ALL_QUICK_CHAT_QUESTIONS = QUICK_CHAT_CATEGORIES.flatMap(
  (category) => category.questions
);

export type QuickChatContext =
  | { kind: 'cart'; items: CartItem[] }
  | { kind: 'product'; product: Product }
  | { kind: 'general' };

export function getQuickChatContextLabel(
  context: QuickChatContext,
  productMap: Record<string, Product> = PRODUCT_MAP
): string | null {
  if (context.kind === 'product') {
    return `${context.product.name} (${context.product.size})`;
  }
  if (context.kind === 'cart') {
    const resolved = context.items
      .map((item) => {
        const product = productMap[item.productId];
        return product ? `${product.name} (×${item.qty})` : null;
      })
      .filter((label): label is string => label !== null);
    if (resolved.length === 0) return null;
    return resolved.join(', ');
  }
  return null;
}

export function buildQuickChatMessage(
  context: QuickChatContext,
  selectedQuestionIds: string[],
  customQuestion: string,
  options?: { productMap?: Record<string, Product>; studioName?: string }
): string {
  const productMap = options?.productMap ?? PRODUCT_MAP;
  const studioName = options?.studioName ?? 'Real and Random';
  const questionMap = new Map(
    ALL_QUICK_CHAT_QUESTIONS.map((q) => [q.id, q.text])
  );
  const selectedTexts = selectedQuestionIds
    .map((id) => questionMap.get(id))
    .filter((text): text is string => Boolean(text));

  const trimmedCustom = customQuestion.trim();
  if (trimmedCustom) {
    selectedTexts.push(trimmedCustom);
  }

  const lines: string[] = [
    `Hello! I am interested in products from ${studioName}.`,
  ];

  if (context.kind === 'product') {
    lines.push(
      '',
      `Regarding: ${context.product.name} (${context.product.size}, ${context.product.medium})`
    );
  } else if (context.kind === 'cart') {
    const cartSummary = context.items
      .map((item) => {
        const product = productMap[item.productId];
        return product ? `- ${product.name} (Qty: ${item.qty})` : null;
      })
      .filter((line): line is string => line !== null);

    if (cartSummary.length > 0) {
      lines.push('', 'Items in my cart:', ...cartSummary);
    }
  }

  lines.push('', 'I have a few questions:');
  for (const question of selectedTexts) {
    lines.push(`• ${question}`);
  }

  lines.push('', 'Please help me with these questions.', 'Thank you!');
  return lines.join('\n');
}

export function buildQuickChatWhatsAppUrl(
  context: QuickChatContext,
  selectedQuestionIds: string[],
  customQuestion: string,
  options?: {
    productMap?: Record<string, Product>;
    studioName?: string;
    phoneRaw?: string;
  }
): string {
  return buildWhatsAppUrl(
    buildQuickChatMessage(context, selectedQuestionIds, customQuestion, options),
    options?.phoneRaw
  );
}

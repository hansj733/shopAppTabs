const NON_FOOD_HINTS = ['휴지', '세제', '유연제', '치약', '샴푸', '칫솔'];

export function buildEmbeddingQuery(item: string): string {
  if (NON_FOOD_HINTS.some((h) => item.includes(h))) {
    return `${item} 마트에서 구매하는 생활용품`;
  }

  return `${item} 식재료, 마트에서 구매하는 음식`;
}

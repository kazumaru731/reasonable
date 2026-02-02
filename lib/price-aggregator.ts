import type { Product, PriceInfo } from '@/types';
import { searchRakutenByJan } from './rakuten-api';
import { searchFlyersByProduct } from './flyer-scraper';
import { getFromCache, setToCache, generateCacheKey } from './cache';

/**
 * 価格情報を集約する
 */
export async function aggregatePrices(
  barcode: string,
  productName?: string
): Promise<Product | null> {
  // キャッシュチェック
  const cacheKey = generateCacheKey('product', barcode);
  const cached = getFromCache<Product>(cacheKey);

  if (cached) {
    console.log(`Product cache hit for: ${barcode}`);
    return cached;
  }

  try {
    const allPrices: PriceInfo[] = [];

    // 1. 楽天APIから価格を取得
    console.log(`Fetching prices from Rakuten for barcode: ${barcode}`);
    const rakutenPrices = await searchRakutenByJan(barcode);
    allPrices.push(...rakutenPrices);

    // 2. 商品名が分かっていればチラシ情報も取得
    if (productName) {
      console.log(`Fetching flyer prices for: ${productName}`);
      const flyerPrices = await searchFlyersByProduct(productName);
      allPrices.push(...flyerPrices);
    }

    // 3. その他のソース（将来的に追加）
    // - Yahoo!ショッピング
    // - Amazon
    // - ネットスーパー
    // - ユーザー投稿価格

    if (allPrices.length === 0) {
      console.log(`No prices found for barcode: ${barcode}`);
      return null;
    }

    // 価格を安い順にソート
    allPrices.sort((a, b) => {
      // 送料を考慮した価格で比較
      const totalA = a.price + (a.shippingCost || 0);
      const totalB = b.price + (b.shippingCost || 0);
      return totalA - totalB;
    });

    // 商品情報を作成
    const product: Product = {
      barcode: barcode,
      name: productName || rakutenPrices[0]?.storeName || '商品名不明',
      prices: allPrices,
      imageUrl: undefined, // 楽天APIから取得可能（必要に応じて実装）
    };

    // キャッシュに保存（30分）
    setToCache(cacheKey, product, 1800);

    console.log(`Aggregated ${allPrices.length} prices for: ${barcode}`);
    return product;
  } catch (error) {
    console.error('Price aggregation error:', error);
    return null;
  }
}

/**
 * 価格統計を計算
 */
export function calculatePriceStats(prices: PriceInfo[]) {
  if (prices.length === 0) {
    return null;
  }

  const priceValues = prices.map(p => p.price + (p.shippingCost || 0));

  const min = Math.min(...priceValues);
  const max = Math.max(...priceValues);
  const avg = priceValues.reduce((sum, price) => sum + price, 0) / priceValues.length;
  const median = calculateMedian(priceValues);

  return {
    min,
    max,
    average: Math.round(avg),
    median,
    count: prices.length,
  };
}

/**
 * 中央値を計算
 */
function calculateMedian(values: number[]): number {
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);

  if (sorted.length % 2 === 0) {
    return Math.round((sorted[mid - 1] + sorted[mid]) / 2);
  } else {
    return sorted[mid];
  }
}

/**
 * 価格差のパーセンテージを計算
 */
export function calculatePriceDifference(price1: number, price2: number): number {
  const diff = ((price1 - price2) / price2) * 100;
  return Math.round(diff * 10) / 10; // 小数点1桁
}

/**
 * お得度を計算（最安値からの差）
 */
export function calculateSavings(currentPrice: number, lowestPrice: number): number {
  return currentPrice - lowestPrice;
}

/**
 * ソース別に価格をグループ化
 */
export function groupPricesBySource(prices: PriceInfo[]): Record<string, PriceInfo[]> {
  return prices.reduce((acc, price) => {
    if (!acc[price.source]) {
      acc[price.source] = [];
    }
    acc[price.source].push(price);
    return acc;
  }, {} as Record<string, PriceInfo[]>);
}

/**
 * 価格履歴を記録（将来の実装用）
 */
export function recordPriceHistory(barcode: string, price: PriceInfo): void {
  // データベースに価格履歴を保存
  // 実装が必要
  console.log(`Recording price history for ${barcode}: ¥${price.price}`);
}

/**
 * 価格トレンドを分析（将来の実装用）
 */
export function analyzePriceTrend(barcode: string): {
  trend: 'up' | 'down' | 'stable';
  percentage: number;
} | null {
  // 過去の価格データから傾向を分析
  // 実装が必要
  console.log(`Analyzing price trend for ${barcode}`);
  return null;
}

import axios from 'axios';
import * as cheerio from 'cheerio';
import type { FlyerInfo, PriceInfo } from '@/types';
import { rateLimiter } from './rate-limiter';
import { getFromCache, setToCache, generateCacheKey } from './cache';

/**
 * チラシ情報取得機能
 *
 * ⚠️ 重要:
 * - Shufoo!、トクバイなどのチラシサイトには利用規約があります
 * - 商用利用の場合は公式APIの使用を検討してください
 * - このコードはデモ目的です
 */

/**
 * トクバイ（tokubai.co.jp）のチラシ情報を取得
 * 注意: 実際の使用には利用規約の確認が必要です
 */
export async function getTokubaiFlyers(location: string = '東京'): Promise<FlyerInfo[]> {
  const cacheKey = generateCacheKey('tokubai', location);
  const cached = getFromCache<FlyerInfo[]>(cacheKey);

  if (cached) {
    console.log(`Tokubai cache hit for: ${location}`);
    return cached;
  }

  console.log('Tokubai flyer scraping - Demo mode (not implemented)');

  // デモデータ（実際の実装では削除してください）
  const demoFlyers: FlyerInfo[] = [
    {
      storeName: 'スーパー A',
      productName: 'コカ・コーラ 500ml',
      price: 98,
      validFrom: new Date().toISOString(),
      validUntil: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    },
    {
      storeName: 'スーパー B',
      productName: '牛乳 1L',
      price: 168,
      validFrom: new Date().toISOString(),
      validUntil: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
    },
  ];

  // キャッシュに保存（12時間）
  setToCache(cacheKey, demoFlyers, 43200);

  return demoFlyers;
}

/**
 * チラシ情報から価格情報を抽出
 */
export function convertFlyerToPriceInfo(flyer: FlyerInfo): PriceInfo {
  return {
    source: 'flyer',
    price: flyer.price,
    storeName: flyer.storeName,
    date: flyer.validFrom,
    availability: true,
  };
}

/**
 * 商品名でチラシを検索
 */
export async function searchFlyersByProduct(
  productName: string,
  location?: string
): Promise<PriceInfo[]> {
  try {
    const flyers = await getTokubaiFlyers(location);

    // 商品名で部分一致検索
    const matchedFlyers = flyers.filter(flyer =>
      flyer.productName.toLowerCase().includes(productName.toLowerCase()) ||
      productName.toLowerCase().includes(flyer.productName.toLowerCase())
    );

    // PriceInfo形式に変換
    return matchedFlyers.map(convertFlyerToPriceInfo);
  } catch (error) {
    console.error('Flyer search error:', error);
    return [];
  }
}

/**
 * 店舗別のチラシ情報を取得
 */
export async function getFlyersByStore(storeName: string): Promise<FlyerInfo[]> {
  const cacheKey = generateCacheKey('flyer', 'store', storeName);
  const cached = getFromCache<FlyerInfo[]>(cacheKey);

  if (cached) {
    console.log(`Flyer cache hit for store: ${storeName}`);
    return cached;
  }

  // 実装例（デモ）
  console.log(`Getting flyers for store: ${storeName} (Demo mode)`);

  const demoFlyers: FlyerInfo[] = [];

  setToCache(cacheKey, demoFlyers, 43200);
  return demoFlyers;
}

/**
 * 近くの店舗のチラシを取得
 * （位置情報APIを使用する想定）
 */
export async function getNearbyFlyers(
  latitude: number,
  longitude: number,
  radiusKm: number = 5
): Promise<FlyerInfo[]> {
  console.log(`Getting flyers near: ${latitude}, ${longitude} within ${radiusKm}km (Demo mode)`);

  // 実際の実装では位置情報を使って近くの店舗を検索
  return [];
}

/**
 * チラシ画像からOCRでテキストを抽出
 * （Google Cloud Vision API などを使用する想定）
 */
export async function extractTextFromFlyerImage(imageUrl: string): Promise<string> {
  console.log(`Extracting text from flyer image: ${imageUrl} (Not implemented)`);

  // OCR実装が必要
  // Google Cloud Vision API、Tesseract.js などを使用

  return '';
}

/**
 * 抽出したテキストから商品情報をパース
 */
export function parseFlyerText(text: string): FlyerInfo[] {
  const products: FlyerInfo[] = [];

  // 簡易的なパース（実際にはより高度なパーサーが必要）
  const lines = text.split('\n');
  const pricePattern = /(\d+)円/;

  for (const line of lines) {
    const match = line.match(pricePattern);
    if (match) {
      const price = parseInt(match[1], 10);
      products.push({
        storeName: '不明',
        productName: line.replace(pricePattern, '').trim(),
        price: price,
        validFrom: new Date().toISOString(),
        validUntil: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
      });
    }
  }

  return products;
}

/**
 * 特定のカテゴリーのチラシ商品を取得
 */
export async function getFlyersByCategory(
  category: string,
  location?: string
): Promise<FlyerInfo[]> {
  console.log(`Getting flyers for category: ${category} in ${location} (Demo mode)`);

  // カテゴリー別のチラシ情報を取得
  // 実装が必要

  return [];
}

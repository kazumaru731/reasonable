import axios from 'axios';
import type { RakutenApiResponse, PriceInfo } from '@/types';
import { getFromCache, setToCache, generateCacheKey } from './cache';

/**
 * 楽天商品検索APIを使用して価格を取得
 *
 * 注意: 楽天APIを使用するには、楽天デベロッパーIDが必要です
 * https://webservice.rakuten.co.jp/ でアカウント登録してください
 */

const RAKUTEN_APP_ID = process.env.RAKUTEN_APP_ID || 'YOUR_RAKUTEN_APP_ID';
const RAKUTEN_API_URL = 'https://app.rakuten.co.jp/services/api/IchibaItem/Search/20220601';

export async function searchRakuten(keyword: string): Promise<PriceInfo[]> {
  // キャッシュチェック
  const cacheKey = generateCacheKey('rakuten', keyword);
  const cached = getFromCache<PriceInfo[]>(cacheKey);
  if (cached) {
    console.log(`Rakuten cache hit for: ${keyword}`);
    return cached;
  }

  try {
    // 楽天APIの設定確認
    if (!RAKUTEN_APP_ID || RAKUTEN_APP_ID === 'YOUR_RAKUTEN_APP_ID') {
      console.warn('Rakuten App ID not configured');
      return [];
    }

    const response = await axios.get<RakutenApiResponse>(RAKUTEN_API_URL, {
      params: {
        applicationId: RAKUTEN_APP_ID,
        keyword: keyword,
        hits: 10,  // 最大10件取得
        sort: '+itemPrice',  // 価格の安い順
      },
      timeout: 10000,
      headers: {
        'User-Agent': 'PriceComparisonApp/1.0',
      },
    });

    if (!response.data.Items || response.data.Items.length === 0) {
      console.log(`No Rakuten results for: ${keyword}`);
      return [];
    }

    // レスポンスをPriceInfo形式に変換
    const prices: PriceInfo[] = response.data.Items.map(item => ({
      source: 'rakuten',
      price: item.Item.itemPrice,
      storeName: item.Item.shopName,
      url: item.Item.itemUrl,
      date: new Date().toISOString(),
      availability: item.Item.availability === 1,
      shippingCost: item.Item.postageFlag === 0 ? 0 : undefined,
    }));

    // キャッシュに保存（1時間）
    setToCache(cacheKey, prices, 3600);
    console.log(`Rakuten API success: ${prices.length} items found`);

    return prices;
  } catch (error) {
    console.error('Rakuten API error:', error);
    return [];
  }
}

/**
 * バーコード（JAN）から商品を検索
 */
export async function searchRakutenByJan(jan: string): Promise<PriceInfo[]> {
  // キャッシュチェック
  const cacheKey = generateCacheKey('rakuten', 'jan', jan);
  const cached = getFromCache<PriceInfo[]>(cacheKey);
  if (cached) {
    console.log(`Rakuten cache hit for JAN: ${jan}`);
    return cached;
  }

  try {
    if (!RAKUTEN_APP_ID || RAKUTEN_APP_ID === 'YOUR_RAKUTEN_APP_ID') {
      console.warn('Rakuten App ID not configured');
      return [];
    }

    const response = await axios.get<RakutenApiResponse>(RAKUTEN_API_URL, {
      params: {
        applicationId: RAKUTEN_APP_ID,
        keyword: jan,  // JANコードで検索
        hits: 20,
        sort: '+itemPrice',
      },
      timeout: 10000,
      headers: {
        'User-Agent': 'PriceComparisonApp/1.0',
      },
    });

    if (!response.data.Items || response.data.Items.length === 0) {
      console.log(`No Rakuten results for JAN: ${jan}`);
      return [];
    }

    const prices: PriceInfo[] = response.data.Items.map(item => ({
      source: 'rakuten',
      price: item.Item.itemPrice,
      storeName: item.Item.shopName,
      url: item.Item.itemUrl,
      date: new Date().toISOString(),
      availability: item.Item.availability === 1,
      shippingCost: item.Item.postageFlag === 0 ? 0 : undefined,
    }));

    // キャッシュに保存（1時間）
    setToCache(cacheKey, prices, 3600);
    console.log(`Rakuten API success for JAN: ${prices.length} items found`);

    return prices;
  } catch (error) {
    console.error('Rakuten API error:', error);
    return [];
  }
}

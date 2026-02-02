import axios from 'axios';
import * as cheerio from 'cheerio';
import type { PriceInfo } from '@/types';
import { rateLimiter } from './rate-limiter';
import { getFromCache, setToCache, generateCacheKey } from './cache';

/**
 * 安全なスクレイピング機能
 *
 * ⚠️ 重要な注意事項:
 * 1. 各サイトの利用規約を必ず確認してください
 * 2. robots.txt を確認してください
 * 3. レート制限を守ってください
 * 4. 商用利用の場合は公式APIの使用を検討してください
 *
 * このコードはデモ目的です。実際の使用は自己責任でお願いします。
 */

interface ScraperConfig {
  url: string;
  selectors: {
    price?: string;
    title?: string;
    availability?: string;
  };
  headers?: Record<string, string>;
}

/**
 * 汎用スクレイピング関数
 */
export async function scrapePrice(config: ScraperConfig): Promise<PriceInfo | null> {
  try {
    const url = new URL(config.url);
    const host = url.hostname;

    // キャッシュチェック
    const cacheKey = generateCacheKey('scraper', host, config.url);
    const cached = getFromCache<PriceInfo>(cacheKey);
    if (cached) {
      console.log(`Scraper cache hit for: ${config.url}`);
      return cached;
    }

    // レート制限を適用
    await rateLimiter.waitForRequest(host);

    // リクエストを送信
    const response = await axios.get(config.url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
        'Accept-Language': 'ja,en-US;q=0.9,en;q=0.8',
        'Accept-Encoding': 'gzip, deflate, br',
        'Connection': 'keep-alive',
        'Upgrade-Insecure-Requests': '1',
        ...config.headers,
      },
      timeout: 15000,
    });

    // HTMLをパース
    const $ = cheerio.load(response.data);

    // 価格を抽出
    let priceText = '';
    if (config.selectors.price) {
      priceText = $(config.selectors.price).first().text().trim();
    }

    // 価格をパース（数字のみ抽出）
    const priceMatch = priceText.match(/[\d,]+/);
    if (!priceMatch) {
      console.log(`Price not found on: ${config.url}`);
      return null;
    }
    const price = parseInt(priceMatch[0].replace(/,/g, ''), 10);

    // タイトルを抽出
    let title = '';
    if (config.selectors.title) {
      title = $(config.selectors.title).first().text().trim();
    }

    // 在庫状況を確認
    let availability = true;
    if (config.selectors.availability) {
      const availabilityText = $(config.selectors.availability).first().text().trim();
      availability = !availabilityText.includes('在庫切れ') &&
                     !availabilityText.includes('sold out') &&
                     !availabilityText.includes('out of stock');
    }

    const result: PriceInfo = {
      source: host,
      price: price,
      url: config.url,
      date: new Date().toISOString(),
      availability: availability,
    };

    // キャッシュに保存（6時間）
    setToCache(cacheKey, result, 21600);
    console.log(`Scraping success: ${config.url} - ¥${price}`);

    return result;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      console.error(`Scraping error for ${config.url}:`, error.message);
    } else {
      console.error(`Scraping error for ${config.url}:`, error);
    }
    return null;
  }
}

/**
 * ネットスーパー価格のスクレイピング例
 * （実際の使用は利用規約を確認してください）
 */
export async function scrapeNetSupermarkets(keyword: string): Promise<PriceInfo[]> {
  const results: PriceInfo[] = [];

  // 注意: これは構造例です。実際のスクレイピングは各サイトの利用規約に従ってください
  console.log(`Net supermarket scraping for: ${keyword} (Demo mode - not implemented)`);

  // デモデータを返す（実際の実装では削除してください）
  return results;
}

/**
 * robots.txt を確認
 */
export async function checkRobotsTxt(baseUrl: string, path: string): Promise<boolean> {
  try {
    const robotsUrl = new URL('/robots.txt', baseUrl).toString();
    const response = await axios.get(robotsUrl, {
      timeout: 5000,
      headers: {
        'User-Agent': 'PriceComparisonBot/1.0',
      },
    });

    const robotsTxt = response.data;

    // 簡易的なrobots.txtチェック（より厳密な実装が必要）
    const lines = robotsTxt.split('\n');
    let isUserAgentMatched = false;

    for (const line of lines) {
      const trimmed = line.trim().toLowerCase();

      if (trimmed.startsWith('user-agent:')) {
        isUserAgentMatched = trimmed.includes('*') || trimmed.includes('pricecomparisonbot');
      }

      if (isUserAgentMatched && trimmed.startsWith('disallow:')) {
        const disallowPath = trimmed.replace('disallow:', '').trim();
        if (disallowPath === '/' || path.startsWith(disallowPath)) {
          console.log(`robots.txt disallows: ${path}`);
          return false;
        }
      }
    }

    return true;
  } catch (error) {
    console.error('Failed to check robots.txt:', error);
    // エラー時は安全側に倒して false を返す
    return false;
  }
}

/**
 * サイトマップから商品URLを取得
 */
export async function getSitemapUrls(sitemapUrl: string): Promise<string[]> {
  try {
    await rateLimiter.waitForRequest(new URL(sitemapUrl).hostname);

    const response = await axios.get(sitemapUrl, {
      timeout: 10000,
      headers: {
        'User-Agent': 'PriceComparisonBot/1.0',
      },
    });

    const $ = cheerio.load(response.data, { xmlMode: true });
    const urls: string[] = [];

    $('url loc').each((_, elem) => {
      urls.push($(elem).text());
    });

    return urls;
  } catch (error) {
    console.error('Failed to fetch sitemap:', error);
    return [];
  }
}

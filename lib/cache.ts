import NodeCache from 'node-cache';

// キャッシュの設定（TTL: 1時間）
const cache = new NodeCache({
  stdTTL: 3600,           // 1時間キャッシュ
  checkperiod: 600,       // 10分ごとに期限切れをチェック
  useClones: false        // パフォーマンス向上のためクローンを無効化
});

/**
 * キャッシュからデータを取得
 */
export function getFromCache<T>(key: string): T | undefined {
  try {
    return cache.get<T>(key);
  } catch (error) {
    console.error('Cache get error:', error);
    return undefined;
  }
}

/**
 * キャッシュにデータを保存
 */
export function setToCache<T>(key: string, value: T, ttl?: number): boolean {
  try {
    return cache.set(key, value, ttl || 3600);
  } catch (error) {
    console.error('Cache set error:', error);
    return false;
  }
}

/**
 * キャッシュからデータを削除
 */
export function deleteFromCache(key: string): number {
  try {
    return cache.del(key);
  } catch (error) {
    console.error('Cache delete error:', error);
    return 0;
  }
}

/**
 * キャッシュをクリア
 */
export function clearCache(): void {
  try {
    cache.flushAll();
  } catch (error) {
    console.error('Cache clear error:', error);
  }
}

/**
 * キャッシュキーを生成
 */
export function generateCacheKey(prefix: string, ...args: string[]): string {
  return `${prefix}:${args.join(':')}`;
}

export default cache;

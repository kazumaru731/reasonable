/**
 * レート制限機能
 * 同じホストへのリクエストを制限する
 */

interface RateLimitEntry {
  lastRequest: number;
  requestCount: number;
}

class RateLimiter {
  private limits: Map<string, RateLimitEntry> = new Map();
  private minDelay: number; // ミリ秒単位の最小遅延
  private maxRequestsPerMinute: number;

  constructor(minDelay: number = 1000, maxRequestsPerMinute: number = 30) {
    this.minDelay = minDelay;
    this.maxRequestsPerMinute = maxRequestsPerMinute;
  }

  /**
   * リクエストを待機させる
   */
  async waitForRequest(host: string): Promise<void> {
    const now = Date.now();
    const entry = this.limits.get(host);

    if (!entry) {
      // 初回リクエスト
      this.limits.set(host, {
        lastRequest: now,
        requestCount: 1
      });
      return;
    }

    // 前回のリクエストからの経過時間
    const timeSinceLastRequest = now - entry.lastRequest;

    // 最小遅延時間を満たしていない場合は待機
    if (timeSinceLastRequest < this.minDelay) {
      const waitTime = this.minDelay - timeSinceLastRequest;
      await this.sleep(waitTime);
    }

    // 1分間のリクエスト数をチェック
    const oneMinuteAgo = now - 60000;
    if (entry.lastRequest > oneMinuteAgo && entry.requestCount >= this.maxRequestsPerMinute) {
      // 1分間のリクエスト上限に達した場合、次の分まで待機
      const waitTime = 60000 - (now - entry.lastRequest);
      console.log(`Rate limit reached for ${host}, waiting ${waitTime}ms`);
      await this.sleep(waitTime);
      entry.requestCount = 0;
    }

    // リクエスト情報を更新
    entry.lastRequest = Date.now();
    entry.requestCount = entry.lastRequest > oneMinuteAgo ? entry.requestCount + 1 : 1;
    this.limits.set(host, entry);
  }

  /**
   * 指定ミリ秒待機
   */
  private sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * リセット
   */
  reset(host?: string): void {
    if (host) {
      this.limits.delete(host);
    } else {
      this.limits.clear();
    }
  }
}

// シングルトンインスタンス
export const rateLimiter = new RateLimiter(1500, 20); // 1.5秒間隔、1分間に20リクエストまで

export default RateLimiter;

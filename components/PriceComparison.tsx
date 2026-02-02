'use client';

import type { Product, PriceInfo } from '@/types';
import { calculateSavings } from '@/lib/price-aggregator';

interface PriceComparisonProps {
  product: Product;
}

export default function PriceComparison({ product }: PriceComparisonProps) {
  if (!product || product.prices.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-600">価格情報が見つかりませんでした</p>
      </div>
    );
  }

  const lowestPrice = Math.min(...product.prices.map(p => p.price + (p.shippingCost || 0)));
  const highestPrice = Math.max(...product.prices.map(p => p.price + (p.shippingCost || 0)));

  const getSourceLabel = (source: string): string => {
    const labels: Record<string, string> = {
      rakuten: '楽天市場',
      amazon: 'Amazon',
      yahoo: 'Yahoo!ショッピング',
      flyer: 'チラシ',
      store_user_report: 'ユーザー投稿',
    };
    return labels[source] || source;
  };

  const getSourceColor = (source: string): string => {
    const colors: Record<string, string> = {
      rakuten: 'bg-red-100 text-red-800',
      amazon: 'bg-orange-100 text-orange-800',
      yahoo: 'bg-purple-100 text-purple-800',
      flyer: 'bg-green-100 text-green-800',
      store_user_report: 'bg-blue-100 text-blue-800',
    };
    return colors[source] || 'bg-gray-100 text-gray-800';
  };

  return (
    <div className="w-full max-w-4xl mx-auto">
      {/* 商品情報 */}
      <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-2">{product.name}</h2>
        <p className="text-sm text-gray-600">バーコード: {product.barcode}</p>

        {/* 価格統計 */}
        <div className="mt-4 grid grid-cols-3 gap-4">
          <div className="bg-green-50 p-4 rounded-lg">
            <p className="text-sm text-gray-600">最安値</p>
            <p className="text-2xl font-bold text-green-600">¥{lowestPrice.toLocaleString()}</p>
          </div>
          <div className="bg-gray-50 p-4 rounded-lg">
            <p className="text-sm text-gray-600">最高値</p>
            <p className="text-2xl font-bold text-gray-600">¥{highestPrice.toLocaleString()}</p>
          </div>
          <div className="bg-blue-50 p-4 rounded-lg">
            <p className="text-sm text-gray-600">価格差</p>
            <p className="text-2xl font-bold text-blue-600">
              ¥{(highestPrice - lowestPrice).toLocaleString()}
            </p>
          </div>
        </div>
      </div>

      {/* 価格ランキング */}
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h3 className="text-xl font-bold text-gray-800 mb-4">価格ランキング（安い順）</h3>

        <div className="space-y-4">
          {product.prices.map((price, index) => {
            const totalPrice = price.price + (price.shippingCost || 0);
            const savings = calculateSavings(totalPrice, lowestPrice);
            const isLowest = totalPrice === lowestPrice;

            return (
              <div
                key={index}
                className={`border rounded-lg p-4 transition-all hover:shadow-md ${
                  isLowest ? 'border-green-500 bg-green-50' : 'border-gray-200'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    {/* ランキング番号 */}
                    <div className="flex items-center gap-3 mb-2">
                      <span
                        className={`flex items-center justify-center w-8 h-8 rounded-full font-bold ${
                          isLowest
                            ? 'bg-green-500 text-white'
                            : 'bg-gray-200 text-gray-700'
                        }`}
                      >
                        {index + 1}
                      </span>

                      {/* ソースラベル */}
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-semibold ${getSourceColor(
                          price.source
                        )}`}
                      >
                        {getSourceLabel(price.source)}
                      </span>

                      {isLowest && (
                        <span className="px-3 py-1 rounded-full text-xs font-semibold bg-yellow-100 text-yellow-800">
                          ⭐ 最安値
                        </span>
                      )}
                    </div>

                    {/* 店舗名 */}
                    {price.storeName && (
                      <p className="text-sm text-gray-700 font-medium mb-1">
                        {price.storeName}
                      </p>
                    )}

                    {/* 場所 */}
                    {price.location && (
                      <p className="text-xs text-gray-500 mb-2">📍 {price.location}</p>
                    )}

                    {/* 価格詳細 */}
                    <div className="flex items-baseline gap-2">
                      <span className="text-2xl font-bold text-gray-900">
                        ¥{price.price.toLocaleString()}
                      </span>
                      {price.shippingCost !== undefined && price.shippingCost > 0 && (
                        <span className="text-sm text-gray-600">
                          + 送料 ¥{price.shippingCost.toLocaleString()}
                        </span>
                      )}
                      {price.shippingCost === 0 && (
                        <span className="text-sm text-green-600 font-semibold">送料無料</span>
                      )}
                    </div>

                    {/* 合計金額 */}
                    {price.shippingCost !== undefined && price.shippingCost > 0 && (
                      <p className="text-sm text-gray-600 mt-1">
                        合計: ¥{totalPrice.toLocaleString()}
                      </p>
                    )}

                    {/* 最安値との差額 */}
                    {savings > 0 && (
                      <p className="text-sm text-red-600 mt-1">
                        最安値より ¥{savings.toLocaleString()} 高い
                      </p>
                    )}

                    {/* 在庫状況 */}
                    {price.availability !== undefined && (
                      <p
                        className={`text-xs mt-2 ${
                          price.availability ? 'text-green-600' : 'text-red-600'
                        }`}
                      >
                        {price.availability ? '✓ 在庫あり' : '✗ 在庫切れ'}
                      </p>
                    )}

                    {/* 日付 */}
                    <p className="text-xs text-gray-400 mt-2">
                      {new Date(price.date).toLocaleString('ja-JP')}
                    </p>
                  </div>

                  {/* リンクボタン */}
                  {price.url && (
                    <a
                      href={price.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="ml-4 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-lg transition-colors"
                    >
                      サイトへ →
                    </a>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 注意事項 */}
      <div className="mt-6 bg-yellow-50 border border-yellow-200 rounded-lg p-4">
        <p className="text-sm text-yellow-800">
          ⚠️ 価格情報はキャッシュされており、リアルタイムではない場合があります。
          最新の価格は各サイトでご確認ください。
        </p>
      </div>
    </div>
  );
}

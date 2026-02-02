'use client';

import { useState } from 'react';
import BarcodeScanner from '@/components/BarcodeScanner';
import PriceComparison from '@/components/PriceComparison';
import type { Product } from '@/types';

export default function Home() {
  const [product, setProduct] = useState<Product | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showScanner, setShowScanner] = useState(false);
  const [manualBarcode, setManualBarcode] = useState('');

  const fetchPrices = async (barcode: string) => {
    setIsLoading(true);
    setError(null);
    setProduct(null);

    try {
      const response = await fetch(`/api/prices?barcode=${barcode}`);
      const data = await response.json();

      if (!data.success) {
        setError(data.error || '価格情報の取得に失敗しました');
        return;
      }

      setProduct(data.product);
      setShowScanner(false);
    } catch (err) {
      console.error('Fetch error:', err);
      setError('サーバーエラーが発生しました');
    } finally {
      setIsLoading(false);
    }
  };

  const handleScanSuccess = (barcode: string) => {
    console.log('Scanned barcode:', barcode);
    fetchPrices(barcode);
  };

  const handleScanError = (errorMsg: string) => {
    setError(errorMsg);
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (manualBarcode.trim()) {
      fetchPrices(manualBarcode.trim());
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* ヘッダー */}
      <header className="bg-white shadow-md">
        <div className="max-w-6xl mx-auto px-4 py-6">
          <h1 className="text-3xl font-bold text-gray-800 text-center">
            💰 商品価格比較アプリ
          </h1>
          <p className="text-center text-gray-600 mt-2">
            バーコードをスキャンして最安値を見つけよう
          </p>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8">
        {/* スキャナーセクション */}
        <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
          <div className="flex flex-col md:flex-row gap-4 mb-6">
            <button
              onClick={() => setShowScanner(!showScanner)}
              className={`flex-1 py-3 px-6 rounded-lg font-semibold transition-colors ${
                showScanner
                  ? 'bg-blue-600 text-white hover:bg-blue-700'
                  : 'bg-gray-200 text-gray-800 hover:bg-gray-300'
              }`}
            >
              📷 カメラでスキャン
            </button>
          </div>

          {/* カメラスキャナー */}
          {showScanner && (
            <div className="mb-6">
              <BarcodeScanner
                onScanSuccess={handleScanSuccess}
                onError={handleScanError}
              />
            </div>
          )}

          {/* 手動入力フォーム */}
          <div className="border-t pt-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">
              または、バーコードを手動入力
            </h3>
            <form onSubmit={handleManualSubmit} className="flex gap-3">
              <input
                type="text"
                value={manualBarcode}
                onChange={(e) => setManualBarcode(e.target.value)}
                placeholder="バーコード番号を入力（8〜13桁）"
                className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                pattern="\d{8,13}"
              />
              <button
                type="submit"
                className="bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-6 rounded-lg transition-colors"
                disabled={isLoading}
              >
                検索
              </button>
            </form>
            <p className="text-sm text-gray-500 mt-2">
              例: 4901234567890 (JANコード、8〜13桁の数字)
            </p>
          </div>
        </div>

        {/* ローディング表示 */}
        {isLoading && (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-600 text-lg">価格情報を取得中...</p>
          </div>
        )}

        {/* エラー表示 */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-6 mb-8">
            <div className="flex items-center gap-3">
              <span className="text-2xl">⚠️</span>
              <div>
                <h3 className="font-bold text-red-800 mb-1">エラー</h3>
                <p className="text-red-700">{error}</p>
              </div>
            </div>
          </div>
        )}

        {/* 価格比較結果 */}
        {product && !isLoading && <PriceComparison product={product} />}

        {/* 使い方ガイド */}
        {!product && !isLoading && !error && (
          <div className="bg-white rounded-lg shadow-lg p-8">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">使い方</h2>
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <span className="flex-shrink-0 w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold">
                  1
                </span>
                <div>
                  <h3 className="font-semibold text-gray-800">バーコードをスキャン</h3>
                  <p className="text-gray-600">
                    カメラで商品のバーコードを読み取るか、手動で入力してください
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <span className="flex-shrink-0 w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold">
                  2
                </span>
                <div>
                  <h3 className="font-semibold text-gray-800">価格を比較</h3>
                  <p className="text-gray-600">
                    複数のオンラインショップや店舗の価格を一度に比較できます
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <span className="flex-shrink-0 w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold">
                  3
                </span>
                <div>
                  <h3 className="font-semibold text-gray-800">最安値で購入</h3>
                  <p className="text-gray-600">
                    価格ランキングから最安値のショップを選んでお得に購入
                  </p>
                </div>
              </div>
            </div>

            {/* 機能紹介 */}
            <div className="mt-8 pt-8 border-t">
              <h2 className="text-xl font-bold text-gray-800 mb-4">主な機能</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-blue-50 p-4 rounded-lg">
                  <h4 className="font-semibold text-blue-900 mb-2">🛒 オンライン価格</h4>
                  <p className="text-sm text-blue-800">
                    楽天市場などのECサイトから価格を自動取得
                  </p>
                </div>
                <div className="bg-green-50 p-4 rounded-lg">
                  <h4 className="font-semibold text-green-900 mb-2">📰 チラシ情報</h4>
                  <p className="text-sm text-green-800">
                    近くのスーパーのチラシ価格も確認可能
                  </p>
                </div>
                <div className="bg-purple-50 p-4 rounded-lg">
                  <h4 className="font-semibold text-purple-900 mb-2">📊 価格統計</h4>
                  <p className="text-sm text-purple-800">
                    最安値・最高値・価格差を一目で確認
                  </p>
                </div>
                <div className="bg-orange-50 p-4 rounded-lg">
                  <h4 className="font-semibold text-orange-900 mb-2">💾 キャッシュ機能</h4>
                  <p className="text-sm text-orange-800">
                    高速表示のため価格情報をキャッシュ
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* フッター */}
      <footer className="bg-gray-800 text-white py-6 mt-12">
        <div className="max-w-6xl mx-auto px-4 text-center">
          <p className="text-sm">
            ⚠️ 価格情報は参考値です。最新の価格は各サイトでご確認ください。
          </p>
          <p className="text-xs text-gray-400 mt-2">
            商品価格比較アプリ © 2026
          </p>
        </div>
      </footer>
    </div>
  );
}

import { NextRequest, NextResponse } from 'next/server';
import { aggregatePrices, calculatePriceStats } from '@/lib/price-aggregator';
import type { PriceComparisonResponse } from '@/types';

/**
 * 価格比較API
 *
 * GET /api/prices?barcode=1234567890&name=商品名
 */
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const barcode = searchParams.get('barcode');
    const productName = searchParams.get('name');

    // バリデーション
    if (!barcode) {
      return NextResponse.json(
        {
          success: false,
          error: 'バーコードが指定されていません',
        } as PriceComparisonResponse,
        { status: 400 }
      );
    }

    // バーコードの形式チェック（8〜13桁の数字）
    if (!/^\d{8,13}$/.test(barcode)) {
      return NextResponse.json(
        {
          success: false,
          error: '無効なバーコード形式です',
        } as PriceComparisonResponse,
        { status: 400 }
      );
    }

    console.log(`API request for barcode: ${barcode}, name: ${productName}`);

    // 価格情報を集約
    const product = await aggregatePrices(barcode, productName || undefined);

    if (!product) {
      return NextResponse.json(
        {
          success: false,
          error: '商品情報が見つかりませんでした',
        } as PriceComparisonResponse,
        { status: 404 }
      );
    }

    // 統計情報を追加
    const stats = calculatePriceStats(product.prices);

    // レスポンスを返す
    return NextResponse.json(
      {
        success: true,
        product: {
          ...product,
          stats,
        },
        cachedAt: new Date().toISOString(),
      } as PriceComparisonResponse,
      {
        status: 200,
        headers: {
          'Cache-Control': 'public, s-maxage=1800, stale-while-revalidate=3600',
        },
      }
    );
  } catch (error) {
    console.error('API error:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'サーバーエラーが発生しました',
      } as PriceComparisonResponse,
      { status: 500 }
    );
  }
}

/**
 * オプション: POST メソッドで価格情報を手動登録
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { barcode, price, storeName, location } = body;

    // バリデーション
    if (!barcode || !price || !storeName) {
      return NextResponse.json(
        {
          success: false,
          error: '必須フィールドが不足しています',
        },
        { status: 400 }
      );
    }

    // ユーザー投稿の価格情報をデータベースに保存
    // （将来の実装）

    console.log(`User reported price: ${barcode} - ¥${price} at ${storeName}`);

    return NextResponse.json(
      {
        success: true,
        message: '価格情報を登録しました',
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('POST API error:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'サーバーエラーが発生しました',
      },
      { status: 500 }
    );
  }
}

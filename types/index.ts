// 価格情報の型定義
export interface PriceInfo {
  source: string;          // 取得元（rakuten, amazon, store, flyer等）
  price: number;           // 価格
  storeName?: string;      // 店舗名
  url?: string;            // 商品ページURL
  location?: string;       // 店舗の場所
  date: string;            // 取得日時
  availability?: boolean;  // 在庫あり/なし
  shippingCost?: number;   // 送料
}

// 商品情報の型定義
export interface Product {
  barcode: string;         // バーコード（JAN、EANなど）
  name: string;            // 商品名
  imageUrl?: string;       // 商品画像URL
  category?: string;       // カテゴリー
  manufacturer?: string;   // メーカー
  description?: string;    // 説明
  prices: PriceInfo[];     // 価格リスト
}

// API レスポンスの型定義
export interface PriceComparisonResponse {
  success: boolean;
  product?: Product;
  error?: string;
  cachedAt?: string;
}

// 楽天APIレスポンスの型定義
export interface RakutenItem {
  itemName: string;
  itemPrice: number;
  itemUrl: string;
  imageUrl: string;
  shopName: string;
  availability: number;
  postageFlag: number;
}

export interface RakutenApiResponse {
  Items?: Array<{
    Item: RakutenItem;
  }>;
}

// チラシ情報の型定義
export interface FlyerInfo {
  storeName: string;
  productName: string;
  price: number;
  validFrom: string;
  validUntil: string;
  imageUrl?: string;
}

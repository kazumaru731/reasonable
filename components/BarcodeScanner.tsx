'use client';

import { useEffect, useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';

interface BarcodeScannerProps {
  onScanSuccess: (barcode: string) => void;
  onError?: (error: string) => void;
}

export default function BarcodeScanner({ onScanSuccess, onError }: BarcodeScannerProps) {
  const [isScanning, setIsScanning] = useState(false);
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const [cameras, setCameras] = useState<any[]>([]);
  const [selectedCamera, setSelectedCamera] = useState<string>('');

  useEffect(() => {
    // カメラデバイスを取得
    Html5Qrcode.getCameras()
      .then((devices) => {
        if (devices && devices.length) {
          setCameras(devices);
          // 背面カメラを優先的に選択
          const backCamera = devices.find((device) =>
            device.label.toLowerCase().includes('back')
          );
          setSelectedCamera(backCamera?.id || devices[0].id);
          setHasPermission(true);
        } else {
          setHasPermission(false);
          onError?.('カメラが見つかりません');
        }
      })
      .catch((err) => {
        console.error('Camera access error:', err);
        setHasPermission(false);
        onError?.('カメラへのアクセスが拒否されました');
      });

    return () => {
      // クリーンアップ
      if (scannerRef.current && isScanning) {
        scannerRef.current
          .stop()
          .catch((err) => console.error('Failed to stop scanner:', err));
      }
    };
  }, []);

  const startScanning = async () => {
    if (!selectedCamera) {
      onError?.('カメラが選択されていません');
      return;
    }

    try {
      const scanner = new Html5Qrcode('barcode-reader');
      scannerRef.current = scanner;

      await scanner.start(
        selectedCamera,
        {
          fps: 10, // フレームレート
          qrbox: { width: 250, height: 250 }, // スキャンエリア
        },
        (decodedText) => {
          // バーコード読み取り成功
          console.log('Barcode detected:', decodedText);
          onScanSuccess(decodedText);
          stopScanning();
        },
        (errorMessage) => {
          // スキャン中のエラー（通常のスキャン失敗は無視）
          // console.log('Scan error:', errorMessage);
        }
      );

      setIsScanning(true);
    } catch (err) {
      console.error('Failed to start scanner:', err);
      onError?.('スキャナーの起動に失敗しました');
      setIsScanning(false);
    }
  };

  const stopScanning = async () => {
    if (scannerRef.current) {
      try {
        await scannerRef.current.stop();
        scannerRef.current.clear();
        scannerRef.current = null;
        setIsScanning(false);
      } catch (err) {
        console.error('Failed to stop scanner:', err);
      }
    }
  };

  const handleCameraChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    if (isScanning) {
      stopScanning();
    }
    setSelectedCamera(e.target.value);
  };

  if (hasPermission === null) {
    return (
      <div className="text-center py-8">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
        <p className="mt-4 text-gray-600">カメラを準備中...</p>
      </div>
    );
  }

  if (hasPermission === false) {
    return (
      <div className="text-center py-8">
        <p className="text-red-600 mb-4">カメラへのアクセスが拒否されました</p>
        <p className="text-sm text-gray-600">
          ブラウザの設定でカメラの使用を許可してください
        </p>
      </div>
    );
  }

  return (
    <div className="w-full">
      {/* カメラ選択 */}
      {cameras.length > 1 && (
        <div className="mb-4">
          <label htmlFor="camera-select" className="block text-sm font-medium text-gray-700 mb-2">
            カメラを選択:
          </label>
          <select
            id="camera-select"
            value={selectedCamera}
            onChange={handleCameraChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            disabled={isScanning}
          >
            {cameras.map((camera) => (
              <option key={camera.id} value={camera.id}>
                {camera.label || `カメラ ${camera.id}`}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* スキャンエリア */}
      <div
        id="barcode-reader"
        className="w-full rounded-lg overflow-hidden border-2 border-gray-300 bg-black"
        style={{ minHeight: '300px' }}
      ></div>

      {/* コントロールボタン */}
      <div className="mt-4 flex gap-3">
        {!isScanning ? (
          <button
            onClick={startScanning}
            className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-lg transition-colors"
          >
            スキャン開始
          </button>
        ) : (
          <button
            onClick={stopScanning}
            className="flex-1 bg-red-600 hover:bg-red-700 text-white font-bold py-3 px-4 rounded-lg transition-colors"
          >
            スキャン停止
          </button>
        )}
      </div>

      {/* ヘルプテキスト */}
      <div className="mt-4 text-sm text-gray-600 text-center">
        <p>商品のバーコードをカメラに向けてください</p>
        <p className="text-xs mt-1">JAN、EAN、UPCコードに対応しています</p>
      </div>
    </div>
  );
}

import { useState, useRef, useEffect } from "react";
import { Html5QrcodeScanner } from "html5-qrcode";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { QrCode, Camera, X, AlertCircle } from "lucide-react";
import { toast } from "sonner";

export default function BarcodeScannerAdvanced() {
  const [manualBarcode, setManualBarcode] = useState("");
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<any>(null);
  const [scannedBarcodes, setScannedBarcodes] = useState<string[]>([]);
  const scannerRef = useRef<Html5QrcodeScanner | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Kamera başlat
  const startCamera = () => {
    if (scannerRef.current) {
      scannerRef.current.clear();
    }

    scannerRef.current = new Html5QrcodeScanner(
      "qr-reader",
      { fps: 10, qrbox: { width: 250, height: 250 } },
      false
    );

    scannerRef.current.render(
      (decodedText) => {
        handleBarcodeScanned(decodedText);
      },
      (error) => {
        // Hata sessiz kalacak
      }
    );

    setIsCameraOpen(true);
  };

  // Kamera kapat
  const stopCamera = () => {
    if (scannerRef.current) {
      scannerRef.current.clear();
      scannerRef.current = null;
    }
    setIsCameraOpen(false);
  };

  // Barkod tarandı
  const handleBarcodeScanned = (barcode: string) => {
    if (!scannedBarcodes.includes(barcode)) {
      setScannedBarcodes([...scannedBarcodes, barcode]);
      toast.success(`Barkod tarandı: ${barcode}`);
      // TODO: Backend API'ye barkod gönder ve ürün detaylarını getir
    }
  };

  // Manuel barkod ara
  const handleManualSearch = () => {
    if (!manualBarcode) {
      toast.error("Barkod girin");
      return;
    }
    handleBarcodeScanned(manualBarcode);
    setManualBarcode("");
  };

  // Temizle
  const handleClear = () => {
    setScannedBarcodes([]);
    setSelectedProduct(null);
  };

  useEffect(() => {
    return () => {
      if (scannerRef.current) {
        scannerRef.current.clear();
      }
    };
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-foreground">Barkod Tarama</h2>
        <p className="text-muted-foreground mt-1">Kamera veya manuel olarak barkod tarayın</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Sol Taraf - Tarama */}
        <div className="md:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <QrCode className="h-5 w-5" />
                Barkod Tarama
              </CardTitle>
              <CardDescription>Kamera ile veya manuel olarak barkod tarayın</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Manuel Barkod Girişi */}
              <div>
                <Label htmlFor="barcode">Barkod Numarası</Label>
                <div className="flex gap-2 mt-2">
                  <Input
                    id="barcode"
                    value={manualBarcode}
                    onChange={(e) => setManualBarcode(e.target.value)}
                    onKeyPress={(e) => {
                      if (e.key === "Enter") {
                        handleManualSearch();
                      }
                    }}
                    placeholder="Barkod numarasını girin veya tarayın"
                    autoFocus
                  />
                  <Button onClick={handleManualSearch} disabled={!manualBarcode}>
                    Ara
                  </Button>
                </div>
              </div>

              {/* Kamera Butonu */}
              <Button
                onClick={isCameraOpen ? stopCamera : startCamera}
                variant={isCameraOpen ? "destructive" : "outline"}
                className="w-full"
              >
                <Camera className="h-4 w-4 mr-2" />
                {isCameraOpen ? "Kamera Kapat" : "Kamera Aç"}
              </Button>

              {/* Kamera Dialog */}
              <Dialog open={isCameraOpen} onOpenChange={stopCamera}>
                <DialogContent className="max-w-2xl">
                  <DialogHeader>
                    <DialogTitle>Barkod Tarama</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div
                      id="qr-reader"
                      ref={containerRef}
                      style={{ width: "100%" }}
                    />
                    <div className="flex gap-2">
                      <Button
                        onClick={stopCamera}
                        variant="outline"
                        className="flex-1"
                      >
                        <X className="h-4 w-4 mr-2" />
                        Kapat
                      </Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>

              {/* Taranmış Barkodlar */}
              {scannedBarcodes.length > 0 && (
                <Card className="bg-blue-50 border-blue-200">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm">Taranmış Barkodlar</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {scannedBarcodes.map((barcode, index) => (
                        <div
                          key={index}
                          className="flex items-center justify-between bg-white p-2 rounded border"
                        >
                          <code className="text-sm font-mono">{barcode}</code>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setScannedBarcodes(
                                scannedBarcodes.filter((_, i) => i !== index)
                              );
                            }}
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                      ))}
                    </div>
                    <Button
                      onClick={handleClear}
                      variant="outline"
                      className="w-full mt-4"
                    >
                      Tümünü Temizle
                    </Button>
                  </CardContent>
                </Card>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Sağ Taraf - Bilgi */}
        <Card>
          <CardHeader>
            <CardTitle>Bilgi</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
              <div className="flex gap-2">
                <AlertCircle className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
                <div className="text-sm text-blue-800">
                  <p className="font-semibold mb-1">Nasıl Kullanılır:</p>
                  <ul className="space-y-1 text-xs">
                    <li>• "Kamera Aç" butonuna tıklayın</li>
                    <li>• Barkodu kameraya gösterin</li>
                    <li>• Otomatik olarak taranacak</li>
                    <li>• Manuel olarak da girebilirsiniz</li>
                  </ul>
                </div>
              </div>
            </div>

            <div>
              <Label className="text-muted-foreground">Taranmış Toplam</Label>
              <p className="text-3xl font-bold">{scannedBarcodes.length}</p>
            </div>

            {scannedBarcodes.length > 0 && (
              <Button onClick={handleClear} variant="outline" className="w-full">
                Yeniden Başla
              </Button>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

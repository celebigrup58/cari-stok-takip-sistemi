import { useState, useRef, useEffect } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { QrCode, Camera, X } from "lucide-react";
import { toast } from "sonner";

export default function BarcodeScanner() {
  const [manualBarcode, setManualBarcode] = useState("");
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<any>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Barkod ile ürün ara
  const [isSearching, setIsSearching] = useState(false);

  const handleSearch = async () => {
    if (!manualBarcode) {
      toast.error("Barkod girin");
      return;
    }
    try {
      // TODO: Gerçek API çağrısı yap
      toast.info("Barkod araması geliştiriliyor...");
    } catch (error: any) {
      toast.error(error.message || "Ürün araması başarısız");
    }
  };

  // Kamera başlat
  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setIsCameraOpen(true);
      }
    } catch (error) {
      toast.error("Kamera erişimi reddedildi");
    }
  };

  // Kamera kapat
  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const tracks = (videoRef.current.srcObject as MediaStream).getTracks();
      tracks.forEach((track) => track.stop());
      setIsCameraOpen(false);
    }
  };

  // Fotoğraf çek ve işle
  const captureAndScan = async () => {
    if (canvasRef.current && videoRef.current) {
      const context = canvasRef.current.getContext("2d");
      if (context) {
        context.drawImage(videoRef.current, 0, 0);
        // TODO: Barkod okuma kütüphanesi (jsQR veya benzeri) entegre et
        toast.info("Barkod tarama özelliği geliştiriliyor...");
      }
    }
  };

  const handleManualSearch = () => {
    handleSearch();
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-foreground">Barkod Tarama</h2>
        <p className="text-muted-foreground mt-1">Barkod ile ürün arayın ve stok işlemi yapın</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Sol Taraf - Tarama */}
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
                  disabled={isSearching}
                />
                <Button
                  onClick={handleManualSearch}
                  disabled={isSearching || !manualBarcode}
                >
                  Ara
                </Button>
              </div>
            </div>

            {/* Kamera Butonu */}
            <Button
              onClick={startCamera}
              disabled={isCameraOpen}
              variant="outline"
              className="w-full"
            >
              <Camera className="h-4 w-4 mr-2" />
              Kamera Aç
            </Button>

            {/* Kamera Dialog */}
            <Dialog open={isCameraOpen} onOpenChange={stopCamera}>
              <DialogContent className="max-w-md">
                <DialogHeader>
                  <DialogTitle>Barkod Tarama</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    className="w-full rounded-lg bg-black"
                  />
                  <canvas ref={canvasRef} className="hidden" />
                  <div className="flex gap-2">
                    <Button onClick={captureAndScan} className="flex-1">
                      Fotoğraf Çek
                    </Button>
                    <Button
                      onClick={stopCamera}
                      variant="outline"
                      className="flex-1"
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </CardContent>
        </Card>

        {/* Sağ Taraf - Ürün Detayları */}
        <Card>
          <CardHeader>
            <CardTitle>Ürün Detayları</CardTitle>
            <CardDescription>
              {selectedProduct ? "Bulunan ürün bilgileri" : "Ürün seçilmedi"}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {selectedProduct ? (
              <div className="space-y-4">
                <div>
                  <Label className="text-muted-foreground">Ürün Adı</Label>
                  <p className="text-lg font-semibold">{selectedProduct.name}</p>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-muted-foreground">SKU</Label>
                    <p className="font-mono">{selectedProduct.sku || "-"}</p>
                  </div>
                  <div>
                    <Label className="text-muted-foreground">Kategori</Label>
                    <p>{selectedProduct.category || "-"}</p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-muted-foreground">Mevcut Stok</Label>
                    <p className="text-2xl font-bold">
                      {selectedProduct.currentStock ?? 0}
                    </p>
                  </div>
                  <div>
                    <Label className="text-muted-foreground">Birim Fiyatı</Label>
                    <p className="text-lg">
                      {((selectedProduct.unitPrice ?? 0) / 100).toFixed(2)} TL
                    </p>
                  </div>
                </div>
                <Button
                  onClick={() => {
                    // TODO: Stok işlemi sayfasına git
                    toast.info("Stok işlemi sayfası geliştiriliyor...");
                  }}
                  className="w-full"
                >
                  Stok İşlemi Yap
                </Button>
                <Button
                  onClick={() => setSelectedProduct(null)}
                  variant="outline"
                  className="w-full"
                >
                  Temizle
                </Button>
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                Ürün seçmek için barkod tarayın
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

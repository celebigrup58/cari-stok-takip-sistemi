import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Upload, Download, AlertCircle, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";

export default function ExcelImport() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [importSource, setImportSource] = useState<"generic" | "trendyol">("generic");
  const [previewData, setPreviewData] = useState<any>(null);
  const [importResult, setImportResult] = useState<any>(null);

  // Excel dosyasını oku
  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.name.endsWith(".xlsx") && !file.name.endsWith(".xls")) {
      toast.error("Lütfen Excel dosyası seçin (.xlsx veya .xls)");
      return;
    }

    setSelectedFile(file);
    setPreviewData(null);
    setImportResult(null);
  };

  // Şablon indir
  const downloadTemplate = () => {
    // TODO: Gerçek şablon indirme işlemi
    toast.info("Şablon indirme geliştiriliyor...");
  };

  // İçe aktar
  const handleImport = async () => {
    if (!selectedFile) {
      toast.error("Dosya seçin");
      return;
    }

    try {
      const reader = new FileReader();
      reader.onload = async (event) => {
        const base64 = (event.target?.result as string).split(",")[1];
        if (!base64) {
          toast.error("Dosya okunamadı");
          return;
        }

        // TODO: Gerçek import işlemi
        toast.info("Import işlemi geliştiriliyor...");
      };
      reader.readAsDataURL(selectedFile);
    } catch (error) {
      toast.error("Dosya işleme hatası");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-foreground">Excel İçe Aktarma</h2>
        <p className="text-muted-foreground mt-1">Excel dosyasından ürünleri toplu olarak yükleyin</p>
      </div>

      <Tabs value={importSource} onValueChange={(v) => setImportSource(v as any)}>
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="generic">Genel Format</TabsTrigger>
          <TabsTrigger value="trendyol">Trendyol</TabsTrigger>
        </TabsList>

        {/* Genel Format */}
        <TabsContent value="generic" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Genel Excel Formatı</CardTitle>
              <CardDescription>
                Kendi Excel dosyanızı hazırlayın veya şablonu indirin
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Şablon Bilgisi */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h3 className="font-semibold text-blue-900 mb-2">Beklenen Sütunlar:</h3>
                <ul className="text-sm text-blue-800 space-y-1">
                  <li>• <strong>Ürün Adı</strong> (zorunlu)</li>
                  <li>• SKU</li>
                  <li>• Kategori</li>
                  <li>• Açıklama</li>
                  <li>• Fiyat (TL)</li>
                  <li>• Stok</li>
                  <li>• Min Stok</li>
                  <li>• Max Stok</li>
                  <li>• Birim</li>
                </ul>
              </div>

              {/* Şablon İndir */}
              <Button
                onClick={downloadTemplate}
                variant="outline"
                className="w-full"
              >
                <Download className="h-4 w-4 mr-2" />
                Şablon İndir
              </Button>

              {/* Dosya Yükleme */}
              <div className="border-2 border-dashed rounded-lg p-8 text-center hover:bg-muted/50 transition">
                <input
                  type="file"
                  accept=".xlsx,.xls"
                  onChange={handleFileSelect}
                  className="hidden"
                  id="file-input"
                />
                <label htmlFor="file-input" className="cursor-pointer">
                  <Upload className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
                  <p className="font-semibold">Excel dosyası seçin</p>
                  <p className="text-sm text-muted-foreground">
                    {selectedFile ? selectedFile.name : "veya sürükleyip bırakın"}
                  </p>
                </label>
              </div>

              {/* İçe Aktar Butonu */}
              {selectedFile && (
                <Button onClick={handleImport} className="w-full">
                  <Upload className="h-4 w-4 mr-2" />
                  İçe Aktar
                </Button>
              )}

              {/* Sonuçlar */}
              {importResult && (
                <Card className={importResult.success ? "border-green-200 bg-green-50" : "border-red-200 bg-red-50"}>
                  <CardContent className="pt-6">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        {importResult.success ? (
                          <CheckCircle2 className="h-5 w-5 text-green-600" />
                        ) : (
                          <AlertCircle className="h-5 w-5 text-red-600" />
                        )}
                        <span className="font-semibold">
                          {importResult.result?.success || 0} ürün başarıyla yüklendi
                        </span>
                      </div>
                      {importResult.result?.failed > 0 && (
                        <p className="text-sm text-red-600">
                          {importResult.result.failed} ürün başarısız
                        </p>
                      )}
                    </div>
                  </CardContent>
                </Card>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Trendyol Format */}
        <TabsContent value="trendyol" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Trendyol Formatı</CardTitle>
              <CardDescription>
                Trendyol'dan indirdiğiniz Excel dosyasını yükleyin
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Trendyol Bilgisi */}
              <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                <h3 className="font-semibold text-amber-900 mb-2">Trendyol Ürün Listesi:</h3>
                <p className="text-sm text-amber-800 mb-3">
                  Trendyol Seller Center'dan ürün listesini Excel olarak indirin:
                </p>
                <ol className="text-sm text-amber-800 space-y-1 list-decimal list-inside">
                  <li>Seller Center'a giriş yapın</li>
                  <li>Ürünler → Ürün Listesi</li>
                  <li>Excel'e Aktar butonuna tıklayın</li>
                  <li>İndirilen dosyayı buraya yükleyin</li>
                </ol>
              </div>

              {/* Dosya Yükleme */}
              <div className="border-2 border-dashed rounded-lg p-8 text-center hover:bg-muted/50 transition">
                <input
                  type="file"
                  accept=".xlsx,.xls"
                  onChange={handleFileSelect}
                  className="hidden"
                  id="trendyol-file-input"
                />
                <label htmlFor="trendyol-file-input" className="cursor-pointer">
                  <Upload className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
                  <p className="font-semibold">Trendyol Excel dosyasını seçin</p>
                  <p className="text-sm text-muted-foreground">
                    {selectedFile ? selectedFile.name : "veya sürükleyip bırakın"}
                  </p>
                </label>
              </div>

              {/* İçe Aktar Butonu */}
              {selectedFile && (
                <Button onClick={handleImport} className="w-full">
                  <Upload className="h-4 w-4 mr-2" />
                  İçe Aktar
                </Button>
              )}

              {/* Sonuçlar */}
              {importResult && (
                <Card className={importResult.success ? "border-green-200 bg-green-50" : "border-red-200 bg-red-50"}>
                  <CardContent className="pt-6">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        {importResult.success ? (
                          <CheckCircle2 className="h-5 w-5 text-green-600" />
                        ) : (
                          <AlertCircle className="h-5 w-5 text-red-600" />
                        )}
                        <span className="font-semibold">
                          {importResult.result?.success || 0} ürün başarıyla yüklendi
                        </span>
                      </div>
                      {importResult.result?.failed > 0 && (
                        <p className="text-sm text-red-600">
                          {importResult.result.failed} ürün başarısız
                        </p>
                      )}
                    </div>
                  </CardContent>
                </Card>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

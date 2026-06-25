import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import jsQR from "jsqr";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ChevronLeft, Upload, Trash2, Edit2, Plus, Image as ImageIcon } from "lucide-react";
import { toast } from "sonner";

interface ProductDetailProps {
  productId: number;
  onClose: () => void;
}

export default function ProductDetail({ productId, onClose }: ProductDetailProps) {
  const [isEditMode, setIsEditMode] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    sku: "",
    unitPrice: 0,
    currentStock: 0,
    minStock: 0,
    maxStock: 0,
  });

  // Ürün detaylarını getir
  const { data: product, isLoading: isLoadingProduct, refetch } = trpc.products.get.useQuery({
    id: productId,
  });

  // Ürün resimlerini getir (product.images'dan al)
  const images = product?.images || [];
  const isLoadingImages = isLoadingProduct;

  // Ürün güncelle
  const { mutate: updateProduct, isPending: isUpdating } = trpc.products.update.useMutation({
    onSuccess: () => {
      toast.success("Ürün başarıyla güncellendi");
      setIsEditMode(false);
      refetch();
    },
    onError: (error) => {
      toast.error(error.message || "Güncelleme başarısız");
    },
  });

  // Barkod state
  const [newBarcodeValue, setNewBarcodeValue] = useState("");
  const [newBarcodeType, setNewBarcodeType] = useState("CODE128");
  const [isScanningBarcode, setIsScanningBarcode] = useState(false);
  const [videoElement, setVideoElement] = useState<HTMLVideoElement | null>(null);
  const [canvasElement, setCanvasElement] = useState<HTMLCanvasElement | null>(null);

  // Barkod tarama loop
  useEffect(() => {
    if (!isScanningBarcode || !videoElement || !canvasElement) return;

    const canvas = canvasElement;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const scanInterval = setInterval(() => {
      if (videoElement.readyState === videoElement.HAVE_ENOUGH_DATA) {
        canvas.width = videoElement.videoWidth;
        canvas.height = videoElement.videoHeight;
        ctx.drawImage(videoElement, 0, 0, canvas.width, canvas.height);

        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const code = jsQR(imageData.data, imageData.width, imageData.height);

        if (code) {
          setNewBarcodeValue(code.data);
          toast.success(`Barkod okundu: ${code.data}`);
          setIsScanningBarcode(false);
        }
      }
    }, 500);

    return () => clearInterval(scanInterval);
  }, [isScanningBarcode, videoElement, canvasElement]);

  // Barkod ekle
  const { mutate: createBarcode, isPending: isCreatingBarcode } = trpc.products.createBarcode.useMutation({
    onSuccess: () => {
      toast.success("Barkod başarıyla eklendi");
      setNewBarcodeValue("");
      refetch();
    },
    onError: (error) => {
      toast.error(error.message || "Barkod ekleme başarısız");
    },
  });

  // Barkod sil
  const { mutate: deleteBarcode, isPending: isDeletingBarcode } = trpc.products.deleteBarcode.useMutation({
    onSuccess: () => {
      toast.success("Barkod başarıyla silindi");
      refetch();
    },
    onError: (error) => {
      toast.error(error.message || "Barkod silme başarısız");
    },
  });

  // Resim sil
  const { mutate: deleteImage, isPending: isDeletingImage } = trpc.products.deleteImage.useMutation({
    onSuccess: () => {
      toast.success("Resim başarıyla silindi");
      setSelectedImage(null);
      refetch();
    },
    onError: (error) => {
      toast.error(error.message || "Silme başarısız");
    },
  });

  // Resim yükle mutation
  const { mutate: uploadImage, isPending: isUploadingImageMutation } = trpc.products.uploadImage.useMutation({
    onSuccess: () => {
      toast.success("Resim başarıyla yüklendi");
      refetch();
    },
    onError: (error) => {
      toast.error(error.message || "Resim yükleme başarısız");
    },
  });

  // Resim yükle
  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Lütfen bir resim dosyası seçin");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Dosya boyutu 5MB'dan küçük olmalıdır");
      return;
    }

    setUploadingImage(true);
    try {
      const reader = new FileReader();
      reader.onload = (event) => {
        const base64 = event.target?.result as string;
        uploadImage({
          productId,
          imageData: base64,
          isPrimary: images.length === 0, // İlk resim birincil
        });
      };
      reader.readAsDataURL(file);
    } catch (error) {
      toast.error("Resim yükleme başarısız");
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSave = () => {
    if (!formData.name || !formData.sku) {
      toast.error("Ad ve SKU gerekli");
      return;
    }

    updateProduct({
      id: productId,
      ...formData,
    });
  };

  if (isLoadingProduct) {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="text-center py-8 text-muted-foreground">Yükleniyor...</div>
        </CardContent>
      </Card>
    );
  }

  if (!product) {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="text-center py-8 text-red-500">Ürün bulunamadı</div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Başlık */}
      <div className="flex items-center gap-2 mb-6">
        <Button variant="outline" size="sm" onClick={onClose}>
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <div>
          <h2 className="text-2xl font-bold">{product.name}</h2>
          <p className="text-muted-foreground">Ürün Detayları</p>
        </div>
      </div>

      <Tabs defaultValue="general" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="general">Genel</TabsTrigger>
          <TabsTrigger value="images">Resimler</TabsTrigger>
          <TabsTrigger value="barcodes">Barkodlar</TabsTrigger>
        </TabsList>

        {/* Genel Bilgiler */}
        <TabsContent value="general" className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <div>
                  <CardTitle>Ürün Bilgileri</CardTitle>
                  <CardDescription>Ürün detaylarını yönetin</CardDescription>
                </div>
                <Button
                  size="sm"
                  onClick={() => {
                    if (isEditMode) {
                      handleSave();
                    } else {
                      setFormData({
                        name: product.name || "",
                        sku: product.sku || "",
                        unitPrice: product.unitPrice || 0,
                        currentStock: product.currentStock || 0,
                        minStock: product.minStock || 0,
                        maxStock: product.maxStock || 0,
                      });
                      setIsEditMode(true);
                    }
                  }}
                  disabled={isUpdating}
                >
                  <Edit2 className="h-4 w-4 mr-2" />
                  {isEditMode ? "Kaydet" : "Düzenle"}
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {isEditMode ? (
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="name">Ürün Adı</Label>
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label htmlFor="sku">SKU</Label>
                    <Input
                      id="sku"
                      value={formData.sku}
                      onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label htmlFor="price">Birim Fiyatı (TL)</Label>
                    <Input
                      id="price"
                      type="number"
                      value={(formData.unitPrice ?? 0) / 100}
                      onChange={(e) => setFormData({ ...formData, unitPrice: Math.round(parseFloat(e.target.value) * 100) })}
                    />
                  </div>
                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <Label htmlFor="minStock">Min Stok</Label>
                      <Input
                        id="minStock"
                        type="number"
                        value={formData.minStock}
                        onChange={(e) => setFormData({ ...formData, minStock: parseInt(e.target.value) || 0 })}
                      />
                    </div>
                    <div>
                      <Label htmlFor="currentStock">Mevcut Stok</Label>
                      <Input
                        id="currentStock"
                        type="number"
                        value={formData.currentStock}
                        onChange={(e) => setFormData({ ...formData, currentStock: parseInt(e.target.value) || 0 })}
                      />
                    </div>
                    <div>
                      <Label htmlFor="maxStock">Max Stok</Label>
                      <Input
                        id="maxStock"
                        type="number"
                        value={formData.maxStock}
                        onChange={(e) => setFormData({ ...formData, maxStock: parseInt(e.target.value) || 0 })}
                      />
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div>
                    <Label className="text-muted-foreground">Ürün Adı</Label>
                    <p className="font-semibold">{product.name}</p>
                  </div>
                  <div>
                    <Label className="text-muted-foreground">SKU</Label>
                    <p className="font-mono text-sm">{product.sku || "-"}</p>
                  </div>
                  <div>
                    <Label className="text-muted-foreground">Birim Fiyatı</Label>
                    <p className="font-semibold">{((product.unitPrice ?? 0) / 100).toFixed(2)} TL</p>
                  </div>
                  <div>
                    <Label className="text-muted-foreground">Mevcut Stok</Label>
                    <p className="font-semibold">{product.currentStock ?? 0}</p>
                  </div>
                  <div>
                    <Label className="text-muted-foreground">Min Stok</Label>
                    <p className="font-semibold">{product.minStock || 0}</p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Resimler */}
        <TabsContent value="images" className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <div>
                  <CardTitle>Ürün Resimleri</CardTitle>
                  <CardDescription>Ürün fotoğraflarını yönetin</CardDescription>
                </div>
                <Dialog>
                  <DialogTrigger asChild>
                    <Button size="sm">
                      <Upload className="h-4 w-4 mr-2" />
                      Resim Yükle
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Resim Yükle</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div className="border-2 border-dashed rounded-lg p-8 text-center">
                        <Input
                          type="file"
                          accept="image/*"
                          onChange={handleImageUpload}
                          disabled={uploadingImage || isUploadingImageMutation}
                          className="hidden"
                          id="image-upload"
                        />
                        <label htmlFor="image-upload" className="cursor-pointer block">
                          <ImageIcon className="h-12 w-12 mx-auto mb-2 text-muted-foreground" />
                          <p className="text-sm text-muted-foreground">Resim seçmek için tıklayın</p>
                        </label>
                      </div>
                      {uploadingImage || isUploadingImageMutation ? (
                        <div className="text-center text-sm text-muted-foreground">Yükleniyor...</div>
                      ) : null}
                    </div>
                  </DialogContent>
                </Dialog>
              </div>
            </CardHeader>
            <CardContent>
              {images && images.length > 0 ? (
                <div className="grid grid-cols-2 gap-4">
                  {images.map((image: any) => (
                    <div key={image.id} className="relative group">
                      <img
                        src={image.imageUrl}
                        alt="Ürün"
                        className="w-full h-40 object-cover rounded-lg cursor-pointer"
                        onClick={() => setSelectedImage(image.imageUrl)}
                      />
                      <Button
                        variant="destructive"
                        size="sm"
                        className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition"
                        onClick={() => deleteImage({ imageId: image.id })}
                        disabled={isDeletingImage}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">Henüz resim eklenmemiş</div>
              )}

              {/* Seçili Resim Önizlemesi */}
              {selectedImage && (
                <Dialog open={!!selectedImage} onOpenChange={() => setSelectedImage(null)}>
                  <DialogContent className="max-w-2xl">
                    <DialogHeader>
                      <DialogTitle>Resim Önizlemesi</DialogTitle>
                    </DialogHeader>
                    <img src={selectedImage} alt="Ürün" className="w-full" />
                  </DialogContent>
                </Dialog>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Barkodlar */}
        <TabsContent value="barcodes" className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <div>
                  <CardTitle>Barkodlar</CardTitle>
                  <CardDescription>Ürüne atanmış barkodlar</CardDescription>
                </div>
                <Dialog open={isScanningBarcode || undefined} onOpenChange={setIsScanningBarcode}>
                  <DialogTrigger asChild>
                    <Button size="sm">
                      <Plus className="h-4 w-4 mr-2" />
                      Barkod Ekle
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-md">
                    <DialogHeader>
                      <DialogTitle>Yeni Barkod Ekle</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4">
                      {!isScanningBarcode ? (
                        <>
                          <div>
                            <Label htmlFor="barcode">Barkod Numarası</Label>
                            <Input
                              id="barcode"
                              placeholder="Barkod numarasını girin"
                              value={newBarcodeValue}
                              onChange={(e) => setNewBarcodeValue(e.target.value)}
                            />
                          </div>
                          <div className="flex gap-2">
                            <Button
                              className="flex-1"
                              onClick={() => {
                                if (!newBarcodeValue.trim()) {
                                  toast.error("Barkod numarası boş olamaz");
                                  return;
                                }
                                createBarcode({
                                  productId,
                                  barcode: newBarcodeValue,
                                  barcodeType: newBarcodeType,
                                });
                              }}
                              disabled={isCreatingBarcode}
                            >
                              {isCreatingBarcode ? "Ekleniyor..." : "Ekle"}
                            </Button>
                            <Button
                              variant="outline"
                              className="flex-1"
                              onClick={() => setIsScanningBarcode(true)}
                            >
                              Kameradan Tara
                            </Button>
                          </div>
                        </>
                      ) : (
                        <div className="space-y-4">
                          <div className="relative bg-black rounded-lg overflow-hidden" style={{ aspectRatio: "16/9" }}>
                            <video
                              ref={setVideoElement}
                              autoPlay
                              playsInline
                              className="w-full h-full object-cover"
                            />
                            <canvas
                              ref={setCanvasElement}
                              className="hidden"
                            />
                          </div>
                          <div className="text-sm text-muted-foreground text-center">
                            Barkodu kamera önüne tutunuz
                          </div>
                          <div className="flex gap-2">
                            <Button
                              variant="outline"
                              className="flex-1"
                              onClick={() => {
                                setIsScanningBarcode(false);
                              }}
                            >
                              İptal
                            </Button>
                            <Button
                              className="flex-1"
                              onClick={() => {
                                if (!newBarcodeValue.trim()) {
                                  toast.error("Lütfen barkodu tarayın veya girin");
                                  return;
                                }
                                createBarcode({
                                  productId,
                                  barcode: newBarcodeValue,
                                  barcodeType: newBarcodeType,
                                });
                                setIsScanningBarcode(false);
                              }}
                              disabled={isCreatingBarcode}
                            >
                              {isCreatingBarcode ? "Ekleniyor..." : "Ekle"}
                            </Button>
                          </div>
                        </div>
                      )}
                    </div>
                  </DialogContent>
                </Dialog>
              </div>
            </CardHeader>
            <CardContent>
              {product.barcodes && product.barcodes.length > 0 ? (
                <div className="space-y-2">
                  {product.barcodes.map((barcode: any) => (
                    <div
                      key={barcode.id}
                      className="flex items-center justify-between p-3 border rounded-lg"
                    >
                      <code className="text-sm font-mono">{barcode.code}</code>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          deleteBarcode({ barcodeId: barcode.id });
                        }}
                        disabled={isDeletingBarcode}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  Henüz barkod eklenmemiş
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

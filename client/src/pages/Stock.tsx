import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Plus, Edit2, Trash2, AlertCircle, Eye } from "lucide-react";
import { toast } from "sonner";
import ProductDetail from "./ProductDetail";

export default function StockPage() {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedProductId, setSelectedProductId] = useState<number | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    sku: "",
    category: "",
    unitPrice: 0,
    minStock: 0,
    maxStock: 0,
  });

  // Ürünleri getir
  const { data: products, isLoading, refetch } = trpc.products.list.useQuery();

  // Ürün oluştur
  const createMutation = trpc.products.create.useMutation({
    onSuccess: () => {
      toast.success("Ürün başarıyla oluşturuldu");
      setFormData({ name: "", sku: "", category: "", unitPrice: 0, minStock: 0, maxStock: 0 });
      setIsOpen(false);
      refetch();
    },
    onError: (error) => {
      toast.error(error.message || "Ürün oluşturulamadı");
    },
  });

  // Ürün sil
  const deleteMutation = trpc.products.delete.useMutation({
    onSuccess: () => {
      toast.success("Ürün başarıyla silindi");
      refetch();
    },
    onError: (error) => {
      toast.error(error.message || "Ürün silinemedi");
    },
  });

  const handleCreate = () => {
    if (!formData.name) {
      toast.error("Ürün adı gerekli");
      return;
    }

    createMutation.mutate({
      name: formData.name,
      sku: formData.sku || undefined,
      category: formData.category || undefined,
      unitPrice: formData.unitPrice,
      minStock: formData.minStock,
      maxStock: formData.maxStock || undefined,
    });
  };

  if (selectedProductId) {
    return (
      <ProductDetail
        productId={selectedProductId}
        onClose={() => setSelectedProductId(null)}
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* Başlık ve Oluştur Butonu */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Stok Yönetimi</h2>
          <p className="text-muted-foreground mt-1">Ürünlerinizi yönetin ve stok takibi yapın</p>
        </div>
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Yeni Ürün
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Yeni Ürün Oluştur</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="name">Ürün Adı *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Ürün adını girin"
                />
              </div>
              <div>
                <Label htmlFor="sku">SKU</Label>
                <Input
                  id="sku"
                  value={formData.sku}
                  onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                  placeholder="SKU kodu"
                />
              </div>
              <div>
                <Label htmlFor="category">Kategori</Label>
                <Input
                  id="category"
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  placeholder="Kategori"
                />
              </div>
              <div>
                <Label htmlFor="unitPrice">Birim Fiyatı (TL)</Label>
                <Input
                  id="unitPrice"
                  type="number"
                  value={formData.unitPrice}
                  onChange={(e) => setFormData({ ...formData, unitPrice: parseFloat(e.target.value) })}
                  placeholder="0.00"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="minStock">Min Stok</Label>
                  <Input
                    id="minStock"
                    type="number"
                    value={formData.minStock}
                    onChange={(e) => setFormData({ ...formData, minStock: parseInt(e.target.value) })}
                    placeholder="0"
                  />
                </div>
                <div>
                  <Label htmlFor="maxStock">Max Stok</Label>
                  <Input
                    id="maxStock"
                    type="number"
                    value={formData.maxStock}
                    onChange={(e) => setFormData({ ...formData, maxStock: parseInt(e.target.value) })}
                    placeholder="0"
                  />
                </div>
              </div>
              <Button onClick={handleCreate} disabled={createMutation.isPending} className="w-full">
                {createMutation.isPending ? "Oluşturuluyor..." : "Oluştur"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Ürün Tablosu */}
      <Card>
        <CardHeader>
          <CardTitle>Ürün Listesi</CardTitle>
          <CardDescription>Toplam {products?.length || 0} ürün</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-8 text-muted-foreground">Yükleniyor...</div>
          ) : products && products.length > 0 ? (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Ürün Adı</TableHead>
                    <TableHead>SKU</TableHead>
                    <TableHead>Kategori</TableHead>
                    <TableHead className="text-right">Stok</TableHead>
                    <TableHead className="text-right">Fiyat</TableHead>
                    <TableHead className="text-right">İşlemler</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {products.map((product) => (
                    <TableRow key={product.id}>
                      <TableCell className="font-medium">{product.name}</TableCell>
                      <TableCell>{product.sku || "-"}</TableCell>
                      <TableCell>{product.category || "-"}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-2">
                          {(product.currentStock ?? 0) < (product.minStock || 0) && (
                            <AlertCircle className="h-4 w-4 text-red-500" />
                          )}
                          {product.currentStock ?? 0}
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        {((product.unitPrice ?? 0) / 100).toFixed(2)} TL
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex gap-2 justify-end">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setSelectedProductId(product.id)}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => {
                              if (confirm("Bu ürünü silmek istediğinize emin misiniz?")) {
                                deleteMutation.mutate({ id: product.id });
                              }
                            }}
                            disabled={deleteMutation.isPending}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              Henüz ürün eklenmemiş. Yeni bir ürün ekleyin.
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

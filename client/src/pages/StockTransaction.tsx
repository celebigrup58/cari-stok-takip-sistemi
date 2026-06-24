import { useState } from "react";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ArrowUp, ArrowDown, RotateCcw, ChevronLeft } from "lucide-react";
import { toast } from "sonner";

interface StockTransactionProps {
  productId: number;
  onClose: () => void;
}

export default function StockTransaction({ productId, onClose }: StockTransactionProps) {
  const [transactionType, setTransactionType] = useState<"in" | "out" | "adjustment">("in");
  const [quantity, setQuantity] = useState("");
  const [notes, setNotes] = useState("");

  // Ürün detaylarını getir
  const { data: product, isLoading: isLoadingProduct } = trpc.products.get.useQuery({ id: productId });

  // İşlem geçmişini getir
  const { data: transactions, isLoading: isLoadingTransactions } = trpc.products.getTransactions.useQuery({
    productId,
  });

  // Stok güncelle
  const { mutate: updateStock, isPending: isUpdating } = trpc.products.updateStock.useMutation({
    onSuccess: () => {
      toast.success("Stok başarıyla güncellendi");
      setQuantity("");
      setNotes("");
    },
    onError: (error) => {
      toast.error(error.message || "Stok güncellemesi başarısız");
    },
  });

  const handleSubmit = () => {
    if (!quantity || parseInt(quantity) <= 0) {
      toast.error("Geçerli bir miktar girin");
      return;
    }

    updateStock({
      productId,
      quantity: parseInt(quantity),
      type: transactionType,
      notes: notes || undefined,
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
      <div className="flex items-center gap-2">
        <Button variant="outline" size="sm" onClick={onClose}>
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <div>
          <h2 className="text-2xl font-bold">{product.name}</h2>
          <p className="text-muted-foreground">Stok İşlemi</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Sol Taraf - İşlem Formu */}
        <div className="md:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Stok İşlemi Yap</CardTitle>
              <CardDescription>Stok giriş, çıkış veya düzeltme işlemi yapın</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* İşlem Türü */}
              <div>
                <Label className="mb-3 block">İşlem Türü</Label>
                <RadioGroup value={transactionType} onValueChange={(v) => setTransactionType(v as any)}>
                  <div className="flex items-center space-x-2 mb-3">
                    <RadioGroupItem value="in" id="type-in" />
                    <Label htmlFor="type-in" className="flex items-center gap-2 cursor-pointer">
                      <ArrowUp className="h-4 w-4 text-green-600" />
                      Stok Girişi
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2 mb-3">
                    <RadioGroupItem value="out" id="type-out" />
                    <Label htmlFor="type-out" className="flex items-center gap-2 cursor-pointer">
                      <ArrowDown className="h-4 w-4 text-red-600" />
                      Stok Çıkışı
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="adjustment" id="type-adjustment" />
                    <Label htmlFor="type-adjustment" className="flex items-center gap-2 cursor-pointer">
                      <RotateCcw className="h-4 w-4 text-blue-600" />
                      Stok Düzeltme
                    </Label>
                  </div>
                </RadioGroup>
              </div>

              {/* Miktar */}
              <div>
                <Label htmlFor="quantity">
                  {transactionType === "adjustment" ? "Yeni Stok Miktarı" : "Miktar"}
                </Label>
                <Input
                  id="quantity"
                  type="number"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  placeholder="0"
                  min="0"
                  disabled={isUpdating}
                />
              </div>

              {/* Notlar */}
              <div>
                <Label htmlFor="notes">Notlar (İsteğe Bağlı)</Label>
                <Input
                  id="notes"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="İşlem hakkında not ekleyin"
                  disabled={isUpdating}
                />
              </div>

              {/* Gönder Butonu */}
              <Button onClick={handleSubmit} disabled={isUpdating} className="w-full">
                {isUpdating ? "İşleniyor..." : "Stok İşlemini Kaydet"}
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Sağ Taraf - Ürün Bilgisi */}
        <Card>
          <CardHeader>
            <CardTitle>Ürün Bilgisi</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label className="text-muted-foreground">Mevcut Stok</Label>
              <p className="text-3xl font-bold">{product.currentStock ?? 0}</p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-muted-foreground">Min Stok</Label>
                <p className="font-semibold">{product.minStock || 0}</p>
              </div>
              <div>
                <Label className="text-muted-foreground">Max Stok</Label>
                <p className="font-semibold">{product.maxStock || "-"}</p>
              </div>
            </div>
            <div>
              <Label className="text-muted-foreground">Birim Fiyatı</Label>
              <p className="font-semibold">
                {((product.unitPrice ?? 0) / 100).toFixed(2)} TL
              </p>
            </div>
            <div>
              <Label className="text-muted-foreground">SKU</Label>
              <p className="font-mono text-sm">{product.sku || "-"}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* İşlem Geçmişi */}
      <Card>
        <CardHeader>
          <CardTitle>İşlem Geçmişi</CardTitle>
          <CardDescription>Son işlemler</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoadingTransactions ? (
            <div className="text-center py-8 text-muted-foreground">Yükleniyor...</div>
          ) : transactions && transactions.length > 0 ? (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Tarih</TableHead>
                    <TableHead>Tür</TableHead>
                    <TableHead className="text-right">Miktar</TableHead>
                    <TableHead>Notlar</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {transactions.slice(0, 10).map((transaction) => (
                    <TableRow key={transaction.id}>
                      <TableCell className="text-sm">
                        {new Date(transaction.createdAt).toLocaleDateString("tr-TR")}
                      </TableCell>
                      <TableCell>
                        <span
                          className={`px-2 py-1 rounded text-xs font-semibold ${
                            transaction.type === "in"
                              ? "bg-green-100 text-green-800"
                              : transaction.type === "out"
                              ? "bg-red-100 text-red-800"
                              : "bg-blue-100 text-blue-800"
                          }`}
                        >
                          {transaction.type === "in"
                            ? "Giriş"
                            : transaction.type === "out"
                            ? "Çıkış"
                            : "Düzeltme"}
                        </span>
                      </TableCell>
                      <TableCell className="text-right font-semibold">
                        {transaction.quantity}
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {transaction.notes || "-"}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              Henüz işlem yapılmamış
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

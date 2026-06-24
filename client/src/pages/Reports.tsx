import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { Download, Calendar } from "lucide-react";
import { toast } from "sonner";

export default function Reports() {
  const [dateRange, setDateRange] = useState("month");

  // Örnek veriler
  const stockData = [
    { name: "Pazartesi", giriş: 120, çıkış: 80 },
    { name: "Salı", giriş: 150, çıkış: 100 },
    { name: "Çarşamba", giriş: 100, çıkış: 120 },
    { name: "Perşembe", giriş: 200, çıkış: 90 },
    { name: "Cuma", giriş: 180, çıkış: 110 },
    { name: "Cumartesi", giriş: 90, çıkış: 140 },
    { name: "Pazar", giriş: 110, çıkış: 100 },
  ];

  const categoryData = [
    { name: "Kategori A", value: 35 },
    { name: "Kategori B", value: 25 },
    { name: "Kategori C", value: 20 },
    { name: "Kategori D", value: 20 },
  ];

  const COLORS = ["#3b82f6", "#10b981", "#f59e0b", "#ef4444"];

  const revenueData = [
    { name: "Ocak", gelir: 4000, gider: 2400 },
    { name: "Şubat", gelir: 3000, gider: 1398 },
    { name: "Mart", gelir: 2000, gider: 9800 },
    { name: "Nisan", gelir: 2780, gider: 3908 },
    { name: "Mayıs", gelir: 1890, gider: 4800 },
    { name: "Haziran", gelir: 2390, gider: 3800 },
  ];

  const handleExport = (type: string) => {
    toast.info(`${type} raporu indirilmeye hazırlanıyor...`);
    // TODO: Gerçek export işlemi
  };

  return (
    <div className="space-y-6">
      {/* Başlık */}
      <div>
        <h2 className="text-2xl font-bold text-foreground">Raporlar</h2>
        <p className="text-muted-foreground mt-1">Stok, satış ve finansal raporlar</p>
      </div>

      {/* Tarih Aralığı Seçimi */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Calendar className="h-5 w-5 text-muted-foreground" />
              <span className="font-semibold">Tarih Aralığı</span>
            </div>
            <div className="flex gap-2">
              {["week", "month", "quarter", "year"].map((range) => (
                <Button
                  key={range}
                  variant={dateRange === range ? "default" : "outline"}
                  size="sm"
                  onClick={() => setDateRange(range)}
                >
                  {range === "week"
                    ? "Bu Hafta"
                    : range === "month"
                    ? "Bu Ay"
                    : range === "quarter"
                    ? "Bu Çeyrek"
                    : "Bu Yıl"}
                </Button>
              ))}
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Sekmeler */}
      <Tabs defaultValue="stock" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="stock">Stok</TabsTrigger>
          <TabsTrigger value="category">Kategoriler</TabsTrigger>
          <TabsTrigger value="revenue">Gelir</TabsTrigger>
          <TabsTrigger value="summary">Özet</TabsTrigger>
        </TabsList>

        {/* Stok Raporu */}
        <TabsContent value="stock" className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <div>
                  <CardTitle>Stok Giriş/Çıkış</CardTitle>
                  <CardDescription>Haftalık stok hareketi</CardDescription>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleExport("Stok")}
                >
                  <Download className="h-4 w-4 mr-2" />
                  İndir
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={stockData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="giriş" fill="#10b981" />
                  <Bar dataKey="çıkış" fill="#ef4444" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Kategori Raporu */}
        <TabsContent value="category" className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <div>
                  <CardTitle>Stok Dağılımı</CardTitle>
                  <CardDescription>Kategorilere göre stok yüzdesi</CardDescription>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleExport("Kategori")}
                >
                  <Download className="h-4 w-4 mr-2" />
                  İndir
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={categoryData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, value }) => `${name}: ${value}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {categoryData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Gelir Raporu */}
        <TabsContent value="revenue" className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <div>
                  <CardTitle>Gelir/Gider Analizi</CardTitle>
                  <CardDescription>Aylık gelir ve gider karşılaştırması</CardDescription>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleExport("Gelir")}
                >
                  <Download className="h-4 w-4 mr-2" />
                  İndir
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={revenueData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="gelir" stroke="#10b981" strokeWidth={2} />
                  <Line type="monotone" dataKey="gider" stroke="#ef4444" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Özet Raporu */}
        <TabsContent value="summary" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Stok Özeti</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Toplam Ürün</span>
                  <span className="font-semibold">245</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Toplam Stok Değeri</span>
                  <span className="font-semibold">125.450 TL</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Min Stokta Ürün</span>
                  <span className="font-semibold text-red-600">12</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Stok Hareketleri</span>
                  <span className="font-semibold">1.234</span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Finansal Özeti</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Toplam Alacak</span>
                  <span className="font-semibold text-green-600">45.200 TL</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Toplam Borç</span>
                  <span className="font-semibold text-red-600">-28.500 TL</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Net Bakiye</span>
                  <span className="font-semibold text-green-600">16.700 TL</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Ortalama İşlem</span>
                  <span className="font-semibold">450 TL</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

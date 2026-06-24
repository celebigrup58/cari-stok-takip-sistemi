import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BarChart3, Package, QrCode, Upload } from "lucide-react";
import { useLocation } from "wouter";
import DashboardLayout from "@/components/DashboardLayout";
import StockPage from "./Stock";
import BarcodeScanner from "./BarcodeScanner";
import ExcelImport from "./ExcelImport";

export default function Dashboard() {
  const { user, isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle>Cari & Stok Takip Sistemi</CardTitle>
            <CardDescription>Giriş yapın devam etmek için</CardDescription>
          </CardHeader>
          <CardContent>
            <Button 
              onClick={() => setLocation("/login")}
              className="w-full"
            >
              Giriş Yap
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Hoşgeldin Başlığı */}
        <div className="border-b pb-6">
          <h1 className="text-3xl font-bold text-foreground">
            Hoşgeldiniz, {user?.name || "Kullanıcı"}!
          </h1>
          <p className="text-muted-foreground mt-2">
            Stok ve cari yönetim sisteminize hoşgeldiniz
          </p>
        </div>

        {/* Ana Sekmeler */}
        <Tabs defaultValue="stock" className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="stock" className="flex items-center gap-2">
              <Package className="h-4 w-4" />
              <span className="hidden sm:inline">Stok</span>
            </TabsTrigger>
            <TabsTrigger value="barcode" className="flex items-center gap-2">
              <QrCode className="h-4 w-4" />
              <span className="hidden sm:inline">Barkod</span>
            </TabsTrigger>
            <TabsTrigger value="import" className="flex items-center gap-2">
              <Upload className="h-4 w-4" />
              <span className="hidden sm:inline">İçe Aktar</span>
            </TabsTrigger>
            <TabsTrigger value="reports" className="flex items-center gap-2">
              <BarChart3 className="h-4 w-4" />
              <span className="hidden sm:inline">Raporlar</span>
            </TabsTrigger>
          </TabsList>

          {/* Stok Sekmesi */}
          <TabsContent value="stock" className="mt-6">
            <StockPage />
          </TabsContent>

          {/* Barkod Sekmesi */}
          <TabsContent value="barcode" className="mt-6">
            <BarcodeScanner />
          </TabsContent>

          {/* İçe Aktar Sekmesi */}
          <TabsContent value="import" className="mt-6">
            <ExcelImport />
          </TabsContent>

          {/* Raporlar Sekmesi */}
          <TabsContent value="reports" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Raporlar</CardTitle>
                <CardDescription>Stok ve satış raporları</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  Raporlar özelliği yakında eklenecek
                </p>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
}

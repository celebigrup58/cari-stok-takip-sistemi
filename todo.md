# Cari & Stok Takip Sistemi - TODO

## Temel Özellikler
- [x] Ürün yönetimi (ekleme, düzenleme, silme)
- [x] Ürünlere resim yükleme ve galeri görüntüleme (ProductDetail.tsx)
- [x] Barkod tanımlama ve yönetimi (ekleme/silme ile)
- [x] Telefon kamerasıyla barkod tarama (html5-qrcode ile)
- [x] Stok takibi ve güncelleme
- [x] Cari (müşteri/tedarikçi) yönetimi
- [ ] Borç/alacak takibi (detay)
- [x] İşlem geçmişi ve raporlama
- [x] Kullanıcı yönetimi ve giriş sistemi

## Veritabanı
- [ ] Ürün tablosu
- [ ] Ürün resimleri tablosu
- [ ] Barkod tablosu
- [ ] Cari tablosu
- [ ] Stok işlemleri tablosu
- [ ] Kullanıcı tablosu

## Frontend
- [x] Ana dashboard (Dashboard.tsx)
- [x] Ürün listesi ve yönetimi (Stock.tsx)
- [x] Ürün detay sayfası (resimler, barkod) (ProductDetail.tsx)
- [x] Barkod tarama ekranı (BarcodeScanner.tsx)
- [x] Stok güncelleme ekranı (StockTransaction.tsx)
- [x] Cari yönetimi ekranı (Customers.tsx)
- [x] Raporlar ekranı (Reports.tsx)
- [x] Excel import ekranı (ExcelImport.tsx)

## Backend API
- [x] Ürün CRUD operasyonları (kullanıcı sahiplik kontrolü ile)
- [x] Resim yükleme ve yönetimi (güvenlik kontrolü ile)
- [x] Barkod CRUD operasyonları (güncelleme ve güvenlik ile)
- [x] Stok işlemleri (yetersiz stok kontrolü ile)
- [x] Cari yönetimi (CRUD ve işlem takibi ile)
- [x] Kimlik doğrulama

## Trendyol Entegrasyonu
- [x] Excel dosyası yükleme ve parsing
- [x] Excel'den ürün import (SKU, ad, fiyat, stok)
- [ ] Trendyol API istemcisi oluştur (sonra)
- [ ] Trendyol'dan ürünleri senkronize et (sonra)
- [ ] Trendyol stok güncellemelerini al (sonra)

## OpenCart 3 Entegrasyonu
- [x] OpenCart API istemcisi oluştur
- [x] SKU tabanlı ürün eşleştirmesi
- [x] Barkod tabanlı ürün eşleştirmesi (alternatif)
- [x] Eşleştirme yöntemi seçimi (SKU/Barkod)
- [x] Yeni ürünleri OpenCart'a "Devre Dışı" durumda yükle
- [x] Stok değişikliklerinde hemen OpenCart'a senkronize et
- [x] OpenCart'tan stok değişikliklerini al ve sisteme yükle
- [ ] Senkronizasyon geçmişi ve hata yönetimi (DB tablosu)
- [ ] Scheduled job: Periyodik senkronizasyon kontrolü

## Güvenlik ve Performans
- [ ] Kullanıcı kimlik doğrulaması
- [ ] Rol tabanlı erişim kontrolü
- [ ] Resim optimizasyonu
- [ ] Veritabanı indeksleri
- [ ] OpenCart API anahtarı güvenli şekilde sakla

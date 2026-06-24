# Cari & Stok Takip Sistemi - TODO

## Temel Özellikler
- [ ] Ürün yönetimi (ekleme, düzenleme, silme)
- [ ] Ürünlere resim yükleme ve galeri görüntüleme
- [ ] Barkod tanımlama ve yönetimi
- [ ] Telefon kamerasıyla barkod tarama
- [ ] Stok takibi ve güncelleme
- [ ] Cari (müşteri/tedarikçi) yönetimi
- [ ] Borç/alacak takibi
- [ ] İşlem geçmişi ve raporlama
- [ ] Kullanıcı yönetimi ve giriş sistemi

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
- [ ] Ürün detay sayfası (resimler, barkod)
- [x] Barkod tarama ekranı (BarcodeScanner.tsx)
- [ ] Stok güncelleme ekranı
- [ ] Cari yönetimi ekranı
- [ ] Raporlar ekranı
- [x] Excel import ekranı (ExcelImport.tsx)

## Backend API
- [x] Ürün CRUD operasyonları (kullanıcı sahiplik kontrolü ile)
- [x] Resim yükleme ve yönetimi (güvenlik kontrolü ile)
- [x] Barkod CRUD operasyonları (güncelleme ve güvenlik ile)
- [x] Stok işlemleri (yetersiz stok kontrolü ile)
- [ ] Cari yönetimi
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

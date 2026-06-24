import * as XLSX from "xlsx";
import * as db from "./db-products";

/**
 * Excel dosyasından ürün verilerini parse et
 */
export interface ImportedProduct {
  name: string;
  sku?: string;
  category?: string;
  description?: string;
  unitPrice?: number;
  currentStock?: number;
  minStock?: number;
  maxStock?: number;
  unit?: string;
}

/**
 * Excel buffer'ından ürünleri parse et
 * Beklenen sütunlar: Ürün Adı, SKU, Kategori, Açıklama, Fiyat, Stok, Min Stok, Max Stok, Birim
 */
export async function parseExcelProducts(
  buffer: Buffer
): Promise<ImportedProduct[]> {
  try {
    const workbook = XLSX.read(buffer, { type: "buffer" });
    const worksheet = workbook.Sheets[workbook.SheetNames[0]];
    
    if (!worksheet) {
      throw new Error("No worksheet found in Excel file");
    }

    // Excel'i JSON'a çevir
    const rows = XLSX.utils.sheet_to_json(worksheet, {
      defval: "",
    }) as Record<string, unknown>[];

    if (rows.length === 0) {
      throw new Error("No data found in Excel file");
    }

    // Sütun adlarını normalize et (Türkçe ve İngilizce destekle)
    const products: ImportedProduct[] = [];

    for (const row of rows) {
      // Sütun adlarını normalize et
      const normalizedRow: Record<string, unknown> = {};
      for (const [key, value] of Object.entries(row)) {
        const lowerKey = key.toLowerCase().trim();
        normalizedRow[lowerKey] = value;
      }

      // Ürün adı zorunlu
      const name =
        (normalizedRow["ürün adı"] ||
          normalizedRow["ürün"] ||
          normalizedRow["name"] ||
          normalizedRow["product name"]) as string;

      if (!name || typeof name !== "string" || name.trim() === "") {
        continue; // Boş satırları atla
      }

      const unitPrice = parseFloat(
        (normalizedRow["fiyat"] ||
          normalizedRow["price"] ||
          normalizedRow["birim fiyatı"] ||
          "0") as string
      );
      const currentStock = parseInt(
        (normalizedRow["stok"] ||
          normalizedRow["stock"] ||
          normalizedRow["mevcut stok"] ||
          "0") as string
      );
      const minStock = parseInt(
        (normalizedRow["min stok"] ||
          normalizedRow["min stock"] ||
          normalizedRow["minimum stok"] ||
          "0") as string
      );
      const maxStockStr = normalizedRow["max stok"] ||
        normalizedRow["max stock"] ||
        normalizedRow["maksimum stok"];
      const maxStock = maxStockStr ? parseInt(maxStockStr as string) : undefined;

      const product: ImportedProduct = {
        name: name.trim(),
        sku: (normalizedRow["sku"] || normalizedRow["kod"]) as string | undefined,
        category: (normalizedRow["kategori"] || normalizedRow["category"]) as
          | string
          | undefined,
        description: (normalizedRow["açıklama"] ||
          normalizedRow["description"]) as string | undefined,
        unit: (normalizedRow["birim"] || normalizedRow["unit"] || "Adet") as
          | string
          | undefined,
        unitPrice: isNaN(unitPrice) ? 0 : unitPrice,
        currentStock: isNaN(currentStock) ? 0 : currentStock,
        minStock: isNaN(minStock) ? 0 : minStock,
        maxStock: isNaN(maxStock as number) ? undefined : maxStock,
      };

      products.push(product);
    }

    return products;
  } catch (error) {
    console.error("[Import] Failed to parse Excel:", error);
    throw error;
  }
}

/**
 * Ürünleri veritabanına ekle
 */
export async function importProductsToDatabase(
  userId: number,
  products: ImportedProduct[],
  onProgress?: (current: number, total: number) => void
): Promise<{
  success: number;
  failed: number;
  errors: Array<{ row: number; product: string; error: string }>;
}> {
  const result = {
    success: 0,
    failed: 0,
    errors: [] as Array<{ row: number; product: string; error: string }>,
  };

  for (let i = 0; i < products.length; i++) {
    const product = products[i];

    try {
      // SKU varsa ve zaten var mı kontrol et
      if (product.sku) {
        const existing = await db.getProductBySku(userId, product.sku);
        if (existing) {
          result.errors.push({
            row: i + 2, // Excel satır numarası (başlık + 1)
            product: product.name,
            error: `SKU "${product.sku}" zaten mevcut`,
          });
          result.failed++;
          continue;
        }
      }

      // Ürünü oluştur
      const created = await db.createProduct(userId, {
        name: product.name,
        sku: product.sku || null,
        category: product.category || null,
        description: product.description || null,
        unit: product.unit || "Adet",
        unitPrice: product.unitPrice ?? 0,
        currentStock: product.currentStock ?? 0,
        minStock: product.minStock ?? 0,
        maxStock: product.maxStock ?? undefined,
        userId,
      });

      if (created) {
        result.success++;
      } else {
        result.failed++;
        result.errors.push({
          row: i + 2,
          product: product.name,
          error: "Veritabanına kaydedilemedi",
        });
      }
    } catch (error) {
      result.failed++;
      result.errors.push({
        row: i + 2,
        product: product.name,
        error: error instanceof Error ? error.message : "Bilinmeyen hata",
      });
    }

    if (onProgress) {
      onProgress(i + 1, products.length);
    }
  }

  return result;
}

/**
 * Trendyol Excel formatını destekle
 * Trendyol'dan indirilen Excel dosyasını parse et
 */
export async function parseTrendyolExcel(
  buffer: Buffer
): Promise<ImportedProduct[]> {
  try {
    const workbook = XLSX.read(buffer, { type: "buffer" });
    const worksheet = workbook.Sheets[workbook.SheetNames[0]];

    if (!worksheet) {
      throw new Error("No worksheet found in Excel file");
    }

    const rows = XLSX.utils.sheet_to_json(worksheet, {
      defval: "",
    }) as Record<string, unknown>[];

    if (rows.length === 0) {
      throw new Error("No data found in Excel file");
    }

    const products: ImportedProduct[] = [];

    for (const row of rows) {
      // Trendyol sütun adlarını normalize et
      const normalizedRow: Record<string, unknown> = {};
      for (const [key, value] of Object.entries(row)) {
        const lowerKey = key.toLowerCase().trim();
        normalizedRow[lowerKey] = value;
      }

      // Trendyol'da ürün adı "ürün adı" veya "product name"
      const name = (normalizedRow["ürün adı"] ||
        normalizedRow["product name"] ||
        normalizedRow["name"]) as string;

      if (!name || typeof name !== "string" || name.trim() === "") {
        continue;
      }

      const unitPrice = parseFloat(
        (normalizedRow["satış fiyatı"] ||
          normalizedRow["price"] ||
          normalizedRow["liste fiyatı"] ||
          "0") as string
      );
      const currentStock = parseInt(
        (normalizedRow["stok"] ||
          normalizedRow["stock"] ||
          normalizedRow["mevcut stok"] ||
          "0") as string
      );

      const product: ImportedProduct = {
        name: name.trim(),
        sku: (normalizedRow["sku"] || normalizedRow["barcode"]) as
          | string
          | undefined,
        category: (normalizedRow["kategori"] ||
          normalizedRow["category"]) as string | undefined,
        description: (normalizedRow["açıklama"] ||
          normalizedRow["description"]) as string | undefined,
        unit: "Adet",
        unitPrice: isNaN(unitPrice) ? 0 : unitPrice,
        currentStock: isNaN(currentStock) ? 0 : currentStock,
        minStock: 0,
        maxStock: undefined,
      };

      products.push(product);
    }

    return products;
  } catch (error) {
    console.error("[Import] Failed to parse Trendyol Excel:", error);
    throw error;
  }
}

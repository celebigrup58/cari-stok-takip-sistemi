import { z } from "zod";
import { protectedProcedure, router } from "../_core/trpc";
import {
  parseExcelProducts,
  parseTrendyolExcel,
  importProductsToDatabase,
} from "../import-excel";

export const importRouter = router({
  /**
   * Excel dosyasını parse et ve ürünleri göster
   */
  previewExcel: protectedProcedure
    .input(
      z.object({
        fileData: z.string(), // Base64 encoded file
        source: z.enum(["generic", "trendyol"]).default("generic"),
      })
    )
    .mutation(async ({ input }) => {
      try {
        // Base64'ten buffer'a çevir
        const buffer = Buffer.from(input.fileData, "base64");

        // Excel'i parse et
        let products;
        if (input.source === "trendyol") {
          products = await parseTrendyolExcel(buffer);
        } else {
          products = await parseExcelProducts(buffer);
        }

        return {
          success: true,
          products,
          count: products.length,
        };
      } catch (error) {
        console.error("[Import] Failed to preview Excel:", error);
        return {
          success: false,
          error: error instanceof Error ? error.message : "Failed to parse Excel",
          products: [],
          count: 0,
        };
      }
    }),

  /**
   * Excel dosyasından ürünleri import et
   */
  importExcel: protectedProcedure
    .input(
      z.object({
        fileData: z.string(), // Base64 encoded file
        source: z.enum(["generic", "trendyol"]).default("generic"),
      })
    )
    .mutation(async ({ ctx, input }) => {
      try {
        // Base64'ten buffer'a çevir
        const buffer = Buffer.from(input.fileData, "base64");

        // Excel'i parse et
        let products;
        if (input.source === "trendyol") {
          products = await parseTrendyolExcel(buffer);
        } else {
          products = await parseExcelProducts(buffer);
        }

        if (products.length === 0) {
          return {
            success: false,
            error: "Excel dosyasında ürün bulunamadı",
            result: null,
          };
        }

        // Veritabanına import et
        const result = await importProductsToDatabase(
          ctx.user.id,
          products,
          (current, total) => {
            console.log(`[Import] Progress: ${current}/${total}`);
          }
        );

        return {
          success: true,
          result,
        };
      } catch (error) {
        console.error("[Import] Failed to import Excel:", error);
        return {
          success: false,
          error: error instanceof Error ? error.message : "Import failed",
          result: null,
        };
      }
    }),

  /**
   * Örnek Excel şablonu indir
   */
  downloadTemplate: protectedProcedure
    .input(z.object({ source: z.enum(["generic", "trendyol"]).default("generic") }))
    .query(async ({ input }) => {
      const isGeneric = input.source === "generic";

      const genericTemplate = [
        {
          "Ürün Adı": "Örnek Ürün 1",
          SKU: "SKU001",
          Kategori: "Elektronik",
          Açıklama: "Ürün açıklaması",
          Fiyat: "100.00",
          Stok: "50",
          "Min Stok": "10",
          "Max Stok": "100",
          Birim: "Adet",
        },
        {
          "Ürün Adı": "Örnek Ürün 2",
          SKU: "SKU002",
          Kategori: "Giyim",
          Açıklama: "Ürün açıklaması 2",
          Fiyat: "50.00",
          Stok: "100",
          "Min Stok": "20",
          "Max Stok": "200",
          Birim: "Adet",
        },
      ];

      const trendyolTemplate = [
        {
          "Ürün Adı": "Trendyol Ürün 1",
          SKU: "TREND001",
          Kategori: "Elektronik",
          Açıklama: "Trendyol ürünü",
          "Satış Fiyatı": "150.00",
          Stok: "75",
        },
        {
          "Ürün Adı": "Trendyol Ürün 2",
          SKU: "TREND002",
          Kategori: "Giyim",
          Açıklama: "Trendyol ürünü 2",
          "Satış Fiyatı": "75.00",
          Stok: "120",
        },
      ];

      const template = isGeneric ? genericTemplate : trendyolTemplate;

      const genericColumns = [
        "Ürün Adı",
        "SKU",
        "Kategori",
        "Açıklama",
        "Fiyat",
        "Stok",
        "Min Stok",
        "Max Stok",
        "Birim",
      ];

      const trendyolColumns = [
        "Ürün Adı",
        "SKU",
        "Kategori",
        "Açıklama",
        "Satış Fiyatı",
        "Stok",
      ];

      const columns = isGeneric ? genericColumns : trendyolColumns;

      return {
        template,
        columns,
      };
    }),
});

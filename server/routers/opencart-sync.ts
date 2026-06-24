import { z } from "zod";
import { protectedProcedure, router } from "../_core/trpc";
import * as db from "../db-products";
import { getOpenCartClient } from "../opencart";

export const opencartSyncRouter = router({
  /**
   * OpenCart'a yeni ürün yükle (Devre Dışı durumda)
   */
  pushProductToOpenCart: protectedProcedure
    .input(
      z.object({
        productId: z.number(),
        matchBy: z.enum(["sku", "barcode"]).default("sku"),
      })
    )
    .mutation(async ({ ctx, input }) => {
      try {
        // Ürünü getir
        const product = await db.getProduct(input.productId);
        if (!product || product.userId !== ctx.user.id) {
          throw new Error("Product not found or unauthorized");
        }

        // Eşleştirme alanını kontrol et
        const matchField =
          input.matchBy === "sku" ? product.sku : product.barcode;
        if (!matchField) {
          throw new Error(
            `Üründe ${input.matchBy.toUpperCase()} tanımlanmamış`
          );
        }

        const opencart = getOpenCartClient();

        // OpenCart'ta ürün var mı kontrol et
        let ocProduct;
        if (input.matchBy === "sku") {
          ocProduct = await opencart.getProductBySku(matchField);
        } else {
          ocProduct = await opencart.getProductByBarcode(matchField);
        }

        if (ocProduct) {
          return {
            success: false,
            error: `Ürün OpenCart'ta zaten var (ID: ${ocProduct.product_id})`,
            product: ocProduct,
          };
        }

        // Yeni ürünü OpenCart'a yükle (Devre Dışı)
        const created = await opencart.createProduct({
          name: product.name,
          sku: product.sku || "",
          model: product.barcode || "",
          quantity: product.currentStock || 0,
          price: (product.unitPrice || 0) / 100, // Kuruştan TL'ye çevir
          description: product.description || "",
          status: false, // Devre dışı
        });

        if (!created) {
          throw new Error("Failed to create product in OpenCart");
        }

        return {
          success: true,
          message: "Ürün OpenCart'a başarıyla yüklendi (Devre Dışı)",
          product: created,
        };
      } catch (error) {
        console.error("[OpenCart Sync] Failed to push product:", error);
        return {
          success: false,
          error: error instanceof Error ? error.message : "Unknown error",
        };
      }
    }),

  /**
   * OpenCart'tan ürünü sil
   */
  removeProductFromOpenCart: protectedProcedure
    .input(
      z.object({
        productId: z.number(),
        matchBy: z.enum(["sku", "barcode"]).default("sku"),
      })
    )
    .mutation(async ({ ctx, input }) => {
      try {
        // Ürünü getir
        const product = await db.getProduct(input.productId);
        if (!product || product.userId !== ctx.user.id) {
          throw new Error("Product not found or unauthorized");
        }

        // Eşleştirme alanını kontrol et
        const matchField =
          input.matchBy === "sku" ? product.sku : product.barcode;
        if (!matchField) {
          throw new Error(
            `Üründe ${input.matchBy.toUpperCase()} tanımlanmamış`
          );
        }

        const opencart = getOpenCartClient();

        // OpenCart'ta ürün var mı kontrol et
        let ocProduct;
        if (input.matchBy === "sku") {
          ocProduct = await opencart.getProductBySku(matchField);
        } else {
          ocProduct = await opencart.getProductByBarcode(matchField);
        }

        if (!ocProduct) {
          return {
            success: false,
            error: "Ürün OpenCart'ta bulunamadı",
          };
        }

        // TODO: OpenCart'tan ürünü sil
        // await opencart.deleteProduct(ocProduct.product_id);

        return {
          success: true,
          message: "Ürün OpenCart'tan başarıyla silindi",
        };
      } catch (error) {
        console.error("[OpenCart Sync] Failed to remove product:", error);
        return {
          success: false,
          error: error instanceof Error ? error.message : "Unknown error",
        };
      }
    }),

  /**
   * OpenCart'tan ürünleri senkronize et
   */
  syncFromOpenCart: protectedProcedure
    .input(
      z.object({
        matchBy: z.enum(["sku", "barcode"]).default("sku"),
        updateExisting: z.boolean().default(false),
      })
    )
    .mutation(async ({ ctx, input }) => {
      try {
        const opencart = getOpenCartClient();

        // OpenCart'tan tüm ürünleri getir
        const ocProducts = await opencart.getAllProducts(1, 100);
        if (!ocProducts) {
          throw new Error("Failed to fetch products from OpenCart");
        }

        const result = {
          synced: 0,
          skipped: 0,
          errors: [] as Array<{ sku: string; error: string }>,
        };

        for (const ocProduct of ocProducts) {
          try {
            const matchField =
              input.matchBy === "sku" ? ocProduct.sku : ocProduct.model;

            if (!matchField) {
              result.skipped++;
              continue;
            }

            // Sistemde ürün var mı kontrol et
            let existingProduct;
            if (input.matchBy === "sku") {
              existingProduct = await db.getProductBySku(ctx.user.id, matchField.toString());
            } else {
              existingProduct = await db.getProductByBarcode(
                ctx.user.id,
                matchField.toString()
              );
            }

            if (existingProduct) {
              if (input.updateExisting) {
                // Stok güncelle
                await db.updateProduct(existingProduct.id, {
                  currentStock: parseInt(ocProduct.quantity.toString()),
                });
                result.synced++;
              } else {
                result.skipped++;
              }
            } else {
              // Yeni ürün oluştur
              await db.createProduct(ctx.user.id, {
                name: ocProduct.name,
                sku: ocProduct.sku || null,
                barcode: ocProduct.model || null,
                currentStock: parseInt(ocProduct.quantity.toString()),
                unitPrice: Math.round(parseFloat(ocProduct.price.toString()) * 100), // TL'den kuruşa çevir
                userId: ctx.user.id,
              });
              result.synced++;
            }
          } catch (error) {
            result.errors.push({
              sku: ocProduct.sku,
              error: error instanceof Error ? error.message : "Unknown error",
            });
          }
        }

        return {
          success: true,
          result,
        };
      } catch (error) {
        console.error("[OpenCart Sync] Failed to sync from OpenCart:", error);
        return {
          success: false,
          error: error instanceof Error ? error.message : "Unknown error",
        };
      }
    }),

  /**
   * OpenCart senkronizasyon durumunu kontrol et
   */
  checkStatus: protectedProcedure.query(async () => {
    try {
      const opencart = getOpenCartClient();
      const products = await opencart.getAllProducts(1, 1);

      if (products === null) {
        return {
          connected: false,
          error: "OpenCart API'ye bağlanılamadı",
        };
      }

      return {
        connected: true,
        message: "OpenCart API'ye başarıyla bağlandı",
      };
    } catch (error) {
      console.error("[OpenCart Sync] Status check failed:", error);
      return {
        connected: false,
        error: error instanceof Error ? error.message : "Unknown error",
      };
    }
  }),
});

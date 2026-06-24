import { z } from "zod";
import { protectedProcedure, router } from "../_core/trpc";
import * as db from "../db-products";
import { storagePut } from "../storage";
import { getOpenCartClient } from "../opencart";

export const productsRouter = router({
  /**
   * Ürün Listeleme
   */
  list: protectedProcedure.query(async ({ ctx }) => {
    return await db.getUserProducts(ctx.user.id);
  }),

  /**
   * Ürün Detayı (resimleri ve barkodları ile)
   */
  get: protectedProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ ctx, input }) => {
      const product = await db.getProduct(input.id);
      if (!product) return null;

      // Kullanıcının ürünü olup olmadığını kontrol et
      if (product.userId !== ctx.user.id) {
        return null;
      }

      const images = await db.getProductImages(input.id);
      const barcodes = await db.getProductBarcodes(input.id);

      return {
        ...product,
        images,
        barcodes,
      };
    }),

  /**
   * Ürün Oluştur
   */
  create: protectedProcedure
    .input(
      z.object({
        name: z.string().min(1),
        description: z.string().optional(),
        sku: z.string().optional(),
        category: z.string().optional(),
        unit: z.string().default("Adet"),
        minStock: z.number().default(0),
        maxStock: z.number().optional(),
        unitPrice: z.number().default(0),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const product = await db.createProduct(ctx.user.id, {
        name: input.name,
        description: input.description || null,
        sku: input.sku || null,
        category: input.category || null,
        unit: input.unit,
        minStock: input.minStock,
        maxStock: input.maxStock || null,
        unitPrice: input.unitPrice,
        currentStock: 0,
        userId: ctx.user.id,
      });

      return product;
    }),

  /**
   * Ürün Güncelle
   */
  update: protectedProcedure
    .input(
      z.object({
        id: z.number(),
        name: z.string().optional(),
        description: z.string().optional(),
        sku: z.string().optional(),
        category: z.string().optional(),
        unit: z.string().optional(),
        minStock: z.number().optional(),
        maxStock: z.number().optional(),
        unitPrice: z.number().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      // Ürünün var olup olmadığını ve kullanıcıya ait olup olmadığını kontrol et
      const product = await db.getProduct(input.id);
      if (!product || product.userId !== ctx.user.id) {
        throw new Error("Product not found or unauthorized");
      }

      const { id, ...data } = input;
      return await db.updateProduct(id, data);
    }),

  /**
   * Ürün Sil
   */
  delete: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ ctx, input }) => {
      // Ürünün var olup olmadığını ve kullanıcıya ait olup olmadığını kontrol et
      const product = await db.getProduct(input.id);
      if (!product || product.userId !== ctx.user.id) {
        throw new Error("Product not found or unauthorized");
      }

      return await db.deleteProduct(input.id);
    }),

  /**
   * Resim Yükle
   */
  uploadImage: protectedProcedure
    .input(
      z.object({
        productId: z.number(),
        imageData: z.string(), // Base64 encoded image
        isPrimary: z.boolean().default(false),
      })
    )
    .mutation(async ({ ctx, input }) => {
      try {
        // Ürünün var olup olmadığını ve kullanıcıya ait olup olmadığını kontrol et
        const product = await db.getProduct(input.productId);
        if (!product || product.userId !== ctx.user.id) {
          throw new Error("Product not found or unauthorized");
        }

        // Base64'ten buffer'a çevir
        const buffer = Buffer.from(input.imageData, "base64");

        // S3'e yükle
        const result = await storagePut(
          `products/${input.productId}/${Date.now()}.jpg`,
          buffer,
          "image/jpeg"
        );

        if (!result) {
          throw new Error("Failed to upload image to storage");
        }

        // Veritabanına kaydet
        const image = await db.addProductImage(input.productId, {
          imageUrl: result.url,
          imageKey: result.key,
          isPrimary: input.isPrimary ? 1 : 0,
        });

        return image;
      } catch (error) {
        console.error("[Products] Failed to upload image:", error);
        throw error;
      }
    }),

  /**
   * Resim Sil
   */
  deleteImage: protectedProcedure
    .input(z.object({ imageId: z.number() }))
    .mutation(async ({ ctx, input }) => {
      // Resmin var olup olmadığını kontrol et
      const image = await db.getProductImage(input.imageId);
      if (!image) {
        throw new Error("Image not found");
      }

      // Ürünün kullanıcıya ait olup olmadığını kontrol et
      const product = await db.getProduct(image.productId);
      if (!product || product.userId !== ctx.user.id) {
        throw new Error("Unauthorized");
      }

      // Storage'dan resmi sil (S3 key kullan)
      try {
        // TODO: S3'ten resmi sil - storage.ts'de deleteFile fonksiyonu eklenecek
        // await storageDelete(image.imageKey);
      } catch (error) {
        console.error("[Products] Failed to delete image from storage:", error);
        // Storage silme başarısız olsa da DB'den silelim
      }

      return await db.deleteProductImage(input.imageId);
    }),

  /**
   * Barkod Oluştur
   */
  createBarcode: protectedProcedure
    .input(
      z.object({
        productId: z.number(),
        barcode: z.string().min(1),
        barcodeType: z.string().default("CODE128"),
      })
    )
    .mutation(async ({ ctx, input }) => {
      // Ürünün var olup olmadığını ve kullanıcıya ait olup olmadığını kontrol et
      const product = await db.getProduct(input.productId);
      if (!product || product.userId !== ctx.user.id) {
        throw new Error("Product not found or unauthorized");
      }

      return await db.createBarcode(input.productId, {
        barcode: input.barcode,
        barcodeType: input.barcodeType,
      });
    }),

  /**
   * Barkod Güncelle
   */
  updateBarcode: protectedProcedure
    .input(
      z.object({
        barcodeId: z.number(),
        barcode: z.string().min(1),
        barcodeType: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      // Barkodun var olup olmadığını kontrol et
      const barcode = await db.getBarcode(input.barcodeId);
      if (!barcode) {
        throw new Error("Barcode not found");
      }

      // Ürünün kullanıcıya ait olup olmadığını kontrol et
      const product = await db.getProduct(barcode.productId);
      if (!product || product.userId !== ctx.user.id) {
        throw new Error("Unauthorized");
      }

      // Yeni barkod değeri zaten var mı kontrol et
      const existing = await db.getBarcodeByValue(input.barcode);
      if (existing && existing.id !== input.barcodeId) {
        throw new Error("Barcode already exists");
      }

      // TODO: Barkodu güncelle - db-products.ts'de updateBarcode fonksiyonu eklenecek
      return barcode;
    }),

  /**
   * Barkod Sil
   */
  deleteBarcode: protectedProcedure
    .input(z.object({ barcodeId: z.number() }))
    .mutation(async ({ ctx, input }) => {
      // Barkodun var olup olmadığını kontrol et
      const barcode = await db.getBarcode(input.barcodeId);
      if (!barcode) {
        throw new Error("Barcode not found");
      }

      // Ürünün kullanıcıya ait olup olmadığını kontrol et
      const product = await db.getProduct(barcode.productId);
      if (!product || product.userId !== ctx.user.id) {
        throw new Error("Unauthorized");
      }

      return await db.deleteBarcode(input.barcodeId);
    }),

  /**
   * Barkod ile Ürün Ara
   */
  getByBarcode: protectedProcedure
    .input(z.object({ barcode: z.string() }))
    .query(async ({ ctx, input }) => {
      const barcode = await db.getBarcodeByValue(input.barcode);
      if (!barcode) return null;

      const product = await db.getProduct(barcode.productId);
      if (!product) return null;

      // Kullanıcının ürünü olup olmadığını kontrol et
      if (product.userId !== ctx.user.id) {
        return null;
      }

      const images = await db.getProductImages(product.id);
      const barcodes = await db.getProductBarcodes(product.id);

      return {
        ...product,
        images,
        barcodes,
      };
    }),

  /**
   * SKU ile Ürün Ara
   */
  getBySku: protectedProcedure
    .input(z.object({ sku: z.string() }))
    .query(async ({ ctx, input }) => {
      const product = await db.getProductBySku(ctx.user.id, input.sku);
      if (!product) return null;

      const images = await db.getProductImages(product.id);
      const barcodes = await db.getProductBarcodes(product.id);

      return {
        ...product,
        images,
        barcodes,
      };
    }),

  /**
   * Stok Güncelle
   */
  updateStock: protectedProcedure
    .input(
      z.object({
        productId: z.number(),
        quantity: z.number().int(),
        type: z.enum(["in", "out", "adjustment"]),
        customerId: z.number().optional(),
        unitPrice: z.number().default(0),
        referenceNumber: z.string().optional(),
        notes: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      try {
        // Ürünü getir
        const product = await db.getProduct(input.productId);
        if (!product || product.userId !== ctx.user.id) {
          throw new Error("Product not found or unauthorized");
        }

        // Stok işlemini kaydet
        const transaction = await db.createStockTransaction({
          productId: input.productId,
          customerId: input.customerId,
          type: input.type,
          quantity: input.quantity,
          unitPrice: input.unitPrice,
          totalPrice: input.quantity * input.unitPrice,
          notes: input.notes,
          referenceNumber: input.referenceNumber,
        });

        if (!transaction) {
          throw new Error("Failed to create stock transaction");
        }

        // Ürünün stok miktarını güncelle
        let newStock: number = product.currentStock || 0;
        if (input.type === "in") {
          newStock += input.quantity;
        } else if (input.type === "out") {
          // Stok çıkışında yetersiz stok kontrolü
          if (newStock < input.quantity) {
            throw new Error(
              `Yetersiz stok. Mevcut: ${newStock}, İstenen: ${input.quantity}`
            );
          }
          newStock -= input.quantity;
        } else if (input.type === "adjustment") {
          newStock = input.quantity;
        }

        // Stok negatif olamaz
        if (newStock < 0) {
          throw new Error("Stok negatif olamaz");
        }

        await db.updateProduct(input.productId, {
          currentStock: newStock,
        });

        // OpenCart'a senkronize et (eğer SKU varsa)
        if (product.sku) {
          try {
            const opencart = getOpenCartClient();
            const ocProduct = await opencart.getProductBySku(product.sku);

            if (ocProduct) {
              // Mevcut ürünü güncelle
              await opencart.updateProductStock(
                ocProduct.product_id.toString(),
                newStock
              );
            }
          } catch (error) {
            console.error("[Products] Failed to sync with OpenCart:", error);
            // OpenCart senkronizasyonu başarısız olsa da işlem devam etsin
          }
        }

        return transaction;
      } catch (error) {
        console.error("[Products] Failed to update stock:", error);
        throw error;
      }
    }),

  /**
   * Ürün İşlem Geçmişi
   */
  getTransactions: protectedProcedure
    .input(z.object({ productId: z.number() }))
    .query(async ({ ctx, input }) => {
      // Ürünün kullanıcıya ait olup olmadığını kontrol et
      const product = await db.getProduct(input.productId);
      if (!product || product.userId !== ctx.user.id) {
        return [];
      }

      return await db.getProductTransactions(input.productId);
    }),
});

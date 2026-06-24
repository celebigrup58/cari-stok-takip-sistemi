import { eq, and, like } from "drizzle-orm";
import {
  products,
  productImages,
  barcodes,
  customers,
  stockTransactions,
  InsertProduct,
  InsertProductImage,
  InsertBarcode,
  InsertCustomer,
  InsertStockTransaction,
  Product,
  ProductImage,
  Barcode,
  Customer,
  StockTransaction,
} from "../drizzle/schema";
import { getDb } from "./db";

/**
 * Ürün Yönetimi
 */

export async function createProduct(
  userId: number,
  data: InsertProduct
): Promise<Product | null> {
  const db = await getDb();
  if (!db) return null;

  try {
    const result = await db
      .insert(products)
      .values({ ...data, userId })
      .$returningId();
    
    if (result.length > 0 && result[0].id) {
      return await getProduct(result[0].id);
    }
    return null;
  } catch (error) {
    console.error("[DB] Failed to create product:", error);
    return null;
  }
}

export async function getProduct(id: number): Promise<Product | null> {
  const db = await getDb();
  if (!db) return null;

  try {
    const result = await db
      .select()
      .from(products)
      .where(eq(products.id, id))
      .limit(1);
    return result.length > 0 ? result[0] : null;
  } catch (error) {
    console.error("[DB] Failed to get product:", error);
    return null;
  }
}

export async function getProductBySku(
  userId: number,
  sku: string
): Promise<Product | null> {
  const db = await getDb();
  if (!db) return null;

  try {
    const result = await db
      .select()
      .from(products)
      .where(and(eq(products.userId, userId), eq(products.sku, sku)))
      .limit(1);
    return result.length > 0 ? result[0] : null;
  } catch (error) {
    console.error("[DB] Failed to get product by SKU:", error);
    return null;
  }
}

export async function getProductByBarcode(
  userId: number,
  barcode: string
): Promise<Product | null> {
  const db = await getDb();
  if (!db) return null;

  try {
    const result = await db
      .select()
      .from(products)
      .where(and(eq(products.userId, userId), eq(products.barcode, barcode)))
      .limit(1);
    return result.length > 0 ? result[0] : null;
  } catch (error) {
    console.error("[DB] Failed to get product by barcode:", error);
    return null;
  }
}

export async function getUserProducts(userId: number): Promise<Product[]> {
  const db = await getDb();
  if (!db) return [];

  try {
    return await db
      .select()
      .from(products)
      .where(eq(products.userId, userId))
      .orderBy(products.createdAt);
  } catch (error) {
    console.error("[DB] Failed to get user products:", error);
    return [];
  }
}

export async function updateProduct(
  id: number,
  data: Partial<InsertProduct>
): Promise<Product | null> {
  const db = await getDb();
  if (!db) return null;

  try {
    await db.update(products).set(data).where(eq(products.id, id));
    return await getProduct(id);
  } catch (error) {
    console.error("[DB] Failed to update product:", error);
    return null;
  }
}

export async function deleteProduct(id: number): Promise<boolean> {
  const db = await getDb();
  if (!db) return false;

  try {
    // Ürünle ilişkili resimleri sil
    await db.delete(productImages).where(eq(productImages.productId, id));
    // Ürünle ilişkili barkodları sil
    await db.delete(barcodes).where(eq(barcodes.productId, id));
    // Ürünü sil
    await db.delete(products).where(eq(products.id, id));
    return true;
  } catch (error) {
    console.error("[DB] Failed to delete product:", error);
    return false;
  }
}

/**
 * Ürün Resimleri
 */

export async function addProductImage(
  productId: number,
  data: Omit<InsertProductImage, 'productId'>
): Promise<ProductImage | null> {
  const db = await getDb();
  if (!db) return null;

  try {
    const result = await db
      .insert(productImages)
      .values({ ...data, productId })
      .$returningId();
    
    if (result.length > 0) {
      return await getProductImage(result[0].id);
    }
    return null;
  } catch (error) {
    console.error("[DB] Failed to add product image:", error);
    return null;
  }
}

export async function getProductImage(id: number): Promise<ProductImage | null> {
  const db = await getDb();
  if (!db) return null;

  try {
    const result = await db
      .select()
      .from(productImages)
      .where(eq(productImages.id, id))
      .limit(1);
    return result.length > 0 ? result[0] : null;
  } catch (error) {
    console.error("[DB] Failed to get product image:", error);
    return null;
  }
}

export async function getProductImages(productId: number): Promise<ProductImage[]> {
  const db = await getDb();
  if (!db) return [];

  try {
    return await db
      .select()
      .from(productImages)
      .where(eq(productImages.productId, productId))
      .orderBy(productImages.createdAt);
  } catch (error) {
    console.error("[DB] Failed to get product images:", error);
    return [];
  }
}

export async function deleteProductImage(id: number): Promise<boolean> {
  const db = await getDb();
  if (!db) return false;

  try {
    await db.delete(productImages).where(eq(productImages.id, id));
    return true;
  } catch (error) {
    console.error("[DB] Failed to delete product image:", error);
    return false;
  }
}

/**
 * Barkodlar
 */

export async function createBarcode(
  productId: number,
  data: Omit<InsertBarcode, 'productId'>
): Promise<Barcode | null> {
  const db = await getDb();
  if (!db) return null;

  try {
    const result = await db
      .insert(barcodes)
      .values({ ...data, productId })
      .$returningId();
    
    if (result.length > 0) {
      return await getBarcode(result[0].id);
    }
    return null;
  } catch (error) {
    console.error("[DB] Failed to create barcode:", error);
    return null;
  }
}

export async function getBarcode(id: number): Promise<Barcode | null> {
  const db = await getDb();
  if (!db) return null;

  try {
    const result = await db
      .select()
      .from(barcodes)
      .where(eq(barcodes.id, id))
      .limit(1);
    return result.length > 0 ? result[0] : null;
  } catch (error) {
    console.error("[DB] Failed to get barcode:", error);
    return null;
  }
}

export async function getBarcodeByValue(barcode: string): Promise<Barcode | null> {
  const db = await getDb();
  if (!db) return null;

  try {
    const result = await db
      .select()
      .from(barcodes)
      .where(eq(barcodes.barcode, barcode))
      .limit(1);
    return result.length > 0 ? result[0] : null;
  } catch (error) {
    console.error("[DB] Failed to get barcode by value:", error);
    return null;
  }
}

export async function getProductBarcodes(productId: number): Promise<Barcode[]> {
  const db = await getDb();
  if (!db) return [];

  try {
    return await db
      .select()
      .from(barcodes)
      .where(eq(barcodes.productId, productId))
      .orderBy(barcodes.createdAt);
  } catch (error) {
    console.error("[DB] Failed to get product barcodes:", error);
    return [];
  }
}

export async function deleteBarcode(id: number): Promise<boolean> {
  const db = await getDb();
  if (!db) return false;

  try {
    await db.delete(barcodes).where(eq(barcodes.id, id));
    return true;
  } catch (error) {
    console.error("[DB] Failed to delete barcode:", error);
    return false;
  }
}

/**
 * Cari (Müşteri/Tedarikçi)
 */

export async function createCustomer(
  userId: number,
  data: InsertCustomer
): Promise<Customer | null> {
  const db = await getDb();
  if (!db) return null;

  try {
    const result = await db
      .insert(customers)
      .values({ ...data, userId })
      .$returningId();
    
    if (result.length > 0) {
      return await getCustomer(result[0].id);
    }
    return null;
  } catch (error) {
    console.error("[DB] Failed to create customer:", error);
    return null;
  }
}

export async function getCustomer(id: number): Promise<Customer | null> {
  const db = await getDb();
  if (!db) return null;

  try {
    const result = await db
      .select()
      .from(customers)
      .where(eq(customers.id, id))
      .limit(1);
    return result.length > 0 ? result[0] : null;
  } catch (error) {
    console.error("[DB] Failed to get customer:", error);
    return null;
  }
}

export async function getUserCustomers(userId: number): Promise<Customer[]> {
  const db = await getDb();
  if (!db) return [];

  try {
    return await db
      .select()
      .from(customers)
      .where(eq(customers.userId, userId))
      .orderBy(customers.name);
  } catch (error) {
    console.error("[DB] Failed to get user customers:", error);
    return [];
  }
}

export async function updateCustomer(
  id: number,
  data: Partial<InsertCustomer>
): Promise<Customer | null> {
  const db = await getDb();
  if (!db) return null;

  try {
    await db.update(customers).set(data).where(eq(customers.id, id));
    return await getCustomer(id);
  } catch (error) {
    console.error("[DB] Failed to update customer:", error);
    return null;
  }
}

export async function deleteCustomer(id: number): Promise<boolean> {
  const db = await getDb();
  if (!db) return false;

  try {
    await db.delete(customers).where(eq(customers.id, id));
    return true;
  } catch (error) {
    console.error("[DB] Failed to delete customer:", error);
    return false;
  }
}

/**
 * Stok İşlemleri
 */

export async function createStockTransaction(
  data: InsertStockTransaction
): Promise<StockTransaction | null> {
  const db = await getDb();
  if (!db) return null;

  try {
    const result = await db
      .insert(stockTransactions)
      .values(data)
      .$returningId();
    
    if (result.length > 0) {
      return await getStockTransaction(result[0].id);
    }
    return null;
  } catch (error) {
    console.error("[DB] Failed to create stock transaction:", error);
    return null;
  }
}

export async function getStockTransaction(id: number): Promise<StockTransaction | null> {
  const db = await getDb();
  if (!db) return null;

  try {
    const result = await db
      .select()
      .from(stockTransactions)
      .where(eq(stockTransactions.id, id))
      .limit(1);
    return result.length > 0 ? result[0] : null;
  } catch (error) {
    console.error("[DB] Failed to get stock transaction:", error);
    return null;
  }
}

export async function getProductTransactions(
  productId: number
): Promise<StockTransaction[]> {
  const db = await getDb();
  if (!db) return [];

  try {
    return await db
      .select()
      .from(stockTransactions)
      .where(eq(stockTransactions.productId, productId))
      .orderBy(stockTransactions.createdAt);
  } catch (error) {
    console.error("[DB] Failed to get product transactions:", error);
    return [];
  }
}

export async function getCustomerTransactions(
  customerId: number
): Promise<StockTransaction[]> {
  const db = await getDb();
  if (!db) return [];

  try {
    return await db
      .select()
      .from(stockTransactions)
      .where(eq(stockTransactions.customerId, customerId))
      .orderBy(stockTransactions.createdAt);
  } catch (error) {
    console.error("[DB] Failed to get customer transactions:", error);
    return [];
  }
}

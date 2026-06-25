import { int, mysqlEnum, mysqlTable, text, timestamp, varchar } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

// Ürün Tablosu
export const products = mysqlTable("products", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  sku: varchar("sku", { length: 100 }).unique(),
  barcode: varchar("barcode", { length: 255 }).unique(),
  category: varchar("category", { length: 100 }),
  unit: varchar("unit", { length: 50 }).default("Adet"),
  currentStock: int("currentStock").default(0),
  minStock: int("minStock").default(0),
  maxStock: int("maxStock"),
  unitPrice: int("unitPrice").default(0), // Kuruş cinsinden
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Product = typeof products.$inferSelect;
export type InsertProduct = typeof products.$inferInsert;

// Ürün Resimleri Tablosu
export const productImages = mysqlTable("productImages", {
  id: int("id").autoincrement().primaryKey(),
  productId: int("productId").notNull(),
  imageUrl: text("imageUrl").notNull(),
  imageKey: varchar("imageKey", { length: 255 }).notNull(), // S3 key
  isPrimary: int("isPrimary").default(0), // 0 = false, 1 = true
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type ProductImage = typeof productImages.$inferSelect;
export type InsertProductImage = typeof productImages.$inferInsert;

// Barkod Tablosu
export const barcodes = mysqlTable("barcodes", {
  id: int("id").autoincrement().primaryKey(),
  productId: int("productId").notNull(),
  barcode: varchar("barcode", { length: 255 }).notNull().unique(),
  barcodeType: varchar("barcodeType", { length: 50 }).default("CODE128"), // CODE128, EAN13, etc.
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Barcode = typeof barcodes.$inferSelect;
export type InsertBarcode = typeof barcodes.$inferInsert;

// Cari (Müşteri/Tedarikçi) Tablosu
export const customers = mysqlTable("customers", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  type: mysqlEnum("type", ["customer", "supplier"]).notNull(), // Müşteri veya Tedarikçi
  email: varchar("email", { length: 255 }),
  phone: varchar("phone", { length: 20 }),
  address: text("address"),
  taxId: varchar("taxId", { length: 50 }),
  balance: int("balance").default(0), // Kuruş cinsinden (+ = alacak, - = borç)
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Customer = typeof customers.$inferSelect;
export type InsertCustomer = typeof customers.$inferInsert;

// Stok İşlemleri Tablosu
export const stockTransactions = mysqlTable("stockTransactions", {
  id: int("id").autoincrement().primaryKey(),
  productId: int("productId").notNull(),
  customerId: int("customerId"), // Alış/Satış için cari
  type: mysqlEnum("type", ["in", "out", "adjustment"]).notNull(), // in = giriş, out = çıkış, adjustment = düzeltme
  quantity: int("quantity").notNull(),
  unitPrice: int("unitPrice").default(0), // Kuruş cinsinden
  totalPrice: int("totalPrice").default(0), // Kuruş cinsinden
  notes: text("notes"),
  referenceNumber: varchar("referenceNumber", { length: 100 }), // Fatura, PO, vb.
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type StockTransaction = typeof stockTransactions.$inferSelect;
export type InsertStockTransaction = typeof stockTransactions.$inferInsert;

// Cari İşlemleri Tablosu (Borç/Alacak)
export const customerTransactions = mysqlTable("customerTransactions", {
  id: int("id").autoincrement().primaryKey(),
  customerId: int("customerId").notNull(),
  type: mysqlEnum("type", ["debit", "credit"]).notNull(), // debit = borç, credit = alacak
  amount: int("amount").notNull(), // Kuruş cinsinden
  description: text("description"),
  referenceId: varchar("referenceId", { length: 100 }), // Fatura, PO, vb.
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type CustomerTransaction = typeof customerTransactions.$inferSelect;
export type InsertCustomerTransaction = typeof customerTransactions.$inferInsert;
import { z } from "zod";
import { protectedProcedure, router } from "../_core/trpc";
import { getDb } from "../db";
import { customers, customerTransactions } from "../../drizzle/schema";
import { eq, and } from "drizzle-orm";

export const customersRouter = router({
  /**
   * Cari Listesi (müşteri/tedarikçi)
   */
  list: protectedProcedure.query(async ({ ctx }) => {
    const db = await getDb();
    if (!db) throw new Error("Database not available");
    const result = await db
      .select()
      .from(customers)
      .where(eq(customers.userId, ctx.user.id));
    return result;
  }),

  /**
   * Cari Detayı
   */
  get: protectedProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");
      const customer = await db
        .select()
        .from(customers)
        .where(and(eq(customers.id, input.id), eq(customers.userId, ctx.user.id)))
        .limit(1);

      if (!customer || customer.length === 0) return null;

      // İşlem geçmişini getir
      const transactions = await db
        .select()
        .from(customerTransactions)
        .where(eq(customerTransactions.customerId, input.id));

      return {
        ...customer[0],
        transactions,
      };
    }),

  /**
   * Cari Oluştur
   */
  create: protectedProcedure
    .input(
      z.object({
        name: z.string().min(1),
        type: z.enum(["customer", "supplier"]),
        phone: z.string().optional(),
        email: z.string().email().optional(),
        address: z.string().optional(),
        taxId: z.string().optional(),
        creditLimit: z.number().default(0),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");
      const result = await db.insert(customers).values({
        userId: ctx.user.id,
        name: input.name,
        type: input.type,
        phone: input.phone,
        email: input.email,
        address: input.address,
        taxId: input.taxId,
        balance: 0,
      });

      return result;
    }),

  /**
   * Cari Güncelle
   */
  update: protectedProcedure
    .input(
      z.object({
        id: z.number(),
        name: z.string().optional(),
        type: z.enum(["customer", "supplier"]).optional(),
        phone: z.string().optional(),
        email: z.string().email().optional(),
        address: z.string().optional(),
        taxId: z.string().optional(),
        creditLimit: z.number().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");
      // Kullanıcının carisi olup olmadığını kontrol et
      const existing = await db
        .select()
        .from(customers)
        .where(and(eq(customers.id, input.id), eq(customers.userId, ctx.user.id)))
        .limit(1);

      if (!existing || existing.length === 0) {
        throw new Error("Cari bulunamadı");
      }

      const updateData: Record<string, any> = {};
      if (input.name !== undefined) updateData.name = input.name;
      if (input.type !== undefined) updateData.type = input.type;
      if (input.phone !== undefined) updateData.phone = input.phone;
      if (input.email !== undefined) updateData.email = input.email;
      if (input.address !== undefined) updateData.address = input.address;
      if (input.taxId !== undefined) updateData.taxId = input.taxId;
      if (input.creditLimit !== undefined) updateData.creditLimit = input.creditLimit;

      await db.update(customers).set(updateData).where(eq(customers.id, input.id));

      return { success: true };
    }),

  /**
   * Cari Sil
   */
  delete: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");
      // Kullanıcının carisi olup olmadığını kontrol et
      const existing = await db
        .select()
        .from(customers)
        .where(and(eq(customers.id, input.id), eq(customers.userId, ctx.user.id)))
        .limit(1);

      if (!existing || existing.length === 0) {
        throw new Error("Cari bulunamadı");
      }

      // İşlemleri sil
      await db.delete(customerTransactions).where(eq(customerTransactions.customerId, input.id));

      // Carıyı sil
      await db.delete(customers).where(eq(customers.id, input.id));

      return { success: true };
    }),

  /**
   * İşlem Ekle (Borç/Alacak)
   */
  addTransaction: protectedProcedure
    .input(
      z.object({
        customerId: z.number(),
        type: z.enum(["debit", "credit"]),
        amount: z.number().positive(),
        description: z.string().optional(),
        referenceId: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");
      // Müşteri kontrolü
      const customer = await db
        .select()
        .from(customers)
        .where(and(eq(customers.id, input.customerId), eq(customers.userId, ctx.user.id)))
        .limit(1);

      if (!customer || customer.length === 0) {
        throw new Error("Cari bulunamadı");
      }

      // İşlem ekle
      await db.insert(customerTransactions).values({
        customerId: input.customerId,
        type: input.type,
        amount: input.amount,
        description: input.description,
        referenceId: input.referenceId,
      });

      // Bakiyeyi güncelleye
      const sign = input.type === "debit" ? 1 : -1;
      const newBalance = (customer[0].balance || 0) + input.amount * sign;

      await db
        .update(customers)
        .set({ balance: newBalance })
        .where(eq(customers.id, input.customerId));

      return { success: true, newBalance };
    }),

  /**
   * İşlem Sil
   */
  deleteTransaction: protectedProcedure
    .input(z.object({ transactionId: z.number() }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database not available");
      // İşlemi getir
      const transaction = await db
        .select()
        .from(customerTransactions)
        .where(eq(customerTransactions.id, input.transactionId))
        .limit(1);

      if (!transaction || transaction.length === 0) {
        throw new Error("İşlem bulunamadı");
      }

      const trans = transaction[0];

      // Müşteri kontrolü
      const customer = await db
        .select()
        .from(customers)
        .where(
          and(eq(customers.id, trans.customerId), eq(customers.userId, ctx.user.id))
        )
        .limit(1);

      if (!customer || customer.length === 0) {
        throw new Error("Cari bulunamadı");
      }

      // İşlemi sil
      await db.delete(customerTransactions).where(eq(customerTransactions.id, input.transactionId));

      // Bakiyeyi geri al
      const sign = trans.type === "debit" ? -1 : 1;
      const newBalance = (customer[0].balance || 0) + trans.amount * sign;

      await db
        .update(customers)
        .set({ balance: newBalance })
        .where(eq(customers.id, trans.customerId));

      return { success: true, newBalance };
    }),
});

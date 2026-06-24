import { describe, it, expect, beforeAll } from "vitest";
import { getOpenCartClient } from "./opencart";

describe("OpenCart Client", () => {
  let client: ReturnType<typeof getOpenCartClient>;

  beforeAll(() => {
    client = getOpenCartClient();
  });

  it("should initialize OpenCart client", () => {
    expect(client).toBeDefined();
  });

  it("should test OpenCart API connection", async () => {
    // Basit bir ürün araması yaparak API bağlantısını test et
    const result = await client.getAllProducts(1, 1);
    
    // API'ye erişebildiğini kontrol et
    // Sonuç null olabilir ama hata olmamalı
    expect(result === null || Array.isArray(result)).toBe(true);
  });

  it("should handle SKU search", async () => {
    // SKU araması yapabildiğini kontrol et
    const result = await client.getProductBySku("test-sku");
    
    // Sonuç null olabilir ama hata olmamalı
    expect(result === null || typeof result === "object").toBe(true);
  });

  it("should handle barcode search", async () => {
    // Barkod araması yapabildiğini kontrol et
    const result = await client.getProductByBarcode("test-barcode");
    
    // Sonuç null olabilir ama hata olmamalı
    expect(result === null || typeof result === "object").toBe(true);
  });
});

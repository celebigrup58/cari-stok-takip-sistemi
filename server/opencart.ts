import { ENV } from "./_core/env";

/**
 * OpenCart 3 API istemcisi
 * SKU veya Barkod ile ürün eşleştirmesi yapabilir
 */

interface OpenCartProduct {
  product_id: string;
  name: string;
  sku: string;
  model: string;
  quantity: number;
  price: string;
  status: string;
}

interface OpenCartResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}

class OpenCartClient {
  private baseUrl: string;
  private username: string;
  private apiKey: string;

  constructor() {
    this.baseUrl = ENV.opencartApiUrl;
    this.username = ENV.opencartApiUsername;
    this.apiKey = ENV.opencartApiKey;
  }

  /**
   * OpenCart API'ye istek gönder
   */
  private async request<T>(
    endpoint: string,
    method: "GET" | "POST" | "PUT" | "DELETE" = "GET",
    data?: Record<string, unknown>
  ): Promise<OpenCartResponse<T>> {
    try {
      const url = new URL(`${this.baseUrl}/index.php?route=api/${endpoint}`);

      // API kimlik doğrulaması için header
      const headers: Record<string, string> = {
        "Content-Type": "application/json",
        "X-OC-REST-Token": this.apiKey,
      };

      const options: RequestInit = {
        method,
        headers,
      };

      if (data && (method === "POST" || method === "PUT")) {
        options.body = JSON.stringify(data);
      }

      const response = await fetch(url.toString(), options);
      const result = await response.json();

      if (!response.ok) {
        console.error(
          `[OpenCart] API Error (${endpoint}):`,
          result
        );
        return {
          success: false,
          error: result.error || "API request failed",
        };
      }

      return {
        success: true,
        data: result,
      };
    } catch (error) {
      console.error(`[OpenCart] Request failed (${endpoint}):`, error);
      return {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      };
    }
  }

  /**
   * SKU ile ürün ara
   */
  async getProductBySku(sku: string): Promise<OpenCartProduct | null> {
    const response = await this.request<OpenCartProduct[]>(
      `product/search?filter_sku=${encodeURIComponent(sku)}`
    );

    if (response.success && response.data && response.data.length > 0) {
      return response.data[0];
    }

    return null;
  }

  /**
   * Barkod ile ürün ara (model alanında aranır)
   */
  async getProductByBarcode(barcode: string): Promise<OpenCartProduct | null> {
    const response = await this.request<OpenCartProduct[]>(
      `product/search?filter_model=${encodeURIComponent(barcode)}`
    );

    if (response.success && response.data && response.data.length > 0) {
      return response.data[0];
    }

    return null;
  }

  /**
   * Ürün bilgilerini getir
   */
  async getProduct(productId: string): Promise<OpenCartProduct | null> {
    const response = await this.request<OpenCartProduct>(
      `product/${productId}`
    );

    if (response.success && response.data) {
      return response.data;
    }

    return null;
  }

  /**
   * Yeni ürün oluştur (Devre Dışı durumda)
   */
  async createProduct(productData: {
    name: string;
    sku: string;
    model?: string;
    quantity: number;
    price: number;
    description?: string;
    status?: boolean;
  }): Promise<{ product_id: string } | null> {
    const payload = {
      name: productData.name,
      sku: productData.sku,
      model: productData.model || "",
      quantity: productData.quantity,
      price: productData.price.toString(),
      description: productData.description || "",
      status: productData.status !== undefined ? productData.status : false, // Devre dışı olarak oluştur
    };

    const response = await this.request<{ product_id: string }>(
      "product",
      "POST",
      payload
    );

    if (response.success && response.data) {
      return response.data;
    }

    return null;
  }

  /**
   * Ürün stok miktarını güncelle
   */
  async updateProductStock(
    productId: string,
    quantity: number
  ): Promise<boolean> {
    const payload = {
      quantity,
    };

    const response = await this.request(
      `product/${productId}`,
      "PUT",
      payload
    );

    return response.success;
  }

  /**
   * Ürün durumunu güncelle (aktif/pasif)
   */
  async updateProductStatus(
    productId: string,
    status: boolean
  ): Promise<boolean> {
    const payload = {
      status: status ? 1 : 0,
    };

    const response = await this.request(
      `product/${productId}`,
      "PUT",
      payload
    );

    return response.success;
  }

  /**
   * Tüm ürünleri getir (sayfalanmış)
   */
  async getAllProducts(
    page: number = 1,
    limit: number = 100
  ): Promise<OpenCartProduct[] | null> {
    const start = (page - 1) * limit;
    const response = await this.request<OpenCartProduct[]>(
      `product?start=${start}&limit=${limit}`
    );

    if (response.success && response.data) {
      return response.data;
    }

    return null;
  }
}

// Singleton instance
let opencartClient: OpenCartClient | null = null;

export function getOpenCartClient(): OpenCartClient {
  if (!opencartClient) {
    opencartClient = new OpenCartClient();
  }
  return opencartClient;
}

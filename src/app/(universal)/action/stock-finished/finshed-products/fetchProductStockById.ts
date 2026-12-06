
"use server";

import { adminDb } from "@/lib/firebaseAdmin";
import { ProductStockType } from "@/lib/types/productStockType";

export async function fetchProductStockById(
  productId: string
): Promise<ProductStockType | null> {
  try {
    if (!productId) return null;

    const doc = await adminDb
      .collection("productStock")
      .doc(productId)
      .get();

    if (!doc.exists) return null;

    const data = doc.data() as Partial<ProductStockType>;

    return {
      id: doc.id,

      stockValue: data.stockValue ?? 0,

      // PRODUCT NAMES
      name: data.name ?? "",
      nameL1: data.nameL1 ?? "",
      nameL2: data.nameL2 ?? "",

      // SNAPSHOT
      image: data.image ?? "",
      categoryId: data.categoryId ?? "",
      categoryName: data.categoryName ?? "",

      // INVENTORY CORE
      productMode:
        data.productMode === "finished_stock" ||
        data.productMode === "simple" ||
        data.productMode === "raw_stock"
          ? data.productMode
          : "raw_stock",

      currentStock: data.currentStock ?? 0,
      minStock: data.minStock ?? 0,

      // TRACKING
      sku: data.sku ?? "",
      barcode: data.barcode ?? "",

      sellingPrice: data.sellingPrice ?? 0,
      wholesalePrice: data.wholesalePrice ?? 0,
      costPrice: data.costPrice ?? 0,
      avgCost: data.avgCost ?? 0,
      sellingUnit: data.sellingUnit ?? "",

      // CONTROL
      priceSyncEnabled: data.priceSyncEnabled ?? false,
      trackInventory: data.trackInventory ?? false,
      allowNegativeStock: data.allowNegativeStock ?? false,

      // META
      //updatedAt: data.updatedAt ?? Date.now(),
    };
  } catch (error) {
    console.error("Failed to fetch product stock by ID:", error);
    return null;
  }
}

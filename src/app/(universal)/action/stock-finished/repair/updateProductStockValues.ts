"use server";

import { adminDb } from "@/lib/firebaseAdmin";
import { StockLocationType } from "@/lib/types/distribution/StockLocationType";
import { StorageType } from "@/lib/types/distribution/StorageType";

type UpdateProductStockInput = {
  id: string;
  currentStock: number;
  avgCost: number;
};

export async function updateProductStockValues({
  id,
  currentStock,
  avgCost,
}: UpdateProductStockInput) {
  try {
    if (!id) {
      return {
        success: false,
        message: "Product ID is required",
      };
    }

    const stock = Number(currentStock);
    const cost = Number(avgCost);

    if (!Number.isFinite(stock) || stock < 0) {
      return {
        success: false,
        message: "Invalid stock.",
      };
    }

    if (!Number.isFinite(cost) || cost < 0) {
      return {
        success: false,
        message: "Invalid average cost.",
      };
    }

    const stockValue = Number((stock * cost).toFixed(2));
    const now = Date.now();

    // =========================================
    // GET PRODUCT STOCK
    // =========================================

    const productRef = adminDb
      .collection("productStock")
      .doc(id);

    const productSnap = await productRef.get();

    if (!productSnap.exists) {
      return {
        success: false,
        message: "Product not found",
      };
    }

    const productData = productSnap.data()!;

    // =========================================
    // GET ALL STOCK LOCATIONS
    // =========================================

    const stockSnapshot = await adminDb
      .collection("stockLocation")
      .where("productId", "==", id)
      .get();

    // =========================================
    // MAIN STORE LOCATION
    // =========================================

    const mainLocationId = `${id}_STORE_MAIN`;

    const mainLocationRef = adminDb
      .collection("stockLocation")
      .doc(mainLocationId);

    const mainLocationExists = stockSnapshot.docs.some(
      (doc) => doc.id === mainLocationId
    );

    // =========================================
    // BATCH UPDATE
    // =========================================

    const batch = adminDb.batch();

    // Update productStock
    batch.update(productRef, {
      currentStock: stock,
      avgCost: cost,
      stockValue,
      updatedAt: now,
    });

    // Update all existing stock locations
    stockSnapshot.docs.forEach((doc) => {
      batch.update(doc.ref, {
        currentStock: stock,
        avgCost: cost,
        stockValue,
        image: productData.image ?? "",
        updatedAt: now,
      });
    });

    // =========================================
    // CREATE MAIN STORE IF MISSING
    // =========================================

    if (!mainLocationExists) {
      const mainLocationData: StockLocationType = {
        id: mainLocationId,

        productId: id,
        productName: productData.name ?? "",
        image: productData.image ?? "",

        sellingPrice: productData.sellingPrice ?? 0,
        wholesalePrice: productData.wholesalePrice ?? 0,
        costPrice: productData.costPrice ?? 0,
        avgCost: cost,

        productMode: productData.productMode ?? "simple",

        locationType: "STORE" as StorageType,
        locationRef: "MAIN",

        quantity: 0,

        updatedAt: now,
      };

      batch.set(mainLocationRef, mainLocationData);
    }

    // =========================================
    // COMMIT
    // =========================================

    await batch.commit();

    return {
      success: true,
      message: "Stock and stock locations updated successfully.",
    };

  } catch (error) {
    console.error(
      "❌ Error updating product stock:",
      error
    );

    return {
      success: false,
      message: "Failed to update stock.",
    };
  }
}

"use server";

import { adminDb } from "@/lib/firebaseAdmin";
import { updateFinishedStock } from "./finshed-products/updateFinishedStock";
import { addStockLocationAdjustStock } from "./addStockLocationAdjustStock";
import { getStockLocation } from "../distribution/getStockLocationTx";
import { adjustGetStockLocation } from "./adjustGetStockLocation";

type AdjustStockType = {
  id: string;
  productName: string;

  mode: "SET" | "INCREASE" | "DECREASE";
  quantity: number;

  avgCost?: number;
  sellingPrice?: number;
  wholesalePrice?: number;
  costPrice?: number;
};

export async function adjustFinishedItemStock({
  id,
  productName,
  mode,
  quantity,
  avgCost,
  sellingPrice,
  wholesalePrice,
  costPrice,
}: AdjustStockType) {
  try {
    if (!id) {
      return {
        success: false,
        message: "Product ID required",
      };
    }

    if (!productName) {
      return {
        success: false,
        message: "Product name required",
      };
    }

    if (!Number.isFinite(quantity) || quantity < 0) {
      return {
        success: false,
        message: "Invalid quantity",
      };
    }

    await adminDb.runTransaction(async (tx) => {

      console.log("========== adjustFinishedItemStock ==========");
      console.log("productId:", id);
      console.log("productName:", productName);
      console.log("mode:", mode);
      console.log("quantity:", quantity);
      console.log("avgCost:", avgCost);
      console.log("sellingPrice:", sellingPrice);
      console.log("wholesalePrice:", wholesalePrice);
      console.log("costPrice:", costPrice);
      console.log("============================================");

      // 1. READ stock location
      const storeLocation = await adjustGetStockLocation({
        tx,
        productId: id,
        locationType: "STORE",
        locationRef: "MAIN",
      });

      // 2. UPDATE finished product stock
      await updateFinishedStock({
        tx,
        productId: id,
        mode,
        quantity,
        avgCost,
        sellingPrice,
        wholesalePrice,
        costPrice,
      });

      // 3. UPDATE stock location
      await addStockLocationAdjustStock({
        tx,
        stockLocation: storeLocation,

        productId: id,
        productName,

        sellingPrice,
        wholesalePrice,
        costPrice,
        avgCost,

        productMode: "finished_stock",

        locationType: "STORE",
        locationRef: "MAIN",

        mode,
        quantity,
      });

    });

    return {
      success: true,
      message: "Stock updated successfully",
    };

  } catch (error: any) {
    console.error(
      "❌ adjustFinishedItemStock:",
      error
    );

    return {
      success: false,
      message: error.message || "Failed to update stock",
    };
  }
}

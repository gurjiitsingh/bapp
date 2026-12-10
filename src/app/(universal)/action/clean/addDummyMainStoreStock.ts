
"use server";

import { adminDb } from "@/lib/firebaseAdmin";

export async function addDummyMainStoreStock(quantity: number) {
  try {
    const qty = Number(quantity);

    if (!Number.isFinite(qty) || qty <= 0) {
      return {
        success: false,
        message: "Please provide a valid positive quantity",
        locationsUpdated: 0,
        totalQuantityAdded: 0,
      };
    }

    const snapshot = await adminDb
      .collection("stockLocation")
      .where("locationType", "==", "STORE")
      .where("locationRef", "==", "MAIN")
      .get();

    if (snapshot.empty) {
      return {
        success: false,
        message: "No Main Store stock locations found",
        locationsUpdated: 0,
        totalQuantityAdded: 0,
      };
    }

    const writer = adminDb.bulkWriter();

    let locationsUpdated = 0;
    let totalQuantityAdded = 0;

    try {
      for (const doc of snapshot.docs) {
        const currentQuantity = Number(
          doc.data().quantity ?? 0
        );

        writer.update(doc.ref, {
          quantity: currentQuantity + qty,
        });

        locationsUpdated++;
        totalQuantityAdded += qty;
      }

      await writer.close();

      return {
        success: true,
        message: "Dummy Main Store stock added successfully",
        locationsUpdated,
        quantityAddedPerProduct: qty,
        totalQuantityAdded,
      };
    } catch (error) {
      await writer.close();
      throw error;
    }
  } catch (error) {
    console.error("addDummyMainStoreStock error:", error);

    return {
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Failed to add dummy stock",
      locationsUpdated: 0,
      totalQuantityAdded: 0,
    };
  }
}

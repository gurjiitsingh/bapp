 

"use server";

import { adminDb } from "@/lib/firebaseAdmin";

export async function syncMainStoreLocationStock() {
  try {
    const productSnapshot = await adminDb
      .collection("productStock")
      .get();

    if (productSnapshot.empty) {
      return {
        success: true,
        message: "No products found",
        productsUpdated: 0,
        locationsUpdated: 0,
        locationsCreated: 0,
      };
    }

    const writer = adminDb.bulkWriter();

    let productsUpdated = 0;
    let locationsUpdated = 0;
    let locationsCreated = 0;

    const writePromises: Promise<FirebaseFirestore.WriteResult>[] = [];

    try {
      for (const productDoc of productSnapshot.docs) {
        const productData = productDoc.data();

        const currentStock = Number(productData.currentStock ?? 0);

        if (!Number.isFinite(currentStock) || currentStock < 0) {
          continue;
        }

        const productId = productDoc.id;

        // Must match getStockLocation() and addStockLocation()
        const locationId = `${productId}_STORE_MAIN`;

        const locationRef = adminDb
          .collection("stockLocation")
          .doc(locationId);

        const locationSnap = await locationRef.get();

        if (locationSnap.exists) {
          writePromises.push(
            writer.update(locationRef, {
              quantity: currentStock,
            })
          );

          locationsUpdated++;
        } else {
          writePromises.push(
            writer.set(locationRef, {
            id: locationId,
            productId,
            productName: productData.name ?? "",
            nameL1: productData.nameL1 ?? "",
            nameL2: productData.nameL2 ?? "",
            image: productData.image ?? "",

            sellingPrice: productData.sellingPrice ?? 0,
            wholesalePrice: productData.wholesalePrice ?? 0,
            costPrice: productData.costPrice ?? 0,
            avgCost: productData.avgCost ?? 0,

            productMode: productData.productMode ?? "simple",

            locationType: "STORE",
            locationRef: "MAIN",

            quantity: currentStock,
            })
          );

          locationsCreated++;
        }

        productsUpdated++;
      }

      await writer.close();
      await Promise.all(writePromises);

      return {
        success: true,
        message: "Main Store stock synchronized successfully",
        productsUpdated,
        locationsUpdated,
        locationsCreated,
      };
    } catch (error) {
      await writer.close();
      throw error;
    }
  } catch (error) {
    console.error("syncMainStoreLocationStock error:", error);

    return {
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Failed to synchronize Main Store stock",
      productsUpdated: 0,
      locationsUpdated: 0,
      locationsCreated: 0,
    };
  }
}


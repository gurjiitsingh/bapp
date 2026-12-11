 


"use server";

import { adminDb } from "@/lib/firebaseAdmin";

type UpdateProductSortOrderProps = {
  id: string;
  sortOrder: number;
};

export async function updateProductSortOrder({
  id,
  sortOrder,
}: UpdateProductSortOrderProps) {
  try {
    if (
      !id ||
      !Number.isInteger(sortOrder) ||
      sortOrder < 0
    ) {
      return {
        success: false,
        message: "Invalid product or sort order.",
      };
    }

    const productRef = adminDb
      .collection("productStock")
      .doc(id);

    // Find every location where this product exists.
    const locationSnapshot = await adminDb
      .collection("stockLocation")
      .where("productId", "==", id)
      .get();

    const updatedAt = Date.now();

    // First batch: update productStock and up to 499 locations.
    const firstBatch = adminDb.batch();

    firstBatch.set(
      productRef,
      {
        sortOrder,
        updatedAt,
      },
      { merge: true }
    );

    locationSnapshot.docs.slice(0, 499).forEach((doc) => {
      firstBatch.update(doc.ref, {
        sortOrder,
        updatedAt,
      });
    });

    await firstBatch.commit();

    // Remaining locations, if there are more than 499.
    const remainingLocations = locationSnapshot.docs.slice(499);

    for (let i = 0; i < remainingLocations.length; i += 500) {
      const batch = adminDb.batch();

      remainingLocations.slice(i, i + 500).forEach((doc) => {
        batch.update(doc.ref, {
          sortOrder,
          updatedAt,
        });
      });

      await batch.commit();
    }

    return {
      success: true,
      message: "Product and stock location sort order updated.",
      updatedLocations: locationSnapshot.size,
    };
  } catch (error) {
    console.error("updateProductSortOrder error:", error);

    return {
      success: false,
      message: "Failed to update sort order.",
    };
  }
}


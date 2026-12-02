"use server";

import { adminDb } from "@/lib/firebaseAdmin";

type UpdateStockFromProductInput = {
  id: string;
  name: string;
  categoryId?: string;
  categoryName?: string;
  sellingPrice: number;
   image?: string;
};


export async function updateProductStockOnEdit(
  input: UpdateStockFromProductInput
) {
  try {
    const {
      id,
      name,
      categoryId,
      categoryName,
      sellingPrice,
      image,
    } = input;

    const docRef = adminDb
      .collection("productStock")
      .doc(id);

    const snap = await docRef.get();

    // CASE 1: Stock DOES NOT exist → CREATE
    if (!snap.exists) {
      await docRef.set({
        id,
        name,
        categoryId: categoryId || null,
        categoryName: categoryName || null,

        sellingPrice,
        price: sellingPrice,

        image: image || "",

        sellingUnit: "kg",
        priceSyncEnabled: true,
        trackInventory: true,
        allowNegativeStock: false,

        createdAt: Date.now(),
        updatedAt: Date.now(),
      });

      return {
        created: true,
        message: "Stock auto-created",
      };
    }

    // CASE 2: Stock exists → UPDATE
    const stock = snap.data();

    const updateData: Record<string, any> = {
      name,
      categoryId: categoryId || null,
      categoryName: categoryName || null,
      image: image || stock?.image || "",
      updatedAt: Date.now(),
    };

    // Respect manual price override
    if (stock?.priceSyncEnabled) {
      updateData.sellingPrice = sellingPrice;
      updateData.price = sellingPrice;
    }

    await docRef.update(updateData);

    return {
      success: true,
    };
  } catch (error) {
    console.error(
      "❌ updateProductStockOnEdit error:",
      error
    );

    return {
      success: false,
    };
  }
}

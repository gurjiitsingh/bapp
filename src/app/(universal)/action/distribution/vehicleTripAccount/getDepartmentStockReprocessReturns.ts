"use server";

import { adminDb } from "@/lib/firebaseAdmin";

export async function getDepartmentStockReprocessReturns(
  departmentId: string
) {
  try {
    if (!departmentId) {
      return {
        success: true,
        data: [],
      };
    }

    const snapshot = await adminDb
      .collection("departmentStockReprocess")
      .where("departmentId", "==", departmentId)
      .get();

    const data = snapshot.docs.map((doc) => {
      const item = doc.data();

      return {
        id: doc.id,
        returnId: item.returnId || "",
        productId: item.productId || "",
        productName: item.productName || "",
        departmentId: item.departmentId || "",
        departmentName: item.departmentName || "",
        quantity: Number(item.quantity || 0),
        unit: item.unit || "kg",
        status: item.status || "",
        tripId: item.tripId || "",
        tripNo: item.tripNo || "",
      };
    });

    return {
      success: true,
      data,
    };
  } catch (error) {
    console.error(
      "getDepartmentStockReprocessReturns error:",
      error
    );

    return {
      success: false,
      message: "Failed to load department return quantities.",
      data: [],
    };
  }
}
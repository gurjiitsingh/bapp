
"use server";

import { adminDb } from "@/lib/firebaseAdmin";

export async function getDepartmentProductionBatches(
  departmentId: string
) {
  console.log("departmentId---------------", departmentId);

  try {
    if (!departmentId) {
      return {
        success: true,
        data: [],
      };
    }

    const snapshot = await adminDb
      .collection("production_batches")
      .where("departmentId", "==", departmentId)
      .orderBy("createdAt", "desc")
      .get();

    const batches = snapshot.docs.map((doc) => {
      const data = doc.data();

      return {
        // BASIC DETAILS
        id: doc.id,
        departmentId: data.departmentId || "",
        departmentName: data.departmentName || "",
        productName: data.productName || "",
        outputQty: data.outputQty || 0,
        productUnit: data.productUnit || "kg",

        // BOX / PACKAGING DETAILS
        boxType: data.boxType || null,
        boxCapacityGrams: data.boxCapacityGrams || 0,
        boxWeightGrams: data.boxWeightGrams || 0,
        numberOfBoxes: data.numberOfBoxes || 0,

        // NET / GROSS WEIGHT DETAILS
        grossQty: data.grossQty ?? 0,
        netQty: data.netQty ?? 0,
        weightUnit: data.weightUnit || "gm",

        // REMAINING QUANTITIES (UPDATED AFTER TRANSFER)
        remainingNetQty: data.remainingNetQty ?? data.netQty ?? 0,
        remainingGrossQty: data.remainingGrossQty ?? data.grossQty ?? 0,

        // COST DETAILS
        rawMaterialCost: data.rawMaterialCost || 0,
        expenseCostPerUnit: data.expenseCostPerUnit || 0,
        batchExpenseCost: data.batchExpenseCost || 0,
        batchCost: data.batchCost || 0,
        avgCostPerUnit: data.avgCostPerUnit || 0,

        // EXPENSES
        expenses: Array.isArray(data.expenses)
          ? data.expenses
          : [],

        // OTHER DETAILS
        employeeCount: data.employeeCount || 0,
        managerName: data.managerName || "",
        note: data.note || "",
        isClosed: data.isClosed || false,

        // TIMESTAMPS
        createdAt: data.createdAt?.toMillis?.() || 0,
        startTime: data.startTime?.toMillis?.() || 0,
      };
    });

    return {
      success: true,
      data: batches,
    };
  } catch (error: any) {
    console.error(
      "getDepartmentProductionBatches:",
      error
    );

    return {
      success: false,
      message: error.message || "Failed to load batches",
      data: [],
    };
  }
}

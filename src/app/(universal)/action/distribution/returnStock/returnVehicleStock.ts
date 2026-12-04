"use server";

import { adminDb } from "@/lib/firebaseAdmin";
import admin from "firebase-admin";
import { addStockMovement } from "../addStockMovement";

// =====================================================
// TYPES
// =====================================================

export type VehicleStockReturnType =
  | "SPOILED"
  | "DAMAGED"
  | "UNSOLD_RETURN"
  | "CUSTOMER_RETURN";

type ReturnVehicleStockProps = {
  tripId: string;
  tripNo: string;

  vehicleId: string;
  vehicleName: string;
  locationCode: string;

  salesmanId: string;
  salesmanName: string;

  productId: string;
  productName: string;

  quantity: number;

  wholesalePrice: number;

  sellingPrice?: number;
  costPrice?: number;
  avgCost?: number;

  returnType: VehicleStockReturnType;

  reason?: string;

  customerId?: string;
  customerName?: string;

  remarks?: string;
  createdBy?: string;
};

// =====================================================
// RETURN VEHICLE STOCK
// =====================================================
//
// IMPORTANT:
//
// This function DOES NOT update actual stock.
//
// It only:
//   1. Creates vehicleStockReturns record.
//   2. Creates stock movement/history record.
//   3. Updates consolidated vehicleTripAccounts.
//
// No stock quantity/value changes.
//
// =====================================================

export async function returnVehicleStock({
  tripId,
  tripNo,

  vehicleId,
  vehicleName,
  locationCode,

  salesmanId,
  salesmanName,

  productId,
  productName,

  quantity,

  wholesalePrice,

  sellingPrice = 0,
  costPrice = 0,
  avgCost = 0,

  returnType,

  reason,

  customerId = "",
  customerName = "",

  remarks,
  createdBy,
}: ReturnVehicleStockProps) {
  const db = adminDb;

  try {
    // =================================================
    // 1. BASIC VALIDATION
    // =================================================

    if (!tripId) {
      return {
        success: false,
        message: "Trip is required.",
      };
    }

    if (!tripNo) {
      return {
        success: false,
        message: "Trip number is required.",
      };
    }

    if (!vehicleId) {
      return {
        success: false,
        message: "Vehicle is required.",
      };
    }

    if (!vehicleName?.trim()) {
      return {
        success: false,
        message: "Vehicle name is required.",
      };
    }

    if (!salesmanId) {
      return {
        success: false,
        message: "Salesman is required.",
      };
    }

    if (!salesmanName?.trim()) {
      return {
        success: false,
        message: "Salesman is required.",
      };
    }

    if (!productId) {
      return {
        success: false,
        message: "Product is required.",
      };
    }

    if (!productName?.trim()) {
      return {
        success: false,
        message: "Product name is required.",
      };
    }

    // =================================================
    // 2. QUANTITY VALIDATION
    // =================================================

    const returnQuantity = Number(quantity);

    if (
      !Number.isFinite(returnQuantity) ||
      returnQuantity <= 0
    ) {
      return {
        success: false,
        message: "Invalid return quantity.",
      };
    }

    // =================================================
    // 3. PRICE VALIDATION
    // =================================================

    const returnWholesalePrice = Number(wholesalePrice);

    if (
      !Number.isFinite(returnWholesalePrice) ||
      returnWholesalePrice < 0
    ) {
      return {
        success: false,
        message: "Invalid wholesale price.",
      };
    }

    // =================================================
    // 4. CUSTOMER RETURN VALIDATION
    // =================================================

    if (returnType === "CUSTOMER_RETURN") {
      if (!customerId) {
        return {
          success: false,
          message: "Customer is required.",
        };
      }

      if (!customerName?.trim()) {
        return {
          success: false,
          message: "Customer name is required.",
        };
      }
    }

    // =================================================
    // 5. CREATE RETURN ID
    // =================================================

    const returnRef = db
      .collection("vehicleStockReturns")
      .doc();

    const returnId = returnRef.id;

    const now = new Date();

    // =================================================
    // 6. RETURN VALUE
    // =================================================

    const returnValue =
      returnQuantity * returnWholesalePrice;

    // =================================================
    // 7. LOCATION MAPPING
    // =================================================

    const fromLocationType =
      returnType === "CUSTOMER_RETURN"
        ? "CUSTOMER"
        : "TRUCK";

    const fromLocationRef =
      returnType === "CUSTOMER_RETURN"
        ? customerId
        : vehicleId;

    const toLocationType =
      returnType === "CUSTOMER_RETURN"
        ? "TRUCK"
        : returnType === "UNSOLD_RETURN"
          ? "STORE"
          : returnType === "DAMAGED"
            ? "DAMAGED"
            : "SPOILED";

    const toLocationRef =
      returnType === "CUSTOMER_RETURN"
        ? vehicleId
        : returnType === "UNSOLD_RETURN"
          ? "MAIN"
          : returnType === "DAMAGED"
            ? "DAMAGED"
            : "SPOILED";

    // =================================================
    // 8. TRANSACTION
    // =================================================

    await db.runTransaction(async (tx) => {
      // =================================================
      // READ TRIP ACCOUNT BEFORE ANY WRITES
      // =================================================

      const tripAccountRef = db
        .collection("vehicleTripAccounts")
        .doc(tripId);

      const tripAccountSnap = await tx.get(tripAccountRef);

      // The account is merged below, so it can also be
      // initialized if it does not already exist.
      const tripAccountExists = tripAccountSnap.exists;

      // =================================================
      // 1. CREATE RETURN RECORD
      // =================================================

      tx.set(returnRef, {
        id: returnId,
        returnId,

        // RETURN TYPE
        returnType,

        // TRIP
        tripId,
        tripNo,

        // CUSTOMER
        customerId: customerId || "",
        customerName: customerName || "",

        // VEHICLE
        vehicleId,
        vehicleName,
        locationCode,

        // SALESMAN
        salesmanId,
        salesmanName,

        // PRODUCT
        productId,
        productName,

        quantity: returnQuantity,

        // VALUES
        avgCost: Number(avgCost || 0),
        costPrice: Number(costPrice || 0),
        sellingPrice: Number(sellingPrice || 0),
        wholesalePrice: returnWholesalePrice,
        returnValue,

        // LOCATIONS
        fromLocationType,
        fromLocationRef,

        toLocationType,
        toLocationRef,

        // REASON
        reason: reason || "",
        remarks: remarks || "",

        // META
        createdBy: createdBy || "ADMIN",
        createdAt: now,
        updatedAt: now,
      });

      // =================================================
      // 2. CREATE STOCK MOVEMENT / AUDIT
      // =================================================
      //
      // Only records movement history.
      // Does not update actual stock.
      //
      // =================================================

      await addStockMovement({
        tx,

        batchId: returnId,

        tripId,
        tripNo,

        movementType: "RETURN",

        productId,
        productName,

        // VEHICLE
        name: vehicleName,
        vehicleId,
        locationCode,

        // SALESMAN
        responsiblePerson: salesmanName,

        // PRICE
        wholesalePrice: returnWholesalePrice,
        quantity: returnQuantity,

        // FROM
        fromLocationType,
        fromLocationRef,

        // TO
        toLocationType,
        toLocationRef,

        remarks: reason || remarks || "",

        saleDate: "",

        createdBy: createdBy || "ADMIN",
      });

      // =================================================
      // 3. UPDATE CONSOLIDATED VEHICLE TRIP ACCOUNT
      //
      // IMPORTANT:
      // ONE UPDATE PER RETURN.
      //
      // ONLY RETURN ENTRIES.
      //
      // DO NOT CHANGE:
      //   remainingStockQuantity
      //   remainingStockValue
      //   totalSoldQuantity
      //   totalSalesAmount
      //   totalSalesCount
      //
      // =================================================

const tripAccountUpdates: Record<string, any> = {
  // General return totals
  totalReturnQuantity:
    admin.firestore.FieldValue.increment(returnQuantity),

  totalReturnAmount:
    admin.firestore.FieldValue.increment(returnValue),

  totalReturnCount:
    admin.firestore.FieldValue.increment(1),

  updatedAt: new Date(),
};

      // =================================================
      // FACTORY RETURN
      // =================================================

   if (returnType === "UNSOLD_RETURN") {
  tripAccountUpdates.totalFactoryReturnQuantity =
    admin.firestore.FieldValue.increment(returnQuantity);

  tripAccountUpdates.totalFactoryReturnAmount =
    admin.firestore.FieldValue.increment(returnValue);
}

      // =================================================
      // DAMAGED RETURN
      // =================================================

if (returnType === "DAMAGED") {
  tripAccountUpdates.totalDamagedQuantity =
    admin.firestore.FieldValue.increment(returnQuantity);

  tripAccountUpdates.totalDamagedAmount =
    admin.firestore.FieldValue.increment(returnValue);
}

      // =================================================
      // SPOILED RETURN
      // =================================================

  if (returnType === "SPOILED") {
  tripAccountUpdates.totalSpoiledQuantity =
    admin.firestore.FieldValue.increment(returnQuantity);

  tripAccountUpdates.totalSpoiledAmount =
    admin.firestore.FieldValue.increment(returnValue);
}

      // CUSTOMER_RETURN is included in the general
      // return totals, but has no separate stock update.

      await tx.set(tripAccountRef, tripAccountUpdates, {
        merge: true,
      });

      // Avoid an unused variable while retaining the
      // trip-account existence check for clarity.
      if (!tripAccountExists) {
        console.log(
          "Vehicle trip account initialized:",
          tripId
        );
      }
    });

    // =================================================
    // 9. SUCCESS
    // =================================================

    return {
      success: true,

      returnId,

      tripId,

      message:
        returnType === "CUSTOMER_RETURN"
          ? "Customer return recorded successfully."
          : "Return recorded successfully.",
    };
  } catch (error: any) {
    console.error(
      "❌ returnVehicleStock:",
      error
    );

    return {
      success: false,

      message:
        error?.message ||
        "Failed to record return.",
    };
  }
}
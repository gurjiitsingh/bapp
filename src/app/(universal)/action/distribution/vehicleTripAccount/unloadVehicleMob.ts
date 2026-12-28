
"use server";

import { adminDb } from "@/lib/firebaseAdmin";
import { getStockLocation } from "../getStockLocationTx";
import { updateStockLocation } from "../updateStockLocation";
import { addStockLocation } from "../addStockLocationTx";
import { addStockMovement } from "../addStockMovement";
import { getActiveVehicleTrip } from "../vehicleTripAccount/getActiveVehicleTrip";
import admin from "firebase-admin";
import { updateTripAccountOnUnload } from "./updateTripAccountOnUnload";

type UnloadVehicleItem = {
  productId: string;
  quantity: number;
};

type UnloadVehicleProps = {
  vehicleId: string;
  vehicleName: string;
  locationCode: string;
  responsiblePerson: string;

  remarks?: string;
  createdBy?: string;

  items: UnloadVehicleItem[];
};

export async function unloadVehicleMob({
  vehicleId,
  vehicleName,
  locationCode,
  responsiblePerson,
  remarks,
  createdBy,
  items,
}: UnloadVehicleProps) {
  const db = adminDb;

  try {
    // =====================================================
    // 1. VALIDATION
    // =====================================================

    if (!vehicleId) {
      throw new Error("Vehicle is required.");
    }

    if (!items || items.length === 0) {
      throw new Error("No products selected.");
    }

    // Combine duplicate products
    const validItems = Object.values(
      items.reduce<Record<string, UnloadVehicleItem>>(
        (acc, item) => {
          const quantity = Number(item.quantity);

          if (
            !item.productId ||
            !Number.isFinite(quantity) ||
            quantity <= 0
          ) {
            return acc;
          }

          if (!acc[item.productId]) {
            acc[item.productId] = {
              productId: item.productId,
              quantity: 0,
            };
          }

          acc[item.productId].quantity += quantity;

          return acc;
        },
        {}
      )
    );

    if (validItems.length === 0) {
      throw new Error("No valid products selected.");
    }

    const unloadId = db.collection("vehicleUnloads").doc().id;

    const now = new Date();

    let resultTripId = "";
    let resultTripNo = "";

    // =====================================================
    // 2. TRANSACTION
    // =====================================================

    await db.runTransaction(async (tx) => {
      let totalQuantity = 0;
      let totalValue = 0;

      // =================================================
      // 3. GET ACTIVE VEHICLE TRIP
      // =================================================

      const activeTrip = await getActiveVehicleTrip(
        tx,
        vehicleId
      );

      if (!activeTrip) {
        throw new Error(
          "No active distribution trip found for this vehicle."
        );
      }

      const tripId = activeTrip.tripId;
      const tripNo = activeTrip.tripNo;

      resultTripId = tripId;
      resultTripNo = tripNo;

      // =================================================
      // 4. READ TRIP MASTER + ACCOUNT
      // ALL READS BEFORE WRITES
      // =================================================

      const tripRef = db
        .collection("distributionTrips")
        .doc(tripId);

      const accountRef = db
        .collection("vehicleTripAccounts")
        .doc(tripId);

      const [tripSnap, accountSnap] = await Promise.all([
        tx.get(tripRef),
        tx.get(accountRef),
      ]);

      if (!tripSnap.exists) {
        throw new Error("Distribution trip not found.");
      }

      if (!accountSnap.exists) {
        throw new Error("Vehicle trip account not found.");
      }

      const trip = tripSnap.data()!;
      const account = accountSnap.data()!;

      if (
        account.accountStatus &&
        account.accountStatus !== "OPEN"
      ) {
        throw new Error("This vehicle trip account is not open.");
      }

      // =================================================
      // 5. READ VEHICLE + MAIN STOCK + ORIGINAL LOAD ITEMS
      // ALL READS BEFORE WRITES
      // =================================================

      const stocks: Array<{
        item: UnloadVehicleItem;
        van: any;
        factory: any;
        summaryRef: FirebaseFirestore.DocumentReference;
        summaryData: FirebaseFirestore.DocumentData | undefined;
        loadItemDocs: FirebaseFirestore.QueryDocumentSnapshot[];
      }> = [];

      for (const item of validItems) {
        // ---------------------------------------------
        // VEHICLE STOCK
        // ---------------------------------------------

        const van = await getStockLocation({
          tx,
          productId: item.productId,
          locationType: "TRUCK",
          locationRef: vehicleId,
        });

        if (!van) {
          throw new Error(
            `Vehicle stock not found for product ${item.productId}.`
          );
        }

        // ---------------------------------------------
        // MAIN STORE STOCK
        // ---------------------------------------------

        const factory = await getStockLocation({
          tx,
          productId: item.productId,
          locationType: "STORE",
          locationRef: "MAIN",
        });

        if (!factory) {
          throw new Error(
            `Main store stock not found for ${van.productName}.`
          );
        }

        // ---------------------------------------------
        // PRODUCT-WISE TRIP SUMMARY
        // ---------------------------------------------

        const summaryId = encodeURIComponent(
          `${tripId}_${item.productId}`
        );

        const summaryRef = db
          .collection("tripProductSummary")
          .doc(summaryId);

        const summarySnap = await tx.get(summaryRef);

        // ---------------------------------------------
        // ORIGINAL VEHICLE LOAD ITEMS
        // ---------------------------------------------

        const loadItemsQuery = db
          .collection("vehicleLoadItems")
          .where("tripId", "==", tripId)
          .where("productId", "==", item.productId);

        const loadItemsSnap = await tx.get(loadItemsQuery);

        const loadItemDocs = loadItemsSnap.docs.filter((doc) => {
          const data = doc.data();

          return (
            Number(data.quantity || 0) > 0 &&
            data.adjustmentType !== "QUANTITY_CORRECTION"
          );
        });

        stocks.push({
          item,
          van,
          factory,
          summaryRef,
          summaryData: summarySnap.exists
            ? summarySnap.data()
            : undefined,
          loadItemDocs,
        });
      }

      // =================================================
      // 6. VALIDATE QUANTITIES
      // =================================================

      for (const row of stocks) {
        const quantity = Number(row.item.quantity);
        const vehicleQty = Number(row.van.quantity || 0);

        if (vehicleQty < quantity) {
          throw new Error(
            `${row.van.productName} has insufficient vehicle stock. ` +
            `Available: ${vehicleQty}, Required: ${quantity}`
          );
        }

        // ---------------------------------------------
        // VALIDATE TRIP SUMMARY BALANCE
        // ---------------------------------------------

        if (row.summaryData) {
          const balanceQuantity = Number(
            row.summaryData.balanceQuantity || 0
          );

          if (balanceQuantity < quantity) {
            throw new Error(
              `${row.van.productName} has insufficient trip balance.`
            );
          }
        }

        // ---------------------------------------------
        // VALIDATE ORIGINAL LOAD ITEM QUANTITY
        // ---------------------------------------------

        const originalLoadedQuantity = row.loadItemDocs.reduce(
          (sum, doc) => sum + Number(doc.data().quantity || 0),
          0
        );

        if (originalLoadedQuantity < quantity) {
          throw new Error(
            `${row.van.productName}: correction quantity exceeds the remaining quantity in vehicleLoadItems.`
          );
        }

        // ---------------------------------------------
        // TOTAL CORRECTION VALUE
        // ---------------------------------------------

        const wholesalePrice = Number(
          row.van.wholesalePrice || 0
        );

        totalQuantity += quantity;
        totalValue += quantity * wholesalePrice;
      }

      // ---------------------------------------------
      // VALIDATE TRIP ACCOUNT REMAINING STOCK
      // ---------------------------------------------

      const accountRemainingQuantity = Number(
        account.remainingStockQuantity || 0
      );

      if (accountRemainingQuantity < totalQuantity) {
        throw new Error(
          "Correction quantity exceeds the trip's remaining stock."
        );
      }

      // =================================================
      // 7. REMOVE FROM VEHICLE AND RETURN TO MAIN
      // =================================================

      for (const row of stocks) {
        const quantity = Number(row.item.quantity);

        // ---------------------------------------------
        // REMOVE VEHICLE STOCK
        // ---------------------------------------------

        await updateStockLocation({
          tx,
          snap: row.van,
          quantity: -quantity,
        });

        // ---------------------------------------------
        // ADD MAIN STORE STOCK
        // ---------------------------------------------

        await addStockLocation({
          tx,
          existing: row.factory,

          productId: row.factory.productId,
          productName: row.factory.productName,
          departmentId: row.factory.departmentId,
          departmentName: row.factory.departmentName,
          nameL1: row.factory.nameL1 ?? "",
          nameL2: row.factory.nameL2 ?? "",
          image: row.factory.image ?? "",

          sellingPrice: row.factory.sellingPrice,
          wholesalePrice: row.factory.wholesalePrice,
          costPrice: row.factory.costPrice,
          avgCost: row.factory.avgCost,

          sortOrder: row.factory.sortOrder ?? 0,

          locationType: "STORE",
          locationRef: "MAIN",

          quantity,
        });

        // =================================================
        // 8. UPDATE TRIP PRODUCT SUMMARY
        // =================================================

        if (row.summaryData) {
          const existing = row.summaryData;

          const totalLoadedQuantity =
            Number(existing.totalLoadedQuantity || 0) - quantity;

          const totalUnloadedQuantity =
            Number(existing.totalUnloadedQuantity || 0);

          const totalSoldQuantity =
            Number(existing.totalSoldQuantity || 0);

          const balanceQuantity =
            totalLoadedQuantity -
            totalUnloadedQuantity -
            totalSoldQuantity;

          tx.set(
            row.summaryRef,
            {
              totalLoadedQuantity,
              balanceQuantity,
              updatedAt: now,
            },
            { merge: true }
          );
        }

        // =================================================
        // 9. STOCK MOVEMENT
        // =================================================

        await addStockMovement({
          tx,

          batchId: unloadId,

          tripId,
          tripNo,

          movementType: "TRANSFER",

          productId: row.van.productId,
          productName: row.van.productName,

          name: vehicleName,
          vehicleId,
          locationCode,

          responsiblePerson,

          wholesalePrice: row.van.wholesalePrice,

          quantity,

          fromLocationType: "TRUCK",
          fromLocationRef: vehicleId,

          toLocationType: "STORE",
          toLocationRef: "MAIN",

          remarks: remarks ?? "",
          saleDate: "",
          createdBy: createdBy ?? "",
        });

        // =================================================
        // 10. REDUCE ORIGINAL VEHICLE LOAD ITEM QUANTITIES
        // =================================================

        let quantityToReduce = quantity;

        for (const loadItemDoc of row.loadItemDocs) {
          if (quantityToReduce <= 0) break;

          const loadItem = loadItemDoc.data();

          const existingQuantity = Number(
            loadItem.quantity || 0
          );

          if (existingQuantity <= 0) continue;

          const reduceQuantity = Math.min(
            existingQuantity,
            quantityToReduce
          );

          // Preserve the original line value proportionally.
          const existingLineValue = Number(
            loadItem.lineValue ??
            existingQuantity * Number(loadItem.costPerUnit || 0)
          );

          const valueToReduce =
            existingLineValue *
            (reduceQuantity / existingQuantity);

          const newQuantity =
            existingQuantity - reduceQuantity;

          const newLineValue =
            existingLineValue - valueToReduce;

          tx.update(loadItemDoc.ref, {
            quantity: newQuantity,
            lineValue: newLineValue,
            updatedAt: now,
          });

          quantityToReduce -= reduceQuantity;
        }

        if (quantityToReduce > 0) {
          throw new Error(
            `${row.van.productName}: unable to reduce the complete load-item quantity.`
          );
        }
      }

      // =================================================
      // 11. UPDATE VEHICLE TRIP ACCOUNT
      // =================================================

      await updateTripAccountOnUnload({
        tx,

        tripId,
        tripNo,

        vehicleId,
        vehicleName,
        locationCode,

        routeId: trip.routeId || "",
        routeName: trip.routeName || "",

        salesmanId: trip.salesmanId || "",
        salesmanName:
          trip.salesmanName || responsiblePerson,

        totalQuantity,
        totalValue,

        now,
      });

      // =================================================
      // 12. UPDATE DISTRIBUTION TRIP MASTER
      // =================================================

      tx.update(tripRef, {
        totalLoadedQuantity:
          admin.firestore.FieldValue.increment(-totalQuantity),

        totalLoadedValue:
          admin.firestore.FieldValue.increment(-totalValue),

        updatedAt: now,
      });
    });

    // =====================================================
    // 13. SUCCESS
    // =====================================================

    return {
      success: true,

      tripId: resultTripId,
      tripNo: resultTripNo,

      unloadId,

      message: "Vehicle stock quantity corrected successfully.",
    };
  } catch (error: any) {
    console.error("❌ unloadVehicle:", error);

    return {
      success: false,
      message:
        error?.message || "Failed to correct vehicle stock.",
    };
  }
}

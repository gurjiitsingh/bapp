
"use server";

import { adminDb } from "@/lib/firebaseAdmin";

import { getStockLocation } from "./getStockLocationTx";
import { updateStockLocation } from "./updateStockLocation";
import { addStockLocation } from "./addStockLocationTx";
import { addStockMovement } from "./addStockMovement";
import { getActiveVehicleTrip } from "./vehicleTripAccount/getActiveVehicleTrip";
import { updateTripAccountOnUnload } from "./vehicleTripAccount/updateTripAccountOnUnload";
import admin from "firebase-admin";


type UnloadVehicleItem = {
  productId: string;
  quantity: number;
};

type UnloadVehicleProps = {
  loadId: string;
  vehicleId: string;
  vehicleName: string;
  locationCode: string;
  responsiblePerson: string;

  remarks?: string;
  createdBy?: string;

  items: UnloadVehicleItem[];
};

export async function unloadVehicle({
  loadId,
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
    if (!loadId) {
      throw new Error("Original vehicle load is required for correction.");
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
      // 5. READ VEHICLE + MAIN STOCK
      // =================================================

      const stocks: Array<{
        item: UnloadVehicleItem;
        van: any;
        factory: any;
        summaryRef: FirebaseFirestore.DocumentReference;
        summaryData: FirebaseFirestore.DocumentData | undefined;
      }> = [];

      for (const item of validItems) {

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

        // Product-wise trip summary
        const summaryId = encodeURIComponent(
          `${tripId}_${item.productId}`
        );

        const summaryRef = db
          .collection("tripProductSummary")
          .doc(summaryId);

        const summarySnap = await tx.get(summaryRef);

        stocks.push({
          item,
          van,
          factory,
          summaryRef,
          summaryData: summarySnap.exists
            ? summarySnap.data()
            : undefined,
        });
      }






      const loadRef = db
        .collection("vehicleLoads")
        .doc(loadId);

      const loadItemsQuery = db
        .collection("vehicleLoadItems")
        .where("loadId", "==", loadId);

      const [loadSnap, loadItemsSnap] = await Promise.all([
        tx.get(loadRef),
        tx.get(loadItemsQuery),
      ]);

      if (!loadSnap.exists) {
        throw new Error("Original vehicle load not found.");
      }

      const originalLoad = loadSnap.data()!;

      if (
        originalLoad.tripId !== tripId ||
        originalLoad.vehicleId !== vehicleId
      ) {
        throw new Error("Selected load does not belong to this vehicle's active trip.");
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

        // If a product summary exists, validate its balance.
        // A missing summary can occur with carried-forward stock.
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

        const wholesalePrice = Number(
          row.van.wholesalePrice || 0
        );

        totalQuantity += quantity;
        totalValue += quantity * wholesalePrice;






        const originalLoadQuantity = loadItemsSnap.docs
          .filter((doc) => doc.data().productId === row.item.productId)
          .reduce(
            (sum, doc) => sum + Number(doc.data().quantity || 0),
            0
          );

        if (originalLoadQuantity < quantity) {
          throw new Error(
            `${row.van.productName}: correction quantity exceeds the remaining quantity in the original load.`
          );
        }
      }

      // Validate trip account remaining stock
      const accountRemainingQuantity = Number(
        account.remainingStockQuantity || 0
      );

      if (accountRemainingQuantity < totalQuantity) {
        throw new Error(
          "Unloading quantity exceeds the trip's remaining stock."
        );
      }

      const remainingAfterUnload =
        accountRemainingQuantity - totalQuantity;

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
        // ADD NEGATIVE LOAD ITEM CORRECTION ROW
        // =================================================

        const correctionQuantity = Number(row.item.quantity);

        const costPerUnit = Number(
          row.van.avgCost ||
          row.van.costPrice ||
          0
        );

        const correctionValue = correctionQuantity * costPerUnit;

        const correctionItemRef = db
          .collection("vehicleLoadItems")
          .doc();

        tx.set(correctionItemRef, {
          loadId,
          tripId,

          productId: row.van.productId,
          productName: row.van.productName,

          // Negative quantity records the correction
          quantity: -correctionQuantity,

          costPerUnit,

          lineValue: -correctionValue,

          sellingPrice: Number(row.van.sellingPrice || 0),
          wholesalePrice: Number(row.van.wholesalePrice || 0),

          adjustmentType: "QUANTITY_CORRECTION",

          remarks: remarks || "Excess quantity correction",

          createdBy: createdBy || "",
          createdAt: now,
        });


      }



      // =================================================
// UPDATE ORIGINAL LOAD MASTER
// =================================================

tx.update(loadRef, {
  totalQuantity:
    admin.firestore.FieldValue.increment(-totalQuantity),

  totalValue:
    admin.firestore.FieldValue.increment(-totalValue),

  updatedAt: now,
});

      // =================================================
      // 10. UPDATE VEHICLE TRIP ACCOUNT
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
      // 11. UPDATE DISTRIBUTION TRIP MASTER
      // =================================================
tx.update(tripRef, {
  totalLoadedQuantity:
    admin.firestore.FieldValue.increment(-totalQuantity),

  totalLoadedValue:
    admin.firestore.FieldValue.increment(-totalValue),

  updatedAt: now,
});
      // tx.update(
      //   tripRef,
      //   {
      //     totalUnloadedQuantity:
      //       admin.firestore.FieldValue.increment(totalQuantity),

      //     totalUnloadedValue:
      //       admin.firestore.FieldValue.increment(totalValue),

      //     totalUnloadCount:
      //       admin.firestore.FieldValue.increment(1),

      //     status:
      //       remainingAfterUnload <= 0
      //         ? "COMPLETED"
      //         : "LOADED",

      //     updatedAt: now,
      //   }
      // );

    });

    // =====================================================
    // 12. SUCCESS
    // =====================================================

    return {
      success: true,

      tripId: resultTripId,
      tripNo: resultTripNo,

      unloadId,

      message: "Vehicle unloaded successfully.",
    };

  } catch (error: any) {

    console.error("❌ unloadVehicle:", error);

    return {
      success: false,
      message:
        error?.message || "Failed to unload vehicle.",
    };
  }
}

// Firestore increment helper
function adminIncrement(value: number) {
  return require("firebase-admin")
    .firestore
    .FieldValue
    .increment(value);
}

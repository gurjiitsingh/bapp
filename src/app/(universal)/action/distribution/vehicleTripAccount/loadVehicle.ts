"use server";

import { adminDb } from "@/lib/firebaseAdmin";

import { getStockLocation } from "../getStockLocationTx";
import { updateStockLocation } from "../updateStockLocation";
import { addStockLocation } from "../addStockLocationTx";
import { addStockMovement } from "../addStockMovement";

import { generateLoadNumber } from "../../production/distribution/vehicleLoad/generateLoadNumber";
import { addVehicleLoadItem } from "../../production/distribution/vehicleLoad/addVehicleLoadItem";
import { createVehicleLoadMaster } from "../../production/distribution/vehicleLoad/createVehicleLoadMaster";

import { getActiveVehicleTrip } from "./getActiveVehicleTrip";
import { createSalesmanSettlement } from "../saleman/createDriverSettlement";
import { updateTripAccountOnLoad } from "./updateTripAccountOnLoad";
import { generateVehicleTripNumber } from "./generateVehicleTripNumber";
import { getVehicleLastTrip } from "./getVehicleLastTrip";

// =====================================================
// TYPES
// =====================================================

type LoadVehicleItem = {
  productId: string;
  quantity: number;
};

type LoadVehicleProps = {
  // ===================================================
  // ROUTE
  // ===================================================

  routeId: string;
  routeName: string;

  // ===================================================
  // VEHICLE
  // ===================================================

  vehicleId: string;
  vehicleName: string;
  locationCode: string;

  // ===================================================
  // SALESMAN
  // ===================================================

  salesmanId: string;
  salesmanName: string;

  // ===================================================
  // LEGACY DRIVER / RESPONSIBLE PERSON
  // ===================================================
  //
  // Keep these optional for compatibility with older
  // code/data. New records should use salesman fields.
  //

  driverId?: string;
  driverName?: string;
  responsiblePerson?: string;

  // ===================================================
  // OTHER
  // ===================================================
loadDate?: string;
  remarks?: string;
  createdBy?: string;

  items: LoadVehicleItem[];
};

// =====================================================
// LOAD VEHICLE
// =====================================================

export async function loadVehicle({
  // Route
  routeId,
  routeName,

  // Vehicle
  vehicleId,
  vehicleName,
  locationCode,

  // Salesman
  salesmanId,
  salesmanName,

  // Legacy
  driverId = "",
  driverName = "",
  responsiblePerson = "",

  // Other
  loadDate,
  remarks,
  createdBy,

  items,
}: LoadVehicleProps) {

// =================================================
// BUSINESS DATE (DEFAULT: TODAY)
// =================================================

const businessDate =
  loadDate?.trim() ||
  new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());

  console.log("data----------------",businessDate)

  const db = adminDb;

  try {

    // =================================================
    // BASIC VALIDATION
    // =================================================

    if (!routeId) {
      return {
        success: false,
        message: "Route is required.",
      };
    }

    if (!routeName?.trim()) {
      return {
        success: false,
        message: "Route name is required.",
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
        message: "Salesman name is required.",
      };
    }

    if (!items || items.length === 0) {
      return {
        success: false,
        message: "No products selected.",
      };
    }

    // Remove zero / invalid quantities
    // const validItems = items.filter(
    //   (item) =>
    //     item.productId &&
    //     Number(item.quantity) > 0
    // );

    const validItems = Object.values(
      items.reduce<Record<string, LoadVehicleItem>>((acc, item) => {
        const quantity = Number(item.quantity);

        if (!item.productId || !Number.isFinite(quantity) || quantity <= 0) {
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
      }, {})
    );

    if (validItems.length === 0) {
      return {
        success: false,
        message: "No valid products selected.",
      };
    }


    // =================================================
    // CREATE UNIQUE LOAD ID
    // =================================================
    const loadRef = db
      .collection("vehicleLoads")
      .doc();
    const loadId = loadRef.id;
    const loadNo = generateLoadNumber();
    // =================================================
    // TRANSACTION
    // =================================================
      const now = new Date();
    // const day = String(now.getDate()).padStart(2, "0");
    // const month = String(now.getMonth() + 1).padStart(2, "0");
    // const year = String(now.getFullYear()).slice(-2);

    const [yearFull, monthFull, dayFull] = businessDate.split("-");

const day = dayFull;
const month = monthFull;
const year = yearFull.slice(-2);

    let createdTripId = "";
    let tripNo = "";

    await db.runTransaction(async (tx) => {

      let totalQuantity = 0;
      let totalValue = 0;
      // =================================================
      // 1. READ ACTIVE VEHICLE TRIP
      // =================================================
      const activeTrip =
        await getActiveVehicleTrip(
          tx,
          vehicleId
        );
      // =================================================
      // 2. DETERMINE TRIP
      // =================================================

      let tripId: string;
      let isNewTrip = false;

      let carryForwardValue = 0;
      let carryForwardQuantity = 0;
      let tripSrNo = 0;

      // =================================================
      // DETERMINE CURRENT OR NEW TRIP
      // =================================================

      if (activeTrip) {
        // -----------------------------------------------
        // REUSE EXISTING ACTIVE TRIP
        // -----------------------------------------------

        tripId = activeTrip.tripId;
        tripNo = activeTrip.tripNo;
        tripSrNo = activeTrip.tripSrNo;

      } else {
        // -----------------------------------------------
        // CREATE NEW TRIP
        // -----------------------------------------------

        const tripRef = db
          .collection("distributionTrips")
          .doc();

        tripId = tripRef.id;
        isNewTrip = true;

        // Read previous completed trip only once
        const previousTrip = await getVehicleLastTrip(
          tx,
          locationCode
        );

        // Generate next serial number
        tripSrNo = (previousTrip?.tripSrNo ?? 0) + 1;

        // Generate trip number after serial is available
        tripNo = `TP${year}${month}-${day}${vehicleName}-${tripSrNo}`;

        // Carry forward previous remaining stock
        carryForwardQuantity =
          previousTrip?.remainingStockQuantity ?? 0;

        carryForwardValue =
          previousTrip?.remainingStockValue ?? 0;
      }

      console.log("tripId------------------", tripId);
      console.log("tripNo------------------", tripNo);
      console.log("tripSrNo------------------", tripSrNo);

      createdTripId = tripId;


      // =================================================
      // READ TRIP ACCOUNT SUMMARY
      // Must happen before transaction writes.
      // =================================================

      const tripAccountRef = db
        .collection("vehicleTripAccounts")
        .doc(tripId);

      const tripAccountSnap = await tx.get(tripAccountRef);

      const isNewAccount = !tripAccountSnap.exists;

      // =====================================================
      // GET PREVIOUS TRIP REMAINING STOCK VALUE
      // Same vehicle, latest completed trip
      // =====================================================

      // =====================================================
      // GET PREVIOUS TRIP FROM vehicleLastTrips
      // Only when starting a NEW trip
      // =====================================================

      // =====================================================
      // GET PREVIOUS TRIP FROM vehicleLastTrips
      // Only when starting a NEW trip
      // =====================================================

      console.log("OPENING STOCK VALUE", {
        vehicleId,
        locationCode,
        tripSrNo,
        carryForwardQuantity,
        carryForwardValue,
      });

      // =================================================
      // 3. READ FACTORY + VEHICLE STOCK
      // =================================================

      const factoryStocks: Array<{
        item: LoadVehicleItem;
        factory: any;
        van: any;
        departmentId: string;
        departmentName: string;
      }> = [];

      for (const item of validItems) {

        // ---------------------------------------------
        // FACTORY / MAIN STOCK
        // ---------------------------------------------

        const factory =
          await getStockLocation({
            tx,

            productId:
              item.productId,

            locationType:
              "STORE",

            locationRef:
              "MAIN",
          });

        if (!factory) {
          throw new Error(
            `Factory stock not found for product ${item.productId}`
          );
        }

        // ---------------------------------------------
        // VEHICLE STOCK
        // ---------------------------------------------

        const van =
          await getStockLocation({
            tx,

            productId:
              item.productId,

            locationType:
              "TRUCK",

            locationRef:
              vehicleId,
          });

        factoryStocks.push({
          item,
          factory,
          van,
          departmentId: factory.departmentId || "",
          departmentName: factory.departmentName || "",
        });
      }

      // =================================================
      // 4. VALIDATE FACTORY STOCK
      // =================================================

      for (const row of factoryStocks) {

        const requestedQty =
          Number(
            row.item.quantity || 0
          );

        const availableQty =
          Number(
            row.factory.quantity || 0
          );

        if (requestedQty <= 0) {
          throw new Error(
            `${row.factory.productName} has invalid quantity.`
          );
        }

        // if (availableQty < requestedQty) {
        //   throw new Error(
        //     `${row.factory.productName} has insufficient stock. ` +
        //     `Available: ${availableQty}, Required: ${requestedQty}`
        //   );
        // }
      }


      // =================================================
      // 4A. READ EXISTING TRIP PRODUCT SUMMARIES
      // Must happen before the first transaction write.
      // =================================================

      const summaryRows: Array<{
        ref: FirebaseFirestore.DocumentReference;
        data: FirebaseFirestore.DocumentData | undefined;
        productId: string;
      }> = [];

      for (const row of factoryStocks) {
        const productId = row.item.productId;

        const summaryId = encodeURIComponent(
          `${tripId}_${productId}`
        );

        const summaryRef = db
          .collection("tripProductSummary")
          .doc(summaryId);

        const summarySnap = await tx.get(summaryRef);

        summaryRows.push({
          ref: summaryRef,
          data: summarySnap.exists ? summarySnap.data() : undefined,
          productId,
        });
      }


      // =================================================
      // 5. MOVE STOCK MAIN → VEHICLE
      // =================================================

      for (const row of factoryStocks) {

        const quantity =
          Number(row.item.quantity);

        console.log("departmentID TO MOVE---------------------", row.item)
        // ---------------------------------------------
        // REMOVE FROM MAIN STOCK
        // ---------------------------------------------

        await updateStockLocation({
          tx,

          snap:
            row.factory,

          quantity:
            -quantity,
        });

        // ---------------------------------------------
        // ADD TO VEHICLE STOCK
        // ---------------------------------------------


        await addStockLocation({
          tx,

          existing: row.van,
          productId: row.factory.productId,
          productName: row.factory.productName,
          nameL1: row.factory.nameL1 ?? "",
          nameL2: row.factory.nameL2 ?? "",

          departmentId: row.departmentId,
          departmentName: row.departmentName,

          image: row.factory.image ?? "",
          sellingPrice: row.factory.sellingPrice,
          wholesalePrice: row.factory.wholesalePrice,
          costPrice: row.factory.costPrice,
          avgCost: row.factory.avgCost,
          sortOrder: row.factory.sortOrder ?? 0,
          locationType: "TRUCK",
          locationRef: vehicleId,
          tripId,
          tripNo,
          quantity,
        });


        // =================================================
        // STOCK MOVEMENT
        // =================================================

        await addStockMovement({
          tx,

          // Loading operation
          batchId:
            loadId,

          // Entire journey
          tripId,
          tripNo,

          movementType:
            "TRANSFER",

          productId:
            row.factory.productId,

          productName:
            row.factory.productName,

          // Vehicle
          name:
            vehicleName,

          vehicleId,

          locationCode,

          // New responsible person
          responsiblePerson:
            salesmanName,

          wholesalePrice:
            row.factory.wholesalePrice,

          quantity,

          fromLocationType:
            "STOCK",

          fromLocationRef:
            "MAIN",

          toLocationType:
            "TRUCK",

          toLocationRef:
            vehicleId,

          remarks,
          saleDate: "",
          createdBy,
        });

        // =================================================
        // LOAD REPORT VALUES
        // =================================================

        const costPerUnit =
          Number(
            row.factory.wholesalePrice || 0
          );

        const lineValue =
          quantity *
          costPerUnit;

        totalQuantity +=
          quantity;

        totalValue +=
          lineValue;

        // =================================================
        // LOAD ITEM
        // =================================================

        await addVehicleLoadItem(tx, {

          loadId,

          tripId,

          productId:
            row.factory.productId,

          productName:
            row.factory.productName,

          quantity,

          costPerUnit,

          lineValue,

          sellingPrice:
            row.factory.sellingPrice,

          wholesalePrice:
            row.factory.wholesalePrice,
        });

      }



      // =================================================
      // 5A. UPDATE TRIP PRODUCT SUMMARY
      // =================================================

      for (const row of factoryStocks) {

        const productId = row.factory.productId;

        const summary = summaryRows.find(
          (item) => item.productId === productId
        );

        if (!summary) {
          throw new Error(
            `Trip product summary not found for ${productId}`
          );
        }

        const quantity = Number(row.item.quantity);

        const existing = summary.data;

        const totalLoadedQuantity =
          Number(existing?.totalLoadedQuantity || 0) +
          quantity;

        const totalUnloadedQuantity =
          Number(existing?.totalUnloadedQuantity || 0);

        const totalSoldQuantity =
          Number(existing?.totalSoldQuantity || 0);

        const balanceQuantity =
          totalLoadedQuantity -
          totalUnloadedQuantity -
          totalSoldQuantity;

        // Generate a number only for a new trip


        console.log("GENERATED TRIP NUMBER:", tripNo);

        tx.set(
          summary.ref,
          {
            tripId,
            tripNo,

            vehicleId,
            vehicleName,

            locationCode,

            productId,
            productName: row.factory.productName,

            totalLoadedQuantity,
            totalUnloadedQuantity,
            totalSoldQuantity,
            balanceQuantity,

            wholesalePrice:
              row.factory.wholesalePrice || 0,

            sellingPrice:
              row.factory.sellingPrice || 0,

            // createdAt:
            //   existing?.createdAt || businessDate,

               createdAt: businessDate,

            updatedAt: businessDate,
          },
          { merge: true }
        );
      }

      // =================================================
      // 6. CREATE NEW TRIP
      // =================================================

      if (isNewTrip) {

        const tripRef =
          db
            .collection(
              "distributionTrips"
            )
            .doc(tripId);

        tx.set(tripRef, {

          id: tripId,
          tripNo,
          tripSrNo,
          // =============================================
          // ROUTE 
          // =============================================

          routeId,

          routeName,

          // =============================================
          // VEHICLE
          // =============================================

          vehicleId,

          vehicleName,

          locationCode,

          // =============================================
          // SALESMAN
          // =============================================

          salesmanId,

          salesmanName,

          saleSequence: 0,
          // =============================================
          // LEGACY DRIVER FIELDS
          // =============================================
          //
          // Keep these so old reports/code don't break.
          // New system treats salesman as the responsible
          // person.
          //

          driverId:
            driverId ||
            salesmanId,

          driverName:
            driverName ||
            salesmanName,

          responsiblePerson:
            responsiblePerson ||
            salesmanName,

          // =============================================
          // STATUS
          // =============================================

          status:
            "LOADED",

          // =============================================
          // LOAD TOTALS
          // =============================================

          totalLoadedQuantity:
            totalQuantity,

          totalLoadedValue:
            totalValue,

          // =============================================
          // SALES / RETURNS
          // =============================================

          totalSalesAmount:
            0,

          totalReturnAmount:
            0,

          totalCashCollected:
            0,

          totalPreviousCreditCollected:
            0,

          totalCreditAmount:
            0,

          // =============================================
          // SETTLEMENT
          // =============================================

          totalExpenses:
            0,

          totalAmountHandedOver:
            0,

          settlementDifference:
            0,

          // =============================================
          // META
          // =============================================

          remarks:
            remarks || "",

          createdBy:
            createdBy || "ADMIN",

          createdAt:
            businessDate,

          updatedAt:
            businessDate,
        });

        // =================================================
        // CREATE SALESMAN MONEY ACCOUNT
        // =================================================
        //
        // Existing helper is still named
        // createDriverSettlement for legacy reasons.
        //

        await createSalesmanSettlement({
          tx,

          tripId,

          vehicleId,

          vehicleName,

          salemanId: salesmanId ||
            driverId,


          salemanName: salesmanName ||
            driverName,


          openingCash:
            0,
        });

      } else {

        // =================================================
        // 7. EXISTING TRIP → ADD NEW LOAD TOTALS
        // =================================================

        const tripRef =
          db
            .collection(
              "distributionTrips"
            )
            .doc(tripId);

        tx.update(
          tripRef,
          {

            totalLoadedQuantity:
              (
                activeTrip
                  ?.totalLoadedQuantity ||
                0
              ) +
              totalQuantity,

            totalLoadedValue:
              (
                activeTrip
                  ?.totalLoadedValue ||
                0
              ) +
              totalValue,

            updatedAt:
              businessDate,

            // New load means vehicle has stock
            status:
              "LOADED",
          }
        );
      }

      // =================================================
      // 8. CREATE LOAD MASTER
      // =================================================

      await createVehicleLoadMaster(
        tx,
        {

          // =============================================
          // LOAD
          // =============================================

          loadId,

          loadNo,

          // =============================================
          // TRIP
          // =============================================

          tripId,

          // =============================================
          // ROUTE
          // =============================================

          routeId,

          routeName,

          // =============================================
          // VEHICLE
          // =============================================

          vehicleId,

          vehicleName,

          locationCode,

          // =============================================
          // SALESMAN
          // =============================================

          driverId:
            driverId ||
            salesmanId,

          driverName:
            driverName ||
            salesmanName,

          // =============================================
          // LEGACY RESPONSIBLE PERSON
          // =============================================

          responsiblePerson:
            responsiblePerson ||
            salesmanName,

          // =============================================
          // META
          // =============================================

          remarks,

          createdBy,

          businessDate: businessDate,
          // businessDate:
          //   now
          //     .toISOString()
          //     .slice(0, 10),

          // =============================================
          // TOTALS
          // =============================================

          totalItems:
            validItems.length,

          totalQuantity,

          totalValue,

          // =============================================
          // STATUS
          // =============================================

          status:
            "LOADED",
        }
      );


      // =================================================
      // UPDATE VEHICLE TRIP ACCOUNT SUMMARY
      // =================================================

      await updateTripAccountOnLoad({
        tx,
        tripId,
        tripNo,

        vehicleId,
        vehicleName,
        locationCode,

        routeId,
        routeName,

        salesmanId,
        salesmanName,

        totalQuantity,
        totalValue,

        carryForwardQuantity,
        carryForwardValue,

        isNewAccount,
       businessDate,
now,
      });

    });

    // =================================================
    // SUCCESS
    // =================================================

    return {

      success:
        true,

      tripId:
        createdTripId,

      loadId,

      loadNo,

      message:
        "Vehicle loaded successfully.",
    };

  } catch (error: any) {

    console.error(
      "❌ loadVehicle:",
      error
    );

    return {

      success:
        false,

      message:
        error?.message ||
        "Failed to load vehicle.",
    };
  }




}






//Collection	What it stores
// distributionTrips	Main trip master: one document per trip, trip number, serial, vehicle, route, salesman and status.
// vehicleTripAccounts	Trip account: one document per trip, opening stock, loaded stock, sales, returns, expenses, remaining stock and settlement.
// vehicleLoads	Load history: one document for every stock-loading operation.
// vehicleLoadItems	Load details: individual products and quantities for each load.
// vehicleLastTrips	Last completed trip: latest trip serial and remaining stock, used for the next trip's opening stock.
// tripProductSummary	Product-wise trip summary: product quantities and values for a trip.
// stockLocations	Current stock: quantity available at each stock location.
// stockMovements	Stock history: records stock coming in, going out and moving between locations.
// salesmanSettlements	Salesman settlement: opening and settlement records.

// Remember the three most important collections
// 1 · Trip master
// distributionTrips

// Which trip is running?


// 2 · Trip account
// vehicleTripAccounts

// What is the stock and financial position of this trip?


// 3 · Load history
// vehicleLoads

// When and how much stock was loaded?
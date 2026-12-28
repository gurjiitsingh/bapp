"use server";

import { adminDb } from "@/lib/firebaseAdmin";
import admin from "firebase-admin";

import { updateStockLocation } from "../updateStockLocation";
import { addStockMovement } from "../addStockMovement";

import { readStockLocationsForItems } from "../redDataForSale/readStockLocationsForItems";
import { readCustomerAccountData } from "../redDataForSale/readCustomerAccountData";

import { recordTruckSaleLedger } from "../recordTruckSaleLedger";
import { readFinishedProductData } from "../redDataForSale/readFinishedProductData";

import { PaymentMethodType } from "@/lib/types/distribution/PaymentMethodType";

import { addTruckSaleItem } from "./addTruckSaleItem";
import { createTruckSaleMaster } from "./createTruckSaleMaster";

import { getActiveVehicleTrip } from "../vehicleTripAccount/getActiveVehicleTrip";
import { updateCustomerAccount } from "../../stock-finished/inventorySupplier/updateCustomerAccount";
import { applyCustomerTransaction } from "../../stock-finished/customer/applyCustomerTransaction";
import { applyCustomerTransactionNew } from "../../stock-finished/customer/applyCustomerTransactionNew";
import { upateFinishedStockAfterSale } from "./upateFinishedStockAfterSale";




// =====================================================
// TYPES
// =====================================================

type DeliveryTruckSaleProps = {
  saleDate: string;
  vehicleId: string;
  vehicleName: string;

  locationCode: string;
  responsiblePerson: string;

  wholeSaleCutomerId: string;
  wholeSaleCutomerName: string;

  totalAmount: number;

  paymentStatus:
  | "PAID"
  | "PARTIAL"
  | "CREDIT";

  paymentMethod?: PaymentMethodType;

  paidAmount: number;
  dueAmount: number;

  remarks?: string;
  createdBy?: string;

items: {
  productId: string;
  quantity: number;
  wholesalePrice: number;

  departmentId?: string;
  departmentName?: string;
}[];
};


// =====================================================
// SALE
// =====================================================

export async function saveDeiveryTruckReplacement({
  saleDate,
  vehicleId,
  vehicleName,

  locationCode,
  responsiblePerson,

  wholeSaleCutomerId,
  wholeSaleCutomerName,

  totalAmount,

  paymentStatus,
  paymentMethod,

  paidAmount,
  dueAmount,

  remarks,
  createdBy,

  items,
}: DeliveryTruckSaleProps) {

  // ===================================================
  // BASIC VALIDATION
  // ===================================================

  if (!wholeSaleCutomerId) {
    return {
      success: false,
      message: "Customer is required.",
    };
  }

  try {

    if (!vehicleId) {
      return {
        success: false,
        message: "Vehicle is required.",
      };
    }

    if (!items || items.length === 0) {
      return {
        success: false,
        message: "No products selected.",
      };
    }

    if (totalAmount < 0) {
      return {
        success: false,
        message: "Invalid total amount.",
      };
    }

    if (paidAmount < 0 || dueAmount < 0) {
      return {
        success: false,
        message: "Invalid payment amount.",
      };
    }

    // -----------------------------------------------
    // REPLACEMENT / ZERO-VALUE SALE VALIDATION
    // -----------------------------------------------

    if (
      totalAmount === 0 &&
      (paidAmount !== 0 || dueAmount !== 0)
    ) {
      return {
        success: false,
        message: "Zero-value sale cannot have paid or due amounts.",
      };
    }

    // -----------------------------------------------
    // PAYMENT METHOD VALIDATION
    // -----------------------------------------------

    if (paidAmount > 0 && !paymentMethod) {
      return {
        success: false,
        message: "Payment method is required when payment is received.",
      };
    }

    // -----------------------------------------------
    // PAYMENT METHOD VALIDATION
    // -----------------------------------------------

    if (paidAmount > 0 && !paymentMethod) {
      return {
        success: false,
        message: "Payment method is required when payment is received.",
      };
    }

    if (paymentMethod === "CREDIT" && paidAmount > 0) {
      return {
        success: false,
        message: "A credit-only sale cannot have a paid amount.",
      };
    }

    // -------------------------------------------------
    // Verify payment split
    // -------------------------------------------------

    // if (
    //   Math.round(
    //     (paidAmount + dueAmount) * 100
    //   ) !==
    //   Math.round(
    //     totalAmount * 100
    //   )
    // ) {
    //   return {
    //     success: false,
    //     message:
    //       "Paid amount and due amount do not match total amount.",
    //   };
    // }


    // ===================================================
    // CREATE SALE ID
    // ===================================================

    const saleId = crypto.randomUUID();

    let saleNo = "";
    // ===================================================
    // FIRESTORE TRANSACTION
    // ===================================================

    await adminDb.runTransaction(async (tx) => {

      // =================================================
      // 1. GET ACTIVE TRIP
      // =================================================

      const activeTrip =
        await getActiveVehicleTrip(
          tx,
          vehicleId
        );

      if (!activeTrip) {
        throw new Error(
          "No active trip found for this vehicle."
        );
      }

      const tripId =
        activeTrip.tripId;

      const tripNo =
        activeTrip.tripNo;

      // =================================================
      // READ CONSOLIDATED TRIP ACCOUNT
      // =================================================

      const tripAccountRef = adminDb
        .collection("vehicleTripAccounts")
        .doc(tripId);

      const tripAccountSnap = await tx.get(tripAccountRef);
      // =================================================
      // CREATE HUMAN-READABLE SALE NUMBER
      // =================================================

      const nextSaleSequence =
        Number(activeTrip.saleSequence || 0) + 1;

      const vehicleCode =
        locationCode
          .replace(/\s+/g, "")
          .toUpperCase();

      const now = new Date();

      const year =
        now.getFullYear();

      const month =
        String(
          now.getMonth() + 1
        ).padStart(2, "0");

      const day =
        String(
          now.getDate()
        ).padStart(2, "0");

      saleNo =
        `SALE-${year}${month}${day}-${vehicleName}-${String(
          nextSaleSequence
        ).padStart(3, "0")}`;


      // =================================================
      // 2. READ VEHICLE STOCK
      // =================================================

      const stocks =
        await readStockLocationsForItems({
          tx,

          items,

          fromLocationType:
            "TRUCK",

          fromLocationRef:
            vehicleId,

          toLocationType:
            "FACTORY",

          toLocationRef:
            "MAIN",
        });


      // =================================================
      // 3. READ CUSTOMER ACCOUNT
      // =================================================

      const {
        currentBalance,

      } =
        await readCustomerAccountData({
          tx,

          wholeSaleCutomerId,
        });

      // =================================================
      // PAYMENT SPLIT LOGIC (NEW)
      // =================================================

      const salePaid = Math.min(paidAmount, totalAmount);
      const saleDue = totalAmount - salePaid;

      // Amount received beyond this sale's total
      const extraPayment = paidAmount - salePaid;

      let remainingAmount = extraPayment;

      // Old customer balance (positive = due, negative = advance)
      let updatedBalance = currentBalance;

      let newBalance = currentBalance - remainingAmount + saleDue;

      // Apply remaining amount to old due
      let appliedToOldDue = 0;

      if (remainingAmount > 0 && updatedBalance > 0) {
        appliedToOldDue = Math.min(remainingAmount, updatedBalance);

        remainingAmount -= appliedToOldDue;
        updatedBalance -= appliedToOldDue;
      }

      // Remaining amount becomes customer advance
      if (remainingAmount > 0) {
        updatedBalance -= remainingAmount;
      }



      // =================================================
// PREPARE CONSOLIDATED RETURN DOCUMENTS
// One aggregate per trip + product + department
// =================================================

const returnGroups = new Map<string, {
  returnId: string;
  productId: string;
  productName: string;
  departmentId: string;
  departmentName: string;
  quantity: number;
  vehicleId: string;
  vehicleName: string;
  tripId: string;
  tripNo: string;
}>();

for (const row of stocks) {
  const item = row.item;
  const vehicle = row.vehicle;

  const productId = vehicle.productId;
  const departmentId = vehicle.departmentId || "";
  const departmentName = vehicle.departmentName || "";

  const groupKey = [
    tripId,
    productId,
    departmentId || "NO_DEPARTMENT",
  ].join("_");

  const returnId = [
    encodeURIComponent(tripId),
    encodeURIComponent(productId),
    encodeURIComponent(departmentId || "NO_DEPARTMENT"),
  ].join("_");

  const existingGroup = returnGroups.get(groupKey);

  if (existingGroup) {
    existingGroup.quantity += Number(item.quantity || 0);
  } else {
    returnGroups.set(groupKey, {
      returnId,
      productId,
      productName: row.vehicle.productName,
      departmentId,
      departmentName,
      quantity: Number(item.quantity || 0),
      vehicleId,
      vehicleName,
      tripId,
      tripNo,
    });
  }
}

// Read all aggregate return documents before writes.
const returnGroupList = Array.from(returnGroups.values());

const returnAggregateRefs = returnGroupList.map((group) =>
  adminDb.collection("truckProductReturns").doc(group.returnId)
);

const returnAggregateSnaps = await Promise.all(
  returnAggregateRefs.map((ref) => tx.get(ref))
);

const existingReturnMap = new Map<string, boolean>();

returnAggregateSnaps.forEach((snap) => {
  existingReturnMap.set(snap.id, snap.exists);
});
      // =================================================
      // 4. VALIDATE VEHICLE STOCK
      // =================================================
      let totalSaleCostValue = 0;
      for (const row of stocks) {

        const availableQuantity =
          Number(
            row.vehicle.quantity || 0
          );

        const requestedQuantity =
          Number(
            row.item.quantity || 0
          );

        if (
          availableQuantity <
          requestedQuantity
        ) {
          throw new Error(
            `${row.vehicle.productName} has insufficient vehicle stock.`
          );
        }
      }


      // =================================================
      // 5. TOTAL QUANTITY
      // =================================================

      const totalQuantity =
        items.reduce(
          (sum, item) =>
            sum +
            Number(
              item.quantity || 0
            ),
          0
        );


      // =================================================
      // 6. READ FINISHED PRODUCTS
      // =================================================

      const finishedProducts = new Map<string, any>();

      for (const row of stocks) {
        const product = await readFinishedProductData({
          tx,
          productId: row.vehicle.productId,
        });

        finishedProducts.set(
          row.vehicle.productId,
          product
        );
      }

      // =================================================
      // 7. PRE-READ ALL PRODUCT STOCK DOCUMENTS
      // IMPORTANT: THIS MUST HAPPEN BEFORE ANY WRITE
      // =================================================

      const productStockData = new Map<
        string,
        FirebaseFirestore.DocumentData
      >();

      const uniqueProductIds = [
        ...new Set(items.map((item) => item.productId)),
      ];

      const productStockSnaps = await Promise.all(
        uniqueProductIds.map((productId) =>
          tx.get(
            adminDb.collection("productStock").doc(productId)
          )
        )
      );

      for (const snap of productStockSnaps) {
        if (!snap.exists) {
          throw new Error(
            `Product stock not found: ${snap.id}`
          );
        }

        productStockData.set(
          snap.id,
          snap.data()!
        );
      }

      // =================================================
      // 8. REMOVE FROM MAIN STOCK, FINISHED PRODUCTS
      // =================================================


      for (const row of stocks) {
        const item = row.item;
        console.log("row---------------------", row)
        console.log("item---------------------", item)
        const productData = productStockData.get(
          item.productId
        );

        if (!productData) {
          throw new Error(
            `Product stock data missing: ${item.productId}`
          );
        }

        await upateFinishedStockAfterSale(tx, {
          productId: item.productId,

          // Pass the pre-read document data.
          // The helper no longer calls tx.get().
          productData,

          type: "SALE",
          direction: "OUT",

          quantity: item.quantity,
          transactionUnit: "kg",

          unitPrice: Number(item.wholesalePrice ?? 0),

          totalAmount:
            Number(item.quantity ?? 0) *
            Number(item.wholesalePrice ?? 0),

          paidAmount,
          dueAmount,

          paymentStatus,
          paymentMethod,

          referenceId: saleId,
          referenceType: "sale",

          note: "",
          createdBy: createdBy || "admin",

          source: createdBy || "ADMIN",
        });

        // ===============================================
        // SAVE SHOP-WISE PRODUCT RETURN
        // ===============================================


       
      }




      // =================================================
// SAVE INDIVIDUAL CUSTOMER RETURN HISTORY
// =================================================

for (const row of stocks) {
  const item = row.item;

  const returnEntryId =
    `${saleId}_${encodeURIComponent(item.productId)}`;

  const returnEntryRef = adminDb
    .collection("truckProductReturnEntries")
    .doc(returnEntryId);

  const now = new Date();

  tx.set(returnEntryRef, {
    id: returnEntryId,

    saleId,
    saleNo,

    tripId,
    tripNo,

    vehicleId,
    vehicleName,

    customerId: wholeSaleCutomerId,
    customerName: wholeSaleCutomerName,

    productId: row.vehicle.productId,
    productName: row.vehicle.productName,

    departmentId: row.vehicle.departmentId || "",
departmentName: row.vehicle.departmentName || "",

    returnQty: Number(item.quantity || 0),
    returnUnit: "kg",

    returnReason: "UNSOLD",
    remarks: remarks || "",

    createdBy: createdBy || "admin",
    createdAt: admin.firestore.FieldValue.serverTimestamp(),
  });
}

// =================================================
// INCREASE CONSOLIDATED TRUCK PRODUCT RETURNS
// =================================================

for (const group of returnGroupList) {
  const returnRef = adminDb
    .collection("truckProductReturns")
    .doc(group.returnId);

  const alreadyExists =
    existingReturnMap.get(group.returnId) || false;

  const returnNo =
    `RET-${tripNo}-${group.productId}`;

  tx.set(
    returnRef,
    {
      returnId: group.returnId,
      returnNo,

      tripId,
      tripNo,

      vehicleId,
      vehicleName,

      productId: group.productId,
      productName: group.productName,

      departmentId: group.departmentId,
      departmentName: group.departmentName,

      // Increase existing quantity instead of creating
      // another document for the same product/department.
      returnQty: admin.firestore.FieldValue.increment(
        group.quantity
      ),

      returnUnit: "kg",

      returnReason: "UNSOLD",
      status: "PENDING_RECEIPT",
      disposition: "PENDING",

      ...(alreadyExists
        ? {}
        : {
            receivedQty: 0,
            receivedBy: null,
            receivedAt: null,
            departmentQty: 0,
            wasteQty: 0,
            remainingQty: 0,
            allocationStatus: "PENDING",
            createdBy: createdBy || "admin",
            createdAt: admin.firestore.FieldValue.serverTimestamp(),
          }),

      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    },
    { merge: true }
  );
}
      // =================================================
      // 7. CREATE SALE MASTER
      // =================================================

      await createTruckSaleMaster(
        tx,
        {
          saleId,
          saleNo,
          tripId,
          tripNo,
          vehicleId,
          vehicleName,

          locationCode,
          responsiblePerson,

          wholeSaleCutomerId,
          wholeSaleCutomerName,

          totalAmount,

          totalItems:
            items.length,

          totalQuantity,


          paidAmount: salePaid,
          dueAmount: saleDue,

          paymentStatus,
          paymentMethod,

          remarks,
          saleDate,
          createdBy,
        }
      );


      // =================================================
      // 8. PROCESS SALE ITEMS
      // =================================================

      for (const row of stocks) {

        const quantity =
          Number(
            row.item.quantity || 0
          );

        const unitPrice =
          Number(
            row.item.wholesalePrice || 0
          );

        const lineValue =
          quantity *
          unitPrice;


        // ===============================================
        // REMOVE FROM VEHICLE STOCK
        // ===============================================

        await updateStockLocation({
          tx,

          snap:
            row.vehicle,

          quantity:
            -quantity,
        });


        // ===============================================
        // STOCK MOVEMENT
        // ===============================================

        await addStockMovement({
          tx,
          batchId:
            saleId,
          tripId,
          tripNo,
          movementType:
            "SALE",
          productId:
            row.vehicle.productId,
          productName:
            row.vehicle.productName,
          wholesalePrice:
            unitPrice,
          name:
            vehicleName,
          vehicleId,
          locationCode,
          responsiblePerson,
          quantity,
          fromLocationType:
            "TRUCK",
          fromLocationRef:
            vehicleId,
          toLocationType:
            "CUSTOMER",
          toLocationRef:
            wholeSaleCutomerId,
          customerName:
            wholeSaleCutomerName,
          customerId:
            wholeSaleCutomerId,
          remarks,
          saleDate,
          createdBy,
        });

        // ===============================================
        // COST / PROFIT SNAPSHOT
        // ===============================================

        const costPerUnit =
          Number(
            row.vehicle.avgCost || 0
          );

        console.log("TRUCK STOCK COST DEBUG", {
          productId: row.item.productId,
          quantity,
          vehicleAvgCost: row.vehicle.avgCost,

        });

        const costValue =
          quantity *
          costPerUnit;

        totalSaleCostValue += costValue;
        const grossProfit =
          lineValue -
          costValue;


        // ===============================================
        // SALE ITEM
        // ===============================================

        await addTruckSaleItem(
          tx,
          {
            saleId,

            productId:
              row.vehicle.productId,

            productName:
              row.vehicle.productName,

            quantity,

            unitPrice,

            lineValue,

            costPerUnit,

            costValue,

            grossProfit,
          }
        );
      }


      // =================================================
      // 9. CUSTOMER ACCOUNT
      //
      // IMPORTANT:
      // ONE CUSTOMER TRANSACTION PER SALE
      // =================================================
      if (totalAmount > 0) {
        await updateCustomerAccount(tx, {
          wholeSaleCutomerId,
          wholeSaleCutomerName,

          type: "SALE",

          totalAmount,
          paidAmount,//: salePaid,

          currentBalance,


          paymentMethod,
        });
      }
      // =================================================
      // 10A .EXTRA PAYMENT (OLD DUE / ADVANCE)
      // =================================================

      if (extraPayment > 0) {
        await applyCustomerTransactionNew(tx, {
          customerId: wholeSaleCutomerId,
          customerName: wholeSaleCutomerName,

          type: "PAYMENT",

          totalAmount: 0,
          returnProductAmount: 0,

          paidAmount: extraPayment,
          dueAmount: 0,
          currentBalance: updatedBalance,
          newBalance,
          creditAmount: 0,
          paymentMethod,
          referenceId: saleId,
          referenceType: "EXTRA_PAYMENT",

          note: "Auto-adjusted extra payment",

          createdBy: createdBy || "admin",
          source: "ADMIN",
        });
      }

      // =================================================
      // 10. CUSTOMER TRANSACTION LEDGER
      // =================================================

      await applyCustomerTransactionNew(
        tx,
        {
          customerId:
            wholeSaleCutomerId,

          customerName:
            wholeSaleCutomerName,

          type:
            "SALE",

          totalAmount,

          returnProductAmount: 0,
          paidAmount: salePaid,
          dueAmount: saleDue,
          currentBalance,
          newBalance,
          creditAmount:
            0,
          //   currentCreditBalance,
          paymentMethod,

          referenceId:
            saleId,

          referenceType:
            "SALE",

          note:
            remarks,

          createdBy:
            createdBy ||
            "admin",

          source:
            "ADMIN",
        }
      );



      // =================================================
      // 11. UPDATE TRIP SUMMARY
      //
      // IMPORTANT:
      // OUTSIDE ITEM LOOP
      // =================================================

      const tripRef =
        adminDb
          .collection(
            "distributionTrips"
          )
          .doc(tripId);


      tx.update(
        tripRef,
        {
          totalSalesAmount:
            admin.firestore.FieldValue.increment(
              totalAmount
            ),

          totalCashCollected:
            admin.firestore.FieldValue.increment(
              paidAmount
            ),

          totalCreditAmount:
            admin.firestore.FieldValue.increment(
              dueAmount
            ),
          saleSequence:
            admin.firestore.FieldValue.increment(1),

          updatedAt:
            new Date(),
        }
      );


      const settlementRef = adminDb
        .collection("salemanSettlements")
        .doc(tripId);

      tx.update(settlementRef, {

        totalSalesAmount:
          admin.firestore.FieldValue.increment(
            totalAmount
          ),

        newSaleCashCollected:
          admin.firestore.FieldValue.increment(
            paidAmount
          ),

        newSaleCreditAmount:
          admin.firestore.FieldValue.increment(
            dueAmount
          ),

        totalCashCollected:
          admin.firestore.FieldValue.increment(
            paidAmount
          ),

        amountPayableToManager:
          admin.firestore.FieldValue.increment(
            paidAmount
          ),

        updatedAt: new Date(),
      });


      // =================================================
      // 12. UPDATE CONSOLIDATED VEHICLE TRIP ACCOUNT
      //
      // IMPORTANT:
      // ONE UPDATE PER SALE, OUTSIDE ITEM LOOP
      // =================================================

      const replacementReturnValue = items.reduce(
        (sum, item) =>
          sum +
          Number(item.quantity || 0) *
          Number(item.wholesalePrice || 0),
        0
      );

      const tripAccountUpdates: Record<string, any> = {
        // Replacement quantity
        replacedQty:
          admin.firestore.FieldValue.increment(totalQuantity),

        // Return tracking
        totalReturnQuantity:
          admin.firestore.FieldValue.increment(totalQuantity),

        totalReturnAmount:
          admin.firestore.FieldValue.increment(replacementReturnValue),

        totalReturnCount:
          admin.firestore.FieldValue.increment(1),

        // Remaining truck stock
        remainingStockQuantity:
          admin.firestore.FieldValue.increment(-totalQuantity),

        updatedAt: new Date(),
      };


      // -----------------------------------------------
      // PAYMENT METHOD COLLECTION
      // -----------------------------------------------

      // switch (paymentMethod) {

      //   case "CASH":
      //     tripAccountUpdates.totalCashCollected =
      //       admin.firestore.FieldValue.increment(paidAmount);
      //     break;

      //   case "CARD":
      //     tripAccountUpdates.totalCardCollected =
      //       admin.firestore.FieldValue.increment(paidAmount);
      //     break;

      //   case "UPI":
      //     tripAccountUpdates.totalUPICollected =
      //       admin.firestore.FieldValue.increment(paidAmount);
      //     break;

      //   case "WALLET":
      //     tripAccountUpdates.totalWalletCollected =
      //       admin.firestore.FieldValue.increment(paidAmount);
      //     break;

      //   case "CHEQUE":
      //     tripAccountUpdates.totalChequeCollected =
      //       admin.firestore.FieldValue.increment(paidAmount);
      //     break;

      //   case "CREDIT":
      //     // No money collected for a credit-only sale
      //     break;
      // }


      // -----------------------------------------------
      // INITIALIZE METADATA IF ACCOUNT DOES NOT EXIST
      // -----------------------------------------------

      if (!tripAccountSnap.exists) {
        tripAccountUpdates.tripId = tripId;
        tripAccountUpdates.tripNo = tripNo;
        tripAccountUpdates.vehicleId = vehicleId;
        tripAccountUpdates.vehicleName = vehicleName;
        tripAccountUpdates.locationCode = locationCode;
        tripAccountUpdates.responsiblePerson = responsiblePerson;

        tripAccountUpdates.status = "OPEN";

        tripAccountUpdates.replacedQty = totalQuantity;

        tripAccountUpdates.totalCashCollected = 0;
        tripAccountUpdates.totalCardCollected = 0;
        tripAccountUpdates.totalUPICollected = 0;
        tripAccountUpdates.totalWalletCollected = 0;
        tripAccountUpdates.totalChequeCollected = 0;

        tripAccountUpdates.createdAt = new Date();
      } else {
        tripAccountUpdates.replacedQty =
          admin.firestore.FieldValue.increment(totalQuantity);
      }


      // -----------------------------------------------
      // SAVE
      // -----------------------------------------------
      console.log("TRIP ACCOUNT SALE DEBUG", {
        tripId,
        totalQuantity,
        totalSaleCostValue,
        existingRemainingQty: tripAccountSnap.data()?.remainingStockQuantity,
        existingRemainingValue: tripAccountSnap.data()?.remainingStockValue,
        quantityDecrement: -totalQuantity,
        valueDecrement: -totalSaleCostValue,
      });

      tx.set(
        tripAccountRef,
        tripAccountUpdates,
        { merge: true }
      );

    });


    // ===================================================
    // SUCCESS
    // ===================================================

    return {
      success: true,
      saleId,
      saleNo,
      message:
        "Truck delivery sale recorded successfully.",
    };


  } catch (error: any) {

    console.error(
      "❌ deiveryTruckSale:",
      error
    );

    return {
      success: false,

      message:
        error?.message ||
        "Failed to record sale.",
    };
  }
}
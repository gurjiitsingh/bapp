"use server";

import { adminDb } from "@/lib/firebaseAdmin";

export type TruckProductReturn = {
  returnId: string;
  returnNo: string;
  tripId: string;
  tripNo: string;
  vehicleId: string;
  vehicleName: string;
  customerId: string;
  customerName: string;
  productId: string;
  productName: string;
   departmentId?: string,
            departmentName?: string,
  returnQty: number;
  returnUnit: string;
  returnReason: string;
  remarks: string;
  status: string;
  disposition: string;
  receivedQty: number;
  receivedBy: string | null;
  receivedAt: string | null;
  createdBy: string;
  createdAt: string | null;
};

export async function getTruckProductReturnsByTripId(
  tripId: string
) {
  console.log("REQUESTED TRIP ID:", JSON.stringify(tripId));

  try {
    if (!tripId) {
      return {
        success: false,
        message: "Trip ID is required.",
        data: [],
      };
    }

    // =========================================
    // DEBUG: FETCH ALL RETURN RECORDS
    // =========================================

    const allSnapshot = await adminDb
      .collection("truckProductReturns")
      .get();

    console.log("TOTAL RETURN DOCUMENTS:", allSnapshot.size);

    allSnapshot.docs.forEach((doc, index) => {
      const row = doc.data();

      console.log(`RETURN RECORD ${index + 1}:`, {
        documentId: doc.id,
        returnId: row.returnId,
        returnNo: row.returnNo,

        storedTripId: row.tripId,
        requestedTripId: tripId,

        tripIdMatches: row.tripId === tripId,
departmentId: row.departmentId,
        tripNo: row.tripNo,
        vehicleId: row.vehicleId,
        vehicleName: row.vehicleName,

        productId: row.productId,
        productName: row.productName,
        returnQty: row.returnQty,
      });
    });

    // =========================================
    // ORIGINAL TRIP ID QUERY
    // =========================================

    const snapshot = await adminDb
      .collection("truckProductReturns")
      .where("tripId", "==", tripId)
      .get();

    console.log("MATCHING DOCUMENTS:", snapshot.size);

    const data: TruckProductReturn[] = snapshot.docs.map((doc) => {
      const row = doc.data();

      return {
        returnId: row.returnId || doc.id,
        returnNo: row.returnNo || "",

        tripId: row.tripId || "",
        tripNo: row.tripNo || "",

        vehicleId: row.vehicleId || "",
        vehicleName: row.vehicleName || "",

        customerId: row.customerId || "",
        customerName: row.customerName || "",

        productId: row.productId || "",
        productName: row.productName || "",
  departmentName: row.departmentName,
departmentId: row.departmentId,
        returnQty: Number(row.returnQty || 0),
        returnUnit: row.returnUnit || "kg",

        returnReason: row.returnReason || "",
        remarks: row.remarks || "",

        status: row.status || "",
        disposition: row.disposition || "PENDING",

        receivedQty: Number(row.receivedQty || 0),
        receivedBy: row.receivedBy || null,
        receivedAt: row.receivedAt?.toDate
          ? row.receivedAt.toDate().toISOString()
          : null,

        createdBy: row.createdBy || "",
        createdAt: row.createdAt?.toDate
          ? row.createdAt.toDate().toISOString()
          : null,
      };
    });

    return {
      success: true,
      data,
    };

  } catch (error) {
    console.error(
      "getTruckProductReturnsByTripId error:",
      error
    );

    return {
      success: false,
      message: "Unable to load returned products.",
      data: [],
    };
  }
}
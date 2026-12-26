
"use server";

import admin from "firebase-admin";
import { adminDb } from "@/lib/firebaseAdmin";

type DepartmentAllocationInput = {
  departmentId: string;
  quantity: number;
};

type SaveDepartmentReturnAllocationsProps = {
  tripId: string;
  allocations: DepartmentAllocationInput[];
};

export async function saveDepartmentReturnAllocations({
  tripId,
  allocations,
}: SaveDepartmentReturnAllocationsProps) {
  try {
    if (!tripId) {
      throw new Error("Trip ID is required.");
    }

    if (!Array.isArray(allocations) || allocations.length === 0) {
      throw new Error("Please add at least one department allocation.");
    }

    // Combine duplicate department entries.
    const allocationMap = new Map<string, number>();

    for (const item of allocations) {
      const departmentId = item.departmentId?.trim();
      const quantity = Number(item.quantity);

      if (!departmentId) {
        throw new Error("Invalid department selected.");
      }

      if (!Number.isFinite(quantity) || quantity <= 0) {
        throw new Error("Department quantity must be greater than zero.");
      }

      allocationMap.set(
        departmentId,
        (allocationMap.get(departmentId) ?? 0) + quantity
      );
    }

    const normalizedAllocations = Array.from(
      allocationMap.entries()
    ).map(([departmentId, quantity]) => ({
      departmentId,
      quantity,
    }));

    const totalAllocatedQuantity = normalizedAllocations.reduce(
      (total, item) => total + item.quantity,
      0
    );

    const result = await adminDb.runTransaction(async (tx) => {
      const accountRef = adminDb
        .collection("vehicleTripAccounts")
        .doc(tripId);

      const accountSnap = await tx.get(accountRef);

      if (!accountSnap.exists) {
        throw new Error("Vehicle trip account not found.");
      }

      const accountData = accountSnap.data()!;

      const availableQuantity = Number(
        accountData.remainingStockQuantity ?? 0
      );

      if (
        !Number.isFinite(availableQuantity) ||
        availableQuantity < 0
      ) {
        throw new Error("Invalid remaining stock quantity.");
      }

      if (totalAllocatedQuantity > availableQuantity) {
        throw new Error(
          `Allocation quantity (${totalAllocatedQuantity}) cannot exceed available return quantity (${availableQuantity}).`
        );
      }

      // Read all department and existing allocation documents first.
      const departmentRefs = normalizedAllocations.map((item) =>
        adminDb.collection("departments").doc(item.departmentId)
      );

      const allocationRefs = normalizedAllocations.map((item) =>
        adminDb
          .collection("departmentReturnAllocations")
          .doc(
            encodeURIComponent(`${tripId}_${item.departmentId}`)
          )
      );

      const departmentSnaps = await Promise.all(
        departmentRefs.map((ref) => tx.get(ref))
      );

      const allocationSnaps = await Promise.all(
        allocationRefs.map((ref) => tx.get(ref))
      );

      for (let i = 0; i < departmentSnaps.length; i++) {
        if (!departmentSnaps[i].exists) {
          throw new Error(
            `Department not found: ${normalizedAllocations[i].departmentId}`
          );
        }

        if (allocationSnaps[i].exists) {
          throw new Error(
            `Allocation already exists for department ${normalizedAllocations[i].departmentId} in this trip.`
          );
        }
      }

      const now = admin.firestore.FieldValue.serverTimestamp();

      // Save one allocation document per department.
      normalizedAllocations.forEach((item, index) => {
        const departmentData = departmentSnaps[index].data()!;

        tx.set(allocationRefs[index], {
          tripId,
          tripNo: accountData.tripNo ?? "",

          vehicleId: accountData.vehicleId ?? "",
          vehicleName: accountData.vehicleName ?? "",

          routeId: accountData.routeId ?? "",
          routeName: accountData.routeName ?? "",

          departmentId: item.departmentId,
          departmentName: departmentData.name ?? "",

          quantity: item.quantity,

          status: "ALLOCATED",

          createdAt: now,
          updatedAt: now,
        });
      });

      const remainingQuantity =
        availableQuantity - totalAllocatedQuantity;

      // Reduce the available quantity in the trip account.
      tx.update(accountRef, {
        remainingStockQuantity: remainingQuantity,
        updatedAt: now,
      });

      return {
        totalAllocatedQuantity,
        previousQuantity: availableQuantity,
        remainingQuantity,
      };
    });

    return {
      success: true,
      message: "Department return allocations saved successfully.",
      ...result,
    };
  } catch (error) {
    console.error("saveDepartmentReturnAllocations error:", error);

    return {
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Failed to save department return allocations.",
    };
  }
}

"use server";

import { adminDb } from "@/lib/firebaseAdmin";

type TransferProductionBatchInput = {
  batchId: string;
  netDeductionGrams: number;
  grossDeductionGrams: number;
};

export async function transferProductionBatchQty({
  batchId,
  netDeductionGrams,
  grossDeductionGrams,
}: TransferProductionBatchInput) {

    console.log(" batchId netDeductionGrams grossDeductionGrams----------", batchId,
  netDeductionGrams,
  grossDeductionGrams,)
  try {
    // BASIC VALIDATION
    if (!batchId) {
      throw new Error("Batch ID is required.");
    }

    if (
      !Number.isFinite(netDeductionGrams) ||
      !Number.isFinite(grossDeductionGrams) ||
      netDeductionGrams <= 0 ||
      grossDeductionGrams <= 0
    ) {
      throw new Error("Invalid transfer quantity.");
    }

    if (grossDeductionGrams < netDeductionGrams) {
      throw new Error("Gross quantity cannot be less than net quantity.");
    }

    const batchRef = adminDb
      .collection("production_batches")
      .doc(batchId);

    const result = await adminDb.runTransaction(async (tx) => {
      // GET LATEST BATCH DATA
      const batchSnap = await tx.get(batchRef);

      if (!batchSnap.exists) {
        throw new Error("Production batch not found.");
      }

      const batch = batchSnap.data()!;

      if (batch.isClosed) {
        throw new Error("This production batch is already closed.");
      }

      // REMAINING QUANTITIES ARE STORED IN GRAMS
      // Fallback supports older batch documents.
      const currentRemainingNet =
        Number(batch.remainingNetQty ?? batch.netQty ?? 0);

      const currentRemainingGross =
        Number(batch.remainingGrossQty ?? batch.grossQty ?? 0);

      // CHECK AVAILABLE NET QUANTITY
      if (netDeductionGrams > currentRemainingNet + 0.001) {
        throw new Error(
          `Insufficient net quantity. Available: ${currentRemainingNet} gm.`
        );
      }

      // CHECK AVAILABLE GROSS QUANTITY
      if (grossDeductionGrams > currentRemainingGross + 0.001) {
        throw new Error(
          `Insufficient gross quantity. Available: ${currentRemainingGross} gm.`
        );
      }

      // CALCULATE REMAINING QUANTITIES
      const newRemainingNet = Math.max(
        0,
        currentRemainingNet - netDeductionGrams
      );

      const newRemainingGross = Math.max(
        0,
        currentRemainingGross - grossDeductionGrams
      );

      // UPDATE ONLY REMAINING QUANTITIES
      tx.update(batchRef, {
        remainingNetQty: newRemainingNet,
        remainingGrossQty: newRemainingGross,
      });

      return {
        remainingNetQty: newRemainingNet,
        remainingGrossQty: newRemainingGross,
      };
    });

    return {
      success: true,
      message: "Production quantity transferred successfully.",
      data: result,
    };

  } catch (error: any) {
    console.error("transferProductionBatchQty:", error);

    return {
      success: false,
      message: error.message || "Failed to transfer production quantity.",
    };
  }
}
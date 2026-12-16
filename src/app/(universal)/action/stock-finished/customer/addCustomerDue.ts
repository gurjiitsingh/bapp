
"use server";

import admin from "firebase-admin";
import { adminDb } from "@/lib/firebaseAdmin";
import { revalidatePath, revalidateTag } from "next/cache";

type PaymentMethod =
  | "CASH"
  | "UPI"
  | "CARD"
  | "CHEQUE"
  | "BANK_TRANSFER";

type AddCustomerDueParams = {
  customerId: string;
  customerName: string;
  totalAmount: number;
  paidAmount: number;
  paymentMethod?: PaymentMethod;
  referenceNumber?: string;
  bankName?: string;
  referenceType?: string;
  referenceId?: string;
  saleDate?: string;
  note?: string;
  createdBy?: string;
  source?: "SYSTEM" | "ADMIN" | "POS";
};

export async function addCustomerDue(
  params: AddCustomerDueParams
) {
  try {
    const {
      customerId,
      customerName,
      totalAmount,
      paidAmount,
      paymentMethod = "CASH",
      referenceNumber = "",
      bankName = "",
      referenceType = "SALE",
      referenceId = "",
      saleDate = "",
      note = "",
      createdBy = "system",
      source = "SYSTEM",
    } = params;

    const total = Number(totalAmount);
    const paid = Number(paidAmount);

    // ======================================
    // VALIDATION
    // ======================================

    if (
      !customerId ||
      !Number.isFinite(total) ||
      !Number.isFinite(paid) ||
      total <= 0 ||
      paid < 0
    ) {
      return {
        errors: {
          general: "Invalid customer sale or payment amount",
        },
      };
    }

    // Extra payment is allowed.
    // Negative due means excess payment / advance.
    const due = total - paid;

    // ======================================
    // FIRESTORE TRANSACTION
    // ======================================

    const newBalance = await adminDb.runTransaction(
      async (tx) => {
        const accountRef = adminDb
          .collection("customerAccounts")
          .doc(customerId);

        const accountSnap = await tx.get(accountRef);

        if (!accountSnap.exists) {
          throw new Error("Customer account not found");
        }

        const account = accountSnap.data() || {};

        const currentBalance = Number(account.balance || 0);

        // Positive = customer due.
        // Negative = customer advance.
        const updatedBalance =
          Math.round((currentBalance + due) * 100) / 100;

        // ======================================
        // PAYMENT METHOD SPLIT
        // ======================================

        let cash = 0;
        let upi = 0;
        let card = 0;
        let check = 0;
        let bankTransfer = 0;

        if (paymentMethod === "CASH") cash = paid;
        if (paymentMethod === "UPI") upi = paid;
        if (paymentMethod === "CARD") card = paid;
        if (paymentMethod === "CHEQUE") check = paid;
        if (paymentMethod === "BANK_TRANSFER") {
          bankTransfer = paid;
        }

        // ======================================
        // UPDATE CUSTOMER ACCOUNT
        // ======================================

        tx.set(
          accountRef,
          {
            customerId,

            customerName:
              customerName || account.customerName || "",

            totalSales:
              admin.firestore.FieldValue.increment(total),

            totalDebit:
              admin.firestore.FieldValue.increment(total),

            totalPaid:
              admin.firestore.FieldValue.increment(paid),

            totalCredit:
              admin.firestore.FieldValue.increment(paid),

            cashPaid:
              admin.firestore.FieldValue.increment(cash),

            upiPaid:
              admin.firestore.FieldValue.increment(upi),

            cardPaid:
              admin.firestore.FieldValue.increment(card),

            checkPaid:
              admin.firestore.FieldValue.increment(check),

            bankTransferPaid:
              admin.firestore.FieldValue.increment(bankTransfer),

            // Single source of truth.
            balance: updatedBalance,

            updatedAt:
              admin.firestore.FieldValue.serverTimestamp(),
          },
          { merge: true }
        );

        // ======================================
        // CUSTOMER LEDGER
        // ======================================

        const ledgerRef = adminDb
          .collection("customerLedger")
          .doc();

        tx.set(ledgerRef, {
          transactionId: ledgerRef.id,

          customerId,

          customerName:
            customerName || account.customerName || "",

          type: "SALE",

          totalAmount: total,
          paidAmount: paid,

          // Can be negative when customer pays extra.
          dueAmount: due,

          previousBalance: currentBalance,
          balanceChange: due,
          balance: updatedBalance,

          paymentMethod: paid > 0 ? paymentMethod : null,

          referenceNumber: referenceNumber || "",
          bankName: bankName || "",

          referenceType,
          referenceId,

          saleDate,

          note: note || "Customer sale",

          createdBy,
          source,

          status: "ACTIVE",

          createdAt:
            admin.firestore.FieldValue.serverTimestamp(),
        });

        return updatedBalance;
      }
    );

    // ======================================
    // REVALIDATE
    // ======================================

    revalidateTag("customer-ledger", "max");
    revalidateTag("customer-accounts", "max");
    revalidatePath(`/admin/customer/${customerId}`);

    return {
      success: true,
      message: "Customer sale and payment recorded",
      newBalance,
    };

  } catch (error: any) {
    console.error("addCustomerDue error:", error);

    return {
      errors: {
        general:
          error.message || "Something went wrong",
      },
    };
  }
}

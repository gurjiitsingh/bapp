
"use client";

import { addCustomerDue } from "@/app/(universal)/action/stock-finished/customer/addCustomerDue";
import { useState } from "react";
import {
  Wallet,
  IndianRupee,
  CreditCard,
  FileText,
  Loader2,
  Receipt,
} from "lucide-react";

type PaymentMethod =
  | "CASH"
  | "UPI"
  | "CARD"
  | "CHEQUE"
  | "BANK_TRANSFER";

export default function CustomerDueForm({
  customerId,
  customerName,
  onSuccess,
}: {
  customerId: string;
  customerName: string;
  onSuccess?: (newBalance: number) => void;
}) {
  const [loading, setLoading] = useState(false);
  const [paymentMethod, setPaymentMethod] =
    useState<PaymentMethod>("CASH");

  const [totalAmount, setTotalAmount] = useState("");
  const [paidAmount, setPaidAmount] = useState("");

  const total = Number(totalAmount || 0);
  const paid = Number(paidAmount || 0);
  const due = total - paid;
const isAdvance = due < 0;
 

  async function handleSubmit(
    e: React.FormEvent<HTMLFormElement>
  ) {
    e.preventDefault();

    const form = e.currentTarget;
    const formData = new FormData(form);

    if (!totalAmount || total <= 0) {
      alert("Please enter a valid sale amount.");
      return;
    }

if (!Number.isFinite(paid) || paid < 0) {
  alert("Please enter a valid received amount.");
  return;
}

    setLoading(true);

   try {
  const result = await addCustomerDue({
    customerId,
    customerName,
    totalAmount: total,
    paidAmount: paid,
    paymentMethod,

    referenceNumber: String(
      formData.get("referenceNumber") || ""
    ),

    bankName: String(
      formData.get("bankName") || ""
    ),

    referenceType: "MANUAL_SALE",
    referenceId: "",

    saleDate: String(
      formData.get("saleDate") || ""
    ),

    note: String(
      formData.get("note") || ""
    ),

    createdBy: "admin",
    source: "ADMIN",
  });

  if (result?.success) {
    const newBalance = result.newBalance;

    if (typeof newBalance !== "number") {
      alert("Sale saved, but updated balance was not returned.");
      return;
    }

    form.reset();
    setTotalAmount("");
    setPaidAmount("");
    setPaymentMethod("CASH");

    // Update balance in CustomerAccountView
    onSuccess?.(newBalance);

  } else {
    alert(
      result?.errors?.general ||
      "Something went wrong."
    );
  }

} catch (error) {
  console.error("Add customer due error:", error);
  alert("Unable to save sale. Please try again.");

} finally {
  setLoading(false);
}
  }

  const inputClass = `
    h-12 w-full rounded-xl
    border border-zinc-300
    bg-white px-4 text-sm
    outline-none transition
    focus:border-emerald-500
    focus:ring-4 focus:ring-emerald-100
  `;

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-6 rounded-xl bg-zinc-100 p-3"
    >
      {/* Header */}
      <div className="border-b border-zinc-200 p-4">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-100">
            <Receipt className="h-5 w-5 text-amber-700" />
          </div>

          <div>
            <h2 className="text-lg font-semibold text-zinc-900">
              Add Sale
            </h2>

            <p className="text-sm text-zinc-500">
              Record a sale and its outstanding amount.
            </p>
          </div>
        </div>
      </div>

      {/* Sale Amount */}
      <div>
        <label className="mb-2 flex items-center gap-2 text-sm font-medium text-zinc-700">
          <IndianRupee className="h-4 w-4" />
          Total Sale Amount
        </label>

        <input
          type="number"
          name="totalAmount"
          min="0.01"
          step="0.01"
          inputMode="decimal"
          placeholder="Enter total sale amount"
          required
          value={totalAmount}
          onChange={(e) => setTotalAmount(e.target.value)}
          className={inputClass}
        />
      </div>

      {/* Received Amount */}
      <div>
        <label className="mb-2 flex items-center gap-2 text-sm font-medium text-zinc-700">
          <Wallet className="h-4 w-4" />
          Amount Received
        </label>

        <input
          type="number"
          name="paidAmount"
          min="0"
          step="0.01"
          inputMode="decimal"
          placeholder="Enter received amount (default 0)"
          value={paidAmount}
          onChange={(e) => setPaidAmount(e.target.value)}
          className={inputClass}
        />
      </div>

      {/* Due Preview */}
   
{/* Payment Preview */}
<div className="grid grid-cols-2 gap-3">
  <div className="rounded-xl border border-zinc-200 bg-white p-4">
    <p className="text-xs font-medium text-zinc-500">
      Amount Received
    </p>

    <p className="mt-1 text-lg font-bold text-emerald-700">
      ₹{(Number.isFinite(paid) ? paid : 0).toLocaleString("en-IN", {
        minimumFractionDigits: 2,
      })}
    </p>
  </div>

  <div
    className={`rounded-xl border p-4 ${
      isAdvance
        ? "border-emerald-200 bg-emerald-50"
        : "border-amber-200 bg-amber-50"
    }`}
  >
 <p className={`text-xs font-medium ${
  isAdvance ? "text-emerald-700" : "text-amber-700"
}`}>
  {isAdvance
    ? "Extra Payment / Advance"
    : "Outstanding Due"}
</p>

<p className={`mt-1 text-lg font-bold ${
  isAdvance ? "text-emerald-800" : "text-amber-800"
}`}>
  ₹{Math.abs(due).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
  })}
</p>
  </div>
</div>


      {/* Payment Method */}
      {paid > 0 && (
        <>
          <div>
            <label className="mb-2 flex items-center gap-2 text-sm font-medium text-zinc-700">
              <CreditCard className="h-4 w-4" />
              Received Payment Method
            </label>

            <select
              name="paymentMethod"
              value={paymentMethod}
              onChange={(e) =>
                setPaymentMethod(e.target.value as PaymentMethod)
              }
              className={inputClass}
            >
              <option value="CASH">Cash</option>
              <option value="UPI">UPI</option>
              <option value="CARD">Card</option>
              <option value="CHEQUE">Cheque</option>
              <option value="BANK_TRANSFER">Bank Transfer</option>
            </select>
          </div>

          {/* UPI / Card */}
          {(paymentMethod === "UPI" ||
            paymentMethod === "CARD") && (
            <div>
              <label className="mb-2 block text-sm font-medium text-zinc-700">
                {paymentMethod === "UPI"
                  ? "UPI Reference Number"
                  : "Transaction Number"}
              </label>

              <input
                type="text"
                name="referenceNumber"
                placeholder="Enter reference number"
                className={inputClass}
              />
            </div>
          )}

          {/* Cheque */}
          {paymentMethod === "CHEQUE" && (
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-medium text-zinc-700">
                  Cheque Number
                </label>

                <input
                  type="text"
                  name="referenceNumber"
                  placeholder="Enter cheque number"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-zinc-700">
                  Bank Name
                </label>

                <input
                  type="text"
                  name="bankName"
                  placeholder="Enter bank name"
                  className={inputClass}
                />
              </div>
            </div>
          )}

          {/* Bank Transfer */}
          {paymentMethod === "BANK_TRANSFER" && (
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-medium text-zinc-700">
                  UTR / Reference Number
                </label>

                <input
                  type="text"
                  name="referenceNumber"
                  placeholder="Enter UTR number"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-zinc-700">
                  Bank Name
                </label>

                <input
                  type="text"
                  name="bankName"
                  placeholder="Enter bank name"
                  className={inputClass}
                />
              </div>
            </div>
          )}
        </>
      )}

      {/* Sale Date */}
      <div>
        <label className="mb-2 block text-sm font-medium text-zinc-700">
          Sale Date
        </label>

        <input
          type="date"
          name="saleDate"
          defaultValue={new Date().toISOString().split("T")[0]}
          required
          className={inputClass}
        />
      </div>

      {/* Note */}
      <div>
        <label className="mb-2 flex items-center gap-2 text-sm font-medium text-zinc-700">
          <FileText className="h-4 w-4" />
          Note
        </label>

        <textarea
          name="note"
          rows={3}
          placeholder="Optional note..."
          className="
            w-full rounded-xl border border-zinc-300
            bg-white p-4 text-sm resize-none
            outline-none transition
            focus:border-emerald-500
            focus:ring-4 focus:ring-emerald-100
          "
        />
      </div>

      {/* Submit */}
      <button
        type="submit"
        disabled={loading || total <= 0 || paid < 0}
        className="
          flex h-12 w-full items-center justify-center gap-2
          rounded-xl bg-slate-600 font-medium text-white
          transition-all hover:bg-amber-700
          disabled:cursor-not-allowed disabled:opacity-60
        "
      >
        {loading ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Processing...
          </>
        ) : (
          <>
            <Receipt className="h-4 w-4" />
            Record Customer Due
          </>
        )}
      </button>
    </form>
  );
}

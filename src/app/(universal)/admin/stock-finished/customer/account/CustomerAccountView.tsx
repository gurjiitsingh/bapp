"use client";

 



type CustomerAccountType = {
  customerId: string;
  wholeSaleCutomerName?: string;

  totalSales?: number;
  totalReturn?: number;
  totalPaid?: number;

  totalCredit?: number;
  totalDebit?: number;
  creditBalance?: number;
  cashPaid?: number;
  upiPaid?: number;
  cardPaid?: number;

  balance?: number;
};



import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import CustomerPaymentForm from "./CustomerPaymentForm";
import CustomerDueForm from "./CustomerDueForm";
 
import { ArrowLeft } from "lucide-react";
import {
  CalendarDays,
  Filter,
  RotateCcw,
  X,
  Wallet,
} from "lucide-react";
import Link from "next/link";

export default function CustomerAccountView({
  account,
  customerId,
  initialTransactions,
}: {
  account: CustomerAccountType | null;
  customerId: string;
  initialTransactions: any[];
}) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [transactions, setTransactions] =
    useState(initialTransactions);
  const [loading, setLoading] = useState(false);

  const [openPayment, setOpenPayment] = useState(false);
  const [openDue, setOpenDue] = useState(false);
 const [currentBalance, setCurrentBalance] = useState(
  account?.balance ?? 0
);

  if (!account) return <p>No data found</p>;



  
  const balance = currentBalance;

  const fromDate = searchParams.get("from") || "";
  const toDate = searchParams.get("to") || "";

  // ✅ FETCH FUNCTION
  const fetchTransactions = async (
    from?: string,
    to?: string
  ) => {
    setLoading(true);

    try {
      const res = await fetch("/api/customer-ledger", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          customerId,
          fromDate: from,
          toDate: to,
        }),
      });

      const json = await res.json();

      setTransactions(json.transactions || []);
    } catch (err) {
      console.error(err);
      setTransactions([]);
    } finally {
      setLoading(false);
    }
  };

  // ✅ ON FORM SUBMIT
  const handleFilter = (e: any) => {
    e.preventDefault();

    const formData = new FormData(e.target);
    const from = formData.get("from");
    const to = formData.get("to");

    fetchTransactions(
      (formData.get("from") as string) || undefined,
      (formData.get("to") as string) || undefined
    );
  };

  useEffect(() => {
  setCurrentBalance(account?.balance ?? 0);
}, [account?.balance]);




  const [savingOpeningBalance, setSavingOpeningBalance] =
    useState(false);

  const handleOpeningBalance = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    const formData = new FormData(e.currentTarget);

    const openingBalance = Number(
      formData.get("openingBalance") || 0
    );

    if (Number.isNaN(openingBalance)) {
      alert("Please enter a valid opening balance.");
      return;
    }

    try {
      setSavingOpeningBalance(true);

      const res = await fetch(
        "/api/customer-opening-balance",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            customerId,
            openingBalance,
          }),
        }
      );

      const json = await res.json();

      if (!json.success) {
        throw new Error(
          json.message || "Failed to save opening balance."
        );
      }

      alert("Opening balance saved successfully.");

      router.refresh();
    } catch (err: any) {
      console.error(err);
      alert(err.message);
    } finally {
      setSavingOpeningBalance(false);
    }
  };

if (!account) return <p>No data found</p>;

  return (
    <div className=" space-y-4 px-1">
      <div className="flex justify-between mt-[20px]">
        <div className="flex gap-3 items-center">
<button
  type="button"
  onClick={() => router.back()}
  className="
    inline-flex items-center gap-2
    rounded-xl border border-slate-200
    bg-white px-4 py-2.5
    text-sm font-semibold text-slate-700
    shadow-sm transition
    hover:bg-slate-50 hover:text-slate-900
  "
>
  <ArrowLeft className="h-4 w-4" />
  Back to Trip
</button>
  <h2 className="text-lg font-semibold">
          {account.wholeSaleCutomerName || "Customer Account"}
        </h2>
        </div>
      
        <div className="flex gap-3">
          <Link
            href={`/admin/stock-finished/customer/ledger/adjust/${customerId}`}
            className="rounded-lg bg-blue-500 px-3 py-2 text-white"
          >
            Adjust Balance
          </Link>
          <Link
            href={`/admin/stock-finished/customer/ledger/opening-balance/${customerId}`}
            className="rounded-lg bg-amber-400 px-3 py-2 text-white hover:bg-slate-700"
          >
            Opening Balance
          </Link>


        </div>
      </div>

      {/* ================= SUMMARY ================= */}
      <div className="grid grid-cols-8 gap-4">


        {/* <div className="flex justify-between gap-2 p-3 bg-gray-200 rounded-xl col-span-2">
          <div>
            <p className="text-sm font-medium text-zinc-500">
              Total Sales
            </p>

            <p
              className={`text-2xl font-bold tracking-tight ${(account.totalSales ?? 0) > 0
                ? "text-blue-700"
                : "text-zinc-700"
                }`}
            >
              ₹ {(account.totalSales ?? 0).toLocaleString()}
            </p>
          </div>
          <div>
            <div className="grid grid-cols-3 gap-3">
              <MiniCard title="Cash" value={account.cashPaid} />
              <MiniCard title="UPI" value={account.upiPaid} />
              <MiniCard title="Card" value={account.cardPaid} />
            </div>
          </div>



        </div> */}

        {/* <Card title="Total Return" value={account.totalReturn} />
        <Card title="Total Paid" value={account.totalPaid} /> */}
        {/* <Card title="Credit" value={account.creditBalance} /> */}
        <div className="col-span-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 px-3 py-3">

          <div>
            <p className="text-sm font-semibold text-zinc-500">
              {balance < 0 ? "Advance" : "Balance (Due)"}
            </p>

            <p
              className={`text-xl font-bold tracking-tight ${balance > 0
                  ? "text-rose-600"
                  : balance < 0
                    ? "text-emerald-600"
                    : "text-zinc-700"
                }`}
            >
              ₹ {Math.abs(balance).toLocaleString("en-IN")}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">

            {/* ADD CUSTOMER DUE */}
            <button
              type="button"
              onClick={() => setOpenDue(true)}
              className="
        flex h-10 items-center justify-center gap-2
        rounded-lg bg-teal-600 px-3
        text-sm font-medium text-white
        transition hover:bg-teal-700
      "
            >
              <Wallet className="h-4 w-4" />
              Sale
            </button>

            {/* RECEIVE PAYMENT */}
            <button
              type="button"
              onClick={() => setOpenPayment(true)}
              className="
        flex h-10 items-center justify-center gap-2
        rounded-lg bg-red-500 px-3
        text-sm font-medium text-white
        transition hover:bg-emerald-700
      "
            >
              <Wallet className="h-4 w-4" />
              Payment
            </button>

          </div>
        </div>

        <div className="col-span-5">

          {/* ================= DATE FILTER ================= */}


          <form
            onSubmit={handleFilter}
            className="flex flex-wrap lg:flex-nowrap items-center gap-3 rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-3 shadow-sm"
          >
            {/* From */}
            <div className="flex flex-col items-center gap-2 whitespace-nowrap">
              <div className="flex"> <CalendarDays className="h-4 w-4 text-zinc-500" />

                <span className="text-sm text-zinc-600">From</span>
              </div>
              <input
                type="date"
                name="from"
                defaultValue={fromDate}
                className="
        h-10 w-[155px]
        rounded-lg
        border border-zinc-300
        bg-white
        px-3
        text-sm
        focus:border-black
        focus:ring-2
        focus:ring-black/10
        outline-none
      "
              />
            </div>

            {/* To */}
            <div className="flex flex-col items-center gap-2 whitespace-nowrap">
              <div className="flex">
                <CalendarDays className="h-4 w-4 text-zinc-500" />
                <span className="text-sm text-zinc-600">To</span>
              </div>
              <input
                type="date"
                name="to"
                defaultValue={toDate}
                className="
        h-10 w-[155px]
        rounded-lg
        border border-zinc-300
        bg-white
        px-3
        text-sm
        focus:border-black
        focus:ring-2
        focus:ring-black/10
        outline-none
      "
              />
            </div>

            {/* Buttons */}
            <div className="flex h-[60px] items-end gap-2">

              <button
                type="submit"
                className="
        inline-flex h-10 items-center gap-2
        rounded-lg
        bg-slate-500
        px-4
        text-sm
        font-medium
        text-white
        hover:bg-zinc-500
        transition
      "
              >
                <Filter className="h-4 w-4" />
                Apply
              </button>

              <button
                type="button"
                onClick={() => fetchTransactions("", "")}
                className="
        inline-flex h-10 items-center gap-2
        rounded-lg
        border border-zinc-300
        bg-white
        px-4
        text-sm
        font-medium
        text-zinc-700
        hover:bg-zinc-100
        transition
      "
              >
                <RotateCcw className="h-4 w-4" />
                Reset
              </button>
            </div>
          </form>
        </div>


      </div>










      {/* ================= TRANSACTIONS ================= */}
      <div className="space-y-3">
        <h3 className="font-semibold text-sm text-gray-600">
          Transaction History
        </h3>

        {loading && <p>Loading...</p>}

        <div className="rounded-2xl overflow-hidden border border-gray-100 bg-white">

          <div className="overflow-x-auto">

            <table className="w-full text-sm">

              {/* ===================================================== */}
              {/* HEADER */}
              {/* ===================================================== */}

              <thead className="bg-zinc-200">

                <tr>

                  <th className="px-4 py-3 text-left font-semibold whitespace-nowrap">
                    Date
                  </th>

                  <th className="px-4 py-3 text-left font-semibold whitespace-nowrap">
                    Type
                  </th>

                  <th className="px-4 py-3 text-left font-semibold whitespace-nowrap">
                    Payment Method
                  </th>

                  <th className="px-4 py-3 text-left font-semibold whitespace-nowrap">
                    Note
                  </th>

                  <th className="px-4 py-3 text-right font-semibold whitespace-nowrap">
                    Total
                  </th>

                  <th className="px-4 py-3 text-right font-semibold whitespace-nowrap">
                    Paid
                  </th>

                  {/* <th className="px-4 py-3 text-right font-semibold whitespace-nowrap">
                    Due
                  </th> */}
                  <th className="px-4 py-3 text-right font-semibold whitespace-nowrap">
                    Return
                  </th>

                  {/* <th className="px-4 py-3 text-right font-semibold whitespace-nowrap">
                    Credit
                  </th> */}

                  <th className="px-4 py-3 text-right font-semibold whitespace-nowrap">
                    Balance
                  </th>

                </tr>

              </thead>

              {/* ===================================================== */}
              {/* BODY */}
              {/* ===================================================== */}

              <tbody>

                {transactions.length > 0 ? (

                  transactions.map((t, index) => (

                    <tr
                      key={t.id}
                      className="
                border-b border-zinc-200
                transition-colors
                odd:bg-zinc-50
                even:bg-zinc-100
                hover:bg-blue-50
              "
                    >

                      {/* DATE */}

                      <td className="px-4 py-3 whitespace-nowrap text-gray-700">

                        {t.date
                          ? new Date(
                            t.date
                          ).toLocaleDateString()
                          : "-"}

                      </td>

                      {/* TYPE */}

                      <td className="px-4 py-3 whitespace-nowrap">

                        <span
                          className={`
px-2.5 py-1 rounded-full text-xs font-medium
${t.type === "SALE"
                              ? "bg-sky-50 text-sky-700"
                              : t.type === "CUSTOMER_RETURN"
                                ? "bg-rose-50 text-rose-700"
                                : t.type === "PAYMENT"
                                  ? "bg-emerald-50 text-emerald-700"
                                  : "bg-zinc-100 text-zinc-700"
                            }
`}
                        >
                          {t.type}
                        </span>

                      </td>

                      {/* PAYMENT METHOD */}

                      <td className="px-4 py-3 whitespace-nowrap text-gray-700">

                        {t.paymentMethod ? (
                          <span
                            className={`
px-2 py-1 rounded-full text-xs font-medium
${t.paymentMethod === "CASH"
                                ? "bg-emerald-50 text-emerald-700"
                                : t.paymentMethod === "UPI"
                                  ? "bg-violet-50 text-violet-700"
                                  : t.paymentMethod === "CARD"
                                    ? "bg-sky-50 text-sky-700"
                                    : "bg-zinc-100 text-zinc-700"
                              }
`}
                          >
                            {t.paymentMethod}
                          </span>
                        ) : (
                          "-"
                        )}

                      </td>

                      {/* NOTE */}

                      <td className="px-4 py-3 min-w-[220px] text-gray-600">

                        {t.note || "-"}

                      </td>

                      {/* TOTAL */}

                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        <span className="font-semibold text-slate-700">
                          ₹ {t.totalAmount || 0}
                        </span>
                      </td>

                      {/* PAID */}

                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        <span className="font-semibold text-emerald-700">
                          ₹ {t.paidAmount || 0}
                        </span>
                      </td>



                      {/* DUE */}

                      {/* <td className="px-4 py-3 text-right whitespace-nowrap">
                        <span className="font-semibold text-amber-700">
                          ₹ {t.dueAmount || 0}
                        </span>
                      </td> */}
                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        <span className="font-semibold text-rose-700">
                          ₹ {t.returnAmount || 0}
                        </span>
                      </td>

                      {/* CREDIT */}

                      {/* <td className="px-4 py-3 text-right whitespace-nowrap">
                        {t.creditUsed > 0 && (
                          <div className="text-xs text-indigo-500">
                            Used: ₹ {t.creditUsed}
                          </div>
                        )}

                        <div className="font-semibold text-indigo-700">
                          ₹ {t.creditAmount || 0}
                        </div>
                      </td> */}

                      {/* BALANCE */}

                      {/* <td className="px-4 py-3 text-right whitespace-nowrap">
                        <span
                          className={`font-bold ${t.balance > 0
                            ? "text-amber-700"
                            : t.balance < 0
                              ? "text-emerald-700"
                              : "text-slate-700"
                            }`}
                        >
                          ₹ {t.balance || 0}
                        </span>
                      </td> */}
                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        {t.balance < 0 ? (
                          <span className="text-emerald-600 font-semibold">
                            Advance ₹ {Math.abs(t.balance)}
                          </span>
                        ) : (
                          <span className="text-rose-600 font-semibold">
                            ₹ {t.balance}
                          </span>
                        )}
                      </td>

                    </tr>
                  ))

                ) : (

                  <tr>

                    <td
                      colSpan={8}
                      className="py-16 text-center"
                    >

                      <div className="flex flex-col items-center gap-2">

                        <div className="h-14 w-14 rounded-full bg-zinc-100 flex items-center justify-center text-zinc-400 text-xl">
                          ₹
                        </div>

                        <p className="font-medium text-gray-600">
                          No transactions found
                        </p>

                        <p className="text-sm text-gray-400">
                          Customer  transaction history will appear here
                        </p>

                      </div>

                    </td>

                  </tr>
                )}

              </tbody>

            </table>

          </div>

        </div>
      </div>

      {/* ================= PAYMENT MODAL ================= */}
      {openPayment && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm"
          onClick={() => setOpenPayment(false)}
        >
          <div
            className="relative w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setOpenPayment(false)}
              className="absolute right-4 top-4 rounded-full p-2 text-zinc-500 hover:bg-zinc-100"
            >
              <X className="h-5 w-5" />
            </button>

         <CustomerPaymentForm
  customerId={customerId}
  onSuccess={async (newBalance) => {
    setCurrentBalance(newBalance);
    setOpenPayment(false);

    await fetchTransactions(fromDate, toDate);
  }}
/>
          </div>
        </div>
      )}


      {/* ================= ADD CUSTOMER DUE MODAL ================= */}

    {openDue && (
  <div
    className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4 backdrop-blur-sm"
    onClick={() => setOpenDue(false)}
  >
    <div
      className="relative my-auto w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl"
      onClick={(e) => e.stopPropagation()}
    >
      <button
        type="button"
        onClick={() => setOpenDue(false)}
        className="absolute right-4 top-4 rounded-full p-2 text-zinc-500 hover:bg-zinc-100"
      >
        <X className="h-5 w-5" />
      </button>

      <CustomerDueForm
        customerId={customerId}
        customerName={
          account.wholeSaleCutomerName || "Customer"
        }
        onSuccess={async (newBalance) => {
          // Update balance immediately
          setCurrentBalance(newBalance);

          // Close modal
          setOpenDue(false);

          // Refresh transaction history
          await fetchTransactions(fromDate, toDate);
        }}
      />
    </div>
  </div>
)}
    </div>
  );
}



function Card({
  title,
  value,
}: {
  title: string;
  value?: number;
}) {
  return (
    <div className="p-3 bg-gray-100 rounded-xl">
      <p className="text-sm">{title}</p>
      <p className="text-xl font-bold">
        ₹ {value || 0}
      </p>
    </div>
  );
}

function MiniCard({
  title,
  value,
}: {
  title: string;
  value?: number;
}) {
  return (
    <div className="p-2 bg-gray-50 rounded text-center">
      <p className="text-xs text-gray-500">
        {title}
      </p>
      <p className="font-semibold">
        ₹ {value || 0}
      </p>
    </div>
  );
}
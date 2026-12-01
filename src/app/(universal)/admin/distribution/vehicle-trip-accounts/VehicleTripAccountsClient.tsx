
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import React from "react";

import {
  RefreshCw,
  Search,
  Truck,
  Package,
  IndianRupee,
  Receipt,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import { getVehicleTripAccounts } from "@/app/(universal)/action/distribution/vehicleTripAccount/vehicleTripAccountActions";
import Link from "next/link";
import { endVehicleTrip } from "@/app/(universal)/action/distribution/vehicleTripAccount/endVehicleTrip";
import toast from "react-hot-toast";

type TripAccount = {
  id: string;
  tripId: string;
  tripNo: string;

  vehicleId: string;
  vehicleName: string;
  locationCode: string;

  routeId: string;
  routeName: string;

  salesmanId: string;
  salesmanName: string;

  totalLoadedQuantity: number;
  remainingStockQuantity: number;

  totalSoldQuantity: number;
  totalSalesAmount: number;

  totalReturnQuantity: number;
  totalReturnAmount: number;

  totalExpenses: number;

  totalCashCollected: number;
  totalCardCollected: number;
  totalUPICollected: number;

  totalCreditAmount: number;
  totalPreviousCreditCollected: number;

  totalAmountHandedOver: number;
  settlementDifference: number;
openingStockQuantity: number;
  status: string;

  createdAt: string | null;
  updatedAt: string | null;
};

const formatCurrency = (value: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(value || 0);

const formatDate = (value: string | null) => {
  if (!value) return "-";

  return new Date(value).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

export default function VehicleTripAccountsClient() {
  const [accounts, setAccounts] = useState<TripAccount[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [endingTripId, setEndingTripId] = useState<string | null>(null);
  const [selectedTrip, setSelectedTrip] =
  useState<TripAccount | null>(null);

const [handoverAmount, setHandoverAmount] = useState("");

  const loadAccounts = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const result = await getVehicleTripAccounts();
console.log("re-----------------",result)
      if (result.success) {
        setAccounts(result.data as TripAccount[]);
      } else {
        setError(result.error || "Unable to load trip accounts.");
      }
    } catch (error) {
      console.error(error);
      setError("Unable to load trip accounts.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAccounts();
  }, [loadAccounts]);

  const filteredAccounts = useMemo(() => {
    const value = search.trim().toLowerCase();

    if (!value) return accounts;

    return accounts.filter((account) =>
      [
        account.tripNo,
        account.tripId,
        account.vehicleName,
        account.vehicleId,
        account.routeName,
        account.salesmanName,
        account.locationCode,
      ]
        .join(" ")
        .toLowerCase()
        .includes(value)
    );
  }, [accounts, search]);

  const summary = useMemo(() => {
    return accounts.reduce(
      (total, account) => ({
        loadedQuantity:
          total.loadedQuantity +
          Number(account.totalLoadedQuantity ?? 0),

        salesAmount:
          total.salesAmount +
          Number(account.totalSalesAmount ?? 0),

        handedOver:
          total.handedOver +
          Number(account.totalAmountHandedOver ?? 0),
      }),
      {
        loadedQuantity: 0,
        salesAmount: 0,
        handedOver: 0,
      }
    );
  }, [accounts]);

  return (
    <>
    <div className="space-y-6 p-4 md:p-6">

{/* HEADER */}
<div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
  <div className="space-y-1">
    <div className="flex items-center gap-2">
      <h1 className="text-2xl font-bold tracking-tight text-gray-900">
        Vehicle Trip Accounts
      </h1>
    </div>
    <p className="text-sm text-gray-500">
      Monitor vehicle trips, stock movement and financial settlements
    </p>
  </div>

  <Button
    variant="outline"
    onClick={loadAccounts}
    disabled={loading}
    className="h-10 rounded-lg border-gray-200 bg-white px-4 text-gray-700 shadow-sm hover:bg-gray-50"
  >
    <RefreshCw
      className={`mr-2 h-4 w-4 ${
        loading ? "animate-spin" : ""
      }`}
    />
    Refresh
  </Button>
</div>

{/* SUMMARY */}
<div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

  {/* TOTAL TRIPS */}
  <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm transition-shadow hover:shadow-md">
    <div className="flex items-center justify-between">
      <p className="text-sm font-medium text-gray-500">
        Total Trips
      </p>
      <div className="rounded-lg bg-blue-50 p-2.5">
        <Truck className="h-5 w-5 text-blue-600" />
      </div>
    </div>
    <div className="mt-4">
      <p className="text-2xl font-bold tracking-tight text-gray-900">
        {accounts.length}
      </p>
      <p className="mt-1 text-xs text-gray-400">
        Vehicle trip records
      </p>
    </div>
  </div>

  {/* LOADED QUANTITY */}
  <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm transition-shadow hover:shadow-md">
    <div className="flex items-center justify-between">
      <p className="text-sm font-medium text-gray-500">
        Total Loaded Qty
      </p>
      <div className="rounded-lg bg-violet-50 p-2.5">
        <Package className="h-5 w-5 text-violet-600" />
      </div>
    </div>
    <div className="mt-4">
      <p className="text-2xl font-bold tracking-tight text-gray-900 tabular-nums">
        {summary.loadedQuantity.toFixed(2)}
      </p>
      <p className="mt-1 text-xs text-gray-400">
        Total quantity loaded
      </p>
    </div>
  </div>

  {/* TOTAL SALES */}
  <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm transition-shadow hover:shadow-md">
    <div className="flex items-center justify-between">
      <p className="text-sm font-medium text-gray-500">
        Total Sales
      </p>
      <div className="rounded-lg bg-emerald-50 p-2.5">
        <IndianRupee className="h-5 w-5 text-emerald-600" />
      </div>
    </div>
    <div className="mt-4">
      <p className="text-2xl font-bold tracking-tight text-gray-900 tabular-nums">
        {formatCurrency(summary.salesAmount)}
      </p>
      <p className="mt-1 text-xs text-gray-400">
        Actual sales revenue
      </p>
    </div>
  </div>

  {/* HANDED OVER */}
  <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm transition-shadow hover:shadow-md">
    <div className="flex items-center justify-between">
      <p className="text-sm font-medium text-gray-500">
        Amount Handed Over
      </p>
      <div className="rounded-lg bg-amber-50 p-2.5">
        <Receipt className="h-5 w-5 text-amber-600" />
      </div>
    </div>
    <div className="mt-4">
      <p className="text-2xl font-bold tracking-tight text-gray-900 tabular-nums">
        {formatCurrency(summary.handedOver)}
      </p>
      <p className="mt-1 text-xs text-gray-400">
        Total amount received
      </p>
    </div>
  </div>

</div>

{/* SEARCH */}
<div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
  <div className="relative w-full max-w-md">
    <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
    <Input
      placeholder="Search by trip, vehicle, route or salesman..."
      value={search}
      onChange={(event) => setSearch(event.target.value)}
      className="h-11 rounded-xl border-gray-200 bg-white pl-10 text-sm shadow-sm placeholder:text-gray-400 focus-visible:border-gray-300 focus-visible:ring-2 focus-visible:ring-gray-100"
    />
  </div>

  <p className="text-sm text-gray-400">
    Showing{" "}
    <span className="font-semibold text-gray-700">
      {filteredAccounts.length}
    </span>{" "}
    of{" "}
    <span className="font-semibold text-gray-700">
      {accounts.length}
    </span>{" "}
    trips
  </p>
</div>

{/* ERROR */}
{error && (
  <div className="flex items-start gap-3 rounded-xl border border-red-100 bg-red-50/70 p-4 text-sm text-red-700">
    <div className="mt-0.5 h-2 w-2 shrink-0 rounded-full bg-red-500" />
    <span>{error}</span>
  </div>
)}


      {/* Table */}
     
<div className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm">
  <div className="overflow-x-auto">
    <Table>
      <TableHeader className="bg-gray-50/80">
        <TableRow className="border-b border-gray-100 hover:bg-transparent">
          <TableHead className="px-4 py-4 text-xs font-semibold uppercase tracking-wide text-gray-500">
            Trip
          </TableHead>
          <TableHead className="px-4 py-4 text-xs font-semibold uppercase tracking-wide text-gray-500">
            Vehicle
          </TableHead>
          <TableHead className="px-4 py-4 text-xs font-semibold uppercase tracking-wide text-gray-500">
            Route
          </TableHead>
          <TableHead className="px-4 py-4 text-xs font-semibold uppercase tracking-wide text-gray-500">
            Salesman
          </TableHead>
          <TableHead className="px-4 py-4 bg-red-100 text-right text-xs font-semibold uppercase tracking-wide text-gray-500">
            Loaded Qty
          </TableHead>
            <TableHead className="px-4  py-4   text-right text-xs font-semibold uppercase tracking-wide text-gray-500">
            Opening Qty
          </TableHead>
          <TableHead className="px-4 py-4 bg-amber-50 text-right text-xs font-semibold uppercase tracking-wide text-gray-500">
            Sold Qty
          </TableHead>
          <TableHead className="px-4 py-4  text-right text-xs font-semibold uppercase tracking-wide text-gray-500">
            Remaining Qty
          </TableHead>
          <TableHead className="px-4 py-4 bg-green-50 text-right text-xs font-semibold uppercase tracking-wide text-gray-500">
            Sales Amount
          </TableHead>
          <TableHead className="px-4 py-4 text-xs font-semibold uppercase tracking-wide text-gray-500">
            Status
          </TableHead>
          <TableHead className="px-4 py-4 text-xs font-semibold uppercase tracking-wide text-gray-500">
            Last Updated
          </TableHead>
          <TableHead className="px-4 py-4 text-xs font-semibold uppercase tracking-wide text-gray-500">
            Action
          </TableHead>
        </TableRow>
      </TableHeader>

      <TableBody>
        {loading ? (
          <TableRow>
            <TableCell colSpan={11} className="h-24 text-center text-sm text-gray-500">
              Loading trip accounts...
            </TableCell>
          </TableRow>
        ) : filteredAccounts.length === 0 ? (
          <TableRow>
            <TableCell
              colSpan={11}
              className="h-24 text-center text-sm text-gray-500"
            >
              No vehicle trip accounts found.
            </TableCell>
          </TableRow>
        ) : (
          filteredAccounts.map((account) => (
            <React.Fragment key={account.id}>
              {/* ROW 1: TRIP AND STOCK DETAILS */}
              <TableRow className="border-b-0 transition-colors hover:bg-gray-50/70">
                <TableCell className="px-4 py-4">
                  <div className="font-semibold text-gray-800">
                    {account.tripNo || account.tripId}
                  </div>
                </TableCell>

                <TableCell className="px-4 py-4 text-sm text-gray-700">
                  <div className="font-medium">
                    {account.vehicleName || "-"}
                  </div>
                </TableCell>

                <TableCell className="px-4 py-4 text-sm text-gray-600">
                  {account.routeName || "-"}
                </TableCell>

                <TableCell className="px-4 py-4 text-sm text-gray-600">
                  {account.salesmanName || "-"}
                </TableCell>

                <TableCell className="bg-red-100 px-4 py-4 text-right text-sm tabular-nums text-gray-700">
                  {Number(account.totalLoadedQuantity ?? 0).toFixed(2)}
                </TableCell>
                 <TableCell className="px-4 py-4 text-right text-sm tabular-nums text-gray-700">
                  {Number(account.openingStockQuantity ?? 0).toFixed(2)}
                </TableCell>

                <TableCell className="px-4 py-4 bg-amber-50 text-right text-sm tabular-nums text-gray-700">
                  {Number(account.totalSoldQuantity ?? 0).toFixed(2)}
                </TableCell>

                <TableCell className="px-4 py-4  text-right text-sm font-semibold tabular-nums text-gray-800">
                  {Number(account.remainingStockQuantity ?? 0).toFixed(2)}
                </TableCell>

                <TableCell className="px-4 py-4 bg-teal-50 text-right text-sm font-semibold tabular-nums text-gray-900">
                  {formatCurrency(account.totalSalesAmount)}
                </TableCell>

                <TableCell className="px-4 py-4">
                  <span
                    className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${
                      account.status === "COMPLETED"
                        ? "bg-slate-100 text-slate-600"
                        : "bg-emerald-50 text-emerald-700"
                    }`}
                  >
                    {account.status}
                  </span>
                </TableCell>

                <TableCell className="whitespace-nowrap px-4 py-4 text-xs text-gray-500">
                  {formatDate(account.updatedAt)}
                </TableCell>

                <TableCell className="px-4 py-4">
                  <div className="flex flex-col items-center gap-2">
                    <Button variant="outline" size="sm" asChild>
                      <Link
                        href={`/admin/distribution/vehicle-trip-accounts/${account.tripId}`}
                      >
                        View Details
                      </Link>
                    </Button>

                  {account.status !== "COMPLETED" && (
  <Button
    variant="destructive"
    size="sm"
    onClick={() => {
      setSelectedTrip(account);
      setHandoverAmount("");
    }}
  >
    End Trip
  </Button>
)}
                  </div>
                </TableCell>
              </TableRow>

              {/* ROW 2: FINANCIAL SUMMARY */}
              <TableRow className="border-b border-gray-100 bg-slate-50/70 hover:bg-slate-50/70">
                <TableCell colSpan={4} className="px-4 py-3">
                  <span className="text-xs font-semibold tracking-wide text-gray-400">
                    FINANCIAL SUMMARY
                  </span>
                </TableCell>

                <TableCell className="px-4 py-3">
                  <div className="text-xs text-gray-400">Returns</div>
                  <div className="text-sm font-medium text-gray-700">
                    {formatCurrency(account.totalReturnAmount)}
                  </div>
                </TableCell>

                <TableCell className="px-4 py-3">
                  <div className="text-xs text-gray-400">Expenses</div>
                  <div className="text-sm font-medium text-gray-700">
                    {formatCurrency(account.totalExpenses)}
                  </div>
                </TableCell>

                <TableCell className="px-4 py-3">
                  <div className="text-xs text-gray-400">Cash</div>
                  <div className="text-sm font-medium text-gray-700">
                    {formatCurrency(account.totalCashCollected)}
                  </div>
                </TableCell>

                <TableCell className="px-4 py-3">
                  <div className="text-xs text-gray-400">Card</div>
                  <div className="text-sm font-medium text-gray-700">
                    {formatCurrency(account.totalCardCollected)}
                  </div>
                </TableCell>

                <TableCell className="px-4 py-3">
                  <div className="text-xs text-gray-400">UPI</div>
                  <div className="text-sm font-medium text-gray-700">
                    {formatCurrency(account.totalUPICollected)}
                  </div>
                </TableCell>

                <TableCell className="px-4 py-3">
                  <div className="text-xs text-gray-400">Credit</div>
                  <div className="text-sm font-medium text-gray-700">
                    {formatCurrency(account.totalCreditAmount)}
                  </div>
                </TableCell>

                <TableCell className="px-4 py-3">
                  <div className="text-xs text-gray-400">Handed Over</div>
                  <div className="text-sm font-semibold text-gray-800">
                    {formatCurrency(account.totalAmountHandedOver)}
                  </div>
                </TableCell>
              </TableRow>
            </React.Fragment>
          ))
        )}
      </TableBody>
    </Table>
  </div>
</div>


      <div className="text-sm text-muted-foreground">
        Showing {filteredAccounts.length} of {accounts.length} trips
      </div>
    </div>
{/* HANDOVER AMOUNT POPUP */}
{selectedTrip && (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
    <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">

      <div className="mb-5">
        <h2 className="text-lg font-bold text-gray-900">
          End Vehicle Trip
        </h2>

        <p className="mt-1 text-sm text-gray-500">
          Trip: {selectedTrip.tripNo}
        </p>

        <p className="text-sm text-gray-500">
          Vehicle: {selectedTrip.vehicleName}
        </p>
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium text-gray-700">
          Amount Handed Over (₹)
        </label>

        <Input
          type="number"
          min="0"
          step="0.01"
          placeholder="Enter handover amount"
          value={handoverAmount}
          onChange={(event) =>
            setHandoverAmount(event.target.value)
          }
          className="h-12 text-lg font-semibold"
        />
      </div>

      <div className="mt-6 flex justify-end gap-3">

        <Button
          variant="outline"
          disabled={endingTripId === selectedTrip.tripId}
          onClick={() => {
            setSelectedTrip(null);
            setHandoverAmount("");
          }}
        >
          Cancel
        </Button>

        <Button
          variant="destructive"
          disabled={
            endingTripId === selectedTrip.tripId ||
            handoverAmount.trim() === "" ||
            !Number.isFinite(Number(handoverAmount)) ||
            Number(handoverAmount) < 0
          }
          onClick={async () => {
            try {
              setEndingTripId(selectedTrip.tripId);

              const result = await endVehicleTrip({
                vehicleId: selectedTrip.vehicleId,
                actualCashHandedOver: Number(handoverAmount),
              });

              if (!result.success) {
                toast.error(result.message);
                return;
              }

              toast.success(result.message);

              setSelectedTrip(null);
              setHandoverAmount("");

              await loadAccounts();

            } catch (error) {
              console.error(error);
              toast.error("Unable to end trip.");
            } finally {
              setEndingTripId(null);
            }
          }}
        >
          {endingTripId === selectedTrip.tripId
            ? "Completing..."
            : "Confirm & End Trip"}
        </Button>

      </div>
    </div>
  </div>
)}
    </>
  );
}

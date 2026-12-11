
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

import Link from "next/link";
import { endVehicleTrip } from "@/app/(universal)/action/distribution/vehicleTripAccount/endVehicleTrip";
import toast from "react-hot-toast";
import { getVehicleTripAccounts } from "@/app/(universal)/action/distribution/vehicleTripAccount/vehicleTripAccountActions";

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
  cashHandoverDifference: number;
  totalCashCollected: number;
  totalCardCollected: number;
  totalUPICollected: number;
  totalChequeCollected: number;
  totalWalletCollected: number;
  replacedQty: number;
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
  const [closingExpenses, setClosingExpenses] = useState("");
  const [selectedDate, setSelectedDate] = useState("");
  const [showAllTrips, setShowAllTrips] = useState(true);

  const loadAccounts = useCallback(async () => {
    if (!selectedDate) return;

    setLoading(true);
    setError("");

    try {
      const result = await getVehicleTripAccounts(selectedDate);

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
  }, [selectedDate]);



  useEffect(() => {
    if (selectedDate) {
      loadAccounts();
    }
  }, [selectedDate, loadAccounts]);

  useEffect(() => {
    const today = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Kolkata",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date());

    setSelectedDate(today);
  }, []);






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


  // By default, show only trips that are not completed
  const displayedAccounts = useMemo(() => {
    if (showAllTrips) {
      return filteredAccounts;
    }

    return filteredAccounts.filter(
      (account) => account.status?.toUpperCase() !== "COMPLETED"
    );
  }, [filteredAccounts, showAllTrips]);

  const summary = useMemo(() => {
    return displayedAccounts.reduce(
      (total, account) => ({
        loadedQuantity:
          total.loadedQuantity +
          Number(account.totalLoadedQuantity ?? 0),

        salesAmount:
          total.salesAmount +
          Number(account.totalSalesAmount ?? 0),

        returnAmount:
          total.returnAmount +
          Number(account.totalReturnAmount ?? 0),

        expenses:
          total.expenses +
          Number(account.totalExpenses ?? 0),

        cash:
          total.cash +
          Number(account.totalCashCollected ?? 0),

        card:
          total.card +
          Number(account.totalCardCollected ?? 0),

        upi:
          total.upi +
          Number(account.totalUPICollected ?? 0),

        cheque:
          total.cheque +
          Number(account.totalChequeCollected ?? 0),

        wallet:
          total.wallet +
          Number(account.totalWalletCollected ?? 0),

        credit:
          total.credit +
          Number(account.totalCreditAmount ?? 0),

        handedOver:
          total.handedOver +
          Number(account.totalAmountHandedOver ?? 0),
      }),
      {
        loadedQuantity: 0,
        salesAmount: 0,
        returnAmount: 0,
        expenses: 0,
        cash: 0,
        card: 0,
        upi: 0,
        cheque: 0,
        wallet: 0,
        credit: 0,
        handedOver: 0,
      }
    );
  }, [displayedAccounts]);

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

          <div className="flex">

            {/* SEARCH */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-gray-400">
                Showing{" "}
                <span className="font-semibold text-gray-700">
                  {displayedAccounts.length}
                </span>{" "}
                of{" "}
                <span className="font-semibold text-gray-700">
                  {accounts.length}
                </span>{" "}
                trips
              </p>
              <div className="flex w-full flex-col gap-3 sm:max-w-2xl sm:flex-row">

                {/* SEARCH INPUT */}
                <div className="relative w-full">
                  <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />

                  <Input
                    placeholder="Search by trip, vehicle, route or salesman..."
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    className="h-11 rounded-xl border-gray-200 bg-white pl-10 text-sm shadow-sm"
                  />
                </div>

                {/* DATE FILTER */}
                <div className="w-full sm:w-48">
                  <Input
                    type="date"
                    value={selectedDate}
                    onChange={(event) => setSelectedDate(event.target.value)}
                    className="h-11 rounded-xl border-gray-200 bg-white text-sm shadow-sm"
                  />
                </div>

              </div>

              <div className="flex flex-wrap items-center gap-3">

                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setShowAllTrips((prev) => !prev)}
                  className="h-10 rounded-lg border-gray-200 bg-white"
                >
                  {showAllTrips ? "Show Active Trips" : "Show All Trips"}
                </Button>



              </div>

            </div>


            <Button
              variant="outline"
              onClick={loadAccounts}
              disabled={loading}
              className="h-10 rounded-lg border-gray-200 bg-white px-4 text-gray-700 shadow-sm hover:bg-gray-50"
            >
              <RefreshCw
                className={`mr-2 h-4 w-4 ${loading ? "animate-spin" : ""
                  }`}
              />
              Refresh
            </Button>


          </div>


        </div>


        {/* SUMMARY */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">

          {[
            {
              title: "Total Trips",
              value: accounts.length.toString(),
              subtitle: "Vehicle trip records",
            },
            {
              title: "Loaded Qty",
              value: summary.loadedQuantity.toFixed(2),
              subtitle: "Total quantity loaded",
            },
            {
              title: "Total Sales",
              value: formatCurrency(summary.salesAmount),
              subtitle: "Sales revenue",
            },
            {
              title: "Total Returns",
              value: formatCurrency(summary.returnAmount),
              subtitle: "Returned goods value",
            },
            {
              title: "Total Expenses",
              value: formatCurrency(summary.expenses),
              subtitle: "All trip expenses",
            },
            {
              title: "Cash Collected",
              value: formatCurrency(summary.cash),
              subtitle: "Cash payments received",
            },
            {
              title: "Card Collected",
              value: formatCurrency(summary.card),
              subtitle: "Card payments received",
            },
            {
              title: "UPI Collected",
              value: formatCurrency(summary.upi),
              subtitle: "UPI payments received",
            },
            {
              title: "Cheque Collected",
              value: formatCurrency(summary.cheque),
              subtitle: "Cheque payments received",
            },
            // {
            //   title: "Wallet Collected",
            //   value: formatCurrency(summary.wallet),
            //   subtitle: "Wallet payments received",
            // },
            {
              title: "Credit",
              value: formatCurrency(summary.credit),
              subtitle: "Credit sales",
            },
            {
              title: "Amount Handed Over",
              value: formatCurrency(summary.handedOver),
              subtitle: "Cash handed over",
            },
          ].map((item) => (
            <div
              key={item.title}
              className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm transition-shadow hover:shadow-md"
            >
              <p className="text-sm font-medium text-gray-500">
                {item.title}
              </p>

              <p className="mt-3 text-xl font-bold tracking-tight text-gray-900 tabular-nums">
                {item.value}
              </p>

              <p className="mt-1 text-xs text-gray-400">
                {item.subtitle}
              </p>
            </div>
          ))}
          <div className="">
            <Link href={"/admin/distribution/trips"}>Trip List</Link>
          </div>

        </div>




        {/* ERROR */}
        {error && (
          <div className="flex items-start gap-3 rounded-xl border border-red-100 bg-red-50/70 p-4 text-sm text-red-700">
            <div className="mt-0.5 h-2 w-2 shrink-0 rounded-full bg-red-500" />
            <span>{error}</span>
          </div>
        )}


        {/* Table */}

        <div className="overflow-hidden border border-gray-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <Table>
              {/* <TableHeader className="bg-gray-50">
                <TableRow className="border-b border-gray-200 hover:bg-transparent">
                  <TableHead rowSpan={2} className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-gray-500">
                    Trip
                  </TableHead>

                  <TableHead rowSpan={2} className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-gray-500">
                    Vehicle
                  </TableHead>

                  <TableHead rowSpan={2} className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-gray-500">
                    Route
                  </TableHead>

                  <TableHead
                    colSpan={3}
                    className="border-b border-gray-200 bg-blue-50 px-4 py-3 text-center text-xs font-bold uppercase tracking-wide text-blue-800"
                  >
                    Total Stock
                  </TableHead>
                  <TableHead rowSpan={2} className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wide text-gray-500">
                    Remaining Qty
                  </TableHead>
                  <TableHead rowSpan={2} className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wide text-gray-500">
                    Sold Qty
                  </TableHead>
                  <TableHead rowSpan={2} className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wide text-gray-500">
                    Replaced Qty
                  </TableHead>

                  <TableHead rowSpan={2} className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wide text-gray-500">
                    Return Qty
                  </TableHead>



                  <TableHead rowSpan={2} className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-gray-500">
                    Last Updated
                  </TableHead>

                  <TableHead rowSpan={2} className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-gray-500">
                    Action
                  </TableHead>
                </TableRow>

                <TableRow className="border-b border-gray-200 hover:bg-transparent">
                  <TableHead className="bg-blue-50 px-4 py-3 text-right text-xs font-semibold text-blue-800">
                    Opening Stock
                  </TableHead>

                  <TableHead className="bg-red-50 px-4 py-3 text-right text-xs font-semibold text-red-800">
                    Loaded Stock
                  </TableHead>

                  <TableHead className="bg-teal-50 px-4 py-3 text-right text-xs font-semibold text-teal-800">
                    Total Stock Qty
                  </TableHead>
                </TableRow>
              </TableHeader> */}


              {/* <TableHeader className="bg-gray-50">
  <TableRow className="border-b border-gray-200 hover:bg-transparent">
    <TableHead className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-gray-500">
      Trip
    </TableHead>

    <TableHead className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-gray-500">
      Vehicle
    </TableHead>

    <TableHead className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-gray-500">
      Route
    </TableHead>

    <TableHead className="bg-blue-50 px-4 py-3 text-right text-xs font-semibold text-blue-800">
      Opening Stock
    </TableHead>

    <TableHead className="bg-red-50 px-4 py-3 text-right text-xs font-semibold text-red-800">
      Loaded Stock
    </TableHead>

    <TableHead className="bg-teal-50 px-4 py-3 text-right text-xs font-semibold text-teal-800">
      Total Stock
    </TableHead>

    <TableHead className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wide text-gray-500">
      Remaining Qty
    </TableHead>

    <TableHead className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wide text-gray-500">
      Sold Qty
    </TableHead>

    <TableHead className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wide text-gray-500">
      Replaced Qty
    </TableHead>

    <TableHead className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wide text-gray-500">
      Return Qty
    </TableHead>

    <TableHead className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-gray-500">
      Last Updated
    </TableHead>

    <TableHead className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-gray-500">
      Action
    </TableHead>
  </TableRow>
</TableHeader> */}


              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={12} className="h-24 text-center text-sm text-gray-500">
                      Loading trip accounts...
                    </TableCell>
                  </TableRow>
                ) : displayedAccounts.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={12} className="h-24 text-center text-sm text-gray-500">
                      {showAllTrips
                        ? "No vehicle trip accounts found for this date."
                        : "No active trips found for this date."}
                    </TableCell>
                  </TableRow>
                ) : (
                  displayedAccounts.map((account) => (
                    <React.Fragment key={account.id}>
                      {/* ROW 1: TRIP AND STOCK DETAILS */}
                      <TableRow className="border-b-0 transition-colors hover:bg-gray-50">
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
                          <div className="flex flex-col">
                            <span>{account.routeName || "-"}</span>
                            <span className="text-xs text-gray-500">
                              {account.salesmanName || "-"}
                            </span>
                          </div>
                        </TableCell>

                        {/* OPENING STOCK */}

                        {/* OPENING STOCK */}
                        <TableCell className="bg-blue-50 px-3 py-3 text-right">
                          <div className="mb-1 text-[10px] font-semibold uppercase tracking-wide text-blue-600">
                            Opening Stock
                          </div>
                          <div className="text-sm font-semibold tabular-nums text-blue-800">
                            {Number(account.openingStockQuantity ?? 0).toFixed(2)}
                          </div>
                        </TableCell>

                        {/* LOADED STOCK */}
                        <TableCell className="bg-red-50 px-3 py-3 text-right">
                          <div className="mb-1 text-[10px] font-semibold uppercase tracking-wide text-red-600">
                            Loaded Stock
                          </div>
                          <div className="text-sm font-semibold tabular-nums text-red-800">
                            {Number(account.totalLoadedQuantity ?? 0).toFixed(2)}
                          </div>
                        </TableCell>

                        {/* TOTAL STOCK */}
                        <TableCell className="bg-teal-50 px-3 py-3 text-right">
                          <div className="mb-1 text-[10px] font-semibold uppercase tracking-wide text-teal-600">
                            Total Stock
                          </div>
                          <div className="text-sm font-bold tabular-nums text-teal-800">
                            {(
                              Number(account.openingStockQuantity ?? 0) +
                              Number(account.totalLoadedQuantity ?? 0)
                            ).toFixed(2)}
                          </div>
                        </TableCell>

                        {/* REMAINING QUANTITY */}
                        <TableCell className="px-3 py-3 text-right">
                          <div className="mb-1 text-[10px] font-semibold uppercase tracking-wide text-gray-400">
                            Remaining Qty
                          </div>
                          <div className="text-sm font-semibold tabular-nums text-gray-800">
                            {Number(account.remainingStockQuantity ?? 0).toFixed(2)}
                          </div>
                        </TableCell>

                        {/* SOLD QUANTITY */}
                        <TableCell className="bg-amber-50 px-3 py-3 text-right">
                          <div className="mb-1 text-[10px] font-semibold uppercase tracking-wide text-amber-700">
                            Sold Qty
                          </div>
                          <div className="text-sm font-semibold tabular-nums text-gray-700">
                            {Number(account.totalSoldQuantity ?? 0).toFixed(2)}
                          </div>
                        </TableCell>

                        {/* REPLACED QUANTITY */}
                        <TableCell className="bg-amber-50 px-3 py-3 text-right">
                          <div className="mb-1 text-[10px] font-semibold uppercase tracking-wide text-amber-700">
                            Replaced Qty
                          </div>
                          <div className="text-sm font-semibold tabular-nums text-gray-700">
                            {Number(account.replacedQty ?? 0).toFixed(2)}
                          </div>
                        </TableCell>

                        {/* RETURN QUANTITY */}
                        <TableCell className="bg-orange-50 px-3 py-3 text-right">
                          <div className="mb-1 text-[10px] font-semibold uppercase tracking-wide text-orange-700">
                            Return Qty
                          </div>
                          <div className="text-sm font-semibold tabular-nums text-gray-700">
                            {Number(account.totalReturnQuantity ?? 0).toFixed(2)}
                          </div>
                        </TableCell>




                        {/* LAST UPDATED */}
                        <TableCell className="whitespace-nowrap px-4 py-4 text-xs text-gray-500">
                          <div className="flex flex-col gap-2">
                            <span>{formatDate(account.updatedAt)}</span>

                            {account.status === "COMPLETED" ? (
                              <span className="inline-flex w-fit rounded-md bg-green-100 px-3 py-1 text-xs font-semibold text-green-700">
                                {account.status}
                              </span>
                            ) : (
                              <Button
                                className="bg-slate-400 text-white"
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

                        {/* ACTION */}
                        <TableCell className="px-4 py-4">
                          <div className="flex flex-col items-center gap-2">
                            <Link
                              href={`/admin/distribution/vehicle-trip-accounts/${account.tripId}`}
                              className="text-sm font-medium text-blue-600 hover:text-blue-800 hover:underline"
                            >
                              Deep
                            </Link>

                            <Button variant="outline" size="sm" asChild>
                              <Link
                                href={`/admin/distribution/trips/${encodeURIComponent(account.tripId)}`}
                                className="font-medium text-blue-600 hover:text-blue-800 hover:underline"
                              >
                                Detail
                              </Link>
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>

                      {/* ROW 2: FINANCIAL SUMMARY */}
                      <TableRow className="border-b border-gray-300 bg-slate-50 hover:bg-slate-50">
                        <TableCell colSpan={2} className="px-4 py-3">
                          <span className="text-xs font-bold tracking-wide text-gray-500">
                            FINANCIAL SUMMARY
                          </span>
                        </TableCell>



                        <TableCell className="px-4 py-3">
                          <div className="text-xs text-gray-400"> Sales Amount</div>
                          <div className="text-sm font-medium text-gray-700">
                            {formatCurrency(account.totalSalesAmount)}
                          </div>
                        </TableCell>

                        {/* <TableCell className="px-4 py-3">
                  <div className="text-xs text-gray-400">Return Amount</div>
                  <div className="text-sm font-medium text-gray-700">
                    {formatCurrency(account.totalReturnAmount ?? 0)}
                  </div>
                </TableCell> */}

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
                          <div className="text-xs text-gray-400">Cheque</div>
                          <div className="text-sm font-medium text-gray-700">
                            {formatCurrency(account.totalChequeCollected)}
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
                        <TableCell className="px-4 py-3">
                          <div className="text-xs text-gray-400">Expenses</div>
                          <div className="text-sm font-medium text-gray-700">
                            {formatCurrency(account.totalExpenses)}
                          </div>
                        </TableCell>

                        <TableCell className="px-4 py-3 bg-amber-200">
                          <div className="text-xs text-gray-500">
                            {account.cashHandoverDifference > 0
                              ? "Cash Short"
                              : account.cashHandoverDifference < 0
                                ? "Cash Excess"
                                : "Balanced"}
                          </div>

                          <div
                            className={`p-1 text-sm font-semibold ${account.cashHandoverDifference > 0
                                ? "text-red-600"
                                : account.cashHandoverDifference < 0
                                  ? "text-green-700"
                                  : "text-gray-800"
                              }`}
                          >
                            {formatCurrency(Math.abs(account.cashHandoverDifference || 0))}
                          </div>
                        </TableCell>

                        <TableCell />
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

            <div className="space-y-4">

              {/* CASH HANDOVER */}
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

              {/* ADDITIONAL EXPENSES */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">
                  Additional Expenses (₹)
                </label>

                <Input
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="Enter additional expenses"
                  value={closingExpenses}
                  onChange={(event) =>
                    setClosingExpenses(event.target.value)
                  }
                  className="h-12 text-lg font-semibold"
                />

                <p className="text-xs text-gray-500">
                  Enter any additional expenses not already recorded during this trip.
                </p>
              </div>

            </div>

            <div className="mt-6 flex justify-end gap-3">

              <Button
                variant="outline"
                disabled={endingTripId === selectedTrip.tripId}
                onClick={() => {
                  setSelectedTrip(null);
                  setHandoverAmount("");
                  setClosingExpenses("");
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
                  Number(handoverAmount) < 0 ||
                  closingExpenses.trim() === "" ||
                  !Number.isFinite(Number(closingExpenses)) ||
                  Number(closingExpenses) < 0
                }
                onClick={async () => {
                  try {
                    setEndingTripId(selectedTrip.tripId);


                    const result = await endVehicleTrip({
                      vehicleId: selectedTrip.vehicleId,
                      actualCashHandedOver: Number(handoverAmount),
                      additionalExpenses: Number(closingExpenses),
                    });

                    if (!result.success) {
                      toast.error(result.message);
                      return;
                    }

                    toast.success(result.message);

                    setSelectedTrip(null);
                    setHandoverAmount("");
                    setClosingExpenses("");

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

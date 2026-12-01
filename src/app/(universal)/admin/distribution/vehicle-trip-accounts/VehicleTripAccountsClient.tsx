
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";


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
  totalLoadedValue: number;
  remainingStockQuantity: number;
  remainingStockValue: number;
  totalLoadCount: number;

  totalSoldQuantity: number;
  totalSalesAmount: number;
  totalSalesCount: number;

  totalReturnQuantity: number;
  totalReturnAmount: number;
  totalReturnCount: number;

  totalUnloadedQuantity: number;
  totalUnloadedValue: number;
  totalUnloadCount: number;

  totalExpenses: number;
  totalExpenseCount: number;

  totalCashCollected: number;
  totalCardCollected: number;
  totalUPICollected: number;

  totalCreditAmount: number;
  totalPreviousCreditCollected: number;

  totalAmountHandedOver: number;
  settlementDifference: number;

  accountStatus: string;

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
  const loadAccounts = useCallback(async () => {
    setLoading(true);
    setError("");

    const result = await getVehicleTripAccounts();

    if (result.success) {
      setAccounts(result.data as TripAccount[]);
    } else {
      setError(result.error || "Unable to load trip accounts.");
    }

    setLoading(false);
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
        loadedValue: total.loadedValue + account.totalLoadedValue,
        salesAmount: total.salesAmount + account.totalSalesAmount,
        expenses: total.expenses + account.totalExpenses,
        handedOver:
          total.handedOver + account.totalAmountHandedOver,
      }),
      {
        loadedValue: 0,
        salesAmount: 0,
        expenses: 0,
        handedOver: 0,
      }
    );
  }, [accounts]);

  return (
    <div className="space-y-6 p-4 md:p-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold">
            Vehicle Trip Accounts
          </h1>
          <p className="text-sm text-muted-foreground">
            Consolidated account summary for each vehicle trip
          </p>
        </div>

        <Button
          variant="outline"
          onClick={loadAccounts}
          disabled={loading}
        >
          <RefreshCw
            className={`mr-2 h-4 w-4 ${loading ? "animate-spin" : ""
              }`}
          />
          Refresh
        </Button>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">
              Total Trips
            </CardTitle>
            <Truck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold">
              {accounts.length}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">
              Total Loaded Value
            </CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold">
              {formatCurrency(summary.loadedValue)}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">
              Total Sales
            </CardTitle>
            <IndianRupee className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold">
              {formatCurrency(summary.salesAmount)}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">
              Amount Handed Over
            </CardTitle>
            <Receipt className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold">
              {formatCurrency(summary.handedOver)}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search */}
      <div className="flex items-center gap-2">
        <div className="relative w-full max-w-md">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search trip, vehicle, route or salesman..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="pl-9"
          />
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Table */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Trip</TableHead>
                  <TableHead>Vehicle</TableHead>
                  <TableHead>Route</TableHead>
                  <TableHead>Salesman</TableHead>
                  <TableHead className="text-right">
                    Loaded Value
                  </TableHead>
                  <TableHead className="text-right">
                    Sales
                  </TableHead>
                  <TableHead className="text-right">
                    Remaining Stock Qty
                  </TableHead>

                  <TableHead className="text-right">
                    Remaining Stock Value
                  </TableHead>
                  <TableHead className="text-right">
                    Returns
                  </TableHead>
                  <TableHead className="text-right">
                    Expenses
                  </TableHead>
                  <TableHead className="text-right">
                    Cash
                  </TableHead>
                  <TableHead className="text-right">
                    Card
                  </TableHead>
                  <TableHead className="text-right">
                    UPI
                  </TableHead>
                  <TableHead className="text-right">
                    Credit
                  </TableHead>
                  <TableHead className="text-right">
                    Handed Over
                  </TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Last Updated</TableHead>
                  <TableHead>Action</TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell
                      colSpan={15}
                      className="h-24 text-center"
                    >
                      Loading trip accounts...
                    </TableCell>
                  </TableRow>
                ) : filteredAccounts.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={15}
                      className="h-24 text-center text-muted-foreground"
                    >
                      No vehicle trip accounts found.
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredAccounts.map((account) => (
                    <TableRow key={account.id}>
                      <TableCell>
                        <div className="font-medium">
                          {account.tripNo || account.tripId}
                        </div>
                        {/* <div className="text-xs text-muted-foreground">
                          {account.locationCode}
                        </div> */}
                      </TableCell>

                      <TableCell>
                        <div className="font-medium">
                          {account.vehicleName || "-"}
                        </div>
                        {/* <div className="text-xs text-muted-foreground">
                          {account.vehicleId}
                        </div> */}
                      </TableCell>

                      <TableCell>
                        {account.routeName || "-"}
                      </TableCell>

                      <TableCell>
                        {account.salesmanName || "-"}
                      </TableCell>

                      <TableCell className="text-right">
                        {formatCurrency(account.totalLoadedValue)}
                        {account.openingStockValue}
                      </TableCell>

                      <TableCell className="text-right">
                        {formatCurrency(account.totalSalesAmount)}
                      </TableCell>
                      <TableCell className="text-right">
 {Number(account.remainingStockQuantity ?? 0).toFixed(2)}
</TableCell>

<TableCell className="text-right font-medium">
 {formatCurrency(Number(account.remainingStockValue ?? 0))}
</TableCell>

                      <TableCell className="text-right">
                        {formatCurrency(account.totalReturnAmount)}
                      </TableCell>

                      <TableCell className="text-right">
                        {formatCurrency(account.totalExpenses)}
                      </TableCell>

                      <TableCell className="text-right">
                        {formatCurrency(account.totalCashCollected)}
                      </TableCell>

                      <TableCell className="text-right">
                        {formatCurrency(account.totalCardCollected)}
                      </TableCell>

                      <TableCell className="text-right">
                        {formatCurrency(account.totalUPICollected)}
                      </TableCell>

                      <TableCell className="text-right">
                        {formatCurrency(account.totalCreditAmount)}
                      </TableCell>

                      <TableCell className="text-right font-medium">
                        {formatCurrency(account.totalAmountHandedOver)}
                      </TableCell>

                      <TableCell>
                        <span
                          className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${account.accountStatus === "COMPLETED"
                            ? "bg-gray-100 text-gray-700"
                            : "bg-green-100 text-green-700"
                            }`}
                        >
                          {account.accountStatus}
                        </span>
                      </TableCell>

                      <TableCell className="whitespace-nowrap text-xs">
                        {formatDate(account.updatedAt)}
                      </TableCell>

                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Button variant="outline" size="sm" asChild>
                            <Link
                              href={`/admin/distribution/vehicle-trip-accounts/${account.tripId}`}
                            >
                              View Details
                            </Link>
                          </Button>

                          {account.accountStatus !== "COMPLETED" && (
                            <Button
                              variant="destructive"
                              size="sm"
                              disabled={endingTripId === account.tripId}
                              onClick={async () => {
                                const confirmed = window.confirm(
                                  `Are you sure you want to end trip ${account.tripNo}?`
                                );

                                if (!confirmed) return;

                                try {
                                  setEndingTripId(account.tripId);

                                  const result = await endVehicleTrip({
                                    vehicleId: account.vehicleId,
                                  });

                                  if (!result.success) {
                                    toast.error(result.message);
                                    return;
                                  }

                                  toast.success(result.message);

                                  await loadAccounts();
                                } catch (error) {
                                  console.error(error);
                                  toast.error("Unable to end trip.");
                                } finally {
                                  setEndingTripId(null);
                                }
                              }}
                            >
                              {endingTripId === account.tripId
                                ? "Ending..."
                                : "End Trip"}
                            </Button>
                          )}
                        </div>
                      </TableCell>

                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <div className="text-sm text-muted-foreground">
        Showing {filteredAccounts.length} of {accounts.length} trips
      </div>
    </div>
  );
}

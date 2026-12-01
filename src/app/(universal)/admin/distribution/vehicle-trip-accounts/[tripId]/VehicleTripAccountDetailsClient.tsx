
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  RefreshCw,
  Truck,
  Package,
  ShoppingCart,
  RotateCcw,
  Wallet,
  Receipt,
  UserRound,
  MapPin,
  CalendarDays,
} from "lucide-react";

 

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import { Button } from "@/components/ui/button";
import { getVehicleTripAccountDetails } from "@/app/(universal)/action/distribution/vehicleTripAccount/vehicleTripAccountDetailsActions";

type RowData = Record<string, any>;

type TripDetails = {
  account: RowData | null;
  trip: RowData | null;
  settlement: RowData | null;
  loads: RowData[];
  sales: RowData[];
  returns: RowData[];
  expenses: RowData[];
  productSummary: RowData[];
};

type Props = {
  tripId: string;
};

const money = (value: any) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(value || 0));

const number = (value: any) =>
  new Intl.NumberFormat("en-IN", {
    maximumFractionDigits: 2,
  }).format(Number(value || 0));

function displayDate(value: any) {
  if (!value) return "-";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return String(value);

  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function getValue(data: RowData, keys: string[]) {
  for (const key of keys) {
    if (
      data[key] !== undefined &&
      data[key] !== null &&
      data[key] !== ""
    ) {
      return data[key];
    }
  }

  return "-";
}

function getTransactionDate(data: RowData) {
  return getValue(data, [
    "loadDate",
    "saleDate",
    "returnDate",
    "expenseDate",
    "createdAt",
    "date",
  ]);
}

function getTransactionNumber(data: RowData) {
  return getValue(data, [
    "loadNo",
    "saleNo",
    "returnNo",
    "expenseNo",
    "id",
  ]);
}

function TransactionTable({
  title,
  icon,
  rows,
  type,
}: {
  title: string;
  icon: React.ReactNode;
  rows: RowData[];
  type: "load" | "sale" | "return" | "expense";
}) {
  const amountKeys =
    type === "load"
      ? ["totalValue", "totalAmount", "loadValue"]
      : type === "sale"
        ? ["totalAmount", "saleAmount", "grandTotal"]
        : type === "return"
          ? ["totalAmount", "returnAmount", "totalValue"]
          : ["amount", "totalAmount", "expenseAmount"];

  const quantityKeys = [
    "totalQuantity",
    "quantity",
    "returnQuantity",
    "loadedQuantity",
  ];

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="flex items-center gap-2 text-base">
          {icon}
          {title}
        </CardTitle>

        <span className="rounded-full bg-muted px-2.5 py-1 text-xs font-medium">
          {rows.length} records
        </span>
      </CardHeader>

      <CardContent>
        {rows.length === 0 ? (
          <div className="py-6 text-center text-sm text-muted-foreground">
            No {title.toLowerCase()} found for this trip.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left text-muted-foreground">
                  <th className="whitespace-nowrap px-3 py-3">Date</th>
                  <th className="whitespace-nowrap px-3 py-3">Reference</th>
                  <th className="whitespace-nowrap px-3 py-3">Quantity</th>
                  <th className="whitespace-nowrap px-3 py-3 text-right">
                    Amount
                  </th>
                  <th className="whitespace-nowrap px-3 py-3">Status</th>
                </tr>
              </thead>

              <tbody>
                {rows.map((row) => (
                  <tr key={row.id} className="border-b last:border-0">
                    <td className="whitespace-nowrap px-3 py-3">
                      {displayDate(getTransactionDate(row))}
                    </td>

                    <td className="px-3 py-3 font-medium">
                      {getTransactionNumber(row)}
                    </td>

                    <td className="px-3 py-3">
                      {number(getValue(row, quantityKeys))}
                    </td>

                    <td className="whitespace-nowrap px-3 py-3 text-right font-medium">
                      {money(getValue(row, amountKeys))}
                    </td>

                    <td className="px-3 py-3">
                      {getValue(row, ["status", "paymentStatus"])}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function SummaryCard({
  title,
  value,
  icon,
  description,
}: {
  title: string;
  value: string;
  icon: React.ReactNode;
  description?: string;
}) {
  return (
    <Card>
      <CardContent className="flex items-start justify-between gap-3 p-4">
        <div className="min-w-0">
          <p className="text-sm text-muted-foreground">{title}</p>
          <p className="mt-1 text-xl font-semibold">{value}</p>
          {description && (
            <p className="mt-1 text-xs text-muted-foreground">
              {description}
            </p>
          )}
        </div>

        <div className="rounded-lg bg-muted p-2">
          {icon}
        </div>
      </CardContent>
    </Card>
  );
}

export default function VehicleTripAccountDetailsClient({
  tripId,
}: Props) {
  const [details, setDetails] = useState<TripDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadDetails = useCallback(async () => {
    setLoading(true);
    setError("");

    const result = await getVehicleTripAccountDetails(tripId);

    if (result.success && result.data) {
      setDetails(result.data as TripDetails);
    } else {
      setDetails(null);
      setError(result.message || "Unable to load trip details.");
    }

    setLoading(false);
  }, [tripId]);

  useEffect(() => {
    loadDetails();
  }, [loadDetails]);

  if (loading && !details) {
    return (
      <div className="p-6 text-sm text-muted-foreground">
        Loading trip account...
      </div>
    );
  }

  if (error && !details) {
    return (
      <div className="space-y-4 p-6">
        <Button variant="outline" asChild>
          <Link href="/admin/distribution/vehicle-trip-accounts">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Trip Accounts
          </Link>
        </Button>

        <div className="rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      </div>
    );
  }

  if (!details) return null;

  const account = details.account ?? {};
  const trip = details.trip ?? {};
  const settlement = details.settlement ?? {};

  const tripNo = getValue(account, ["tripNo"]) !== "-"
    ? account.tripNo
    : getValue(trip, ["tripNo"]);

  const vehicleName = getValue(account, ["vehicleName"]) !== "-"
    ? account.vehicleName
    : getValue(trip, ["vehicleName"]);

  const routeName = getValue(account, ["routeName"]) !== "-"
    ? account.routeName
    : getValue(trip, ["routeName"]);

  const salesmanName =
    getValue(account, ["salesmanName"]) !== "-"
      ? account.salesmanName
      : getValue(trip, ["salesmanName"]);

  const status = getValue(account, ["accountStatus", "status"]) !== "-"
    ? getValue(account, ["accountStatus", "status"])
    : getValue(trip, ["status"]);

  return (
    <div className="space-y-6 p-4 md:p-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <Button variant="outline" size="icon" asChild>
            <Link href="/admin/distribution/vehicle-trip-accounts">
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </Button>

          <div>
            <h1 className="text-2xl font-semibold">
              {tripNo}
            </h1>
            <p className="text-sm text-muted-foreground">
              Vehicle trip account details
            </p>
          </div>
        </div>

        <Button
          variant="outline"
          onClick={loadDetails}
          disabled={loading}
        >
          <RefreshCw
            className={`mr-2 h-4 w-4 ${
              loading ? "animate-spin" : ""
            }`}
          />
          Refresh
        </Button>
      </div>

      {/* Trip information */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">
            Trip Information
          </CardTitle>
        </CardHeader>

        <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="flex items-center gap-3">
            <Truck className="h-5 w-5 text-muted-foreground" />
            <div>
              <p className="text-xs text-muted-foreground">Vehicle</p>
              <p className="font-medium">{vehicleName}</p>
              <p className="text-xs text-muted-foreground">
                {getValue(account, ["vehicleId"])}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <MapPin className="h-5 w-5 text-muted-foreground" />
            <div>
              <p className="text-xs text-muted-foreground">Route</p>
              <p className="font-medium">{routeName}</p>
              <p className="text-xs text-muted-foreground">
                {getValue(account, ["locationCode"])}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <UserRound className="h-5 w-5 text-muted-foreground" />
            <div>
              <p className="text-xs text-muted-foreground">Salesman</p>
              <p className="font-medium">{salesmanName}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <CalendarDays className="h-5 w-5 text-muted-foreground" />
            <div>
              <p className="text-xs text-muted-foreground">Created</p>
              <p className="font-medium">
                {displayDate(account.createdAt ?? trip.createdAt)}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Account totals */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          title="Total Loaded Value"
          value={money(account.totalLoadedValue)}
          icon={<Package className="h-5 w-5" />}
          description={`${number(account.totalLoadedQuantity)} quantity`}
        />

        <SummaryCard
          title="Total Sales"
          value={money(account.totalSalesAmount)}
          icon={<ShoppingCart className="h-5 w-5" />}
          description={`${number(account.totalSoldQuantity)} quantity`}
        />

        <SummaryCard
          title="Total Returns"
          value={money(account.totalReturnAmount)}
          icon={<RotateCcw className="h-5 w-5" />}
          description={`${number(account.totalReturnQuantity)} quantity`}
        />

        <SummaryCard
          title="Total Expenses"
          value={money(account.totalExpenses)}
          icon={<Receipt className="h-5 w-5" />}
        />

        <SummaryCard
          title="Cash Collected"
          value={money(account.totalCashCollected)}
          icon={<Wallet className="h-5 w-5" />}
        />

        <SummaryCard
          title="Card Collected"
          value={money(account.totalCardCollected)}
          icon={<Wallet className="h-5 w-5" />}
        />

        <SummaryCard
          title="UPI Collected"
          value={money(account.totalUPICollected)}
          icon={<Wallet className="h-5 w-5" />}
        />

        <SummaryCard
          title="Credit Amount"
          value={money(account.totalCreditAmount)}
          icon={<Receipt className="h-5 w-5" />}
        />
      </div>

      {/* Transaction history */}
      <div className="space-y-4">
        <h2 className="text-lg font-semibold">
          Transaction History
        </h2>

        <TransactionTable
          title="Loading History"
          icon={<Package className="h-4 w-4" />}
          rows={details.loads}
          type="load"
        />

        <TransactionTable
          title="Sales History"
          icon={<ShoppingCart className="h-4 w-4" />}
          rows={details.sales}
          type="sale"
        />

        <TransactionTable
          title="Returns History"
          icon={<RotateCcw className="h-4 w-4" />}
          rows={details.returns}
          type="return"
        />

        <TransactionTable
          title="Expenses History"
          icon={<Receipt className="h-4 w-4" />}
          rows={details.expenses}
          type="expense"
        />
      </div>

      {/* Product summary */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">
            Product-wise Trip Summary
          </CardTitle>
        </CardHeader>

        <CardContent>
          {details.productSummary.length === 0 ? (
            <p className="py-5 text-center text-sm text-muted-foreground">
              No product summary records found.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-left text-muted-foreground">
                    <th className="px-3 py-3">Product</th>
                    <th className="px-3 py-3 text-right">Loaded</th>
                    <th className="px-3 py-3 text-right">Sold</th>
                    <th className="px-3 py-3 text-right">Returned</th>
                    <th className="px-3 py-3 text-right">Unloaded</th>
                    <th className="px-3 py-3 text-right">Balance</th>
                  </tr>
                </thead>

                <tbody>
                  {details.productSummary.map((item) => (
                    <tr key={item.id} className="border-b last:border-0">
                      <td className="px-3 py-3 font-medium">
                        {getValue(item, ["productName", "name", "productId"])}
                      </td>
                      <td className="px-3 py-3 text-right">
                        {number(item.loadedQuantity)}
                      </td>
                      <td className="px-3 py-3 text-right">
                        {number(item.soldQuantity)}
                      </td>
                      <td className="px-3 py-3 text-right">
                        {number(item.returnedQuantity ?? item.returnQuantity)}
                      </td>
                      <td className="px-3 py-3 text-right">
                        {number(item.unloadedQuantity)}
                      </td>
                      <td className="px-3 py-3 text-right font-semibold">
                        {number(item.balanceQuantity)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Settlement */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">
            Settlement Summary
          </CardTitle>
        </CardHeader>

        <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <p className="text-sm text-muted-foreground">
              Previous Credit Collected
            </p>
            <p className="text-lg font-semibold">
              {money(account.totalPreviousCreditCollected)}
            </p>
          </div>

          <div>
            <p className="text-sm text-muted-foreground">
              Amount Handed Over
            </p>
            <p className="text-lg font-semibold">
              {money(account.totalAmountHandedOver)}
            </p>
          </div>

          <div>
            <p className="text-sm text-muted-foreground">
              Settlement Difference
            </p>
            <p className="text-lg font-semibold">
              {money(account.settlementDifference)}
            </p>
          </div>

          <div>
            <p className="text-sm text-muted-foreground">
              Account Status
            </p>
            <span className="mt-1 inline-flex rounded-full bg-muted px-3 py-1 text-sm font-medium">
              {status}
            </span>
          </div>
        </CardContent>

        {!settlement.id && (
          <div className="px-6 pb-5 text-xs text-muted-foreground">
            No salesman settlement document was found for this trip.
          </div>
        )}
      </Card>
    </div>
  );
}

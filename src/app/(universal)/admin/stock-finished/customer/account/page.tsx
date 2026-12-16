import { fetchCustomer } from "@/app/(universal)/action/stock-finished/inventorySupplier/fetchCustomer";
import { getRoutes } from "@/app/(universal)/action/distribution/sale-route/getRoutes";

import CustomerLedgerWorkspace from "./CustomerLedgerWorkspace";
import Link from "next/link";

type PageProps = {
  searchParams: Promise<{
    routeId?: string;
  }>;
};

export default async function Page({ searchParams }: PageProps) {
  const { routeId } = await searchParams;

  const [customers, routes] = await Promise.all([
    fetchCustomer(),
    getRoutes(),
  ]);

  return (
    <div className="min-h-screen bg-[#f8fafc] p-4 md:p-6">
      <div className="mb-6 flex flex-col gap-3 border-b border-slate-200 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">
            Customer Accounts
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Select a customer to view their account and transaction history.
          </p>
        </div>

        <Link
          href="/admin/stock-finished/customer/all"
          className="text-sm font-semibold text-blue-600 hover:text-blue-800"
        >
          Manage Customers ↗
        </Link>
      </div>

      <CustomerLedgerWorkspace
        customers={customers || []}
        routes={routes || []}
        initialRouteId={routeId || "ALL"}
      />
    </div>
  );
}
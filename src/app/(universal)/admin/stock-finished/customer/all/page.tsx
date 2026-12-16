import Link from "next/link";
import { Button } from "@/components/ui/button";

import { fetchCustomer } from "@/app/(universal)/action/stock-finished/inventorySupplier/fetchCustomer";
import { getRoutes } from "@/app/(universal)/action/distribution/sale-route/getRoutes";

import ListView from "./ListView";

export default async function Page() {
  const [wholeSaleCustomer, routes] = await Promise.all([
    fetchCustomer(),
    getRoutes(),
  ]);

  return (
    <div className="min-h-screen bg-[#f8fafc]">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">

        <div>
          <h1 className="text-2xl font-bold text-gray-800">
            Customer
          </h1>

          <p className="text-sm text-gray-500 mt-1">
            Manage customers and their distribution routes.
          </p>
        </div>

        <Link href="/admin/stock-finished/customer/new">
          <Button className="btn-save-4">
            + Add Customer
          </Button>
        </Link>

      </div>

      {/* Content */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">

        <ListView
          wholeSaleCustomer={wholeSaleCustomer}
          routes={routes}
        />

      </div>

    </div>
  );
}
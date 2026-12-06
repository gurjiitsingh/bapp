
"use client";

import { useState } from "react";
import {
  Truck,
  PackagePlus,
  Package,
} from "lucide-react";

import LoadVehicleFormOperator from "./OperatorLoad";

type Props = {
  vehicles: any[];
  routes: any[];
  factoryStock: any[];
};

const tabs = [
  {
    id: "load",
    label: "Load Vehicle",
    description: "Transfer stock to vehicle",
    icon: Truck,
  },
  {
    id: "upload",
    label: "Upload Vehicle",
    description: "Vehicle operations",
    icon: PackagePlus,
  },
  {
    id: "stock",
    label: "Vehicle Stock",
    description: "View loaded stock",
    icon: Package,
  },
] as const;

type TabId = (typeof tabs)[number]["id"];

export default function OperatorLoadTabs({
  vehicles,
  routes,
  factoryStock,
}: Props) {
  const [activeTab, setActiveTab] = useState<TabId>("load");

  return (
    <main className="min-h-screen bg-slate-100">

      {/* Tablet Header */}
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white shadow-sm">

        <div className="mx-auto w-full max-w-[1600px] px-4 md:px-6 lg:px-8">

          {/* Title */}
          <div className="flex h-16 items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white">
                <Truck size={23} />
              </div>

              <div>
                <h1 className="text-lg font-bold tracking-tight text-slate-900 md:text-xl">
                  Vehicle Operations
                </h1>
                <p className="text-xs text-slate-500">
                  Manage vehicle stock activities
                </p>
              </div>
            </div>

            <div className="hidden sm:block rounded-full bg-slate-100 px-4 py-2 text-xs font-semibold text-slate-600">
              Operator Panel
            </div>
          </div>

          {/* Navigation Tabs */}
       
        </div>
      </header>

      {/* Page Content */}
      <section className="mx-auto w-full max-w-[1600px] px-3 py-4 md:px-6 md:py-6 lg:px-8">

        {activeTab === "load" && (
          <LoadVehicleFormOperator
            vehicles={vehicles}
            routes={routes}
            factoryStock={factoryStock}
          />
        )}

        {activeTab === "upload" && (
          <div className="flex min-h-[350px] items-center justify-center rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
            <div className="text-center">
              <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                <PackagePlus size={38} />
              </div>

              <h2 className="text-xl font-bold text-slate-800 md:text-2xl">
                Upload Vehicle
              </h2>

              <p className="mt-2 text-sm text-slate-500">
                This section will be available soon.
              </p>
            </div>
          </div>
        )}

        {activeTab === "stock" && (
          <div className="flex min-h-[350px] items-center justify-center rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
            <div className="text-center">
              <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                <Package size={38} />
              </div>

              <h2 className="text-xl font-bold text-slate-800 md:text-2xl">
                Vehicle Stock
              </h2>

              <p className="mt-2 text-sm text-slate-500">
                This section will be available soon.
              </p>
            </div>
          </div>
        )}

      </section>
    </main>
  );
}

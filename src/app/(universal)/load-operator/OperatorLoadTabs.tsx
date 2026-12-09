
"use client";

import { useState } from "react";
import {
  Truck,
  ClipboardCheck,
} from "lucide-react";

import LoadVehicleFormOperator from "./OperatorLoad";
import VehicleLoadVerification from "./VehicleLoadVerification";

type Props = {
  vehicles: any[];
  routes: any[];
  factoryStock: any[];
};

const tabs = [
  {
    id: "load",
    label: "Load Vehicle",
    icon: Truck,
  },
  {
    id: "verify",
    label: "Verify Load",
    icon: ClipboardCheck,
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

      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white shadow-sm">

        <div className="mx-auto w-full max-w-[1600px] px-4 md:px-6 lg:px-8">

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

            <div className="hidden rounded-full bg-slate-100 px-4 py-2 text-xs font-semibold text-slate-600 sm:block">
              Operator Panel
            </div>

          </div>

          {/* Navigation Tabs */}
          <div className="flex gap-2 overflow-x-auto pb-3">

            {tabs.map((tab) => {

              const Icon = tab.icon;
              const active = activeTab === tab.id;

              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`
                    flex shrink-0 items-center gap-2
                    rounded-lg px-4 py-2.5
                    text-sm font-semibold transition-colors
                    ${
                      active
                        ? "bg-blue-600 text-white shadow-sm"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                    }
                  `}
                >
                  <Icon size={17} />
                  {tab.label}
                </button>
              );

            })}

          </div>

        </div>

      </header>

      {/* Page Content */}
      <section className="mx-auto w-full max-w-[1600px] px-3 py-4 md:px-6 md:py-6 lg:px-8">

        {/* LOAD VEHICLE */}
        {activeTab === "load" && (
          <LoadVehicleFormOperator
            vehicles={vehicles}
            routes={routes}
            factoryStock={factoryStock}
          />
        )}

        {/* VERIFY LOAD */}
        {activeTab === "verify" && (
          <VehicleLoadVerification
            vehicles={vehicles}
              routes={routes}
            factoryStock={factoryStock}
          />
        )}

      </section>

    </main>
  );
}


"use client";

import { useState } from "react";
import { Truck, CalendarDays, ArrowRight, ArrowLeft } from "lucide-react";

import { VehicleType } from "@/lib/types/distribution/VehicleType";
import { StockLocationType } from "@/lib/types/distribution/StockLocationType";
import { WholeCustomerType } from "@/lib/types/WholeSaleCustomerType";

import TruckDeliverySale from "./TruckDeliverySale";

type Props = {
  vehicles: VehicleType[];
  factoryStock: StockLocationType[];
  customers: WholeCustomerType[];
};

export default function DriverFlow({
  vehicles,
  factoryStock,
  customers,
}: Props) {
  const getTodayDate = () =>
    new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Kolkata",
    }).format(new Date());

  const [saleDate, setSaleDate] = useState(getTodayDate());
  const [vehicleId, setVehicleId] = useState("");
  const [started, setStarted] = useState(false);

  const selectedVehicle = vehicles.find(
    (vehicle) => vehicle.id === vehicleId
  );

  if (started && selectedVehicle) {
    return (
      <div>
        {/* <div className="mb-2 flex items-center justify-between rounded-lg border bg-white px-3 py-2">
          <div className="flex items-center gap-2">
            <Truck size={18} className="text-blue-600" />

            <div>
              <p className="text-sm font-semibold text-gray-800">
                {selectedVehicle.name}
              </p>
              <p className="text-xs text-gray-500">
                {selectedVehicle.responsiblePersonName}
              </p>
            </div>
          </div>

          <div className="text-right">
            <p className="text-xs text-gray-500">Sale Date</p>
            <p className="text-sm font-medium text-gray-800">
              {saleDate}
            </p>
          </div>
        </div> */}

        <TruckDeliverySale
          vehicles={vehicles}
          factoryStock={factoryStock}
          customers={customers}
          selectedSaleDate={saleDate}
          selectedVehicleId={vehicleId}
        />
      </div>
    );
  }

  return (
    <div className="flex min-h-[calc(100vh-56px)] items-start justify-center px-4 pt-10">
      <div className="w-full max-w-md rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-blue-50">
            <Truck size={28} className="text-blue-600" />
          </div>

          <h2 className="text-xl font-bold text-gray-800">
            Driver Daily Setup
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Select your vehicle and sale date to continue
          </p>
        </div>

        <div className="space-y-4">
          {/* Sale Date */}
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Sale Date
            </label>

            <div className="relative">
              <CalendarDays
                size={17}
                className="absolute left-3 top-3 text-gray-400"
              />

              <input
                type="date"
                value={saleDate}
                onChange={(e) => setSaleDate(e.target.value)}
                className="h-11 w-full rounded-lg border border-gray-300 pl-10 pr-3 text-sm"
              />
            </div>
          </div>

          {/* Vehicle */}
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Select Vehicle
            </label>

            <select
              value={vehicleId}
              onChange={(e) => setVehicleId(e.target.value)}
              className="h-11 w-full rounded-lg border border-gray-300 bg-white px-3 text-sm"
            >
              <option value="">Select Vehicle</option>

              {vehicles.map((vehicle) => (
                <option key={vehicle.id} value={vehicle.id}>
                  {vehicle.name}
                </option>
              ))}
            </select>
          </div>

          {/* Driver */}
          {selectedVehicle && (
            <div className="rounded-lg bg-gray-50 p-3">
              <p className="text-xs text-gray-500">Assigned Driver</p>
              <p className="mt-1 text-sm font-semibold text-gray-800">
                {selectedVehicle.responsiblePersonName || "-"}
              </p>
            </div>
          )}

          <button
            type="button"
            disabled={!saleDate || !vehicleId}
            onClick={() => setStarted(true)}
            className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-blue-600 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Continue
            <ArrowRight size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}

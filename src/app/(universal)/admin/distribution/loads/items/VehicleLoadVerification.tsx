
"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { StockLocationType } from "@/lib/types/distribution/StockLocationType";
import { VehicleType } from "@/lib/types/distribution/VehicleType";

import { getStockLocationsAll } from "@/app/(universal)/action/distribution/getStockLocationsAll";

import toast from "react-hot-toast";
import Image from "next/image";

// ============================================
// TYPES
// ============================================

type RouteType = {
  id: string;
  routeCode: string;
  routeName: string;

  vehicleId?: string;
  vehicleName?: string;
  locationCode?: string;

  salesmanId?: string;
  salesmanName?: string;
};

type Props = {
  routes: RouteType[];
  vehicles: VehicleType[];
  factoryStock: StockLocationType[];
};

// ============================================
// COMPONENT
// ============================================

export default function VehicleLoadVerification({
  factoryStock,
  vehicles,
}: Props) {

  // ============================================
  // STATE
  // ============================================

  const [vehicleId, setVehicleId] = useState("");

  const [vanStock, setVanStock] = useState<
    StockLocationType[]
  >([]);

  const [isLoading, setIsLoading] = useState(false);

  // ============================================
  // SELECTED VEHICLE
  // ============================================

  const selectedVehicle = vehicles.find(
    (vehicle) => vehicle.id === vehicleId
  );

  // ============================================
  // FETCH VEHICLE STOCK
  // ============================================

  const fetchVanStock = async () => {

    if (!vehicleId) {
      toast.error("Please select a vehicle.");
      return;
    }

    setIsLoading(true);

    try {

      const result = await getStockLocationsAll({
        locationType: "TRUCK",
        locationRef: vehicleId,
      });

      setVanStock(result);

      toast.success("Vehicle stock loaded successfully.");

    } catch (error) {

      console.error("Fetch vehicle stock error:", error);

      toast.error("Unable to fetch vehicle stock.");

      setVanStock([]);

    } finally {

      setIsLoading(false);

    }
  };

  // ============================================
  // PRODUCT ROWS
  // ============================================

  // Factory stock is used as a fallback for product
  // information if an older truck record is missing
  // product name, image or language fields.

  const factoryMap = new Map(
    factoryStock.map((item) => [
      item.productId,
      item,
    ])
  );

  const rows = vanStock.map((item) => {

    const factoryItem = factoryMap.get(item.productId);

    return {
      ...factoryItem,
      ...item,

      productName:
        item.productName ||
        factoryItem?.productName ||
        "",

      nameL1:
        item.nameL1 ||
        factoryItem?.nameL1 ||
        "",

      nameL2:
        item.nameL2 ||
        factoryItem?.nameL2 ||
        "",

      image:
        item.image ||
        factoryItem?.image ||
        "",

      vanQuantity: Number(item.quantity) || 0,
    };

  });

  // ============================================
  // SHOW ONLY POSITIVE STOCK
  // ============================================

  const visibleRows = rows.filter(
    (item) => item.vanQuantity > 0
  );

  // ============================================
  // SUMMARY
  // ============================================

  const totalProducts = visibleRows.length;

  const totalQuantity = visibleRows.reduce(
    (total, item) =>
      total + item.vanQuantity,
    0
  );

  // ============================================
  // UI
  // ============================================

  return (

    <div className="min-h-screen w-full space-y-5">

      {/* ====================================== */}
      {/* VEHICLE SELECTION */}
      {/* ====================================== */}

      <Card className="rounded-xl border border-gray-100 bg-white shadow-sm">

        <div className="flex flex-wrap items-center gap-3 p-3">

          <Select
            value={vehicleId}
            onValueChange={(value) => {
              setVehicleId(value);
              setVanStock([]);
            }}
          >

            <SelectTrigger className="h-11 w-full max-w-xs border border-gray-300 bg-white text-sm text-gray-900">

              <SelectValue placeholder="Select vehicle" />

            </SelectTrigger>

            <SelectContent className="bg-white text-gray-900">

              {vehicles.map((vehicle) => (

                <SelectItem
                  key={vehicle.id}
                  value={vehicle.id}
                >

                  {vehicle.name} ({vehicle.locationCode})

                </SelectItem>

              ))}

            </SelectContent>

          </Select>

          <Button
            type="button"
            onClick={fetchVanStock}
            disabled={!vehicleId || isLoading}
            className="h-11 bg-blue-600 px-5 text-white hover:bg-blue-700 disabled:opacity-50"
          >

            {isLoading ? "Loading..." : "Show Stock"}

          </Button>

        </div>

      </Card>

      {/* ====================================== */}
      {/* SELECTED VEHICLE INFORMATION */}
      {/* ====================================== */}

      {selectedVehicle && (

        <div className="px-1">

          <p className="text-sm font-semibold text-gray-700">

            Vehicle: {selectedVehicle.name}

            {selectedVehicle.locationCode && (
              <span className="ml-2 text-gray-500">
                ({selectedVehicle.locationCode})
              </span>
            )}

          </p>

        </div>

      )}

      {/* ====================================== */}
      {/* VEHICLE LOADED ITEMS */}
      {/* ====================================== */}

      <Card className="rounded-xl border border-gray-100 bg-white shadow-sm">

        <div className="overflow-hidden rounded-xl border border-gray-200">

          <table className="w-full">

            <thead className="bg-zinc-200">

              <tr>

                <th className="p-3 text-left">
                  Product
                </th>

                {/* <th className="p-3 text-center">
                  Image
                </th> */}

                <th className="p-3 text-center">
                  Qty
                </th>

              </tr>

            </thead>

            <tbody>

              {visibleRows.map((item) => (

                <tr
                  key={item.id}
                  className="border-b border-zinc-200 odd:bg-zinc-50 even:bg-zinc-100"
                >

                  {/* PRODUCT */}

                  <td className="p-2 font-medium">

                    <div>
                      {item.productName}
                    </div>

                    {/* <div className="text-sm text-gray-500">
                      {item.nameL1}
                    </div>

                    <div className="text-sm text-gray-500">
                      {item.nameL2}
                    </div> */}

                  </td>

                  {/* IMAGE */}

                  {/* <td className="p-2 text-center">

                    {item.image && (

                      <Image
                        className="mx-auto h-14 w-14 rounded-md object-cover shadow-sm"
                        src={item.image}
                        width={100}
                        height={100}
                        alt={item.productName}
                      />

                    )}

                  </td> */}

                  {/* TRUCK QUANTITY */}

                  <td className="p-2 text-center">

                    <span className="text-lg font-bold text-gray-900">
                      {item.vanQuantity}
                    </span>

                  </td>

                </tr>

              ))}

              {/* EMPTY STATE */}

              {visibleRows.length === 0 && (

                <tr>

                  <td
                    colSpan={3}
                    className="py-10 text-center text-gray-500"
                  >

                    {!vehicleId
                      ? "Please select a vehicle."
                      : isLoading
                        ? "Loading vehicle stock..."
                        : "No loaded items available."
                    }

                  </td>

                </tr>

              )}

            </tbody>

          </table>

        </div>

      </Card>

      {/* ====================================== */}
      {/* SUMMARY */}
      {/* ====================================== */}

      <Card className="rounded-xl border border-gray-100 bg-white shadow-sm">

        <div className="p-5">

          <div className="space-y-3">

            <p className="text-sm text-gray-600">

              Total Products:

              <strong className="ml-2 text-base text-gray-900">
                {totalProducts}
              </strong>

            </p>

            <p className="text-sm text-gray-600">

              Total Quantity:

              <strong className="ml-2 text-base text-gray-900">
                {totalQuantity}
              </strong>

            </p>

          </div>

        </div>

      </Card>

    </div>

  );

}

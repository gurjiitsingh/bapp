"use client";

import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Plus, Trash2, Truck } from "lucide-react";

import { StockLocationType } from "@/lib/types/distribution/StockLocationType";
import { Controller, useForm } from "react-hook-form";
import { loadVehicle } from "@/app/(universal)/action/distribution/vehicleTripAccount/loadVehicle";
import { VehicleType } from "@/lib/types/distribution/VehicleType";
import { useEffect, useState } from "react";
import { getStockLocationsAll } from "@/app/(universal)/action/distribution/getStockLocationsAll";
import toast from "react-hot-toast";
import Image from "next/image";
import { unloadVehicle } from "../../action/distribution/unloadVehicle";
import { unloadVehicleMob } from "../../action/distribution/vehicleTripAccount/unloadVehicleMob";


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

type LoadVehicleFormType = {
  routeId: string;
  vehicleId: string;
  salesmanId: string;

  remarks?: string;
  name: string;

  items: {
    productId: string;
    quantity: number;
    wholesalePrice: number;
  }[];
};

type Props = {
  routes: RouteType[];
  vehicles: VehicleType[];
  factoryStock: StockLocationType[];
};

export default function VehicleLoadVerification({
  factoryStock,
  vehicles,
  routes,
}: Props) {

  console.log("datat-----------------", factoryStock,
    vehicles,
    routes)


  const [activeQtyIndex, setActiveQtyIndex] = useState<number | null>(null);
  const [isOptionsOpen, setIsOptionsOpen] = useState(false);

  const [correctedQty, setCorrectedQty] = useState<
    Record<string, string>
  >({});

  const [confirmedQty, setConfirmedQty] = useState<
    Record<string, number>
  >({});

  const form = useForm<LoadVehicleFormType>({
    defaultValues: {
      routeId: "",
      vehicleId: "",
      salesmanId: "",
      remarks: "",

      items: factoryStock.map((item) => ({
        productId: item.productId,
        quantity: 0,
        wholesalePrice: item.wholesalePrice,
      })),
    },
  });


  const routeId = form.watch("routeId");
  const vehicleId = form.watch("vehicleId");
  const salesmanId = form.watch("salesmanId");

  // Live summary of items selected for loading
  const watchedItems = form.watch("items") ?? [];

  const addedProducts = watchedItems.filter(
    (item) => Number(item.quantity || 0) > 0
  ).length;

  const addedQuantity = watchedItems.reduce(
    (sum, item) => sum + Number(item.quantity || 0),
    0
  );

  const addedAmount = watchedItems.reduce(
    (sum, item) =>
      sum +
      Number(item.quantity || 0) *
      Number(item.wholesalePrice || 0),
    0
  );

  const selectedRoute = routes.find(
    (r) => r.id === routeId
  );

  const selectedVehicle = vehicles.find(
    (v) => v.id === vehicleId
  );

  const [factoryData, setFactoryData] =
    useState<StockLocationType[]>(factoryStock);

  const [vanStock, setVanStock] =
    useState<StockLocationType[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);



  const [verifiedProducts, setVerifiedProducts] = useState<
    Record<string, boolean>
  >({});
  type VerificationStatus = "correct" | "incorrect";

  const [verification, setVerification] = useState<
    Record<string, VerificationStatus>
  >({});

  const [selectedProduct, setSelectedProduct] = useState<
  StockLocationType & { vanQuantity: number }
  | null
>(null);

  const fetchVanStock = async (vanId: string) => {
    console.log("vehicleId =", vehicleId);
    if (!vanId) {
      setVanStock([]);
      return;
    }

    const result = await getStockLocationsAll({
      locationType: "TRUCK",
      locationRef: vanId,
    });
    console.log("vehicle  stock----------------------", result)
    setVanStock(result);
  };

  useEffect(() => {
    fetchVanStock(vehicleId);
  }, [vehicleId]);



  useEffect(() => {
    const route = routes.find((r) => r.id === routeId);

    if (!route) {
      form.setValue("vehicleId", "");
      form.setValue("salesmanId", "");
      return;
    }

    // Set default vehicle only when route changes
    form.setValue("vehicleId", route.vehicleId || "");

    // Set route's assigned salesman
    form.setValue("salesmanId", route.salesmanId || "");

  }, [routeId]);


  //   const vanMap = new Map(
  //     vanStock.map((x) => [x.productId, x.quantity])
  //   );

  //  const rows = factoryData.map((item) => ({
  //   ...item,
  //   vanQuantity:
  //     confirmedQty[item.productId] ??
  //     vanMap.get(item.productId) ??
  //     0,
  // }));



  const vanMap = new Map(
    vanStock.map((x) => [x.productId, x.quantity])
  );

  const rows = factoryData
    .map((item) => ({
      ...item,
      vanQuantity:
        confirmedQty[item.productId] ??
        vanMap.get(item.productId) ??
        0,
    }))
    .sort((a, b) => {
      const orderA = Number(a.sortOrder ?? 0);
      const orderB = Number(b.sortOrder ?? 0);

      // Products with sortOrder come first
      if (orderA !== 0 && orderB === 0) return -1;
      if (orderB !== 0 && orderA === 0) return 1;

      // Both have sortOrder: ascending numeric order
      if (orderA !== 0 && orderB !== 0) {
        return orderA - orderB;
      }

      // Both missing sortOrder: alphabetical order
      return (a.productName ?? "").localeCompare(
        b.productName ?? "",
        undefined,
        { sensitivity: "base" }
      );
    });




  const handleCheck = async (
    item: (typeof rows)[number]
  ) => {
    if (isSubmitting) return;

    if (!routeId || !selectedRoute) {
      toast.error("Please select a route first.");
      return;
    }

    if (!vehicleId || !selectedVehicle) {
      toast.error("Please select a vehicle first.");
      setIsOptionsOpen(true);
      return;
    }

    const rawQty =
      correctedQty[item.productId] ??
      String(item.vanQuantity);

    if (rawQty.trim() === "") {
      toast.error("Please enter a valid quantity.");
      return;
    }

    const actualQty = Number(rawQty);
    const currentQty = Number(item.vanQuantity || 0);

    if (!Number.isFinite(actualQty) || actualQty < 0) {
      toast.error("Please enter a valid quantity.");
      return;
    }

    const difference = actualQty - currentQty;

    // No difference: just verify
    if (difference === 0) {
      setConfirmedQty((prev) => ({
        ...prev,
        [item.productId]: actualQty,
      }));

      setVerification((prev) => ({
        ...prev,
        [item.productId]: "correct",
      }));

      setCorrectedQty((prev) => {
        const updated = { ...prev };
        delete updated[item.productId];
        return updated;
      });

      toast.success("Product verified.");
      return;
    }

    // Vehicle is required for both loading and unloading
    if (!vehicleId || !selectedVehicle) {
      toast.error("Please select a vehicle.");
      return;
    }

    setIsSubmitting(true);

    try {
      let result;

      if (difference > 0) {
        // =================================
        // INCREASE TRUCK STOCK
        // =================================

        if (!routeId || !selectedRoute) {
          toast.error("Please select a route.");
          return;
        }

        if (
          !selectedRoute.salesmanId ||
          !selectedRoute.salesmanName
        ) {
          toast.error("Selected route has no assigned salesman.");
          return;
        }

        result = await loadVehicle({
          routeId,
          routeName: selectedRoute.routeName,

          vehicleId,
          vehicleName: selectedVehicle.name,
          locationCode: selectedVehicle.locationCode || "",

          salesmanId: selectedRoute.salesmanId,
          salesmanName: selectedRoute.salesmanName,

          driverId: selectedRoute.salesmanId,
          driverName: selectedRoute.salesmanName,
          responsiblePerson: selectedRoute.salesmanName,

          remarks: "Vehicle stock verification adjustment",

          items: [
            {
              productId: item.productId,
              quantity: difference,
            },
          ],
        });

      } else {
        // =================================
        // DECREASE TRUCK STOCK
        // =================================

        result = await unloadVehicleMob({

          vehicleId,
          vehicleName: selectedVehicle.name,
          locationCode: selectedVehicle.locationCode || "",

          responsiblePerson:
            selectedRoute?.salesmanName || "",

          remarks: "Vehicle stock verification adjustment",

          items: [
            {
              productId: item.productId,
              quantity: Math.abs(difference),
            },
          ],
        });
      }

      // =================================
      // CHECK SERVER RESULT
      // =================================

      if (!result.success) {
        toast.error(result.message);
        return;
      }

      // =================================
      // UPDATE FACTORY STOCK LOCALLY
      // =================================

      // Positive difference: factory stock decreases.
      // Negative difference: factory stock increases.

      setFactoryData((prev) =>
        prev.map((stock) =>
          stock.productId === item.productId
            ? {
              ...stock,
              quantity: stock.quantity - difference,
            }
            : stock
        )
      );

      // =================================
      // UPDATE CONFIRMED TRUCK QUANTITY
      // =================================

      setConfirmedQty((prev) => ({
        ...prev,
        [item.productId]: actualQty,
      }));

      // Clear temporary input
      setCorrectedQty((prev) => {
        const updated = { ...prev };
        delete updated[item.productId];
        return updated;
      });

      // Refresh actual truck stock from Firestore
      await fetchVanStock(vehicleId);

      // Mark product verified
      setVerification((prev) => ({
        ...prev,
        [item.productId]: "correct",
      }));

      toast.success(
        difference > 0
          ? "Stock added to vehicle successfully."
          : "Excess stock returned to factory successfully."
      );

    } catch (error) {
      console.error("Vehicle stock verification error:", error);
      toast.error("Unable to update vehicle stock.");
    } finally {
      setIsSubmitting(false);
    }
  };


  const totalAmount = vanStock.reduce(
    (sum, item) =>
      sum +
      Number(item.quantity || 0) *
      Number(item.wholesalePrice || 0),
    0
  );

  const onSubmit = async (data: LoadVehicleFormType) => {
    if (isSubmitting) return;

    const items = data.items.filter((x) => x.quantity > 0);

    if (!data.routeId) {
      toast.error("Please select a route.");
      return;
    }

    if (!selectedRoute) {
      toast.error("Selected route not found.");
      return;
    }

    if (!data.vehicleId) {
      toast.error("Please select a vehicle.");
      return;
    }

    if (!selectedVehicle?.name) {
      toast.error("Selected vehicle not found.");
      return;
    }

    if (items.length === 0) {
      toast.error("Please enter at least one quantity.");
      return;
    }

    setIsSubmitting(true);

    try {
      const result = await loadVehicle({
        // ==========================
        // ROUTE
        // ==========================

        routeId: data.routeId,

        routeName:
          selectedRoute?.routeName || "",

        // ==========================
        // VEHICLE
        // ==========================

        vehicleId: data.vehicleId,

        vehicleName:
          selectedVehicle.name,

        locationCode:
          selectedVehicle.locationCode,

        // ==========================
        // SALESMAN
        // ==========================

        salesmanId:
          selectedRoute.salesmanId || "",

        salesmanName:
          selectedRoute.salesmanName || "",

        // ==========================
        // LEGACY DRIVER FIELDS
        // ==========================

        driverId:
          selectedRoute.salesmanId || "",

        driverName:
          selectedRoute.salesmanName || "",

        responsiblePerson:
          selectedRoute.salesmanName || "",

        // ==========================
        // OTHER
        // ==========================

        remarks:
          data.remarks,

        items,
      });

      console.log(result);

      if (!result.success) {
        toast.error(result.message);
        return;
      }

      // ==========================
      // Update Factory Stock
      // ==========================

      setFactoryData((prev) =>
        prev.map((stock) => {
          const loaded = items.find(
            (i) => i.productId === stock.productId
          );

          if (!loaded) return stock;

          return {
            ...stock,
            quantity: stock.quantity - loaded.quantity,
          };
        })
      );

      // ==========================
      // Update Van Stock
      // ==========================

      setVanStock((prev) => {
        const updated = [...prev];

        for (const loaded of items) {
          const index = updated.findIndex(
            (x) => x.productId === loaded.productId
          );

          if (index >= 0) {
            updated[index] = {
              ...updated[index],
              quantity:
                updated[index].quantity + loaded.quantity,
            };
          } else {
            const product = factoryData.find(
              (x) => x.productId === loaded.productId
            );

            if (product) {
              updated.push({
                ...product,
                id: `${product.productId}_VAN_${data.vehicleId}`,
                locationType: "TRUCK",
                locationRef: data.vehicleId,
                quantity: loaded.quantity,
                wholesalePrice: loaded.wholesalePrice,
              });
            }
          }
        }

        return updated;
      });

      toast.success(result.message);

      await fetchVanStock(data.vehicleId);


      form.reset({
        routeId: data.routeId,

        vehicleId: data.vehicleId,

        salesmanId:
          selectedRoute?.salesmanId || "",

        remarks: "",

        items: factoryData.map((item) => ({
          productId: item.productId,
          quantity: 0,
          wholesalePrice: item.wholesalePrice,
        })),
      });

    } catch (error) {
      console.error("Load vehicle error:", error);
      toast.error("Something went wrong. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Already loaded stock in the selected vehicle
  const totalProducts = vanStock.filter(
    (item) => Number(item.quantity || 0) > 0
  ).length;

  const totalQuantity = vanStock.reduce(
    (sum, item) => sum + Number(item.quantity || 0),
    0
  );

  return (
    <form onSubmit={form.handleSubmit(onSubmit)}>
      <div className="min-h-screen  w-full pb-54">

        <div className="w-full space-y-6">

          <div className="rounded-xl border border-gray-100 shadow-sm bg-white">



            <div className="rounded-xl border border-gray-100 bg-white shadow-sm">
              <div className="flex flex-wrap items-center gap-2 px-3 py-3">

                {/* Route */}
                <Controller
                  control={form.control}
                  name="routeId"
                  render={({ field }) => (
                    <Select
                      value={field.value}
                      onValueChange={field.onChange}
                    >
                      <SelectTrigger className="h-11 w-35 bg-white border border-gray-300 text-sm">
                        <SelectValue placeholder="Select route" />
                      </SelectTrigger>

                      <SelectContent className="bg-white border border-gray-300">
                        {routes.map((route) => (
                          <SelectItem key={route.id} value={route.id}>
                            {route.routeCode}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />

                {/* Options */}
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsOptionsOpen(true)}
                  className="h-11 px-4"
                >
                  <Truck className="mr-2 h-4 w-4" />
                  Options
                </Button>

              </div>
            </div>








          </div>

          {/* Products */}

          <Card className="rounded-xl border border-gray-100 shadow-sm bg-white">



            <div className="px-1">

              <div className="rounded-xl overflow-hidden border border-gray-200 bg-white">

                <table className="w-full">

                  <thead className="bg-zinc-200">

                    <tr>

                      <th className="text-left px-1 py-3">
                        Product
                      </th>
                      <th className="text-left px-1 py-3">
                        Image
                      </th>
                      {/* <th className="p-3">
                        Price
                      </th> */}



                      <th className="  px-1 py-3">
                        Truck Stock
                      </th>

                      <th className="  px-1 py-3">
                        Load Qty
                      </th>

                      {/* <th className="w-16"></th> */}

                    </tr>

                  </thead>

                  <tbody>
                    {rows.map((item, index) => (
                      <tr
                        key={item.id}
                        onClick={() => setSelectedProduct(item)}
                        className={`cursor-pointer border-b border-zinc-200 transition-colors ${verification[item.productId] === "correct"
                            ? "bg-green-100 hover:bg-green-200"
                            : "odd:bg-zinc-50 even:bg-zinc-100 hover:bg-blue-100"
                          }`}
                      >
                        <td className="p-1 py-1 font-medium">
                          <div>{item.productName}</div>
                          <div>{item.nameL2}</div>
                        </td>
                        <td className="text-center p-1 font-medium  ">
                          {item.image && (
                            <Image
                              className="h-15 w-15 object-cover rounded-md shadow-sm"
                              src={item.image}
                              width={100}
                              height={100}
                              alt={item.productName}
                            />
                          )}
                        </td>
                        {/* <td className="text-center p-3 font-medium  ">
                          {item.wholesalePrice}
                        </td> */}


                        <td className="text-center font-semibold">
                          {item.vanQuantity}
                        </td>



                        <td className="p-2">
                          <div className="flex items-center justify-center gap-2">




                            <Input
                              type="text"
                              inputMode="none"
                              readOnly
                              value={
                                correctedQty[item.productId] ??
                                String(item.vanQuantity)
                              }
                              onClick={(e) => {
                                e.stopPropagation();

                                if (!routeId) {
                                  toast.error("Please select a route first.");
                                  return;
                                }

                                if (!vehicleId) {
                                  toast.error("Please select a vehicle first.");
                                  setIsOptionsOpen(true);
                                  return;
                                }

                                setActiveQtyIndex(index);

                                setCorrectedQty((prev) => ({
                                  ...prev,
                                  [item.productId]: "",
                                }));
                              }}
                              className="h-10 w-25 text-center font-bold bg-white cursor-pointer"
                            />


                            <Button
                              type="button"
                              size="icon"
                              disabled={isSubmitting}
                           onClick={(e) => {
  e.stopPropagation();
  handleCheck(item);
}}
                              className={`h-10 w-10 text-white ${verification[item.productId] === "correct"
                                ? "bg-green-600 hover:bg-green-700"
                                : "bg-blue-600 hover:bg-blue-700"
                                }`}
                            >
                              {isSubmitting ? "..." : "✓"}
                            </Button>

                          </div>
                        </td>



                      </tr>
                    ))}

                    {factoryStock.length === 0 && (
                      <tr>
                        <td
                          colSpan={4}
                          className="py-10 text-center text-gray-500"
                        >
                          No stock available.
                        </td>
                      </tr>
                    )}
                  </tbody>

                </table>

              </div>

            </div>

          </Card>


          {/* Already Loaded Vehicle Stock Summary */}
          <div className="px-1">
            <div className="grid grid-cols-3 gap-3">

              {/* Product Count */}
              <div className="rounded-lg bg-blue-50 p-3">
                <p className="text-xs font-medium text-gray-600">
                  Products
                </p>
                <p className="text-xl font-bold text-blue-700">
                  {totalProducts}
                </p>
              </div>

              {/* Total Quantity */}
              <div className="rounded-lg bg-purple-50 p-3">
                <p className="text-xs font-medium text-gray-600">
                  Loaded Qty
                </p>
                <p className="text-xl font-bold text-purple-700">
                  {totalQuantity} Kg
                </p>
              </div>

              {/* Total Amount */}
              <div className="rounded-lg bg-green-50 p-3">
                <p className="text-xs font-medium text-gray-600">
                  Loaded Amount
                </p>
                <p className="text-lg font-bold text-green-700">
                  ₹{totalAmount.toLocaleString("en-IN", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </p>
              </div>

            </div>
          </div>

        </div>



      </div>




      {/* FIXED BOTTOM NUMERIC KEYBOARD */}
      {/* FIXED BOTTOM NUMERIC KEYBOARD */}
      {activeQtyIndex !== null && (
        <div className="fixed bottom-0 left-0 right-0 z-[99999] w-full border-t border-gray-300 bg-white p-2 pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_12px_rgba(0,0,0,0.12)]">

          {/* Keyboard Header */}
          <div className="mb-2 flex items-center justify-between px-1">
            <span className="text-sm font-semibold text-gray-700 truncate">
              Entering quantity:{" "}
              {rows[activeQtyIndex]?.productName || ""}
            </span>

            <button
              type="button"
              onClick={() => setActiveQtyIndex(null)}
              className="ml-3 shrink-0 rounded-md bg-blue-600 px-5 py-2 text-sm font-bold text-white hover:bg-blue-700"
            >
              Done ✓
            </button>
          </div>

          {/* Numeric Keyboard */}
          <div className="grid grid-cols-6 gap-1.5 pb-2">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 0, "←", "Clear"].map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => {
                  const item = rows[activeQtyIndex];

                  if (!item) return;

                  const current =
                    correctedQty[item.productId] ?? "";

                  let newValue = current;

                  if (key === "Clear") {
                    newValue = "";
                  } else if (key === "←") {
                    newValue = current.slice(0, -1);
                  } else {
                    newValue =
                      `${current}${key}`;
                  }

                  setCorrectedQty((prev) => ({
                    ...prev,
                    [item.productId]: newValue,
                  }));
                }}
                className={`h-11 rounded-md border border-gray-200 text-lg font-bold
            ${key === "Clear"
                    ? "bg-red-50 text-red-600"
                    : key === "←"
                      ? "bg-orange-50 text-orange-700"
                      : "bg-gray-50 text-gray-900"
                  }`}
              >
                {key === "←" ? "⌫" : key}
              </button>
            ))}
          </div>
        </div>
      )}
      {/* VEHICLE OPTIONS POPUP */}

      {isOptionsOpen && (
        <div
          className="fixed inset-0 z-[99999] flex items-center justify-center bg-black/50 p-4"
          onClick={() => setIsOptionsOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-xl bg-white p-5 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >

            {/* Header */}
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-lg font-bold text-gray-800">
                Verification Options
              </h2>

              <button
                type="button"
                onClick={() => setIsOptionsOpen(false)}
                className="rounded-md px-2 py-1 text-xl text-gray-500 hover:bg-gray-100"
              >
                ×
              </button>
            </div>

            {/* Selected Route */}
            <div className="mb-4 rounded-lg bg-blue-50 p-3">
              <p className="text-xs text-gray-500">
                Selected Route
              </p>

              <p className="font-bold text-blue-700">
                {selectedRoute?.routeCode || "No route selected"}
              </p>

              <p className="text-sm text-gray-600">
                {selectedRoute?.routeName || ""}
              </p>
            </div>

            {/* Vehicle Selection */}
            <div className="mb-4">
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Vehicle
              </label>

              <Controller
                control={form.control}
                name="vehicleId"
                render={({ field }) => (
                  <Select
                    value={field.value}
                    onValueChange={field.onChange}
                  >
                    <SelectTrigger className="h-11 w-full bg-white border border-gray-300 text-gray-900">
                      <SelectValue placeholder="Select vehicle" />
                    </SelectTrigger>

                    <SelectContent
                      position="popper"
                      className="z-[100000] bg-white border border-gray-300 text-gray-900"
                    >
                      {vehicles.map((vehicle) => (
                        <SelectItem
                          key={vehicle.id}
                          value={vehicle.id}
                          className="bg-white text-gray-900 focus:bg-gray-100"
                        >
                          {vehicle.name} ({vehicle.locationCode})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />

              <p className="mt-1 text-xs text-gray-500">
                Default vehicle is automatically assigned from the selected route.
              </p>
            </div>

            {/* Salesman */}
            <div className="mb-5">
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Salesman
              </label>

              <Input
                value={selectedRoute?.salesmanName || ""}
                placeholder="Salesman"
                disabled
                className="h-11 bg-gray-100"
              />
            </div>

            {/* Buttons */}
            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsOptionsOpen(false)}
              >
                Cancel
              </Button>

              <Button
                type="button"
                onClick={() => setIsOptionsOpen(false)}
                className="bg-blue-600 hover:bg-blue-700"
              >
                Done
              </Button>
            </div>

          </div>
        </div>
      )}



      {/* PRODUCT IMAGE AND DETAILS POPUP */}
{selectedProduct && (
  <div
    className="fixed inset-0 z-[100001] flex items-center justify-center bg-black/60 p-4"
    onClick={() => setSelectedProduct(null)}
  >
    <div
      className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl"
      onClick={(e) => e.stopPropagation()}
    >
      {/* Header */}
      <div className="flex items-center justify-between border-b p-4">
        <h2 className="text-lg font-bold text-gray-800">
          Product Details
        </h2>

        <button
          type="button"
          onClick={() => setSelectedProduct(null)}
          className="rounded-md px-3 py-1 text-2xl text-gray-500 hover:bg-gray-100"
        >
          ×
        </button>
      </div>

      {/* Large Product Image */}
      <div className="flex justify-center bg-gray-50 p-4">
        {selectedProduct.image ? (
          <Image
            src={selectedProduct.image}
            alt={selectedProduct.productName}
            width={600}
            height={600}
            className="h-64 w-full rounded-lg object-contain"
          />
        ) : (
          <div className="flex h-64 w-full items-center justify-center text-gray-400">
            No image available
          </div>
        )}
      </div>

      {/* Product Details */}
      <div className="space-y-4 p-5">

        <div>
          <h3 className="text-xl font-bold text-gray-900">
            {selectedProduct.productName}
          </h3>

          {selectedProduct.nameL2 && (
            <p className="text-sm text-gray-500">
              {selectedProduct.nameL2}
            </p>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3">

          <div className="rounded-lg bg-purple-50 p-3">
            <p className="text-xs font-medium text-gray-500">
              Truck Stock
            </p>
            <p className="text-xl font-bold text-purple-700">
              {Number(selectedProduct.vanQuantity || 0).toFixed(2)} Kg
            </p>
          </div>

          <div className="rounded-lg bg-green-50 p-3">
            <p className="text-xs font-medium text-gray-500">
              Verification
            </p>
            <p className={`text-lg font-bold ${
              verification[selectedProduct.productId] === "correct"
                ? "text-green-700"
                : "text-orange-600"
            }`}>
              {verification[selectedProduct.productId] === "correct"
                ? "Verified"
                : "Pending"}
            </p>
          </div>

        </div>

        <Button
          type="button"
          className="h-11 w-full bg-blue-600 hover:bg-blue-700"
          onClick={() => setSelectedProduct(null)}
        >
          Close
        </Button>

      </div>
    </div>
  </div>
)}

    </form>
  );
}
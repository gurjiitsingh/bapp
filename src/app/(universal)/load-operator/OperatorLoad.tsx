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

  loadDate: string;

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

export default function LoadVehicleFormOeprator({
  factoryStock,
  vehicles,
  routes,
}: Props) {

  console.log("test----------------", routes)

  const [activeQtyIndex, setActiveQtyIndex] = useState<number | null>(null);
  const [isOptionsOpen, setIsOptionsOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<
  (typeof rows)[number] | null
>(null);

  const getTodayDate = () => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  };

  const form = useForm<LoadVehicleFormType>({
    defaultValues: {
      routeId: "",
      vehicleId: "",
      salesmanId: "",
      loadDate: getTodayDate(),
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

    setVanStock(result);
  };

  useEffect(() => {
    fetchVanStock(vehicleId);
  }, [vehicleId]);

  // useEffect(() => {
  //   if (!selectedRoute) {
  //     form.setValue("vehicleId", "");
  //     form.setValue("salesmanId", "");
  //     return;
  //   }

  //   // Automatically select route's assigned vehicle
  //   if (selectedRoute.vehicleId) {
  //     form.setValue(
  //       "vehicleId",
  //       selectedRoute.vehicleId
  //     );
  //   }

  //   // Automatically select route's salesman
  //   if (selectedRoute.salesmanId) {
  //     form.setValue(
  //       "salesmanId",
  //       selectedRoute.salesmanId
  //     );
  //   }
  // }, [selectedRoute, form]);


  // const vanMap = new Map(
  //   vanStock.map((x) => [x.productId, x.quantity])
  // );

  // const rows = factoryData.map((item) => ({
  //   ...item,
  //   vanQuantity: vanMap.get(item.productId) ?? 0,
  // }));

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


  const vanMap = new Map(
    vanStock.map((x) => [x.productId, x.quantity])
  );

  const rows = factoryData
    .map((item) => ({
      ...item,
      vanQuantity: vanMap.get(item.productId) ?? 0,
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
      toast.error("Please select a vehicle before adding stock.");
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

        routeId: data.routeId,

        routeName: selectedRoute?.routeName || "",

        vehicleId: data.vehicleId,

        vehicleName: selectedVehicle.name,

        locationCode: selectedVehicle.locationCode,

        salesmanId: data.salesmanId || "",

        salesmanName: selectedRoute.salesmanName || "",

        driverId: data.salesmanId || "",

        driverName: selectedRoute.salesmanName || "",

        responsiblePerson: selectedRoute.salesmanName || "",

        remarks: data.remarks,

        // NEW
        loadDate: data.loadDate,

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

      const updatedFactoryData = factoryData.map((stock) => {
        const loaded = items.find(
          (i) => i.productId === stock.productId
        );

        if (!loaded) return stock;

        return {
          ...stock,
          quantity: stock.quantity - loaded.quantity,
        };
      });

      setFactoryData(updatedFactoryData);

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

        salesmanId: selectedRoute?.salesmanId || "",

        loadDate: data.loadDate,

        remarks: "",

        items: updatedFactoryData.map((item) => ({
          productId: item.productId,
          quantity: 0,
          wholesalePrice: item.wholesalePrice,
        })),
      });

      // form.reset({
      //   routeId: data.routeId,

      //   vehicleId: data.vehicleId,

      //   salesmanId:
      //     selectedRoute?.salesmanId || "",

      //   remarks: "",

      //   items: updatedFactoryData.map((item) => ({
      //     productId: item.productId,
      //     quantity: 0,
      //     wholesalePrice: item.wholesalePrice,
      //   })),
      // });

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
      <div className="min-h-screen w-full pb-54">

        <div className="w-full space-y-6">

          <div className="rounded-xl border border-gray-100 shadow-sm bg-white">


            <div className="rounded-xl border border-gray-100 bg-white shadow-sm">
              <div className="flex justify-between flex-wrap items-center gap-2 px-3 py-3">
                <div className="flex justify-between   items-center gap-2 px-3 py-3">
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
                            <SelectItem
                              key={route.id}
                              value={route.id}
                            >
                              {route.routeCode}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  />



                  {/* Add Stock */}
                  <Button
                    type="submit"
                    disabled={isSubmitting}
                    className="h-11 bg-blue-600 hover:bg-blue-700 text-white px-5"
                  >
                    {isSubmitting ? (
                      <>
                        <span className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                        Loading...
                      </>
                    ) : (
                      "Add"
                    )}
                  </Button>
                </div>

                {/* Options Popup Button */}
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
                        Total Stock
                      </th>


                      <th className="  px-1 py-3">
                        Truck Stock
                      </th>

                      <th className="text-right px-1 py-3">Load Qty</th>

                      {/* <th className="w-16"></th> */}

                    </tr>

                  </thead>

                  <tbody>
                    {rows.map((item) => {
                      // Match the displayed product to its original form index.
                      const formIndex = factoryData.findIndex(
                        (stock) => stock.productId === item.productId
                      );

                      if (formIndex === -1) return null;

                      return (
                       <tr
  key={item.id}
  onClick={() => setSelectedProduct(item)}
  className="
    cursor-pointer
    border-b border-zinc-200
    odd:bg-zinc-50
    even:bg-zinc-100
    hover:bg-blue-100
    active:bg-blue-200
    transition-colors
  "
>
                          <td className="p-1 py-1 font-medium">
                            <div>{item.productName}</div>
                            <div>{item.nameL2}</div>
                          </td>

                          <td className="text-center p-1 font-medium">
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

                          <td className="text-center font-semibold">
                            {/* {Number(item.quantity).toFixed(0)} */}
                            {Math.trunc(Number(item.quantity))}
                          </td>

                          <td className="text-center font-semibold">
                            {item.vanQuantity}
                          </td>


                          <td className="p-2">
                            <Input
                              type="text"
                              inputMode="none"
                              readOnly
                              value={form.watch(`items.${formIndex}.quantity`) || 0}
                              onClick={() => {
                                if (!routeId) {
                                  toast.error("Please select a route first.");
                                  return;
                                }

                                if (!vehicleId) {
                                  toast.error("Please select a vehicle first.");
                                  setIsOptionsOpen(true);
                                  return;
                                }

                                setActiveQtyIndex(formIndex);
                              }}
                              placeholder="0"
                              className="ml-auto h-12 w-25 text-left text-lg font-bold cursor-pointer bg-white"
                            />
                          </td>
                        </tr>
                      );
                    })}

                    {factoryData.length === 0 && (
                      <tr>
                        <td
                          colSpan={5}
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

      {/* VEHICLE AND DATE OPTIONS POPUP */}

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
                Load Vehicle Options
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


            {/* Date Selection */}
            <div className="mb-5">

              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Loading Date
              </label>

              <Input
                type="date"
                value={form.watch("loadDate")}
                onChange={(e) =>
                  form.setValue("loadDate", e.target.value, {
                    shouldDirty: true,
                  })
                }
                className="h-11 w-full bg-white border border-gray-300"
              />

              <p className="mt-1 text-xs text-gray-500">
                Defaults to today. Change it if loading stock for another date.
              </p>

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

      {/* FIXED BOTTOM NUMERIC KEYBOARD */}
      {activeQtyIndex !== null && (
        <div className="fixed  bottom-0 left-0 right-0 z-[99999] w-full border-t border-gray-300 bg-white p-2 pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_12px_rgba(0,0,0,0.12)]">

          {/* Keyboard Header */}
          <div className="mb-2  flex items-center justify-between px-1">

            <span className="text-sm font-semibold text-gray-700 truncate">
              Entering quantity:{" "}
              {factoryData[activeQtyIndex]?.productName || ""}
            </span>

            <button
              type="button"
              onClick={() => setActiveQtyIndex(null)}
              className="ml-3 shrink-0 rounded-md bg-blue-600 px-5  text-sm font-bold text-white hover:bg-blue-700"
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
                  if (activeQtyIndex === null) return;

                  const field =
                    `items.${activeQtyIndex}.quantity` as const;

                  const current = String(form.getValues(field) || 0);

                  const maxQty =
                    factoryData[activeQtyIndex]?.quantity ?? 0;

                  if (key === "Clear") {
                    form.setValue(field, 0, {
                      shouldDirty: true,
                      shouldValidate: true,
                    });
                    return;
                  }

                  if (key === "←") {
                    const newValue =
                      current.length > 1
                        ? Number(current.slice(0, -1))
                        : 0;

                    form.setValue(field, Math.min(newValue, maxQty), {
                      shouldDirty: true,
                      shouldValidate: true,
                    });

                    return;
                  }

                  const value = Number(
                    `${current === "0" ? "" : current}${key}`
                  );

                  form.setValue(field, Math.min(value, maxQty), {
                    shouldDirty: true,
                    shouldValidate: true,
                  });
                }}
                className={`h-11 rounded-md border border-gray-200 text-lg font-bold
            ${key === "Clear"
                    ? "bg-red-50 text-red-600"
                    : key === "←"
                      ? "bg-orange-50 text-orange-700"
                      : "bg-gray-50 text-gray-900"
                  }
          `}
              >
                {key === "←" ? "⌫" : key}
              </button>

            ))}
          </div>

        </div>
      )}

{/* PRODUCT IMAGE AND DETAILS POPUP */}
{selectedProduct && (
  <div
    className="fixed inset-0 z-[100000] flex items-center justify-center bg-black/60 p-4"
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

      {/* Large Image */}
      <div className="flex justify-center bg-gray-50 p-4">
        {selectedProduct.image ? (
          <Image
            src={selectedProduct.image}
            alt={selectedProduct.productName}
            width={500}
            height={500}
            className="h-64 w-full rounded-lg object-contain"
          />
        ) : (
          <div className="flex h-64 w-full items-center justify-center text-gray-400">
            No image available
          </div>
        )}
      </div>

      {/* Product Information */}
      <div className="space-y-3 p-5">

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

          <div className="rounded-lg bg-blue-50 p-3">
            <p className="text-xs text-gray-500">Total Stock</p>
            <p className="text-xl font-bold text-blue-700">
              {Number(selectedProduct.quantity).toFixed(2)} Kg
            </p>
          </div>

          <div className="rounded-lg bg-purple-50 p-3">
            <p className="text-xs text-gray-500">Truck Stock</p>
            <p className="text-xl font-bold text-purple-700">
              {Number(selectedProduct.vanQuantity || 0).toFixed(2)} Kg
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
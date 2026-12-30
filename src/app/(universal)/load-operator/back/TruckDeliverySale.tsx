"use client";

import { useEffect, useMemo, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { Search, Truck } from "lucide-react";
import { saveDeiveryTruckReplacement } from "@/app/(universal)/action/distribution/sale/saveDeiveryTruckReplacement";
import { unloadVehicle } from "@/app/(universal)/action/distribution/unloadVehicle";
import { getStockLocationsAll } from "@/app/(universal)/action/distribution/getStockLocationsAll";

import { VehicleType } from "@/lib/types/distribution/VehicleType";
import { StockLocationType } from "@/lib/types/distribution/StockLocationType";
import { Loader2 } from 'lucide-react';
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { WholeCustomerType } from "@/lib/types/WholeSaleCustomerType";
import { saveDeiveryTruckSale } from "@/app/(universal)/action/distribution/sale/saveDeiveryTruckSale";
import { PaymentMethodType } from "@/lib/types/distribution/PaymentMethodType";
import Image from "next/image";


type TruckDeliverySaleType = {
  wholeSaleCutomerId?: string;
  wholeSaleCutomerName?: string;

  remarks?: string;
  createdBy?: string;

  paymentStatus: "PAID" | "PARTIAL";
  paymentMethod: PaymentMethodType;

  totalAmount: number;
  paidAmount: number;
  dueAmount: number;

  items: {
    productId: string;
    quantity: number;
    wholesalePrice: number;
  }[];
};



type Props = {
  vehicles: VehicleType[];
  factoryStock: StockLocationType[];
  customers: WholeCustomerType[];

  selectedSaleDate: string;
  selectedVehicleId: string;
};

export default function TruckDeliverySale({
  vehicles,
  factoryStock,
  customers,
  selectedSaleDate,
  selectedVehicleId,
}: Props) {
  console.log("fact  ------------------", factoryStock)
  // console.log("fact  ------------------",  vehicles)
  // console.log("fact  ------------------", customers)
  const [submitting, setSubmitting] = useState(false);
  const [isReplacement, setIsReplacement] = useState(false);
  const [highlightIndex, setHighlightIndex] = useState(0);
  const [showDropdown, setShowDropdown] = useState(false);
  const [activeQtyIndex, setActiveQtyIndex] = useState<number | null>(null);
const [keyboardFresh, setKeyboardFresh] = useState(false);
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!showDropdown) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setHighlightIndex((prev) =>
        prev < filteredCustomers.length - 1 ? prev + 1 : prev
      );
    }

    if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlightIndex((prev) => (prev > 0 ? prev - 1 : 0));
    }

    if (e.key === "Enter") {
      e.preventDefault();
      const selected = filteredCustomers[highlightIndex];
      if (selected) {
        form.setValue("wholeSaleCutomerId", selected.id);
        form.setValue("wholeSaleCutomerName", selected.companyName);
        setCustomerSearch(selected.companyName);
        setShowDropdown(false);
      }
    }
  };

  const [customerSearch, setCustomerSearch] = useState("");

  const getTodayDate = () => {
    return new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Kolkata",
    }).format(new Date());
  };

  const form = useForm<TruckDeliverySaleType>({
    defaultValues: {
      remarks: "",

      paymentStatus: "PAID",
      paymentMethod: "CASH",

      totalAmount: 0,
      paidAmount: 0,
      dueAmount: 0,

      items: [],
    },
  });

  const customerId = form.watch("wholeSaleCutomerId");
  const vehicleId = selectedVehicleId;

  const paymentStatus = form.watch("paymentStatus");

  const paidAmount = form.watch("paidAmount") || 0;
  const paymentMethod = form.watch("paymentMethod");


  // const totalAmount = form.watch("items").reduce(
  //   (sum, item) =>
  //     sum + (item.quantity * item.wholesalePrice),
  //   0
  // );

 


 

  useEffect(() => {
    if (isReplacement) {
      form.setValue("paidAmount", 0);
      form.setValue("dueAmount", 0);
      form.setValue("totalAmount", 0);
      form.setValue("paymentStatus", "PAID");
    }
  }, [isReplacement, form]);

  const [factoryData, setFactoryData] =
    useState<StockLocationType[]>(factoryStock);

  const [vanStock, setVanStock] =
    useState<StockLocationType[]>([]);



  const fetchVanStock = async (vanId: string) => {
    if (!vanId) {
      setVanStock([]);

      form.setValue("items", []);

      return;
    }

    const result = await getStockLocationsAll({
      locationType: "TRUCK",
      locationRef: vanId,
    });

    setVanStock(result);

    form.setValue(
      "items",
      result.map((item) => ({
        productId: item.productId,
        quantity: 0,
        wholesalePrice: item.wholesalePrice,
      }))
    );
  };


  const filteredCustomers = useMemo(() => {
    if (!customerSearch.trim()) return customers;

    return customers.filter((customer) =>
      customer.companyName
        ?.toLowerCase()
        .includes(customerSearch.toLowerCase())
    );
  }, [customerSearch, customers]);

  const selectedCustomer = useMemo(() => {
    return (
      customers.find((c) => c.id === customerId) ?? null
    );
  }, [customerId, customers]);



  // useEffect(() => {
  //   if (customerId) {
  //     localStorage.setItem(
  //       "lastCustomerId",
  //       customerId
  //     );
  //   }
  // }, [customerId]);

  useEffect(() => {
    fetchVanStock(vehicleId);
  }, [vehicleId]);

  const selectedVehicle = vehicles.find(
    (v) => v.id === vehicleId
  );

  const factoryMap = new Map(
    factoryData.map((item) => [
      item.productId,
      {
        quantity: item.quantity,
        image: item.image,
      },
    ])
  );



  const rows = vanStock.map((item) => {
    const factoryItem = factoryMap.get(item.productId);

    return {
      ...item,
      factoryQuantity: factoryItem?.quantity ?? 0,
      image: item.image || factoryItem?.image || "",
    };
  });


  const watchedItems = form.watch("items") || [];

const totalSaleQty = rows.reduce((sum, item, index) => {
  const backQty = Number(watchedItems[index]?.quantity || 0);
  return sum + Math.max(item.quantity - backQty, 0);
}, 0);

const totalBackQty = watchedItems.reduce(
  (sum, item) => sum + (Number(item.quantity) || 0),
  0
);

const totalAmount = isReplacement
  ? 0
  : rows.reduce((sum, item, index) => {
      const backQty = Number(watchedItems[index]?.quantity || 0);
      const saleQty = Math.max(item.quantity - backQty, 0);

      return sum + saleQty * item.wholesalePrice;
    }, 0);

const dueAmount = Math.max(totalAmount - paidAmount, 0);

// Save calculated values in form
useEffect(() => {
  form.setValue("totalAmount", totalAmount);
  form.setValue("dueAmount", dueAmount);
}, [totalAmount, dueAmount, form]);

useEffect(() => {
  if (paymentStatus === "PAID") {
    form.setValue("paidAmount", totalAmount);
    form.setValue("dueAmount", 0);
  }
}, [paymentStatus, totalAmount, form]);

  const onSubmit = async (data: TruckDeliverySaleType) => {
    try {
      setSubmitting(true);

    // Calculate actual sold quantity from loaded quantity - back quantity.
const saleItems = data.items
  .map((backItem, index) => {
    const loadedItem = rows[index];

    if (!loadedItem) return null;

    const backQty = Number(backItem.quantity) || 0;

    if (
      backQty < 0 ||
      backQty > loadedItem.quantity
    ) {
      throw new Error(
        `Invalid back quantity for ${loadedItem.productName}`
      );
    }

    const saleQty = loadedItem.quantity - backQty;

    return {
      productId: backItem.productId,
      quantity: saleQty,
      wholesalePrice: backItem.wholesalePrice,
    };
  })
  .filter(
    (item): item is NonNullable<typeof item> =>
      item !== null && item.quantity > 0
  );



      if (!selectedVehicle?.name) {
        toast.error('Selected vehicle not found.');
        return;
      }

      if (
        !data.wholeSaleCutomerId ||
        !data.wholeSaleCutomerName
      ) {
        toast.error(
          'Please select a wholesale customer.'
        );
        return;
      }

     if (!saleItems.length) {
  toast.error("No sale quantity available.");
  return;
}

      // if (data.paidAmount > data.totalAmount) {
      //   toast.error(
      //     'Paid amount cannot be greater than total amount.'
      //   );
      //   return;
      // }

const finalSaleItems = isReplacement
  ? saleItems.map((item) => ({
      ...item,
      wholesalePrice: 0,
    }))
  : saleItems;

      const salePayload = {
        saleDate: selectedSaleDate,

        vehicleId: selectedVehicleId,
        vehicleName: selectedVehicle.name,

        locationCode: selectedVehicle.locationCode,

        responsiblePerson:
          selectedVehicle.responsiblePersonName,

        paymentMethod: data.paymentMethod,

        wholeSaleCutomerId: data.wholeSaleCutomerId,
        wholeSaleCutomerName: data.wholeSaleCutomerName,

        totalAmount: isReplacement ? 0 : Number(data.totalAmount),
        paidAmount: isReplacement ? 0 : Number(data.paidAmount),
        dueAmount: isReplacement ? 0 : Number(data.dueAmount),

        paymentStatus: isReplacement
          ? "PAID" as const
          : data.paymentStatus,

        remarks: data.remarks,
       items: finalSaleItems,
      };

      const result = isReplacement
        ? await saveDeiveryTruckReplacement(salePayload)
        : await saveDeiveryTruckSale(salePayload);

      if (!result.success) {
        toast.error(result.message);
        return;
      }

      // your existing success logic...
      toast.success(result.message);

      await fetchVanStock(selectedVehicleId);

      // your existing form.reset(...)
    } finally {
      setSubmitting(false);
    }
  };


 // save calculated values in form
  useEffect(() => {

    form.setValue(
      "totalAmount",
      totalAmount
    );

    form.setValue(
      "dueAmount",
      dueAmount
    );

  }, [
    totalAmount,
    dueAmount
  ]);


  useEffect(() => {

    if (paymentStatus === "PAID") {

      form.setValue(
        "paidAmount",
        totalAmount
      );

      form.setValue(
        "dueAmount",
        0
      );

    }

  }, [
    paymentStatus,
    totalAmount
  ]);

  return (
    <form onSubmit={form.handleSubmit(onSubmit)}>
     <div className="min-h-screen w-full pb-5 0">


        <div className="w-full space-y-6">

          {/* ================= Vehicle Info ================= */}

          <div className="rounded-xl px-1 border border-gray-100 shadow-sm ">




            <div className="flex items-end gap-1 flex-wrap   pb-3">
              <div className="flex items-center gap-1">
                <Button
                  type="button"
                  size="sm"
                  variant={!isReplacement ? "default" : "outline"}
                  onClick={() => setIsReplacement(false)}
                  className={`h-9 px-3 text-xs ${!isReplacement
                    ? "bg-blue-600 text-white hover:bg-blue-700"
                    : "border-gray-300 text-gray-600"
                    }`}
                >
                  Sale
                </Button>

                <Button
                  type="button"
                  size="sm"
                  variant={isReplacement ? "default" : "outline"}
                  onClick={() => setIsReplacement(true)}
                  className={`h-9 px-3 text-xs ${isReplacement
                    ? "bg-orange-500 text-white hover:bg-orange-600"
                    : "border-gray-300 text-gray-600"
                    }`}
                >
                  Replace
                </Button>
              </div>
              {/* Sale Date */}



              {/* Driver */}


              {/* Customer */}
              <div className="relative w-35">
                <label className="text-xs text-gray-500">Customer</label>
                {/* INPUT */}
                <div className="relative">
                  <Search
                    size={12}
                    className="absolute right-1 top-2.5 text-gray-400"
                  />

                  <input
                    type="text"
                    value={customerSearch}
                    onChange={(e) => {
                      setCustomerSearch(e.target.value);
                      setShowDropdown(true);
                      setHighlightIndex(0);
                    }}
                    onFocus={() => setShowDropdown(true)}
                    onKeyDown={handleKeyDown}
                    placeholder="Search"
                    className="h-9 w-full border border-gray-300 rounded px-2 pr-1 text-sm"
                  />
                </div>

                {/* DROPDOWN */}
                {showDropdown && (
                  <div className="absolute top-full mt-1 w-full max-h-44 overflow-y-auto border bg-white shadow-sm z-50 rounded">

                    {filteredCustomers.length > 0 ? (
                      filteredCustomers.map((customer, index) => (
                        <button
                          key={customer.id}
                          type="button"
                          onClick={() => {
                            form.setValue("wholeSaleCutomerId", customer.id);
                            form.setValue("wholeSaleCutomerName", customer.companyName);
                            setCustomerSearch(customer.companyName);
                            setShowDropdown(false);
                          }}
                          className={`w-full text-left px-2 py-2 text-sm ${index === highlightIndex
                            ? "bg-blue-100"
                            : "hover:bg-gray-100"
                            }`}
                        >
                          <div className="font-medium truncate">
                            {customer.companyName}
                          </div>
                        </button>
                      ))
                    ) : (
                      <div className="p-2 text-xs text-gray-400 text-center">
                        No customer
                      </div>
                    )}

                  </div>
                )}
              </div>

              {/* Total */}
              <div className="flex flex-col">
                <label className="text-xs text-gray-500">Total</label>

                <Input
                  value={totalAmount.toFixed(2)}
                  readOnly
                  className="h-9 w-20 text-sm bg-gray-100"
                />
              </div>

              {/* Payment Status */}
              <div className="flex flex-col">
                <label className="text-xs text-gray-500">Payment</label>

                <select
                  {...form.register("paymentStatus")}
                  className="h-9 w-25 border border-gray-300 rounded text-sm px-2"
                >
                  <option value="PAID">Paid</option>
                  <option value="PARTIAL">Partial</option>
                </select>
              </div>


              {/* Payment Method */}
              <div className="flex flex-col">
                <label className="text-xs text-gray-500">
                  Pay Method
                </label>

                <Controller
                  control={form.control}
                  name="paymentMethod"
                  render={({ field }) => (
                    <Select
                      value={field.value}
                      onValueChange={field.onChange}
                    >
                      <SelectTrigger className="h-9 w-20 text-sm">
                        <SelectValue placeholder="Select" />
                      </SelectTrigger>

                      <SelectContent className="bg-white">
                        <SelectItem value="CASH">Cash</SelectItem>
                        <SelectItem value="CARD">Card</SelectItem>
                        <SelectItem value="UPI">UPI</SelectItem>
                        <SelectItem value="WALLET">Wallet</SelectItem>
                        <SelectItem value="CHEQUE">Cheque</SelectItem>
                        <SelectItem value="CREDIT">Credit</SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                />
              </div>

              {/* Paid Amount */}
              <div className="flex flex-col">
                <label className="text-xs text-gray-500">Paid</label>

                <Input
                  type="number"
                  step="0.01"
                  disabled={paymentStatus === "PAID"}
                  {...form.register("paidAmount", {
                    valueAsNumber: true,
                  })}
                  className="h-9 w-20 text-sm"
                />
              </div>

              {/* Due */}
              <div className="flex flex-col">
                <label className="text-xs text-gray-500">Due</label>

                <Input
                  value={dueAmount.toFixed(2)}
                  readOnly
                  className="h-9 w-20 text-sm bg-gray-100"
                />
              </div>


              <Button
                type='submit'
                size='lg'
                className='bg-red-600 hover:bg-red-700 w-[100px] text-slate-100'
                disabled={submitting}
              >
                {submitting ? (
                  <>
                    <Loader2 className='mr-2 h-5 w-5 animate-spin' />
                    Processing...
                  </>
                ) : (
                  <>
                    <Truck className='mr-2 h-5 w-5' />
                    Save
                  </>
                )}
              </Button>
            </div>


          </div>

          {/* ================= Products ================= */}

          <div className="rounded-xl border border-gray-100 shadow-sm bg-white flex-1 min-h-0 overflow-y-auto">


            <div className="">

              <div className="rounded-xl overflow-hidden  ">

                <table className="w-full">

                  <thead className="bg-zinc-200">
                    <tr>
                      <th className="text-left px-1 py-1">
                        Product
                      </th>
                      <th className="text-left pr-1 py-1">
                        Image
                      </th>
                      <th className="text-center pr-1 py-1">
                        Price
                      </th>
                      <th className="text-center pr-1 py-1">
                        Stock
                      </th>



                    <th className="text-center pr-1 py-1">
  Back Qty
</th>
                      {/* <th className="text-center pr-1 py-1">
                        Remaining
                      </th> */}
                    </tr>
                  </thead>

                  <tbody>

           {rows.map((item, index) => {
  const backQty =
    Number(form.watch(`items.${index}.quantity`)) || 0;

  const saleQty = Math.max(item.quantity - backQty, 0);

  return (
    <tr
      key={item.productId}
      className={`
        ${backQty > 0
          ? "bg-green-50"
          : index % 2 === 0
            ? "bg-zinc-50"
            : "bg-zinc-100"
        }
        hover:bg-blue-50
      `}
    >
      <td className="p-1 py-1 font-medium">
        <div>{item.productName}</div>
        <div>{item.nameL1}</div>
      </td>

      <td className="pr-1">
        <div className="flex items-center gap-1">
          {item.image ? (
            <Image
              src={item.image}
              width={50}
              height={50}
              alt={item.productName}
              className="h-14 w-14 object-cover rounded-md shadow-sm"
            />
          ) : (
            <div className="h-12 w-12 rounded-md bg-gray-100 flex items-center justify-center text-xs text-gray-400">
              No Image
            </div>
          )}
        </div>
      </td>

      <td className="text-center pr-1 py-1 font-medium">
        {item.wholesalePrice}
      </td>

      {/* Loaded quantity */}
      <td className="text-center font-semibold">
        {item.quantity}
      </td>

      {/* Back quantity */}
      <td className="p-2">
        <Input
          type="text"
          inputMode="none"
          readOnly
          value={backQty}
         onClick={() => {
  setActiveQtyIndex(index);
  setKeyboardFresh(true);
}}
          className="h-11 text-center text-lg font-bold cursor-pointer bg-white"
        />
      </td>
    </tr>
  );
})}

                    {rows.length === 0 && (
                      <tr>
                        <td
                          colSpan={4}
                          className="py-10 text-center text-gray-500"
                        >
                          No products found in vehicle.
                        </td>
                      </tr>
                    )}

                  </tbody>

                </table>

              </div>

            </div>

          </div>



          {/* ================= Summary ================= */}

          <Card className="shrink-0 rounded-xl border border-gray-100 shadow-sm bg-white">
            <CardContent className="p-2">

              <div className="flex justify-between items-center">

                <div className="space-y-1">

                  {/* <p>
                    Products in Vehicle :
                    <strong> {rows.length}</strong>
                  </p> */}

                  <p>
                    Total Vehicle Qty :
                    <strong>
                      {" "}
                      {rows.reduce(
                        (sum, item) =>
                          sum + item.quantity,
                        0
                      )}
                    </strong>
                  </p>

                </div>



              </div>

            </CardContent>

          </Card>

        </div>
      </div>
    
    
{/* ================= FIXED BOTTOM NUMERIC KEYBOARD ================= */}

<div className="fixed bottom-0 left-0 right-0 z-[99999] w-full border-t border-gray-300 bg-white p-2 pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_12px_rgba(0,0,0,0.12)]">

  {/* Keyboard status */}
  <div className="mb-2 flex items-center justify-between px-1">
    <span className="text-sm font-semibold text-gray-700">
      {activeQtyIndex !== null
        ? `Entering Back Qty: ${rows[activeQtyIndex]?.productName || ""}`
        : "Select a Back Qty field"}
    </span>

    {activeQtyIndex !== null && (
      <button
        type="button"
        onClick={() => {
          setActiveQtyIndex(null);
          setKeyboardFresh(false);
        }}
        className="text-sm font-semibold text-red-600"
      >
        Done
      </button>
    )}
  </div>

  <div className="grid grid-cols-6 gap-1.5 max-w-3xl mx-auto">

    {[1, 2, 3, 4, 5, 6, 7, 8, 9, 0, "←", "Close"].map((key) => (
      <button
        key={key}
        type="button"
        disabled={activeQtyIndex === null}
        onClick={() => {
          if (activeQtyIndex === null) return;

          // Close keyboard selection
          if (key === "Close") {
            setActiveQtyIndex(null);
            setKeyboardFresh(false);
            return;
          }

          const field =
            `items.${activeQtyIndex}.quantity` as const;

          const current = String(
            form.getValues(field) || 0
          );

          const maxQty =
            rows[activeQtyIndex]?.quantity ?? 0;

          // Clear last digit
          if (key === "←") {
            const newValue = keyboardFresh
              ? 0
              : current.length > 1
                ? Number(current.slice(0, -1))
                : 0;

            form.setValue(
              field,
              Math.min(newValue, maxQty),
              {
                shouldDirty: true,
                shouldValidate: true,
              }
            );

            setKeyboardFresh(false);
            return;
          }

          // First digit replaces existing quantity.
          // Following digits are appended.
          const value = Number(
            keyboardFresh
              ? String(key)
              : `${current === "0" ? "" : current}${key}`
          );

          form.setValue(
            field,
            Math.min(value, maxQty),
            {
              shouldDirty: true,
              shouldValidate: true,
            }
          );

          setKeyboardFresh(false);
        }}
        className={`h-12 rounded-md border border-gray-300 text-lg font-bold text-gray-900 disabled:cursor-not-allowed disabled:opacity-40 ${
          key === "Close"
            ? "bg-red-100 hover:bg-red-200"
            : key === "←"
              ? "bg-orange-100 hover:bg-orange-200"
              : "bg-gray-100 hover:bg-gray-200"
        }`}
      >
        {key === "Close" ? "✕" : key === "←" ? "⌫" : key}
      </button>
    ))}

  </div>
</div>



    </form>
  );
} 
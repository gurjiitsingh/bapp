
"use client";

import React, {
  useEffect,
  useMemo,
  useState,
} from "react";

import { useForm } from "react-hook-form";

import { Search, Package2 } from "lucide-react";

import { Button } from "@/components/ui/button";

import { InventoryItemType, InventoryUnit } from "@/lib/types/InventoryItemType";


import { displayStock } from "@/utils/inventory/displayStock";
import { ProductType } from "@/lib/types/productType";
 
import { ProductStock } from "@/lib/types/productStockType";
import toast from "react-hot-toast";
import { adjustFinishedItemStock } from "@/app/(universal)/action/stock-finished/AdjustFinshedItemStock";

type Props = {
  products: ProductStock[];
};

type FormType = {
  id: string;

  type:
    | "PURCHASE"
    | "OPENING_STOCK"
    | "ADJUSTMENT"
    | "UPDATE" 
    | "WASTAGE"
    | "PURCHASE_RETURN"
    | "CUSTOMER_RETURN";

  direction: "IN" | "OUT";
averageCost: number;
  quantity: number;

  transactionUnit: InventoryUnit;

  note: string;
};
export default function StockAdjustmentForm({
  products,
}: Props) {
  const [isSubmitting, setIsSubmitting] =
    useState(false);



  const [search, setSearch] =
    useState("");
  const [selectedProduct, setSelectedProduct] =
    useState<ProductStock | null>(null);

  const [showDropdown, setShowDropdown] =
    useState(false);



  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
  } = useForm<FormType>({
    defaultValues: {
  type: "OPENING_STOCK",
  direction: "IN",
  quantity: 0,
  transactionUnit: "kg",
  averageCost: 0,
  

  note: "",
},
  });

  const type = watch(
    "type"
  );
const averageCost = watch("averageCost");
   



  // =====================================================
  // AUTO SET STOCK DIRECTION
  // =====================================================



  useEffect(() => {
  switch (type) {
    case "OPENING_STOCK":
      setValue("direction", "IN");
      break;

    case "CUSTOMER_RETURN":
      setValue("direction", "IN");
      break;

    case "PURCHASE_RETURN":
      setValue("direction", "OUT");
      break;

    case "WASTAGE":
      setValue("direction", "OUT");
      break;

    case "ADJUSTMENT":
    case "UPDATE":
      // User selects direction
      break;

    default:
      break;
  }
}, [type, setValue]);


useEffect(() => {
  if (type === "UPDATE" && selectedProduct) {
    setValue(
      "averageCost",
      Number(selectedProduct.avgCost ?? 0)
    );
  }
}, [type, selectedProduct, setValue]);

  // =====================================================
  // FILTER INVENTORY
  // =====================================================

  const filteredInventory =
    useMemo(() => {
      if (!search.trim()) return [];

      return products
        .filter((item) =>
          item.name
            ?.toLowerCase()
            .includes(
              search
                .trim()
                .toLowerCase()
            )
        )
        .slice(0, 20);
    }, [search, products]);

  // =====================================================
  // SUBMIT
  // =====================================================

async function onSubmit(data: FormType) {



  if (isSubmitting) return;
  if (!selectedProduct) {
    toast.error("Please select a product.");
    return;
  }

  const quantity = Number(data.quantity);

  if (quantity < 0) {
    toast.error("Quantity cannot be negative.");
    return;
  }

  if (
    data.type !== "UPDATE" &&
    quantity === 0
  ) {
    toast.error(
      "Quantity must be greater than zero."
    );
    return;
  }

  setIsSubmitting(true);

  try {
    // const mode =
    //   data.type === "UPDATE"
    //     ? "SET"
    //     : data.direction === "IN"
    //     ? "INCREASE"
    //     : "DECREASE";

    const mode =
  data.type === "UPDATE" ||
  data.type === "OPENING_STOCK"
    ? "SET"
    : data.direction === "IN"
    ? "INCREASE"
    : "DECREASE";

console.log("Form Data:", data);
console.log("averageCost:", data.averageCost);

        //FUNCIONT CALL######################
    const result =
      await adjustFinishedItemStock({
        id: data.id,

        mode,

        quantity,

        sellingPrice:
          selectedProduct.sellingPrice,

        wholesalePrice:
          selectedProduct.wholesalePrice,

        costPrice:
          selectedProduct.costPrice,

        avgCost: data.averageCost,
      });

    if (!result.success) {
      toast.error(
        result.message ||
          "Failed to update stock."
      );
      return;
    }

    let updatedStock =
      selectedProduct.currentStock;

    switch (mode) {
      case "SET":
        updatedStock = quantity;
        break;

      case "INCREASE":
        updatedStock += quantity;
        break;

      case "DECREASE":
        updatedStock -= quantity;
        break;
    }

setSelectedProduct({
  ...selectedProduct,
  currentStock: updatedStock,
  avgCost: data.averageCost,
});

// Clear quantity after successful save
setValue("quantity", undefined as unknown as number);

    toast.success(
      "Stock updated successfully."
    );
  } catch (error) {
    console.error(error);

    toast.error(
      "Something went wrong. Please try again."
    );
  } finally {
    setIsSubmitting(false);
  }
}
  return (
    <div className="min-h-screen bg-[#f6f8fb] p-4 md:p-6">
      <div className="max-w-3xl">

        {/* ===================================================== */}
        {/* HEADER */}
        {/* ===================================================== */}

        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-800">
            Stock Adjustment
          </h1>

          <p className="text-sm text-gray-500 mt-1">
            Manually add or remove finished product stock.
          </p>
        </div>

        {/* ===================================================== */}
        {/* FORM */}
        {/* ===================================================== */}

        <form
          onSubmit={handleSubmit(
            onSubmit
          )}
          className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6 flex flex-col gap-5"
        >

          {/* ===================================================== */}
          {/* INVENTORY SEARCH */}
          {/* ===================================================== */}

          <div className="flex flex-col gap-2">
            <label className="label-style-4">
              Inventory Item
            </label>

            <div className="relative">

              {!search.trim() && (
                <Search
                  size={18}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400"
                />
              )}

              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(
                    e.target.value
                  );

                  setShowDropdown(
                    true
                  );
                }}
                placeholder="Search inventory item..."
                className={`input-style-4 pr-4 ${!search.trim()
                  ? "pl-12"
                  : "pl-4"
                  }`}
              />

              {/* DROPDOWN */}

              {showDropdown &&
                filteredInventory.length >
                0 && (
                  <div className="absolute z-50 mt-2 w-full max-h-80 overflow-y-auto rounded-2xl border border-gray-200 bg-white shadow-xl">

                    {filteredInventory.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                  onClick={() => {
  setSelectedProduct(item);

  setValue("id", item.id);
  setValue("averageCost", item.avgCost ?? 0);
setValue("quantity", undefined as unknown as number);

  setSearch(item.name);
  setShowDropdown(false);
}}
                        className="w-full text-left px-4 py-3 hover:bg-blue-50 border-b border-gray-100 last:border-0"
                      >
                        <div className="font-medium text-gray-800">
                          {item.name}
                        </div>

                        <div className="text-xs text-gray-400">
                          Current:{" "}
                          {item.currentStock}{" "}

                        </div>
                      </button>
                    ))}
                  </div>
                )}
            </div>

            <input
              type="hidden"
              {...register(
                "id"
              )}
            />
          </div>

          {/* ===================================================== */}
          {/* CURRENT STOCK */}
          {/* ===================================================== */}

      {selectedProduct && (
  <div className="rounded-2xl border border-blue-100 bg-blue-50 p-4 flex items-center justify-between">

    <div className="flex items-center gap-3">
      <div className="h-12 w-12 rounded-xl bg-blue-100 flex items-center justify-center">
        <Package2 className="text-blue-600" size={22} />
      </div>

      <div>
        <h3 className="font-semibold text-gray-800">
          {selectedProduct.name}
        </h3>

        <p className="text-sm text-gray-500">
          Current Stock
        </p>
      </div>
    </div>

    <div className="text-2xl font-bold text-blue-700">
      {selectedProduct.currentStock ?? 0}
    </div>

  </div>
)}

          {/* ===================================================== */}
          {/* TYPE */}
          {/* ===================================================== */}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

            {/* Transaction Type */}
            <div className="flex flex-col gap-2">
              <label className="label-style-4">
                Transaction Type
              </label>

         <select
  {...register("type")}
  className="input-style-4"
>
  <option value="OPENING_STOCK">
    Opening Stock
  </option>

  <option value="ADJUSTMENT">
    Stock Adjustment
  </option>

 

  <option value="CUSTOMER_RETURN">
    Customer Return
  </option>

  <option value="PURCHASE_RETURN">
    Purchase Return
  </option>

  <option value="WASTAGE">
    Wastage
  </option>
   <option className="text-red-600"  value="UPDATE">
     Update (Testing) 
  </option>
</select>
            </div>

            {/* Direction (Only for Adjustment) */}
          {type === "ADJUSTMENT" && (
              <div className="flex flex-col gap-2">
                <label className="label-style-4">
                  Adjustment Direction
                </label>

                <select
                  {...register("direction")}
                  className="input-style-4"
                >
                  <option value="IN">
                    Increase Stock
                  </option>

                  <option value="OUT">
                    Decrease Stock
                  </option>
                </select>
              </div>
            )}

          </div>

          {/* ===================================================== */}
          {/* QUANTITY */}
          {/* ===================================================== */}


        <div
  className={`grid gap-4 ${
    type === "UPDATE"
      ? "grid-cols-1 md:grid-cols-2"
      : "grid-cols-1 md:grid-cols-2"
  }`}
>

            {/* Quantity */}

            <div className="flex flex-col gap-2">
              <label className="label-style-4">
                Quantity
              </label>

              <input
                type="number"
                step="0.001"
                {...register("quantity")}
                className="input-style-4"
                placeholder="0"
                onFocus={(e) => {
                  if (e.target.value === "0") {
                    e.target.value = "";
                  }
                }}
               
              />
            </div>

            {/* Unit */}

         {type !== "UPDATE" && (   <div className="flex flex-col gap-2">
              <label className="label-style-4">
                Unit
              </label>

              <select
                {...register("transactionUnit")}
                className="input-style-4"
              >
                <option value="pcs">Piece (pcs)</option>
                <option value="box">Box</option>
                <option value="pack">Pack</option>
                <option value="bottle">Bottle</option>
                <option value="dozen">Dozen</option>

                <option value="kg">Kilogram (kg)</option>
                <option value="gm">Gram (gm)</option>
                <option value="ltr">Liter (ltr)</option>
                <option value="ml">Milliliter (ml)</option>
              </select>
            </div>)}
 

{(type === "OPENING_STOCK" || type === "UPDATE") && (
  <div className="flex flex-col gap-2">
    <label className="label-style-4">
      {type === "OPENING_STOCK"
        ? "Opening Cost Price"
        : "Average Cost"}
    </label>

    <input
      type="number"
      step="0.0001"
      {...register("averageCost", {
        valueAsNumber: true,
      })}
      className="input-style-4"
      placeholder={
        type === "OPENING_STOCK"
          ? "Enter opening cost price"
          : "Enter average cost"
      }
      onFocus={(e) => {
        if (e.target.value === "0") {
          e.target.value = "";
        }
      }}
    />
  </div>
)}





          </div>

          {/* ===================================================== */}
          {/* NOTE */}
          {/* ===================================================== */}

          <div className="flex flex-col gap-2">
            <label className="label-style-4">
              Note
            </label>

            <textarea
              {...register("note")}
              rows={4}
              placeholder="Optional note..."
              className="input-style-4 resize-none"
            />
          </div>

          {/* ===================================================== */}
          {/* SAVE */}
          {/* ===================================================== */}

          <Button
            type="submit"
            disabled={
              isSubmitting
            }
            className="btn-save-4 h-11"
          >
            {isSubmitting
              ? "Saving..."
              : "Save Stock Adjustment"}
          </Button>
        </form>
      </div >
    </div >
  );
}

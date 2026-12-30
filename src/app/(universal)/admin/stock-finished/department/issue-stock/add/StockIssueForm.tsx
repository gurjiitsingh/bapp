"use client";

import { useState } from "react";

import {
  Plus,
  Trash2,
  Package,
  Calculator,
  X,
} from "lucide-react";
import { InventoryItemType } from "@/lib/types/InventoryItemType";
import toast from "react-hot-toast";
import Link from "next/link";
import { issueStockToDepartment } from "@/app/(universal)/action/production/departments/issueStockToDepartment";

type Props = {
  departments: { id: string; name: string; employeeCount: number }[];
  inventoryItems: InventoryItemType[];
};

export default function StockIssueForm({
  departments,
  inventoryItems,
}: Props) {

  console.log("inventoryItems---------------------------------", inventoryItems)

  const [departmentId, setDepartmentId] = useState("");
  const [items, setItems] = useState<any[]>([]);
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(false);
  const [calculatorIndex, setCalculatorIndex] = useState<number | null>(null);
const [calculatorQty, setCalculatorQty] = useState("");
const [calculatorUnit, setCalculatorUnit] = useState("");

  const selectedIds = items
    .map((i) => i.inventoryItemId)
    .filter(Boolean);

  const addItem = () => {
    setItems([
      ...items,
      {
        inventoryItemId: "",
        inventoryItemName: "",

        quantity: 0,

        purchaseUnit: "",
        consumptionUnit: "",

        purchaseUnitCost: 0,



        conversionFactor: 1,

        averageCost: 0,     // ✅ ADD THIS
        costPerUnit: 0,     // (derived)

        purchaseMappings: [],
      },
    ]);
  };
  const updateItem = (index: number, field: string, value: any) => {
    const updated = [...items];
    updated[index][field] = value;

    // ✅ When item selected
if (field === "inventoryItemId") {
  const selected = inventoryItems.find((i) => i.id === value);

  if (selected) {
    updated[index].inventoryItemName = selected.name;

    updated[index].purchaseUnitCost =
      selected.purchaseUnitCost || 0;

    updated[index].averageCost =
      selected.averageCost || 0;

    updated[index].purchaseUnit = selected.purchaseUnit;

    updated[index].consumptionUnit = selected.consumptionUnit;

    updated[index].conversionFactor = selected.conversionFactor || 1;

    updated[index].purchaseMappings =
      selected.purchaseMappings || [];

    // Reset quantity when changing item
    updated[index].quantity = 0;
    updated[index].purchaseQuantity = 0;
  }
}

    // ✅ When unit changes (👉 ADD/KEEP THIS BLOCK HERE)
    // if (field === "purchaseUnit") {
    //   const mapping = updated[index].purchaseMappings.find(
    //     (m: any) => m.purchaseUnit === value
    //   );

    //   if (mapping) {
    //     updated[index].consumptionUnit =
    //       mapping.consumptionUnit;

    //     // ✅ THIS IS YOUR LINE — PUT HERE
    //     updated[index].conversionFactor = mapping.factor;
    //   }
    // }

    setItems(updated);
  };


  const removeItem = (index: number) => {
    setItems(items.filter((_, i) => i !== index));
  };

  const handleSubmit = async () => {
    if (!departmentId) {
      toast.error("Select a department");
      return;
    }

    if (!items.length) {
      toast.error("Add at least one item");
      return;
    }

    setLoading(true);

    try {
      const dept = departments.find((d) => d.id === departmentId);

      const res = await issueStockToDepartment({
        departmentId,
        departmentName: dept?.name || "",
        employeeCount: dept?.employeeCount || 0,
        items,
        note,
      });

      if (!res.success) {
        toast.error(res.message);
        return;
      }

      toast.success("Stock issued successfully.");
      setItems([]);
      setNote("");
      setDepartmentId("");
    } catch (err) {
      console.error(err);
      toast.error("An error occurred while creating the batch");
    } finally {
      setLoading(false);
    }
  };

  //console.log("item from db---------------------------",items)

const openCalculator = (index: number) => {
  const item = items[index];

  const alternativeUnit = item.purchaseMappings?.find(
    (m: any) => m.purchaseUnit !== item.purchaseUnit
  );

  setCalculatorIndex(index);
  setCalculatorUnit(
    alternativeUnit?.purchaseUnit || item.purchaseUnit
  );
  setCalculatorQty("");
};

const applyCalculator = () => {
  if (calculatorIndex === null) return;

  const item = items[calculatorIndex];

  const enteredQty = Number(calculatorQty);

  if (!Number.isFinite(enteredQty) || enteredQty <= 0) {
    toast.error("Enter a valid quantity");
    return;
  }

  // Original purchase unit mapping
  const originalMapping = item.purchaseMappings?.find(
    (m: any) => m.purchaseUnit === item.purchaseUnit
  );

  // User-selected unit mapping
  const selectedMapping = item.purchaseMappings?.find(
    (m: any) => m.purchaseUnit === calculatorUnit
  );

  if (
    !originalMapping ||
    !selectedMapping ||
    !originalMapping.factor ||
    !selectedMapping.factor
  ) {
    toast.error("Unit conversion mapping not found");
    return;
  }

  // Convert selected unit into original purchase unit
  const convertedQty =
    (enteredQty * selectedMapping.factor) /
    originalMapping.factor;

  const updated = [...items];

  updated[calculatorIndex] = {
    ...updated[calculatorIndex],

    // Actual quantity in original purchase unit
    quantity: convertedQty,
    purchaseQuantity: convertedQty,

    purchaseUnit: item.purchaseUnit,
  };

  setItems(updated);

  setCalculatorIndex(null);
  setCalculatorQty("");
};

  return (
    <>
    <div className="p-6 max-w-5xl   space-y-6 bg-gray-50 min-h-screen">

      {/* HEADER */}


      <div className="mb-5 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">
            Stock Issue
          </h1>

          <p className="text-sm text-gray-500">
            Transfer stock from the main store to a department.
          </p>
        </div>
        <div className="flex gap-4">
          <Link
            href="/admin/stock-finished/department/return-stock/add"
            className="inline-flex items-center justify-center rounded-xl bg-slate-400 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-[#00796b]"
          >
            Return Stock to main store
          </Link>
          <Link
            href="/admin/stock-finished/department"
            className="inline-flex items-center justify-center rounded-xl bg-amber-500 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-[#00796b]"
          >
            All Departments
          </Link>
          <Link
            href="/admin/stock-finished/department/transactions"
            className="inline-flex items-center justify-center rounded-xl bg-[#00897b]  px-4 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-[#00796b]"
          >
            Transactions
          </Link>
          <Link
            href="/admin/stock-finished/department/add"
            className="inline-flex items-center justify-center rounded-xl bg-amber-500 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-[#00796b]"
          >
            + Add Department
          </Link>
        </div>
      </div>


      {/* CARD */}
      <div className="bg-white border border-gray-200 rounded-xl p-5 space-y-5 shadow-sm">

        {/* Department */}
        <div>
          <label className="text-sm text-gray-600">Destination Department</label>
          <select
            value={departmentId}
            onChange={(e) => setDepartmentId(e.target.value)}
            className="mt-1 w-full border border-gray-300 rounded-lg px-3 py-2 bg-white focus:ring-2 focus:ring-blue-500 outline-none"
          >
            <option value="">Select Department</option>
            {departments.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>
        </div>

        {/* ITEMS */}
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <h2 className="font-medium text-gray-700">Items to Issue</h2>

            <button
              onClick={addItem}
              className="flex items-center gap-1 text-sm bg-blue-600 text-white px-3 py-1.5 rounded-lg hover:bg-blue-700 transition"
            >
              <Plus size={16} /> Add Item
            </button>
          </div>

          <div className="border border-gray-200 rounded-lg overflow-hidden bg-white">
            {/* HEADER */}
            <div className="grid grid-cols-5 bg-gray-100 text-sm font-medium px-3 py-2 text-gray-600">
              <div>Item</div>
              <div>Qty</div>
              <div>Unit</div>
              <div>Cost</div>
              <div></div>
            </div>

            {/* ROWS */}
            {items.map((item, index) => (
              <div
                key={index}
                className="grid grid-cols-5 gap-2 px-3 py-2 border-t items-center"
              >
                <select
                  value={item.inventoryItemId}
                  className="border border-gray-300 rounded-md px-2 py-1 bg-white"
                  onChange={(e) =>
                    updateItem(index, "inventoryItemId", e.target.value)
                  }
                >
                  <option value="">Select</option>

                  {inventoryItems.map((i) => {
                    const alreadySelected =
                      selectedIds.includes(i.id) &&
                      item.inventoryItemId !== i.id; // allow current row

                    return (
                      <option
                        key={i.id}
                        value={i.id}
                        disabled={alreadySelected}
                      >
                        {i.name}
                      </option>
                    );
                  })}
                </select>

           

                {/* <select
                  value={item.purchaseUnit}
                  onChange={(e) =>
                    updateItem(index, "purchaseUnit", e.target.value)
                  }
                  className="border border-gray-300 rounded-md px-2 py-1 bg-white"
                >
                  <option value="">Select Unit</option>

                  {item.purchaseMappings?.map((m: any, i: number) => (
                    <option key={i} value={m.purchaseUnit}>
                      {m.purchaseUnit}
                    </option>
                  ))}
                </select> */}

                {/* <select
  value={item.purchaseUnit}
  onChange={(e) =>
    updateItem(index, "purchaseUnit", e.target.value)
  }
  className="border border-gray-300 rounded-md px-2 py-1 bg-white"
>
  <option value={item.purchaseUnit}>
    {item.purchaseUnit}
  </option>
</select> */}
                {/* <input
                  type="text"
                  value={item.purchaseUnit}
                  readOnly
                  className="border border-gray-300 rounded-md px-2 py-1 bg-gray-100"
                /> */}


{/* QTY + CALCULATOR */}

<div className="flex items-center gap-1">

  <input
    type="number"
    min="0"
    step="any"
    placeholder="0"
    value={item.quantity || ""}
    className="w-full min-w-0 border border-gray-300 rounded-md px-2 py-1"
    onChange={(e) => {
      const qty = Number(e.target.value);

      const updated = [...items];

      updated[index] = {
        ...updated[index],
        quantity: qty,
      };

      setItems(updated);
    }}
  />

  <button
    type="button"
    title="Quantity calculator"
    onClick={() => openCalculator(index)}
    className="shrink-0 p-2 rounded-md bg-blue-50 text-blue-600 hover:bg-blue-100"
  >
    <Calculator size={18} />
  </button>

</div>

{/* ORIGINAL PURCHASE UNIT - NEVER CHANGE */}

<input
  type="text"
  value={item.purchaseUnit}
  readOnly
  className="border border-gray-300 rounded-md px-2 py-1 bg-gray-100"
/>

{/* PURCHASE UNIT */}

{/* <input
  type="text"
  value={item.purchaseUnit}
  readOnly
  className="border border-gray-300 rounded-md px-2 py-1 bg-gray-100"
/> */}


                {/* <div className="text-xs text-gray-500">
  {item.consumptionUnit}
</div> */}

                {/* <input
                  value={item.costPerUnit}
                  readOnly
                  className="border border-gray-200 rounded-md px-2 py-1 bg-gray-100"
                /> */}

                <button
                  onClick={() => removeItem(index)}
                  className="text-red-500 hover:text-red-700"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            ))}

            {!items.length && (
              <div className="text-center text-sm text-gray-400 py-4">
                No items added
              </div>
            )}
          </div>
        </div>

        {/* NOTE */}
        <div>
          <label className="text-sm text-gray-600">Note</label>
          <textarea
            placeholder="Optional note..."
            value={note}
            onChange={(e) => setNote(e.target.value)}
            className="mt-1 w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
          />
        </div>

        {/* SUBMIT */}
        <button
          onClick={handleSubmit}
          disabled={loading}
          className="w-full bg-red-600 text-white py-2.5 rounded-lg hover:bg-red-700 transition font-medium"
        >
          {loading ? "Issue Stock..." : "Issue Stock"}
        </button>
      </div>
    </div>

{calculatorIndex !== null && (() => {
  const item = items[calculatorIndex];

  const originalMapping = item.purchaseMappings?.find(
    (m: any) => m.purchaseUnit === item.purchaseUnit
  );

  const selectedMapping = item.purchaseMappings?.find(
    (m: any) => m.purchaseUnit === calculatorUnit
  );

  const originalFactor = originalMapping?.factor || 1;
  const selectedFactor = selectedMapping?.factor || 1;

  const converted =
    (Number(calculatorQty) || 0) *
    selectedFactor /
    originalFactor;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">

      <div className="bg-white w-full max-w-sm rounded-2xl shadow-xl p-5 space-y-4">

        <div className="flex justify-between items-center">
          <h2 className="text-lg font-semibold text-gray-800">
            Quantity Calculator
          </h2>

          <button
            type="button"
            onClick={() => setCalculatorIndex(null)}
            className="text-gray-500 hover:text-red-500"
          >
            <X size={20} />
          </button>
        </div>

        <div className="bg-gray-50 rounded-xl p-3">
          <p className="text-sm text-gray-500">
            {item.inventoryItemName}
          </p>

          <p className="font-semibold mt-1">
            Original unit: {item.purchaseUnit}
          </p>
        </div>

   {/* SELECT UNIT */}

{/* SELECT UNIT - RADIO BOXES */}

<div>
  <label className="text-sm font-medium text-gray-600">
    Select transaction unit
  </label>

  <div className="mt-2 grid grid-cols-2 sm:grid-cols-3 gap-2">
    {item.purchaseMappings?.map((mapping: any, index: number) => {
      const isSelected = calculatorUnit === mapping.purchaseUnit;

      return (
        <button
          key={index}
          type="button"
          onClick={() => setCalculatorUnit(mapping.purchaseUnit)}
          className={`rounded-xl border-2 px-3 py-3 text-sm font-semibold transition
            ${
              isSelected
                ? "border-blue-600 bg-blue-50 text-blue-700 shadow-sm"
                : "border-gray-200 bg-white text-gray-600 hover:border-blue-300 hover:bg-gray-50"
            }`}
        >
          <span className="flex items-center justify-center gap-2">
            <span
              className={`flex h-4 w-4 items-center justify-center rounded-full border-2
                ${isSelected ? "border-blue-600" : "border-gray-400"}`}
            >
              {isSelected && (
                <span className="h-2 w-2 rounded-full bg-blue-600" />
              )}
            </span>

            {mapping.purchaseUnit}
          </span>
        </button>
      );
    })}
  </div>
</div>

        {/* ENTER QUANTITY */}

        <div>
          <label className="text-sm font-medium text-gray-600">
            Enter quantity ({calculatorUnit})
          </label>

          <input
            autoFocus
            type="number"
            min="0"
            step="any"
            value={calculatorQty}
            onChange={(e) => setCalculatorQty(e.target.value)}
            placeholder="Enter quantity"
            className="mt-1 w-full border border-gray-300 rounded-lg px-3 py-3 text-lg font-semibold outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* CONVERTED RESULT */}

        <div className="bg-green-50 rounded-xl p-4">

          <p className="text-sm text-green-700">
            Actual issue quantity
          </p>

          <p className="text-2xl font-bold text-green-800 mt-1">
            {converted.toLocaleString("en-IN", {
              maximumFractionDigits: 6,
            })}{" "}
            {item.purchaseUnit}
          </p>

        </div>

        <button
          type="button"
          onClick={applyCalculator}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white rounded-lg py-3 font-semibold"
        >
          Apply Quantity
        </button>

      </div>
    </div>
  );
})()}
</>
  );
}
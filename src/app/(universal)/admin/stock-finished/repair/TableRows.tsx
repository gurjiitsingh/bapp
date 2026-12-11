
"use client";


import React, { useEffect, useState } from "react";

import {
  TableCell,
  TableRow,
} from "@/components/ui/table";

import { Button } from "@/components/ui/button";

import Link from "next/link";

import {
  CiEdit,
} from "react-icons/ci";

import {
  MdDeleteForever,
} from "react-icons/md";

import {
  AlertTriangle,
  CheckCircle2,
  Package2,
} from "lucide-react";

import { deleteInventoryItem } from "@/app/(universal)/action/stock-finished/dbOperation";

import { formatCurrencyNumber } from "@/utils/formatCurrency";

import { UseSiteContext } from "@/SiteContext/SiteContext";
import { ProductStockType } from "@/lib/types/productStockType";
import toast from "react-hot-toast";
import { updateWholesalePrice } from "@/app/(universal)/action/stock-finished/finshed-products/updateWholesalePrice";
import { updateProductStockValues } from "@/app/(universal)/action/stock-finished/repair/updateProductStockValues";
import Image from "next/image";
import { updateProductSortOrder } from "@/app/(universal)/action/products/productStock/updateProductSortOrder";




function TableRows({
  item,
  onEdit,
}: {
  item: ProductStockType;
  onEdit: () => void;
}) {
  const { settings } = UseSiteContext();

  const [stock, setStock] = useState(item.currentStock ?? 0);
  const [avgCost, setAvgCost] = useState(item.avgCost ?? 0);
const [sortOrder, setSortOrder] = useState(
  item.sortOrder ?? 0
);

useEffect(() => {
  setSortOrder(item.sortOrder ?? 0);
}, [item.sortOrder]);
  const formattedCostPrice =
    formatCurrencyNumber(
      Number(item.sellingPrice) ?? 0,
      settings.currency as string,
      settings.locale as string
    );

  const isLowStock =
    item.currentStock! <= item.minStock!!;

  async function handleDelete() {
    const confirmDelete = confirm(
      `Delete "${item.name}" ?`
    );

    if (!confirmDelete) return;

    const result =
      await deleteInventoryItem(item.id);

    if (!result.success) {
      alert(result.message);
    }
  }
  async function saveValues() {
    const result = await updateProductStockValues({
      id: item.id,
      currentStock: Number(stock),
      avgCost: Number(avgCost),
    });

    if (!result.success) {
      toast.error(result.message);
      return;
    }

    toast.success("Stock updated");
  }
async function saveSortOrder() {
  const value = Number(sortOrder);

  if (!Number.isInteger(value) || value < 0) {
    toast.error("Enter a valid sort order");
    setSortOrder(item.sortOrder ?? 0);
    return;
  }

  if (value === Number(item.sortOrder ?? 0)) {
    return;
  }

  const result = await updateProductSortOrder({
    id: item.id,
    sortOrder: value,
  });

  if (!result.success) {
    toast.error(result.message);
    setSortOrder(item.sortOrder ?? 0);
    return;
  }

  toast.success("Sort order updated");
}

  return (
    <TableRow className="hover:bg-rose-50/40 transition-all border-b border-gray-100">
      {/* ITEM */}
      <TableCell className="py-4">
        <div className="flex items-center gap-3">
          {/* ICON */}
          <div className="h-11 w-11 rounded-2xl bg-rose-100 flex items-center justify-center shrink-0">
            <Package2
              size={20}
              className="text-rose-600"
            />
          </div>

          {/* TEXT */}
          <div className="flex flex-col gap-1">
            <span className="font-semibold text-gray-800">
              {item.name}

            </span>
            <span>
              {item.nameL1 && (item.nameL1)}

            </span>
            <span>
              {item.nameL2 && (item.nameL2)}
            </span>


            {/* {item.barcode ? (
              <span className="text-xs text-gray-400 mt-1">
                Barcode: {item.barcode}
              </span>
            ) : (
              <span className="text-xs text-gray-300 mt-1 italic">
                No barcode
              </span>
            )} */}
          </div>
        </div>
      </TableCell>
      {/* SORT ORDER */}
<TableCell>
  <input
    type="number"
    min="0"
    step="1"
    value={sortOrder}
    onChange={(e) =>
      setSortOrder(
        e.target.value === "" ? 0 : Number(e.target.value)
      )
    }
    onBlur={saveSortOrder}
    onKeyDown={(e) => {
      if (e.key === "Enter") {
        e.currentTarget.blur();
      }
    }}
    className="w-20 border border-gray-300 rounded-md px-2 py-1.5 text-sm text-center focus:outline-none focus:ring-2 focus:ring-blue-400"
  />
</TableCell>
      <TableCell>
        {item.image && (
          <Image
            className="h-14 w-14 object-cover rounded-md shadow-sm"
            src={item.image}
            width={100}
            height={100}
            alt={item.name}
          />
        )}

      </TableCell>

      <TableCell>
        <input
          type="number"
          defaultValue={item.wholesalePrice ?? ""}
          className="w-17 border rounded-md px-2 py-1 text-sm"
          onBlur={async (e) => {
            const value = Number(e.target.value || 0);

            // Don't save if nothing changed
            if (value === (item.wholesalePrice ?? 0)) {
              return;
            }

            const result = await updateWholesalePrice({
              id: item.id,
              wholesalePrice: value,
            });

            if (!result.success) {
              toast.error(result.message);
              return;
            }

            toast.success("Wholesale price updated");
          }}
        />
      </TableCell>



      {/* SKU */}
      {/* <TableCell>
        {item.sku ? (
          <span className="px-3 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-medium">
            {item.sku}
          </span>
        ) : (
          <span className="text-gray-300 italic text-sm">
            —
          </span>
        )}
      </TableCell> */}

      {/* UNIT */}
      {/* <TableCell>
        <span className="capitalize text-sm font-medium text-gray-700">
          {item.purchaseUnit}
        </span>
      </TableCell> */}

      {/* STOCK */}
      <TableCell>
        <input
          type="number"
          value={stock}
          onChange={(e) => setStock(Number(e.target.value))}
          onBlur={saveValues}
          className="w-24 border rounded-md px-2 py-1 text-sm"
        />
      </TableCell>
      <TableCell>
        <input
          type="number"
          step="0.01"
          value={avgCost}
          onChange={(e) => setAvgCost(Number(e.target.value))}
          onBlur={saveValues}
          className="w-24 border rounded-md px-2 py-1 text-sm"
        />
      </TableCell>
      <TableCell>
        <span className="capitalize text-sm font-medium text-gray-700">
          {((item.currentStock) * (item.avgCost!)).toFixed(2)} Rs
        </span>
      </TableCell>

      {/* STATUS */}
      {/* <TableCell>
        <div className="flex flex-col gap-2">

         

          
          {isLowStock && (
            <div>
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-rose-100 text-rose-700 text-xs font-semibold">
                <AlertTriangle size={14} />
                Low Stock
              </span>
            </div>
          )}
        </div>
      </TableCell> */}

      <TableCell>
        <select
          value={item.productMode || "raw_stock"}
          onChange={async (e) => {
            const newMode = e.target.value;

            try {
              await fetch(
                "/api/products/update-mode",
                {
                  method: "POST",

                  headers: {
                    "Content-Type":
                      "application/json",
                  },

                  body: JSON.stringify({
                    id: item.id,
                    productMode: newMode,
                  }),
                }
              );

              window.location.reload();
            } catch (error) {
              console.error(error);
            }
          }}
          className="
      border border-gray-200
      rounded-lg
      px-2 py-1
      text-sm
      bg-white
      text-gray-700
    "
        >
          <option value="raw_stock">
            Raw Stock
          </option>

          <option value="finished_stock">
            Finished Product
          </option>

          {/* <option value="simple">
      Simple Product
    </option> */}
        </select>
      </TableCell>
      <TableCell>
        <span className="capitalize text-sm font-medium text-gray-700">
          {item.categoryName}
        </span>
      </TableCell>

      <TableCell>
        <Button
          type="button"
          size="sm"
          onClick={onEdit}
          className="
      h-8 w-8 p-0 rounded-lg
      bg-blue-50 hover:bg-blue-100
      text-blue-600 shadow-none
    "
        >
          <CiEdit size={18} />
        </Button>
      </TableCell>
      {/* ACTIONS */}
      {/* <TableCell className="text-right pr-5">
        <div className="flex items-center justify-end gap-2">
         
          <Link
            href={`/admin/stock-finished/${item.id}`}
          >
            <Button
              size="sm"
              className="h-9 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm"
            >
              <CiEdit size={18} />
            </Button>
          </Link>

        
          <Button
            onClick={handleDelete}
            size="sm"
            className="h-9 rounded-xl bg-rose-600 hover:bg-rose-700 text-white shadow-sm"
          >
            <MdDeleteForever size={18} />
          </Button>
        </div>
      </TableCell> */}
    </TableRow>
  );
}

export default TableRows;


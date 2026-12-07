
"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";

import {
  Loader2,
  Package,
  MapPin,
  RefreshCw,
  Pencil,
  Check,
  X,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { ProductStockType } from "@/lib/types/productStockType";

import {
  ProductLocationStockType,
} from "@/lib/types/distribution/StockLocationType";

import {
  getProductLocationStock,
  updateProductLocationStockQuantity,
} from "@/app/(universal)/action/distribution/stcokLocation/getProductLocationStock";

type Props = {
  product: ProductStockType;
};

export default function ProductLocationStockClient({
  product,
}: Props) {
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [error, setError] = useState("");

  const [locations, setLocations] = useState<ProductLocationStockType[]>([]);

  const [editingLocationId, setEditingLocationId] = useState<string | null>(null);
  const [editedQuantity, setEditedQuantity] = useState("");
  const [savingLocationId, setSavingLocationId] = useState<string | null>(null);
  const [quantityEditError, setQuantityEditError] = useState("");

  const requestId = useRef(0);

  const totalQuantity = locations.reduce(
    (sum, location) => sum + (Number(location.quantity) || 0),
    0
  );

  const loadStock = useCallback(async () => {
    const currentRequest = ++requestId.current;

    setLoading(true);
    setSearched(false);
    setError("");
    setLocations([]);

    try {
      const result = await getProductLocationStock(product.id);

      if (currentRequest !== requestId.current) return;

      if (!result.success) {
        throw new Error(result.message || "Unable to fetch stock");
      }

      setLocations(result.data || []);
      setSearched(true);
    } catch (error) {
      if (currentRequest !== requestId.current) return;

      console.error("Product location stock error:", error);

      setLocations([]);
      setSearched(true);

      setError(
        error instanceof Error
          ? error.message
          : "Unable to fetch product location stock"
      );
    } finally {
      if (currentRequest === requestId.current) {
        setLoading(false);
      }
    }
  }, [product.id]);

  // Load selected product stock automatically.
  useEffect(() => {
    loadStock();

    return () => {
      requestId.current++;
    };
  }, [loadStock]);

  const refreshStock = () => {
    loadStock();
  };

  // Start editing a location's quantity.
  const startQuantityEdit = (location: ProductLocationStockType) => {
    setEditingLocationId(location.id);
    setEditedQuantity(String(location.quantity ?? 0));
    setQuantityEditError("");
  };

  // Save updated quantity.
  const saveQuantity = async (location: ProductLocationStockType) => {
    if (!editedQuantity.trim()) {
      setQuantityEditError("Quantity is required");
      return;
    }

    const quantity = Number(editedQuantity);

    if (!Number.isFinite(quantity) || quantity < 0) {
      setQuantityEditError("Enter a valid quantity");
      return;
    }

    try {
      setSavingLocationId(location.id);
      setQuantityEditError("");

      const result = await updateProductLocationStockQuantity(
        location.id,
        quantity
      );

      if (!result.success) {
        throw new Error(result.message || "Unable to update quantity");
      }

      setLocations((previous) =>
        previous.map((item) =>
          item.id === location.id
            ? { ...item, quantity }
            : item
        )
      );

      setEditingLocationId(null);
      setEditedQuantity("");
    } catch (error) {
      console.error("Save stock quantity error:", error);

      setQuantityEditError(
        error instanceof Error
          ? error.message
          : "Failed to update quantity"
      );
    } finally {
      setSavingLocationId(null);
    }
  };

  return (
    <div className="w-full space-y-4 ">

      {/* Selected Product */}
      <div className="w-full bg-gradient-to-r from-white to-blue-50/60 rounded-2xl p-4 flex items-center gap-4 shadow-sm">

        {product.image ? (
          <Image
            src={product.image}
            alt={product.name || "Product"}
            width={72}
            height={72}
            className="h-[72px] w-[72px] object-cover rounded-xl shadow-sm"
          />
        ) : (
          <div className="h-[72px] w-[72px] bg-blue-50 rounded-xl flex items-center justify-center">
            <Package className="h-7 w-7 text-blue-500" />
          </div>
        )}

        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold text-blue-600 uppercase tracking-wider">
            Selected Product
          </p>

          <h2 className="font-bold text-lg text-slate-800 mt-1 truncate">
            {product.name}
          </h2>

          <div className="flex flex-wrap items-center gap-2 mt-2">
            <span className="text-xs bg-slate-100 text-slate-600 px-2.5 py-1 rounded-md">
              ID: {product.id}
            </span>

            <span className="text-xs bg-blue-100 text-blue-700 px-2.5 py-1 rounded-md">
              Unit: {product.sellingUnit || "-"}
            </span>
          </div>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={loading}
          onClick={refreshStock}
        >
          {loading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <RefreshCw className="h-4 w-4" />
          )}
          <span className="ml-2">Refresh</span>
        </Button>
      </div>

      {/* Summary */}
      {searched && !error && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">

          <div className="bg-white rounded-2xl p-4 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-slate-500">
                Total Locations
              </p>
              <p className="text-2xl font-bold text-slate-800 mt-2">
                {locations.length}
              </p>
              <p className="text-xs text-slate-400 mt-1">
                Stores and vehicles
              </p>
            </div>

            <div className="h-11 w-11 rounded-xl bg-blue-50 flex items-center justify-center">
              <MapPin className="h-5 w-5 text-blue-600" />
            </div>
          </div>

          <div className="bg-white rounded-2xl p-4 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-slate-500">
                Total Available Quantity
              </p>
              <p className="text-2xl font-bold text-emerald-600 mt-2">
                {totalQuantity.toLocaleString("en-IN")}
              </p>
              <p className="text-xs text-slate-400 mt-1">
                Combined inventory
              </p>
            </div>

            <div className="h-11 w-11 rounded-xl bg-emerald-50 flex items-center justify-center">
              <Package className="h-5 w-5 text-emerald-600" />
            </div>
          </div>

          <div className="bg-white rounded-2xl p-4 shadow-sm flex items-center justify-between min-w-0">
            <div className="min-w-0">
              <p className="text-xs font-medium text-slate-500">
                Product
              </p>
              <p className="text-lg font-bold text-slate-800 mt-2 truncate">
                {product.name}
              </p>
              <p className="text-xs text-slate-400 mt-1">
                {product.sellingUnit || "-"}
              </p>
            </div>

            <div className="h-11 w-11 shrink-0 rounded-xl bg-orange-50 flex items-center justify-center">
              <Package className="h-5 w-5 text-orange-500" />
            </div>
          </div>

        </div>
      )}

      {/* Location Stock Table */}
      <div className="bg-white rounded-2xl shadow-sm overflow-hidden">

        <div className="p-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-blue-50 flex items-center justify-center">
              <MapPin className="h-5 w-5 text-blue-600" />
            </div>

            <div>
              <h2 className="font-bold text-slate-800">
                Location-wise Stock
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Stock distribution across locations
              </p>
            </div>
          </div>

          {searched && !error && (
            <span className="text-xs font-semibold text-blue-700 bg-blue-50 px-3 py-1.5 rounded-lg whitespace-nowrap">
              {locations.length} Locations
            </span>
          )}
        </div>

        <div className="border-t border-slate-100">

          {loading ? (
            <div className="py-16 flex flex-col items-center gap-3 text-slate-500">
              <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
              <p className="text-sm">Loading location stock...</p>
            </div>
          ) : error ? (
            <div className="py-16 text-center text-red-500">
              {error}
            </div>
          ) : !searched ? (
            <div className="py-12 text-center text-slate-400">
              Loading product stock...
            </div>
          ) : locations.length === 0 ? (
            <div className="py-16 text-center text-slate-500">
              <Package className="h-10 w-10 mx-auto mb-2 text-slate-300" />
              No stock location records found for this product.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">

                <thead className="bg-slate-50">
                  <tr className="text-xs text-slate-500 uppercase tracking-wider">
                    <th className="text-left p-4 font-semibold">#</th>
                    <th className="text-left p-4 font-semibold">Location Type</th>
                    <th className="text-left p-4 font-semibold">Location</th>
                    <th className="text-left p-4 font-semibold">Other Language</th>
                    <th className="text-right p-4 font-semibold">Quantity</th>
                  </tr>
                </thead>

                <tbody>
                  {locations.map((location, index) => (
                    <tr
                      key={location.id}
                      className="border-t border-slate-100 hover:bg-blue-50/50 transition-colors"
                    >
                      <td className="p-4 text-slate-400">
                        {index + 1}
                      </td>

                      <td className="p-4">
                        <span className={`inline-flex px-2.5 py-1 rounded-lg text-xs font-semibold ${
                          location.locationType === "TRUCK"
                            ? "bg-orange-50 text-orange-700"
                            : "bg-blue-50 text-blue-700"
                        }`}>
                          {location.locationType || "-"}
                        </span>
                      </td>

                      <td className="p-4">
                        {location.locationType === "TRUCK" ? (
                          <div className="space-y-1">
                            <div className="font-semibold text-slate-800">
                              {location.displayLocation || location.locationRef}
                            </div>

                            <div className="text-xs text-slate-500">
                              {location.vehicleNumber || ""}
                              {location.vehicleLocationCode
                                ? ` • ${location.vehicleLocationCode}`
                                : ""}
                            </div>

                            <div className="text-xs text-slate-400">
                              Driver: {location.responsiblePersonName || "-"}
                            </div>
                          </div>
                        ) : (
                          <span className="font-semibold text-slate-800">
                            {location.displayLocation || location.locationRef || "-"}
                          </span>
                        )}
                      </td>

                      <td className="p-4">
                        <div className="font-medium text-slate-700">
                          {location.nameL1 || "-"}
                        </div>
                        <div className="text-xs text-slate-400 mt-0.5">
                          {location.nameL2 || ""}
                        </div>
                      </td>

                      <td className="p-4 text-right">
                        {editingLocationId === location.id ? (
                          <div className="flex flex-col items-end gap-2">
                            <div className="flex items-center justify-end gap-1.5">
                              <input
                                type="number"
                                min="0"
                                step="any"
                                value={editedQuantity}
                                disabled={savingLocationId === location.id}
                                onChange={(e) => {
                                  setEditedQuantity(e.target.value);
                                  setQuantityEditError("");
                                }}
                                onKeyDown={(e) => {
                                  if (e.key === "Enter") saveQuantity(location);

                                  if (e.key === "Escape") {
                                    setEditingLocationId(null);
                                    setQuantityEditError("");
                                  }
                                }}
                                autoFocus
                                className="w-24 h-9 px-2 text-right border border-blue-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-200 text-sm font-semibold"
                              />

                              <button
                                type="button"
                                title="Save quantity"
                                disabled={savingLocationId === location.id}
                                onClick={() => saveQuantity(location)}
                                className="h-9 w-9 flex items-center justify-center rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-50"
                              >
                                {savingLocationId === location.id ? (
                                  <Loader2 className="h-4 w-4 animate-spin" />
                                ) : (
                                  <Check className="h-4 w-4" />
                                )}
                              </button>

                              <button
                                type="button"
                                title="Cancel editing"
                                disabled={savingLocationId === location.id}
                                onClick={() => {
                                  setEditingLocationId(null);
                                  setEditedQuantity("");
                                  setQuantityEditError("");
                                }}
                                className="h-9 w-9 flex items-center justify-center rounded-lg bg-slate-100 text-slate-600 hover:bg-slate-200 disabled:opacity-50"
                              >
                                <X className="h-4 w-4" />
                              </button>
                            </div>

                            {quantityEditError && (
                              <p className="text-xs text-red-500">
                                {quantityEditError}
                              </p>
                            )}
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => startQuantityEdit(location)}
                            title="Click to edit stock quantity"
                            className={`group inline-flex items-center gap-2 min-w-20 justify-center px-3 py-1.5 rounded-lg font-bold tabular-nums transition-colors ${
                              Number(location.quantity) > 0
                                ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                                : "bg-red-50 text-red-500 hover:bg-red-100"
                            }`}
                          >
                            {Number(location.quantity || 0).toLocaleString("en-IN")}
                            <Pencil className="h-3 w-3 opacity-40 group-hover:opacity-100" />
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>

                <tfoot className="bg-slate-50 border-t border-slate-200">
                  <tr>
                    <td colSpan={4} className="p-4 font-bold text-right text-slate-600">
                      Total Quantity
                    </td>
                    <td className="p-4 text-right">
                      <span className="inline-flex min-w-20 justify-center px-3 py-1.5 rounded-lg font-bold text-blue-700 bg-blue-100">
                        {totalQuantity.toLocaleString("en-IN")}
                      </span>
                    </td>
                  </tr>
                </tfoot>

              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

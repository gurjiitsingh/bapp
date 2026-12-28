"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { Search, Package2, Eye } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  getDepartmentStock,

} from "@/app/(universal)/action/production/departments/getDepartmentStock";

import { autoStockProduction } from "@/app/(universal)/action/stock-finished/autoStockProduction";

import { InventoryItemType, InventoryUnit } from "@/lib/types/InventoryItemType";
import { ProductStockType } from "@/lib/types/productStockType";
import toast from "react-hot-toast";

import { DepartmentStockType } from "@/lib/types/department/DepartmentStockType";
import DepartmentStockTable from "./DepartmentStockTable";

import ProductionEstimateFormFast from "./ProductionEstimateForm";
import Link from "next/link";
import { getDepartmentProductionBatches } from "@/app/(universal)/action/production/batch/getDepartmentProductionBatches";
import { transferProductionBatchQty } from "@/app/(universal)/action/production/batch/transferProductionBatchQty";
import { getDepartmentStockReprocessReturns } from "@/app/(universal)/action/distribution/vehicleTripAccount/getDepartmentStockReprocessReturns";

type Props = {
  products: ProductStockType[];
  departments: { id: string; name: string; employeeCount: number, managerName: string; }[];
  inventoryItems: InventoryItemType[];
};

type FormType = {
  id: string;
  quantity: number;
  transactionUnit: InventoryUnit;
  weightType: "NET" | "GROSS";
  packType: "NONE" | "BOX_1KG" | "BOX_5KG";
  note: string;
};

export default function ProductionForm({
  products,
  departments,
  inventoryItems,
}: Props) {

  const [departmentStock, setDepartmentStock] = useState<DepartmentStockType[]>([]);
  const [showAvailability, setShowAvailability] = useState(false);
  const [departmentId, setDepartmentId] = useState("");
  const [items, setItems] = useState<any[]>([]);
  const [departmentBatches, setDepartmentBatches] = useState<any[]>([]);
  const [batchesLoading, setBatchesLoading] = useState(false);
  const [transferBatch, setTransferBatch] = useState<any>(null);
  const [transferQuantity, setTransferQuantity] = useState("");
  const [showTransferPopup, setShowTransferPopup] = useState(false);
  const [isTransferring, setIsTransferring] = useState(false);
  const [stockRefreshKey, setStockRefreshKey] = useState(0);
  const [isSubmitting, setIsSubmitting] =
    useState(false);
 
  const [departmentReturnRecords, setDepartmentReturnRecords] =
    useState<any[]>([]);
  const [returnQtyToUse, setReturnQtyToUse] = useState("0");
  const [returnsLoading, setReturnsLoading] = useState(false);


  const [search, setSearch] =
    useState("");

  const [showDropdown, setShowDropdown] =
    useState(false);

  const [
    selectedProduct,
    setSelectedProduct,
  ] = useState<ProductStockType | null>(null);

  const [transferPackType, setTransferPackType] = useState<
    "NONE" | "BOX_1KG" | "BOX_5KG"
  >("NONE");

  const [transferMode, setTransferMode] = useState<
    "BOX" | "GROSS" | "NET"
  >("BOX");


  const getLocalDateString = () => {
    const today = new Date();

    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  };

  const [selectedBatchDate, setSelectedBatchDate] = useState(
    getLocalDateString
  );

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
  } = useForm<FormType>({
    defaultValues: {
      quantity: 0,
      transactionUnit: "kg",
      weightType: "NET",
      packType: "NONE",
      note: "",
    },
  });


  const transactionUnit = watch("transactionUnit");
  const productionQuantity = watch("quantity");
  const weightType = watch("weightType");
  const packType = watch("packType");

  const filteredProducts = useMemo(() => {
    if (!search.trim()) return [];

    return products
      .filter((item) =>
        item.name
          ?.toLowerCase()
          .includes(search.toLowerCase())
      )
      .slice(0, 20);
  }, [search, products]);


  const refreshDepartmentBatches = useCallback(async () => {
    if (!departmentId || !selectedBatchDate) {
      setDepartmentBatches([]);
      setBatchesLoading(false);
      return;
    }

    setBatchesLoading(true);

    try {
      const result = await getDepartmentProductionBatches(
        departmentId,
        selectedBatchDate
      );

      if (result.success) {
        setDepartmentBatches(result.data || []);
      } else {
        setDepartmentBatches([]);
        toast.error(
          result.message || "Failed to load production batches"
        );
      }
    } catch (error) {
      console.error("Error fetching department batches:", error);
      setDepartmentBatches([]);
      toast.error("Failed to load production batches");
    } finally {
      setBatchesLoading(false);
    }
  }, [departmentId, selectedBatchDate]);

  useEffect(() => {
    refreshDepartmentBatches();
  }, [refreshDepartmentBatches]);



  //FETCH DEPARTMENT RETURNS
  useEffect(() => {
    let isMounted = true;

    async function loadDepartmentReturns() {
      if (!departmentId) {
        setDepartmentReturnRecords([]);
        return;
      }

      setReturnsLoading(true);

      try {
        const result =
          await getDepartmentStockReprocessReturns(departmentId);

        if (!isMounted) return;

        if (result.success) {
          setDepartmentReturnRecords(result.data || []);
        } else {
          setDepartmentReturnRecords([]);
          toast.error(
            result.message || "Failed to load department returns"
          );
        }
      } catch (error) {
        console.error("Error loading department returns:", error);

        if (isMounted) {
          setDepartmentReturnRecords([]);
          toast.error("Failed to load department returns");
        }
      } finally {
        if (isMounted) {
          setReturnsLoading(false);
        }
      }
    }

    loadDepartmentReturns();

    return () => {
      isMounted = false;
    };
  }, [departmentId]);

  const selectedProductReturnQty = useMemo(() => {
    if (!departmentId || !selectedProduct) return 0;

    return departmentReturnRecords
      .filter(
        (item) =>
          item.departmentId === departmentId &&
          item.productId === selectedProduct.id &&
          item.status === "PENDING_REPROCESS"
      )
     .reduce(
  (total, item) =>
    total +
    Number(item.remainingQuantity ?? item.quantity ?? 0),
  0
);
  }, [
    departmentId,
    selectedProduct,
    departmentReturnRecords,
  ]);



  const inputQuantityInGrams =
    transactionUnit === "kg"
      ? Number(productionQuantity || 0) * 1000
      : transactionUnit === "gm"
        ? Number(productionQuantity || 0)
        : 0;

  const packSizeGrams =
    packType === "BOX_1KG"
      ? 1000
      : packType === "BOX_5KG"
        ? 5000
        : 0;

  const boxWeightPerBox =
    packType === "BOX_1KG"
      ? 250
      : packType === "BOX_5KG"
        ? 350
        : 0;

  const boxTypeName =
    packType === "BOX_1KG"
      ? "1 kg Box"
      : packType === "BOX_5KG"
        ? "5 kg Box"
        : null;



  const boxCount =
    packSizeGrams > 0
      ? inputQuantityInGrams / packSizeGrams
      : 0;

  const boxCapacityGrams = packSizeGrams;

  const boxWeightGrams = boxWeightPerBox;

  const numberOfBoxes = boxCount;

  const totalBoxWeight =
    boxCount * boxWeightPerBox;

  const netWeightGrams =
    weightType === "GROSS"
      ? inputQuantityInGrams - totalBoxWeight
      : inputQuantityInGrams;

  const grossWeightGrams =
    weightType === "GROSS"
      ? inputQuantityInGrams
      : inputQuantityInGrams + totalBoxWeight;

  const netQuantity =
    transactionUnit === "kg"
      ? netWeightGrams / 1000
      : transactionUnit === "gm"
        ? netWeightGrams
        : Number(productionQuantity || 0);

  const displayNetWeight =
    transactionUnit === "kg"
      ? netWeightGrams / 1000
      : netWeightGrams;

  const displayGrossWeight =
    transactionUnit === "kg"
      ? grossWeightGrams / 1000
      : grossWeightGrams;






  useEffect(() => {
    refreshDepartmentBatches();
  }, [refreshDepartmentBatches]);



  async function onSubmit(data: FormType) {
    if (isSubmitting) return;

    if (!selectedProduct) {
      toast.error("Please select a product.");
      return;
    }


    if (
      data.packType !== "NONE" &&
      !["kg", "gm"].includes(data.transactionUnit)
    ) {
      toast.error("Packaging calculation requires kg or gm unit.");
      return;
    }

    if (netQuantity <= 0) {
      toast.error("Net production quantity must be greater than zero.");
      return;
    }

    const requestedReturnQty = Number(returnQtyToUse || 0);

if (
  !Number.isFinite(requestedReturnQty) ||
  requestedReturnQty < 0 ||
  requestedReturnQty > selectedProductReturnQty + 0.000001
) {
  toast.error(
    "Returned quantity cannot exceed available returned quantity."
  );
  return;
}

    setIsSubmitting(true);

    try {
      const result = await autoStockProduction({
        id: data.id,
        batchId: "fromUpdate",
        productName: selectedProduct.name,
        productImage: selectedProduct.image || "",
        sellingPrice: selectedProduct.sellingPrice,
        wholesalePrice: selectedProduct.wholesalePrice!,
        costPrice: selectedProduct.costPrice,
        avgCost: selectedProduct.avgCost!,
        direction: "IN",
        quantity: netQuantity,
     returnQty: requestedReturnQty,
        transactionUnit: data.transactionUnit,
        note: data.note,
        createdBy: "admin",


        departmentId,
        departmentName: selectedDepartment?.name || "",
        managerName: selectedDepartment?.managerName || "",
        employeeCount: selectedDepartment?.employeeCount || 0,


        // BOX / PACKAGING DETAILS
        boxType: boxTypeName,
        boxCapacityGrams,
        boxWeightGrams,
        numberOfBoxes,

        // WEIGHT DETAILS
        grossQty: grossWeightGrams,
        netQty: netWeightGrams,
        weightUnit: "gm",
      });

      if (!result.success) {
        toast.error(result.message);
        return;
      }
      await refreshDepartmentBatches();
      setStockRefreshKey((prev) => prev + 1);
      toast.success(result.message);
setReturnQtyToUse("0");
      setSelectedProduct({
        ...selectedProduct,
        currentStock:
          (selectedProduct.currentStock || 0) +
          netQuantity,
      });

      reset({
        id: selectedProduct.id,
        quantity: 0,
        transactionUnit: transactionUnit,
        note: "",
      });
    } catch (error) {
      console.error(error);
      toast.error("Something went wrong.");
    } finally {
      setIsSubmitting(false);
    }
  }


  const selectedDepartment = departments.find(
    (d) => d.id === departmentId
  );

  useEffect(() => {
    async function loadDepartmentStock() {
      if (!departmentId) {
        setDepartmentStock([]);
        return;
      }

      try {
        const stock = await getDepartmentStock(departmentId);
        setDepartmentStock(stock);

        // Optional: clear previous items
        setItems([]);
      } catch (e) {
        console.error(e);
        toast.error("Failed to load department stock");
      }
    }

    loadDepartmentStock();
  }, [departmentId]);




  const transferInputValue = Number(transferQuantity || 0);

  const transferPackSizeGrams =
    transferPackType === "BOX_1KG" ? 1000 :
      transferPackType === "BOX_5KG" ? 5000 : 0;

  const transferBoxWeightPerBox =
    transferPackType === "BOX_1KG" ? 250 :
      transferPackType === "BOX_5KG" ? 350 : 0;

  // Convert entered quantity to grams
  const transferInputGrams =
    transferBatch?.productUnit === "kg"
      ? transferInputValue * 1000
      : transferBatch?.productUnit === "gm"
        ? transferInputValue
        : 0;

  // Calculate number of boxes
  const transferBoxCount =
    transferMode === "BOX"
      ? transferInputValue
      : transferMode === "GROSS" && transferPackSizeGrams > 0
        ? transferInputGrams / transferPackSizeGrams
        : 0;

  // Total packaging weight
  const transferTotalBoxWeight =
    transferBoxCount * transferBoxWeightPerBox;

  // Calculate gross deduction
  const transferGrossGrams =
    transferMode === "BOX"
      ? transferBoxCount * transferPackSizeGrams
      : transferMode === "GROSS"
        ? transferInputGrams
        : transferInputGrams + transferTotalBoxWeight;

  // Calculate net deduction
  const transferNetGrams =
    transferGrossGrams - transferTotalBoxWeight;

  // Check available quantities
  const transferExceedsNet =
    transferNetGrams > Number(transferBatch?.remainingNetQty || 0) + 0.001;

  const transferExceedsGross =
    transferGrossGrams > Number(transferBatch?.remainingGrossQty || 0) + 0.001;

  // Validate input
  const transferUnitSupported =
    ["kg", "gm"].includes(transferBatch?.productUnit);

  const transferBoxWithoutPack =
    transferMode === "BOX" && transferPackSizeGrams === 0;

  const transferIsInvalid =
    !transferQuantity ||
    !Number.isFinite(transferInputValue) ||
    transferInputValue <= 0 ||
    !transferUnitSupported ||
    (transferMode === "BOX" &&
      (!Number.isInteger(transferInputValue) || transferBoxWithoutPack)) ||
    !Number.isFinite(transferNetGrams) ||
    !Number.isFinite(transferGrossGrams) ||
    transferNetGrams <= 0 ||
    transferExceedsNet ||
    transferExceedsGross;

  return (
    <div className="min-h-screen bg-[#f6f8fb] p-4 md:p-2">
      {/* <ProductionEstimateFormFast
        selectedProduct={selectedProduct}
        quantity={productionQuantity}
        transactionUnit={transactionUnit}
        departmentId={departmentId}
      /> */}
      <div className="grid grid-cols-1 xl:grid-cols-15 gap-1 w-full py-3 items-start">
        <div className="xl:col-span-4 min-w-0">

          <form
            onSubmit={handleSubmit(onSubmit)}
            className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6 flex flex-col gap-5"
          >

            {/* CHECK AVAILABILITY */}
            <div className="flex   gap-2 justify-between">
              <Button
                type="button"
                onClick={() => setShowAvailability(true)}
                disabled={!selectedProduct || !productionQuantity || productionQuantity <= 0}
                className="h-10 bg-blue-600 hover:bg-blue-700 text-white"
              >
                Check Availability
              </Button>



              <Button
                type="submit"
                disabled={isSubmitting}
                className="btn-save-4 h-11"
              >
                {isSubmitting
                  ? "Producing..."
                  : "Record Production"}
              </Button>
            </div>




            <div className="flex gap-3">
              <div>
                <label className="text-sm text-gray-600">Department</label>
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

              {/* {selectedDepartment && (
                <div className="mt-6 flex h-[42px] gap-3 items-center justify-between rounded-lg border border-blue-100 bg-blue-50 px-3 text-sm">
                  <span className="text-gray-600">
                    Employee Count
                  </span>

                  <span className="font-semibold text-blue-700">
                    {selectedDepartment.employeeCount}
                  </span>
                </div>
              )} */}

              {/* PRODUCT */}
              <div className="flex flex-col gap-2">
                <label className="label-style-4">
                  Finished Product
                </label>

                <div className="relative">
                  {!search.trim() && (
                    <Search
                      size={18}
                      className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400"
                    />
                  )}

                  <input
                    value={search}
                    onChange={(e) => {
                      setSearch(e.target.value);
                      setShowDropdown(true);
                    }}
                    placeholder="Search product..."
                    className={`input-style-4 pr-4 ${!search.trim()
                      ? "pl-12"
                      : "pl-4"
                      }`}
                  />

                  {showDropdown &&
                    filteredProducts.length > 0 && (
                      <div className="absolute z-50 mt-2 w-full max-h-80 overflow-y-auto rounded-2xl border border-gray-200 bg-white shadow-xl">
                        {filteredProducts.map(
                          (item) => (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => {
                                setSelectedProduct(
                                  item
                                );

                                setValue(
                                  "id",
                                  item.id
                                );

                                setSearch(
                                  item.name
                                );

                                setShowDropdown(
                                  false
                                );
                              }}
                              className="w-full text-left px-4 py-3 hover:bg-blue-50 border-b border-gray-100 last:border-0"
                            >
                              <div className="font-medium">
                                {item.name}
                              </div>

                              <div className="text-xs text-gray-500">
                                Current Stock:{" "}
                                {
                                  item.currentStock
                                }
                              </div>
                            </button>
                          )
                        )}
                      </div>
                    )}
                </div>

                <input
                  type="hidden"
                  {...register("id")}
                />
              </div>



            </div>

            {/* DEPARTMENT RETURN QUANTITY */}

{departmentId && selectedProduct && (
  <div className="rounded-2xl border border-orange-200 bg-orange-50 p-4">

    <div className="flex items-center justify-between">

      <div>
        <h3 className="font-semibold text-gray-800">
          Returned Quantity Available
        </h3>

        <p className="text-sm text-gray-500">
          {selectedDepartment?.name} - {selectedProduct.name}
        </p>
      </div>

      <div className="text-right">
        {returnsLoading ? (
          <span className="text-sm text-gray-500">
            Loading...
          </span>
        ) : (
          <div className="text-2xl font-bold text-orange-700">
            {selectedProductReturnQty.toFixed(3)} kg
          </div>
        )}
      </div>

    </div>

    <div className="mt-3 border-t border-orange-200 pt-3">

      <label className="mb-2 block text-sm font-semibold text-gray-700">
        Returned Quantity to Use in This Batch (kg)
      </label>

      <input
        type="number"
        min="0"
        max={selectedProductReturnQty}
        step="0.001"
        value={returnQtyToUse}
        disabled={returnsLoading || selectedProductReturnQty <= 0}
        onChange={(e) => {
          const value = e.target.value;

          if (value === "") {
            setReturnQtyToUse("");
            return;
          }

          const qty = Number(value);

          if (Number.isFinite(qty) && qty >= 0) {
            setReturnQtyToUse(
              String(Math.min(qty, selectedProductReturnQty))
            );
          }
        }}
        className="w-full rounded-lg border border-orange-300 bg-white px-3 py-2 text-sm font-semibold text-gray-800 outline-none focus:ring-2 focus:ring-orange-400"
        placeholder="Enter quantity to use"
      />

      <p className="mt-2 text-xs text-gray-500">
        Maximum available: {selectedProductReturnQty.toFixed(3)} kg
      </p>

    </div>

  </div>
)}

            {/* STOCK */}
            {selectedProduct && (
              <div className="rounded-2xl border border-blue-100 bg-blue-50 p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="h-12 w-12 rounded-xl bg-blue-100 flex items-center justify-center">
                    <Package2
                      className="text-blue-600"
                      size={22}
                    />
                  </div>

                  <div>
                    <h3 className="font-semibold">
                      {selectedProduct.name}
                    </h3>

                    <p className="text-sm text-gray-500">
                      Current Stock
                    </p>
                  </div>
                </div>

                <div className="text-2xl font-bold text-blue-700">
                  {selectedProduct.currentStock} {transactionUnit}
                </div>
              </div>
            )}

            {/* QUANTITY */}
            <div className="grid grid-cols-1 md:grid-cols-1 gap-4">

              {/* Quantity */}

              <div className="flex flex-col gap-2">
                <label className="label-style-4">
                  Production Quantity
                </label>

                <input
                  type="number"
                  step="0.001"
                  min="0.001"
                  {...register("quantity", {
                    valueAsNumber: true,
                  })}
                  onFocus={(e) => {
                    if (e.target.value === "0") {
                      e.target.value = "";
                    }
                  }}
                  className="input-style-4"
                />
              </div>

              {/* Unit */}

              <div className="flex flex-col gap-2">
                <label className="label-style-4">
                  Unit
                </label>

                <select
                  {...register("transactionUnit")}
                  className="input-style-4"
                >
                  <option value="kg">Kilogram (kg)</option>
                  <option value="pcs">Piece (pcs)</option>
                  <option value="box">Box</option>
                  <option value="pack">Pack</option>
                  <option value="bottle">Bottle</option>
                  <option value="can">Can</option>
                  <option value="jar">Jar</option>
                  <option value="bag">Bag</option>
                  <option value="carton">Carton</option>
                  <option value="tray">Tray</option>
                  <option value="roll">Roll</option>
                  <option value="pair">Pair</option>
                  <option value="dozen">Dozen</option>


                  <option value="gm">Gram (g)</option>
                  <option value="ltr">Liter (L)</option>
                  <option value="ml">Milliliter (ml)</option>
                </select>
              </div>

              {/* WEIGHT TYPE */}

              <div className="flex flex-col gap-2">
                <label className="label-style-4">
                  Weight Type
                </label>

                <select
                  {...register("weightType")}
                  className="input-style-4"
                >
                  <option value="NET">Net Weight</option>
                  <option value="GROSS">Gross Weight</option>
                </select>
              </div>

              {/* SELECT PACK */}

              <div className="flex flex-col gap-2">
                <label className="label-style-4">
                  Select Pack
                </label>

                <select
                  {...register("packType")}
                  className="input-style-4"
                >
                  <option value="NONE">Non</option>
                  <option value="BOX_1KG">1 kg Box (250 g)</option>
                  <option value="BOX_5KG">5 kg Box (350 g)</option>
                </select>
              </div>

              {/* WEIGHT CALCULATION */}

              <div className="md:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-4">

                <div className="rounded-xl border border-blue-100 bg-blue-50 p-4">
                  <p className="text-sm text-gray-600">
                    Net Weight
                  </p>

                  <p className="text-xl font-bold text-blue-700">
                    {displayNetWeight.toFixed(3)} {transactionUnit}
                  </p>
                </div>

                <div className="rounded-xl border border-green-100 bg-green-50 p-4">
                  <p className="text-sm text-gray-600">
                    Gross Weight
                  </p>

                  <p className="text-xl font-bold text-green-700">
                    {displayGrossWeight.toFixed(3)} {transactionUnit}
                  </p>
                </div>

                <div className="md:col-span-2 text-sm text-gray-500">
                  Box Count: {boxCount.toFixed(2)}
                  {" | "}
                  Total Box Weight: {totalBoxWeight.toFixed(0)} gm
                </div>

              </div>

            </div>

            {/* NOTE */}
            <div className="flex flex-col gap-2">
              <label className="label-style-4">
                Note
              </label>

              <textarea
                rows={4}
                {...register("note")}
                className="input-style-4 resize-none"
                placeholder="Optional note..."
              />
            </div>


          </form>
        </div>

        {/* DEPARTMENT PRODUCTION BATCHES */}

        <div className="xl:col-span-5 min-w-0 rounded-2xl border border-gray-200 bg-white shadow-sm overflow-hidden">

          <div className="border-b border-gray-100 bg-gray-50 px-4 py-4">

            <h2 className="font-semibold text-gray-800 flex gap-2">
              Finished Stock
              <span className="text-gray-800">Dpt</span>
            </h2>

            <p className="text-xs text-gray-500 mt-1">
              {selectedDepartment?.name || "Select Department"}
            </p>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-3">

              <div className="text-xs text-gray-500">
                Batches:{" "}
                <span className="font-semibold text-gray-800">
                  {departmentBatches.length}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <label
                  htmlFor="batch-date"
                  className="text-xs font-medium text-gray-600"
                >
                  Date:
                </label>

                <input
                  id="batch-date"
                  type="date"
                  value={selectedBatchDate}
                  onChange={(e) => setSelectedBatchDate(e.target.value)}
                  className="rounded-lg border border-gray-200 bg-white px-2 py-1.5 text-xs text-gray-700 outline-none focus:border-blue-400"
                />
              </div>

            </div>
          </div>

          <div className="p-3">

            {!departmentId ? (
              <p className="py-8 text-center text-sm text-gray-400">
                Select a department to view batches.
              </p>
            ) : batchesLoading ? (
              <p className="py-8 text-center text-sm text-gray-500">
                Loading batches...
              </p>
            ) : departmentBatches.length === 0 ? (
              <p className="py-8 text-center text-sm text-gray-400">
                No production batches found for this date.
              </p>
            ) : (
              <div className="max-h-[750px] space-y-3 overflow-y-auto">


                {departmentBatches.map((batch) => (
                  <div
                    key={batch.id}
                    className="rounded-xl border border-gray-100 p-3 hover:border-blue-200 hover:bg-blue-50/40 transition"
                  >
                    {/* PRODUCT HEADER */}
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                        <h3 className="text-sm font-semibold text-gray-800">
                          {batch.productName}
                        </h3>

                        <span className="text-xs font-medium text-gray-600">
                          {Number(batch.numberOfBoxes).toFixed(2)} Boxes
                        </span>

                        <span className="text-xs font-medium text-gray-500">
                          ({batch.boxType})
                        </span>

 <Link

                href={`/admin/stock-finished/batchs/batches/${batch.id}`}
                className="flex items-center gap-1 text-blue-600 hover:text-blue-800"
              >
                <Eye size={16} />
               
              </Link>
                      </div>
                      <div className="flex flex-col">
                        <span className="text-gray-500 text-xs font-medium">Net qty</span>
                        <span className="shrink-0 rounded-full bg-blue-50 px-2 py-1 text-xs font-medium text-blue-700">
                          {batch.outputQty} {batch.productUnit}
                        </span>
                      </div>
                      <div className="flex flex-col">
                        <span className="text-gray-500 text-xs font-medium">Total Box Weight</span>
                        <span className="shrink-0 rounded-full bg-blue-50 px-2 py-1 text-xs font-medium text-blue-700">
                          {(() => {
                            const totalBoxWeight =
                              batch.boxWeightGrams * batch.numberOfBoxes;

                            return totalBoxWeight >= 1000
                              ? `${(totalBoxWeight / 1000).toFixed(2)} kg`
                              : `${totalBoxWeight.toFixed(0)} gm`;
                          })()}
                        </span>
                      </div>

                      <div className="flex flex-col">
                        <span className="text-gray-500 text-xs font-medium">Gross qty</span>
                        <span className="shrink-0 rounded-full bg-blue-50 px-2 py-1 text-xs font-medium text-blue-700">
                          {batch.grossQty / 1000} {batch.productUnit}
                        </span>
                      </div>
                    </div>
                    {/* DATE */}
                    <div className="mt-2 text-xs text-gray-500">
                      {batch.createdAt
                        ? new Date(batch.createdAt).toLocaleString("en-IN")
                        : ""}
                    </div>




                    {/* NOTE */}
                    {batch.note && (
                      <p className="mt-3 text-xs text-gray-600">
                        <span className="font-semibold">Note: </span>
                        {batch.note}
                      </p>
                    )}

                    {/* STATUS */}
                    {/* REMAINING QUANTITIES + STATUS */}
                    <div className="mt-3 border-t border-gray-100 pt-3">

                      <div className="flex flex-wrap items-center justify-between gap-3">

                        {/* REMAINING NET */}
                        <div className="flex flex-col">
                          <span className="text-gray-500 text-xs font-medium">
                            Remaining Net
                          </span>

                          <span className="rounded-full bg-green-50 px-2 py-1 text-xs font-semibold text-green-700">
                            {(
                              batch.remainingNetQty /
                              (batch.productUnit === "kg" ? 1000 : 1)
                            ).toFixed(2)}{" "}
                            {batch.productUnit}
                          </span>
                        </div>

                        {/* REMAINING GROSS */}
                        <div className="flex flex-col">
                          <span className="text-gray-500 text-xs font-medium">
                            Remaining Gross
                          </span>

                          <span className="rounded-full bg-orange-50 px-2 py-1 text-xs font-semibold text-orange-700">
                            {(
                              batch.remainingGrossQty /
                              (batch.productUnit === "kg" ? 1000 : 1)
                            ).toFixed(2)}{" "}
                            {batch.productUnit}
                          </span>
                        </div>

                        {/* STATUS */}
                        <span
                          className={`rounded-full px-2 py-1 text-xs font-medium ${batch.isClosed
                            ? "bg-gray-100 text-gray-600"
                            : "bg-green-50 text-green-700"
                            }`}
                        >
                          {batch.isClosed ? "Closed" : "Open"}
                        </span>


                        {!batch.isClosed && batch.remainingNetQty > 0 && (
                          <button
                            type="button"
                            onClick={() => {
                              setTransferBatch(batch);
                              setTransferQuantity("");
                              setTransferPackType("BOX_1KG");
                              setTransferMode("BOX");
                              setShowTransferPopup(true);
                            }}
                            className="rounded-lg bg-blue-600 px-3 py-2 text-xs font-medium text-white hover:bg-blue-700"
                          >
                            Transfer Qty
                          </button>
                        )}

                      </div>
                    </div>
                  </div>
                ))}


              </div>
            )}

          </div>
        </div>


        <div className="xl:col-span-6 min-w-0">
          <DepartmentStockTable
            departmentId={departmentId}
            departmentName={selectedDepartment?.name || ""}
            refreshKey={stockRefreshKey}
          />
        </div>

      </div>  {/* flex box end */}



      {/* Left */}
      <div className="flex flex justify-between gap-4 lg:flex-row lg:items-center">

        <div>
          <h1 className="text-xl font-semibold text-gray-500 tracking-tight">
            Production Batches
          </h1>



        </div>

        {/* Right */}
        <div className="flex flex-wrap items-center gap-3">

          <Link
            href="/admin/stock-finished/batchs"
            className="h-11 px-5 flex items-center justify-center rounded-xl bg-amber-500 text-white font-medium shadow-sm hover:bg-amber-600 transition"
          >
            View All Batches
          </Link>

          <Link
            href="/admin/stock-finished/batchs/create-departmentstock"
            className="h-11 px-5 flex items-center justify-center rounded-xl bg-slate-500 text-white font-medium shadow-sm hover:bg-slate-600 transition"
          >
            Manual Production
          </Link>

        </div>


      </div>

      {/* AVAILABILITY POPUP */}
      {showAvailability && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4"
          onClick={() => setShowAvailability(false)}
        >
          <div
            className="relative w-full max-w-7xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* POPUP HEADER */}
            <div className="sticky top-0 z-10 flex items-center justify-between border-b bg-white px-5 py-4">
              <h2 className="text-lg font-semibold text-gray-800">
                Production Availability
              </h2>

              <button
                type="button"
                onClick={() => setShowAvailability(false)}
                className="flex h-9 w-9 items-center justify-center rounded-full text-xl text-gray-500 hover:bg-gray-100 hover:text-red-600"
              >
                ×
              </button>
            </div>

            {/* ESTIMATE COMPONENT */}
            <div className="p-5">
              <ProductionEstimateFormFast
                selectedProduct={selectedProduct}
                quantity={productionQuantity}
                transactionUnit={transactionUnit}
                departmentId={departmentId}
              />
            </div>
          </div>
        </div>
      )}


      {/* TRANSFER QUANTITY POPUP */}
      {showTransferPopup && transferBatch && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">

          <div className="w-full max-w-md rounded-xl bg-white p-5 shadow-xl">

            {/* HEADER */}
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-800">
                Transfer Production
              </h2>

              <button
                type="button"
                onClick={() => setShowTransferPopup(false)}
                className="text-xl text-gray-400 hover:text-gray-700"
              >
                &times;
              </button>
            </div>

            {/* PRODUCT DETAILS */}
            <div className="mb-4 rounded-lg bg-gray-50 p-3">
              <p className="text-sm font-semibold text-gray-800">
                {transferBatch.productName}
              </p>

              <div className="mt-2 flex justify-between text-xs text-gray-600">
                <span>Available Net Qty</span>
                <span className="font-semibold text-green-700">
                  {(
                    transferBatch.remainingNetQty /
                    (transferBatch.productUnit === "kg" ? 1000 : 1)
                  ).toFixed(2)}{" "}
                  {transferBatch.productUnit}
                </span>
              </div>

              <div className="mt-1 flex justify-between text-xs text-gray-600">
                <span>Available Gross Qty</span>
                <span className="font-semibold text-orange-700">
                  {(
                    transferBatch.remainingGrossQty /
                    (transferBatch.productUnit === "kg" ? 1000 : 1)
                  ).toFixed(2)}{" "}
                  {transferBatch.productUnit}
                </span>
              </div>
            </div>

            {/* TRANSFER BUTTON */}

            <div className="mt-4 flex flex-col gap-2">
              <label className="block text-sm font-medium text-gray-700">
                Select Pack
              </label>

              <select
                value={transferPackType}
                onChange={(e) => {
                  setTransferPackType(
                    e.target.value as "NONE" | "BOX_1KG" | "BOX_5KG"
                  );
                }}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
              >
                <option value="NONE">None</option>
                <option value="BOX_1KG">1 kg Box (250 g)</option>
                <option value="BOX_5KG">5 kg Box (350 g)</option>
              </select>
            </div>

            {/* TRANSFER INPUT */}
            {/* TRANSFER MODE + INPUT */}
            <div className="mt-4">

              <div className="mb-2 flex items-center justify-between gap-2">

                <label className="text-sm font-medium text-gray-700">
                  {transferMode === "BOX"
                    ? "Number of Boxes"
                    : transferMode === "GROSS"
                      ? `Transfer Gross Qty (${transferBatch.productUnit})`
                      : `Transfer Net Qty (${transferBatch.productUnit})`}
                </label>

                <select
                  value={transferMode}
                  onChange={(e) => {
                    setTransferMode(
                      e.target.value as "BOX" | "GROSS" | "NET"
                    );
                    setTransferQuantity("");
                  }}
                  className="rounded-lg border border-gray-300 px-2 py-1.5 text-xs font-medium"
                >
                  <option value="BOX">Box</option>
                  <option value="GROSS">Gross Qty</option>
                  {/* <option value="NET">Net Qty</option> */}
                </select>

              </div>

              <input
                type="number"
                min="0"
                step={transferMode === "BOX" ? "1" : "any"}
                value={transferQuantity}
                onChange={(e) => setTransferQuantity(e.target.value)}
                placeholder={
                  transferMode === "BOX"
                    ? "Enter number of boxes"
                    : "Enter transfer quantity"
                }
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
              />

            </div>

            <div className="mt-3 rounded-lg bg-blue-50 p-3 text-xs space-y-2">

              <div className="flex justify-between">
                <span>Number of Boxes</span>
                <strong>{transferBoxCount.toFixed(2)}</strong>
              </div>

              <div className="flex justify-between">
                <span>Packaging Weight</span>
                <strong>{transferTotalBoxWeight.toFixed(0)} gm</strong>
              </div>

              <div className="flex justify-between">
                <span>Net Deduction</span>
                <strong>{(transferNetGrams / 1000).toFixed(3)} kg</strong>
              </div>

              <div className="flex justify-between">
                <span>Gross Deduction</span>
                <strong>{(transferGrossGrams / 1000).toFixed(3)} kg</strong>
              </div>

            </div>

            {/* BUTTONS */}
            <div className="mt-5 flex justify-end gap-2">

              <button
                type="button"
                onClick={() => setShowTransferPopup(false)}
                className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>

              {/* <pre className="mt-2 rounded bg-gray-100 p-2 text-xs">
  {JSON.stringify(
    {
      productUnit: transferBatch?.productUnit,
      transferQuantity,
      transferMode,
      transferPackType,
      transferInputValue,
      transferInputGrams,
      transferBoxCount,
      transferNetGrams,
      transferGrossGrams,
      transferExceedsNet,
      transferExceedsGross,
      transferUnitSupported,
      transferBoxWithoutPack,
      transferIsInvalid,
    },
    null,
    2
  )}
</pre> */}

              <button
                type="button"
                disabled={transferIsInvalid || isTransferring}
                onClick={async () => {
                  if (transferIsInvalid || !transferBatch || isTransferring) return;

                  setIsTransferring(true);

                  try {
                    const result = await transferProductionBatchQty({
                      batchId: transferBatch.id,
                      netDeductionGrams: transferNetGrams,
                      grossDeductionGrams: transferGrossGrams,
                      departmentId: departmentId,
                    });

                    if (!result.success) {
                      toast.error(result.message);
                      return;
                    }

                    setShowTransferPopup(false);
                    setTransferBatch(null);
                    setTransferQuantity("");

                    await refreshDepartmentBatches();

                    setStockRefreshKey((prev) => prev + 1);

                    toast.success(result.message);

                  } catch (error: any) {
                    console.error("Transfer error:", error);
                    toast.error(error.message || "Transfer failed.");
                  } finally {
                    setIsTransferring(false);
                  }
                }}
                className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isTransferring ? "Transferring..." : "Transfer Qty"}
              </button>

            </div>



            {transferExceedsNet && (
              <p className="mt-2 rounded-lg bg-red-50 p-2 text-xs font-medium text-red-600">
                Transfer net quantity cannot exceed available net quantity.
              </p>
            )}

            {transferExceedsGross && (
              <p className="mt-2 rounded-lg bg-red-50 p-2 text-xs font-medium text-red-600">
                Transfer gross quantity cannot exceed available gross quantity.
              </p>
            )}</div>
        </div>
      )}




    </div>
  );
}
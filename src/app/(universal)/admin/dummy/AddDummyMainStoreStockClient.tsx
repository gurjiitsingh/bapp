
"use client";

import React, { useState } from "react";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { addDummyMainStoreStock } from "../../action/clean/addDummyMainStoreStock";
 

export default function AddDummyMainStoreStockClient() {
  const [quantity, setQuantity] = useState("10");
  const [processing, setProcessing] = useState(false);

  const handleSubmit = async () => {
    const qty = Number(quantity);

    if (!Number.isFinite(qty) || qty <= 0) {
      toast.error("Enter a valid quantity");
      return;
    }

    if (!window.confirm(
      `Add ${qty} units to every Main Store product location?`
    )) {
      return;
    }

    try {
      setProcessing(true);

      const result = await addDummyMainStoreStock(qty);

      if (!result.success) {
        toast.error(result.message);
        return;
      }

      toast.success(
        `Successfully updated ${result.locationsUpdated} products`
      );

      console.log("DUMMY STOCK RESULT:", result);

    } catch (error) {
      console.error(error);
      toast.error("Failed to update Main Store stock");
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="max-w-xl space-y-5 rounded-lg border p-5">

      <div>
        <h2 className="text-lg font-semibold">
          Add Dummy Main Store Stock
        </h2>

        <p className="text-sm text-muted-foreground mt-1">
          Adds the entered quantity to every existing Main Store
          product stock location.
        </p>
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium">
          Quantity to Add Per Product
        </label>

        <Input
          type="number"
          min="0.01"
          step="any"
          value={quantity}
          onChange={(e) => setQuantity(e.target.value)}
          placeholder="Enter quantity"
          disabled={processing}
        />

        <p className="text-xs text-muted-foreground">
          Example: Enter 10 to add 10 units to each product.
        </p>
      </div>

      <Button
        type="button"
        onClick={handleSubmit}
        disabled={processing || !quantity}
        className="w-full"
      >
        {processing ? "Updating Stock..." : "Add Dummy Stock"}
      </Button>

    </div>
  );
}

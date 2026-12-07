
"use client";

import { useState } from "react";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
} from "@/components/ui/dialog";

import { Button } from "@/components/ui/button";
import { MapPin } from "lucide-react";

import { ProductStockType } from "@/lib/types/productStockType";
import ProductLocationStockClient from "./ProductLocationStockClient";

type Props = {
  product: ProductStockType;
};

export default function ProductLocationStockDialog({
  product,
}: Props) {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          type="button"
          size="sm"
          variant="outline"
          className="border-blue-300 text-blue-700 hover:bg-blue-50"
        >
          <MapPin className="h-4 w-4 mr-1" />
          Location Stock
        </Button>
      </DialogTrigger>

      <DialogContent className="bg-slate-100 max-w-6xl w-[95vw] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Product Location Stock</DialogTitle>
          <DialogDescription>
            View and manage stock locations for {product.name}.
          </DialogDescription>
        </DialogHeader>

        <ProductLocationStockClient product={product} />
      </DialogContent>
    </Dialog>
  );
}

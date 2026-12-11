import { z } from "zod";

export type ProductStock = {
  id: string; // SAME as productId

  // SNAPSHOT (avoid joins)
  name: string;
  nameL1?: string;
  nameL2?: string;
  sortOrder?: number;
  image?: string;
  categoryId?: string;
  categoryName?: string;
stockValue:number;
  // INVENTORY CORE
  productMode: "raw_stock" | "finished_stock" | "simple";

  currentStock: number;
  minStock: number;

  // TRACKING
  sku?: string;
  barcode?: string;


  sellingPrice: number;  // 👈 from product.price
  wholesalePrice?: number;    // optional
  costPrice: number;     // 👈 internal cost
  avgCost?: number;      // 👈 future calculation
  sellingUnit: string;

  // 🔁 CONTROL
  priceSyncEnabled: boolean; // 👈 VERY IMPORTANT

  trackInventory?: boolean;
  allowNegativeStock?: boolean;

  // META
  updatedAt?: number;
};
export type ProductStockType = {
  id: string;

  stockValue: number;
sortOrder?: number;
  // PRODUCT NAMES
  name: string;       // English
  nameL1?: string;     // Global Language 1
  nameL2?: string;     // Global Language 2

  // SNAPSHOT
  image?: string;
  categoryId?: string;
  categoryName?: string;

  // INVENTORY CORE
  productMode: "raw_stock" | "finished_stock" | "simple";

  currentStock: number;
  minStock: number;

  // TRACKING
  sku?: string;
  barcode?: string;

  sellingPrice: number;
  wholesalePrice?: number;
  costPrice: number;
  avgCost?: number;
  sellingUnit: string;

  // CONTROL
  priceSyncEnabled: boolean;

  trackInventory?: boolean;
  allowNegativeStock?: boolean;

  // META
  updatedAt?: number;
};

export type AddProductStockInput = {
  id: string;
  sortOrder?: number;
  name: string;
  nameL1?: string;
  nameL2?: string;
  productMode: "raw_stock" | "finished_stock" | "simple";

  sellingPrice: number;
  costPrice: number;

  sellingUnit?: string;

  sku?: string;
  barcode?: string;

  categoryId?: string;
  categoryName?: string;
};
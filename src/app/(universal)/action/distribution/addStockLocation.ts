"use server";

import { adminDb } from "@/lib/firebaseAdmin";

import { StockLocationType } from "@/lib/types/distribution/StockLocationType";
import { StorageType } from "@/lib/types/distribution/StorageType";
import admin from "firebase-admin";

type AddStockLocationProps = {
  tx: FirebaseFirestore.Transaction;

  stockLocation: FirebaseFirestore.DocumentSnapshot;

  productId: string;
  productName: string;
   departmentId:string,
  departmentName:string,
  productImage?: string;
  sellingPrice: number;
  wholesalePrice: number;
  costPrice: number;
  avgCost:  number;

  categoryId?: string;
  categoryName?: string;

  productMode: "raw_stock" | "finished_stock" | "simple";

  locationType: StorageType;
  locationRef: string;

  quantity: number;
};



export async function addStockLocationTx({
  tx,
  stockLocation,

  productId,
  productName,
  productImage,
   departmentId,
  departmentName,
  sellingPrice =0,
  wholesalePrice = 0,
  costPrice = 0,
  avgCost = 0,
  productMode,

  locationType,
  locationRef,

  quantity,
}: AddStockLocationProps) {
  const id = `${productId}_${locationType}_${locationRef}`;
 
  const ref = stockLocation.ref;
  

  if (!stockLocation.exists) {
 const data: StockLocationType = {
  id,
  productId,
  productName,
  // nameL1: "",
  // nameL2: "",
   departmentId,
  departmentName,
  image: productImage,
  sellingPrice,
  wholesalePrice,
  costPrice,
  avgCost,
  // categoryId,
  // categoryName,
  productMode,
  locationType,
  locationRef,
  quantity,
  updatedAt: Date.now(),
};
    
    

    tx.set(ref, data);
    return;
  }

  tx.update(ref, {
     departmentId,
  departmentName,
    quantity: admin.firestore.FieldValue.increment(quantity),
    updatedAt: Date.now(),
  });
}
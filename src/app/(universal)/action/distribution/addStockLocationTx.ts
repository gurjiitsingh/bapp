
"use server";

import { adminDb } from "@/lib/firebaseAdmin";
import { StockLocationType } from "@/lib/types/distribution/StockLocationType";
import admin from "firebase-admin";

type AddStockLocationProps = {
  tx: FirebaseFirestore.Transaction;
  existing: StockLocationType | null | undefined;

  // Trip information
  tripId?: string;
  tripNo?: string;
} & Omit<StockLocationType, "id" | "updatedAt">;

export async function addStockLocation({
  tx,
  existing,
  productId,
  productName,
  nameL1,
  nameL2,
  image,
  sellingPrice,
  wholesalePrice,
  costPrice,
  avgCost,
  locationType,
  locationRef,
  quantity,
  tripId,
  tripNo,
}: AddStockLocationProps) {
  const id = `${productId}_${locationType}_${locationRef}`;

  const ref = adminDb.collection("stockLocation").doc(id);

  // =========================================
  // UPDATE EXISTING STOCK LOCATION
  // =========================================

  if (existing) {
    tx.update(ref, {
      quantity: admin.firestore.FieldValue.increment(quantity),

      productName,
      nameL1: nameL1 ?? "",
      nameL2: nameL2 ?? "",
      image: image ?? "",

      sellingPrice,
      wholesalePrice,
      costPrice,
      avgCost,

      // Trip information
      ...(tripId ? { tripId } : {}),
      ...(tripNo ? { tripNo } : {}),

      updatedAt: Date.now(),
    });

    return;
  }

  // =========================================
  // CREATE NEW STOCK LOCATION
  // =========================================

  const data: StockLocationType = {
    id,
    productId,
    productName,

    nameL1: nameL1 ?? "",
    nameL2: nameL2 ?? "",
    image: image ?? "",

    sellingPrice,
    wholesalePrice,
    costPrice,
    avgCost,

    locationType,
    locationRef,
    quantity,

    // Trip information
    tripId,
    tripNo,

    updatedAt: Date.now(),
  };

  tx.set(ref, data);
}




// "use server";

// import { adminDb } from "@/lib/firebaseAdmin";
// import { StockLocationType } from "@/lib/types/distribution/StockLocationType";
// import { StorageType } from "@/lib/types/distribution/StorageType";
// import admin from "firebase-admin";

// type AddStockLocationProps = {
//   tx: FirebaseFirestore.Transaction;
//   existing: StockLocationType | null | undefined;
// } & Omit<StockLocationType, "id" | "updatedAt">;

// export async function addStockLocation({
//   tx,
//   existing,
//   productId,
//   productName,
//   nameL1,
//   nameL2,
//   image,
//   sellingPrice,
//   wholesalePrice,
//   costPrice,
//   avgCost,
//   locationType,
//   locationRef,
//   quantity,
// }: AddStockLocationProps) {
//   const id = `${productId}_${locationType}_${locationRef}`;

//   const ref = adminDb.collection("stockLocation").doc(id);

//   if (existing) {
//     tx.update(ref, {
//       quantity: admin.firestore.FieldValue.increment(quantity),

//       productName,
//       nameL1: nameL1 ?? "",
//       nameL2: nameL2 ?? "",
//       image: image ?? "",

//       sellingPrice,
//       wholesalePrice,
//       costPrice,
//       avgCost,

//       updatedAt: Date.now(),
//     });

//     return;
//   }

//   const data: StockLocationType = {
//     id,
//     productId,
//     productName,

//     nameL1: nameL1 ?? "",
//     nameL2: nameL2 ?? "",
//     image: image ?? "",

//     sellingPrice,
//     wholesalePrice,
//     costPrice,
//     avgCost,

//     locationType,
//     locationRef,
//     quantity,

//     updatedAt: Date.now(),
//   };

//   tx.set(ref, data);
// }




// // "use server";

// // import { adminDb } from "@/lib/firebaseAdmin";
// // import { StockLocationType } from "@/lib/types/distribution/StockLocationType";
// // import { StorageType } from "@/lib/types/distribution/StorageType";
// // import admin from "firebase-admin";

 

// // type AddStockLocationProps = {
// //   tx: FirebaseFirestore.Transaction;
// //   existing: StockLocationType | null | undefined;
// // } & Omit<StockLocationType, "id" | "updatedAt">;

// // export async function addStockLocation({
// //   tx,
// //   existing,
// //   productId,
// //   productName,
// //     sellingPrice,
// //       wholesalePrice,
// //       costPrice,
// //       avgCost,
// // //  productMode,
// //   locationType,
// //   locationRef,
// //   quantity,
// // }: AddStockLocationProps) {
// //   const id = `${productId}_${locationType}_${locationRef}`;

// //   const ref = adminDb.collection("stockLocation").doc(id);

// //   if (existing) {
// //     tx.update(ref, {
// //       quantity: admin.firestore.FieldValue.increment(quantity),
// //       updatedAt: Date.now(),
// //     });

// //     return;
// //   }

// //   const data: StockLocationType = {
// //     id,

// //     productId,
    
// //     productName,
// //   //   nameL1: "",
// //   // nameL2: "",
// //       sellingPrice,
// //       wholesalePrice,
// //       costPrice,
// //       avgCost,

// //   //  productMode,

// //     locationType,
// //     locationRef,

// //     quantity,

// //     updatedAt: Date.now(),
// //   };

// //   tx.set(ref, data);
// // }
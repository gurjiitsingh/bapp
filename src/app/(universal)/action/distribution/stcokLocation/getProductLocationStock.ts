"use server";

import { adminDb } from "@/lib/firebaseAdmin";
import { ProductLocationStockResponse, ProductLocationStockType } from "@/lib/types/distribution/StockLocationType";
 

export async function getProductLocationStock(
  productId: string
): Promise<ProductLocationStockResponse> {
  try {
    if (!productId?.trim()) {
      return {
        success: false,
        data: [],
        message: "Product ID is required",
      };
    }

    const [stockSnapshot, vehicleSnapshot] = await Promise.all([
      adminDb
        .collection("stockLocation")
        .where("productId", "==", productId)
        .get(),

      adminDb
        .collection("stockLocations")
        .where("active", "==", true)
        .get(),
    ]);

    const vehicleMap = new Map(
      vehicleSnapshot.docs.map((doc) => {
        const vehicle = doc.data();

        return [
          doc.id,
          {
            vehicleName: vehicle.name || "",
            vehicleNumber: vehicle.vehicleNumber || "",
            locationCode: vehicle.locationCode || "",
            responsiblePersonName:
              vehicle.responsiblePersonName || "",
          },
        ] as const;
      })
    );

    const locations: ProductLocationStockType[] =
      stockSnapshot.docs.map((doc) => {
        const item = doc.data();

        const vehicle =
          item.locationType === "TRUCK"
            ? vehicleMap.get(item.locationRef)
            : undefined;

        return {
          ...item,
          id: doc.id,

          vehicleName: vehicle?.vehicleName || "",
          vehicleNumber: vehicle?.vehicleNumber || "",
          vehicleLocationCode: vehicle?.locationCode || "",
          responsiblePersonName:
            vehicle?.responsiblePersonName || "",

          displayLocation:
            item.locationType === "TRUCK"
              ? vehicle?.vehicleName || item.locationRef
              : item.locationRef === "MAIN"
                ? "Main Store"
                : item.locationRef,
        } as ProductLocationStockType;
      });

    return {
      success: true,
      data: locations,
    };
  } catch (error) {
    console.error("getProductLocationStock error:", error);

    return {
      success: false,
      data: [],
      message: "Failed to fetch product location stock",
    };
  }
}



export async function updateProductLocationStockQuantity(
  stockLocationId: string,
  quantity: number
) {
  try {
    if (!stockLocationId?.trim()) {
      return {
        success: false,
        message: "Stock location ID is required",
      };
    }

    if (!Number.isFinite(quantity) || quantity < 0) {
      return {
        success: false,
        message: "Please enter a valid quantity",
      };
    }

    const stockRef = adminDb
      .collection("stockLocation")
      .doc(stockLocationId);

    const stockDoc = await stockRef.get();

    if (!stockDoc.exists) {
      return {
        success: false,
        message: "Stock location record not found",
      };
    }

    await stockRef.update({
      quantity: quantity,
    });

    return {
      success: true,
      message: "Stock quantity updated successfully",
    };
  } catch (error) {
    console.error("updateProductLocationStockQuantity error:", error);

    return {
      success: false,
      message: "Failed to update stock quantity",
    };
  }
}

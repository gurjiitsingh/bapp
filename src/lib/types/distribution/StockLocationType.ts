import { StorageType } from "./StorageType";

export type StockLocationType = {
  id: string; // `${productId}_${locationType}_${locationRef}`
  sortOrder?: number;
  productId: string;
  productMode?: string;
  // Snapshot
  productName: string;
  nameL1?: string;
  nameL2?: string;
   departmentId?:string,
  departmentName?:string,
  image?: string;
  sellingPrice: number;
  wholesalePrice: number;
  costPrice: number;
  avgCost: number;
  categoryId?: string;
  categoryName?: string;

  locationType: StorageType;
  locationRef: string; // MAIN, VAN01, WH01

  tripId?: String;
  tripNo?: String;
  quantity: number;

  updatedAt: number;
};




export type ProductLocationStockType = StockLocationType & {
  // Vehicle master details
  vehicleName: string;
  vehicleNumber: string;
  vehicleLocationCode: string;
  responsiblePersonName: string;

  // Display
  displayLocation: string;
};

export type ProductLocationStockResponse = {
  success: boolean;
  data: ProductLocationStockType[];
  message?: string;
};
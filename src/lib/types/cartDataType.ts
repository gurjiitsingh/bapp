import { ProductType } from "./productType";




export type cartModifierItem = {
  id: string;
  name: string;
  price: number;
  groupId: string;
  groupName: string;
};

export type cartProductType = {
  id: string; // selected product (variant or normal)
  uniqueKey?: string;
  productMode?: string;
  price: number;
  basePrice?: number;
 
  quantity: number;
  currentStock: number | null;

  categoryId: string;
  productCat: string;

  name: string;
  image: string;

  taxRate: number | undefined;
  taxType: "inclusive" | "exclusive" | undefined;

  // ✅ OPTIONAL but useful
  parentProductId?: string; // main pizza id

  modifiers?: cartModifierItem[];

  note?: string;
};


// export type cartProductType = {
//   id: string ;
//   price: number;
//   quantity: number;
//   currentStock: number | null;
//   categoryId: string;
//   productCat: string;
//   name: string;
//   image: string;
//   taxRate: number | undefined;
//   taxType: "inclusive" | "exclusive" | undefined;

// // variantId?: string;
// // variantName?: string;
// // notes?: string;
// };

export type newOrderConditionType = {
  success: boolean;
  message: string;
};

export type CartItem = {
  id: string;
  name: string;
  price: number;
  quantity: number;
  currentStock: number | null;
  productMode?: string;
  // category + tax info copied from product
  categoryId: string;
  productCat: string;
  taxRate?: number;
  taxType?: 'inclusive' | 'exclusive';
  image: string;

  modifiers?: cartModifierItem[];
  note?: string; 
};

export type CartItemWithTax = CartItem & {
  itemSubtotal:number;
  taxAmount: number;   // per one item
  taxTotal: number;    // tax * quantity
  finalPrice: number;  // price + tax
  finalTotal: number;  // finalPrice * quantity
};

export type cartDataT = {
  productDesc: string;
  productCat: string;
  id: string;
  image: string;
  isFeatured: boolean;
  name: string;
  uniqueKey: string;
  modifiers?: cartModifierItem[];

  note?: string;
  price: number;
  basePrice: number;
  purchaseSession: string | null;
  quantity: number;
  status: string;
};




// export type ProductType ={
//   name: string;
//    price: string;
//     productCat: string;
//      productDesc: string;
//       image:string;
//        isFeatured?: boolean | undefined;
//       }

export type purchaseDataT = {
  userId: string | undefined;

  cartData?: ProductType[];
  total?: number;
  totalDiscountG?: number;

  address: {
    firstName: string;
    lastName: string;

    userId: string | undefined;
    email: string;
    mobNo: string;

    addressLine1: string | undefined;
    addressLine2: string | undefined;

    city: string;
    state: string;
    zipCode: string;

    // Spain / additional address fields
    portal?: string;
    staircase?: string;
    floor?: string;
    door?: string;
    deliveryNotes?: string;
  };
};

export type orderDataType = {
  // -----------------------------
  // BASIC INFO
  // -----------------------------
  userId: string;                  // Customer ID
  customerName: string;
  customerPhone?: string;          //  NEW (important)
  email: string;

  tableNo: string | null;          // Only for DINE_IN
 orderType:
  | "DELIVERY"
  | "PICKUP"
  | "DINE_IN"
  | "TAKEAWAY"
  | "ONLINE"
  | "ONLINE-PICKUP"
  | "ONLINE-DELIVERY";

  // -----------------------------
  // CART SNAPSHOT (REQUIRED)
  // -----------------------------
  cartData: cartProductType[];

  // -----------------------------
  // REQUIRED LEGACY TOTALS
  // -----------------------------
  totalDiscountG: number;
  couponFlat: number;

  // -----------------------------
  // ORDER INFO
  // -----------------------------
  addressId: string;

  // -----------------------------
  // DELIVERY ADDRESS (FLAT SNAPSHOT)
  // -----------------------------
  deliveryAddressLine1?: string;   //  NEW
  deliveryAddressLine2?: string;   //  NEW
  deliveryCity?: string;           //  NEW
  deliveryState?: string;          //  NEW
  deliveryZipcode?: string;        //  NEW

  // -----------------------------
  // PAYMENT
  // -----------------------------
  paymentType: string;             // CASH | UPI | CARD | ONLINE | PAYPAL | STRIPE
  paymentStatus?: "PAID" | "UNPAID" | "FAILED" | "PENDING";

  // -----------------------------
  // TOTALS
  // -----------------------------
  itemTotal: number;
  deliveryFee: number;

  // -----------------------------
  //  NEW CLEAN TOTALS (OPTIONAL)
  // -----------------------------
  discountTotal?: number;
  taxTotal?: number;
  subTotal?: number;
  grandTotal?: number;

  // -----------------------------
  // DISCOUNTS (LEGACY + CLEAN)
  // -----------------------------
  calcouponPercent: number;
  flatcouponPercent: number;
  couponPercentPercentL: number;
  couponCode: string | undefined;

  pickUpDiscountPercentL: number;
  calculatedPickUpDiscountL: number;

  // -----------------------------
  // FLAGS
  // -----------------------------
  noOffers: boolean;

  // -----------------------------
  // SYSTEM / SOURCE
  // -----------------------------
  source?: "POS" | "WEB";
  orderStatus?: "NEW" | "ACCEPTED" | "COMPLETED" | "CANCELLED";
  printed?: boolean;

  // -----------------------------
  // SCHEDULING
  // -----------------------------
  isScheduled?: boolean;
  scheduledAt: string | null;
};



// export type OrderProductType = {
//   id: string;
//   orderMasterId: string;

//   name: string;
//   price: number;
//   quantity: number;

//   taxRate: number;
//   taxType: "inclusive" | "exclusive";
//   taxAmount: number;
//   taxTotal: number;

//   finalPrice: number;
//   finalTotal: number;

//   categoryId: string;
//   productCat: string;
//   image: string;

//   status: string;
// };

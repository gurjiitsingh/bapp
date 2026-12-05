import { auth } from "@/auth";


// import { fetchCustomer } from "@/app/(universal)/action/stock-finished/inventorySupplier/fetchCustomer";
import { fetchProductsStock } from "@/app/(universal)/action/products/fetchProductsStock";
import { getVehicles } from "@/app/(universal)/action/distribution/getVehicles";
import { getStockLocationsAll } from "@/app/(universal)/action/distribution/getStockLocationsAll";
import { fetchCustomer } from "@/app/(universal)/action/stock-finished/customer/fetchCustomer";


import DriverDashboard from "./DriverDashboard";
import TruckDeliverySale from "./TruckDeliverySale";
 

export default async function DriverPage() {
  const session = await auth();

 

    console.log("sessin--------------",session)

      const [vehicles, factoryStock] = await Promise.all([
        getVehicles(),
        getStockLocationsAll({
          locationType: "STORE",
          locationRef: "MAIN",
        }),
      ]);
    
       const customers =
          await fetchCustomer();

  return (
     <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
      {/* <DriverDashboard
        userName={session?.user?.name || "Driver"}
        products={products}
        customers={customers}
      /> */}
       <TruckDeliverySale
            vehicles={vehicles}
            factoryStock={factoryStock}
            customers ={customers}
          />
    </div>
  ); 
}
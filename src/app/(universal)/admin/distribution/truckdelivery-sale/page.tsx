import { getVehicles } from "@/app/(universal)/action/distribution/getVehicles";
import { getStockLocationsAll } from "@/app/(universal)/action/distribution/getStockLocationsAll";
import { fetchCustomer } from "@/app/(universal)/action/stock-finished/customer/fetchCustomer";

import TruckDeliverySale from "./TruckDeliverySale";

export default async function Page() {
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
    <TruckDeliverySale
      vehicles={vehicles}
      factoryStock={factoryStock}
      customers ={customers}
    />
  );
}
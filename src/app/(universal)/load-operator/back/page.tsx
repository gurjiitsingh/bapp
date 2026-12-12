
import { auth } from "@/auth";

import { getVehicles } from "@/app/(universal)/action/distribution/getVehicles";
import { getStockLocationsAll } from "@/app/(universal)/action/distribution/getStockLocationsAll";
import { fetchCustomer } from "@/app/(universal)/action/stock-finished/customer/fetchCustomer";

import DriverTopBar from "./DriverTopBar";
import DriverFlow from "./DriverFlow";
import OperatorLoadNavigation from "../OperatorLoadNavigation";

export default async function DriverPage() {
  const session = await auth();

  console.log("Driver Session:", session);

  const [vehicles, factoryStock, customers] = await Promise.all([
    getVehicles(),

    getStockLocationsAll({
      locationType: "STORE",
      locationRef: "MAIN",
    }),

    fetchCustomer(),
  ]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">

      {/* Mobile App Top Bar */}
      <OperatorLoadNavigation />

      {/* Opening Page + Sales Page */}
      <DriverFlow
        vehicles={vehicles}
        factoryStock={factoryStock}
        customers={customers}
      />

    </div>
  );
}

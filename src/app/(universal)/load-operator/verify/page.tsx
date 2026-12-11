
import { getVehicles } from "@/app/(universal)/action/distribution/getVehicles";
import { getStockLocationsAll } from "@/app/(universal)/action/distribution/getStockLocationsAll";
import { getRoutes } from "@/app/(universal)/action/distribution/sale-route/getRoutes";

import OperatorLoadTabs from "./OperatorLoadTabs";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function Page() {
  const [vehicles, routes, factoryStock] = await Promise.all([
    getVehicles(),
    getRoutes(),
    getStockLocationsAll({
      locationType: "STORE",
      locationRef: "MAIN",
    }),
  ]);

  return (
    <OperatorLoadTabs
      vehicles={vehicles}
      routes={routes}
      factoryStock={factoryStock}
    />
  );
}

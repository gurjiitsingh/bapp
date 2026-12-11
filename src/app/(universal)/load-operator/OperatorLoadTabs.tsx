"use client";

import { useRouter } from "next/navigation";

import LoadVehicleFormOperator from "./OperatorLoad";
import OperatorLoadNavigation from "./OperatorLoadNavigation";

type Props = {
  vehicles: any[];
  routes: any[];
  factoryStock: any[];
};

export default function OperatorLoadTabs({
  vehicles,
  routes,
  factoryStock,
}: Props) {
  const router = useRouter();

  const refreshData = () => {
    router.refresh();
  };

  return (
    <>
      <OperatorLoadNavigation />

      <LoadVehicleFormOperator
        vehicles={vehicles}
        routes={routes}
        factoryStock={factoryStock}
      />
    </>
  );
}
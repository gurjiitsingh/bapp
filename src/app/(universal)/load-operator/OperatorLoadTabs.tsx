
"use client";

import { useState } from "react";
import {
  Truck,
  ClipboardCheck,
} from "lucide-react";

import LoadVehicleFormOperator from "./OperatorLoad";
import VehicleLoadVerification from "./verify/VehicleLoadVerification";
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


  return (
    <>

      {/* Header */}

      <OperatorLoadNavigation />
      
      {/* LOAD VEHICLE */}

      <LoadVehicleFormOperator
        vehicles={vehicles}
        routes={routes}
        factoryStock={factoryStock}
      />

 

    </>
  );
}

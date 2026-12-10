
"use client";

import { useState } from "react";
import {
  Truck,
  ClipboardCheck,
} from "lucide-react";
import OperatorLoadNavigation from "../OperatorLoadNavigation";
import VehicleLoadVerification from "./VehicleLoadVerification";

 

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

    

      <VehicleLoadVerification
        vehicles={vehicles}
        routes={routes}
        factoryStock={factoryStock}
      />

    </>
  );
}


"use client";

import { useState } from "react";
import { Truck, CalendarDays, ArrowRight, ArrowLeft } from "lucide-react";

import { VehicleType } from "@/lib/types/distribution/VehicleType";
import { StockLocationType } from "@/lib/types/distribution/StockLocationType";
import { WholeCustomerType } from "@/lib/types/WholeSaleCustomerType";

// import TruckDeliverySale from "./TruckDeliverySale";

type Props = {
  vehicles: VehicleType[];
  factoryStock: StockLocationType[];
  customers: WholeCustomerType[];
};

export default function DriverFlow({
  vehicles,
  factoryStock,
  customers,
}: Props) {
  

 
    return (
      <>
        
        {/* <TruckDeliverySale
          vehicles={vehicles}
          factoryStock={factoryStock}
          customers={customers}
 
        /> */}
    </>
    );
 
 
}

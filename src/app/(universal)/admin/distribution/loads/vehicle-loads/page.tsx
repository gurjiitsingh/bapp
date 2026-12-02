import { getVehicleLoadReports } from "@/app/(universal)/action/distribution/reports/load/getVehicleLoadReports";
import VehicleLoadReportTable from "./VehicleLoadReportTable";





export default async function VehicleLoadsPage() {
  const result = await getVehicleLoadReports({
    limit: 100,
  });

  return (
    <div className="w-full space-y-6 p-6">

      

      <VehicleLoadReportTable
        data={result.data}
      />

    </div>
  );
}
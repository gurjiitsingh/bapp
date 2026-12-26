
import { getDepartments } from "@/app/(universal)/action/department/getDepartments";
import VehicleTripAccountsClient from "./VehicleTripAccountsClient";

export default async function VehicleTripAccountsPage() {
  const departmentsRaw = await getDepartments();

  const departments = (departmentsRaw || []).map((d: any) => ({
    id: d.id,
    name: d.name,
  }));

  return (
    <VehicleTripAccountsClient
      departments={departments}
    />
  );
}

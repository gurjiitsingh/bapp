 

import { getRoutes } from "@/app/(universal)/action/distribution/sale-route/getRoutes";
import NewWholeSaleCutomerForm from "../components/NewWholeSaleCutomerForm";

export default async function Page() {
  const allRoutes = await getRoutes();

  const activeRoutes = allRoutes.filter(
    (route) => route.status === "ACTIVE"
  );

  return (
    <NewWholeSaleCutomerForm
      routes={activeRoutes}
    />
  );
}
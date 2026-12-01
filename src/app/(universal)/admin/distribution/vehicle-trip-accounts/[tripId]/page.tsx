
import VehicleTripAccountDetailsClient from "./VehicleTripAccountDetailsClient";

type PageProps = {
  params: Promise<{
    tripId: string;
  }>;
};

export default async function VehicleTripAccountDetailsPage({
  params,
}: PageProps) {
  const { tripId } = await params;

  return (
    <VehicleTripAccountDetailsClient tripId={tripId} />
  );
}

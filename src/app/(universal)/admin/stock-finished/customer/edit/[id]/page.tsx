import { adminDb } from "@/lib/firebaseAdmin";

import EditWholeSaleCustomerForm from "./EditWholeSaleCustomerForm";

import { DistributionRoute } from "@/app/(universal)/action/distribution/sale-route/getRoutes";

type Props = {
  params: Promise<{
    id: string;
  }>;
};

export default async function Page({ params }: Props) {
  const { id } = await params;

  // Fetch customer
  const customerRef = adminDb
    .collection("wholeSaleCustomer")
    .doc(id);

  const customerSnap = await customerRef.get();

  if (!customerSnap.exists) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <div className="bg-red-50 border border-red-200 rounded-xl p-5">
          <h2 className="text-lg font-semibold text-red-700">
            Customer Not Found
          </h2>
          <p className="text-sm text-red-600 mt-1">
            The requested customer does not exist.
          </p>
        </div>
      </div>
    );
  }

  const customerData = customerSnap.data()!;

  // Fetch active distribution routes
  const routesSnap = await adminDb
    .collection("distributionRoutes")
    .where("status", "==", "ACTIVE")
    .get();

  const routes: DistributionRoute[] = routesSnap.docs.map((doc) => {
    const data = doc.data();

    return {
      id: doc.id,
      routeCode: data.routeCode || "",
      routeName: data.routeName || "",
      description: data.description || "",
      remarks: data.remarks || "",
      salesmanId: data.salesmanId || "",
      salesmanName: data.salesmanName || "",
      vehicleId: data.vehicleId || "",
      vehicleName: data.vehicleName || "",
      status: data.status,
    };
  });

  // Plain customer object for Client Component
  const customer = {
    id: customerSnap.id,
    companyName: customerData.companyName || "",
    contactPerson: customerData.contactPerson || "",
    routeId: customerData.routeId || "",
    phone: customerData.phone || "",
    email: customerData.email || "",
    address: customerData.address || "",
    city: customerData.city || "",
    state: customerData.state || "",
    pincode: customerData.pincode || "",
    gstNumber: customerData.gstNumber || "",
    panNumber: customerData.panNumber || "",
    fssaiLicenseNumber: customerData.fssaiLicenseNumber || "",
    type: customerData.type || "purchase",
    taxCollectedAtSource: customerData.taxCollectedAtSource ?? false,
    notes: customerData.notes || "",
    isActive: customerData.isActive ?? true,
  };

  return (
    <EditWholeSaleCustomerForm
      customer={customer}
      routes={routes}
    />
  );
}
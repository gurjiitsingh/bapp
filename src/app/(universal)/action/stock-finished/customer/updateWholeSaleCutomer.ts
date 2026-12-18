
"use server";

import { adminDb } from "@/lib/firebaseAdmin";
import admin from "firebase-admin";
import { revalidatePath, revalidateTag } from "next/cache";

export async function updateWholeSaleCutomer(
  customerId: string,
  formData: FormData
) {
  try {
    if (!customerId?.trim()) {
      return {
        errors: {
          general: "Customer ID is required",
        },
      };
    }

    const customerRef = adminDb
      .collection("wholeSaleCustomer")
      .doc(customerId);

    const customerSnap = await customerRef.get();

    if (!customerSnap.exists) {
      return {
        errors: {
          general: "Customer not found",
        },
      };
    }

    const companyName =
      (formData.get("companyName") as string)?.trim() || "";

    const contactPerson =
      (formData.get("contactPerson") as string)?.trim() || "";

    const routeId =
      (formData.get("routeId") as string)?.trim() || "";

    const phone =
      (formData.get("phone") as string)?.trim() || "";

    const email =
      (formData.get("email") as string)?.trim() || "";

    const address =
      (formData.get("address") as string)?.trim() || "";

    const city =
      (formData.get("city") as string)?.trim() || "";

    const state =
      (formData.get("state") as string)?.trim() || "";

    const pincode =
      (formData.get("pincode") as string)?.trim() || "";

    const gstNumber =
      (formData.get("gstNumber") as string)?.trim() || "";

    const panNumber =
      (formData.get("panNumber") as string)?.trim() || "";

    const fssaiLicenseNumber =
      (formData.get("fssaiLicenseNumber") as string)?.trim() || "";

    const type =
      (formData.get("type") as string)?.trim() || "purchase";

    const notes =
      (formData.get("notes") as string)?.trim() || "";

    const taxCollectedAtSource =
      formData.get("taxCollectedAtSource") === "true";

    const isActive =
      formData.get("isActive") === "true";

    // Validation
    if (!companyName) {
      return {
        errors: {
          companyName: "Company name is required",
        },
      };
    }

    if (!contactPerson) {
      return {
        errors: {
          contactPerson: "Contact person is required",
        },
      };
    }

    if (!phone) {
      return {
        errors: {
          phone: "Phone number is required",
        },
      };
    }

    // Validate distribution route
    let routeName = "";

    if (routeId) {
      const routeDoc = await adminDb
        .collection("distributionRoutes")
        .doc(routeId)
        .get();

      if (!routeDoc.exists) {
        return {
          errors: {
            routeId: "Selected route does not exist",
          },
        };
      }

      const routeData = routeDoc.data();

      if (routeData?.status !== "ACTIVE") {
        return {
          errors: {
            routeId: "Selected route is inactive",
          },
        };
      }

      routeName = routeData.routeName || "";
    }

    const companyNameLower = companyName.toLowerCase();

    // Duplicate check (exclude current customer)
    const existingCustomer = await adminDb
      .collection("wholeSaleCustomer")
      .where("companyNameLower", "==", companyNameLower)
      .limit(2)
      .get();

    const duplicate = existingCustomer.docs.find(
      (doc) => doc.id !== customerId
    );

    if (duplicate) {
      return {
        errors: {
          companyName: "Customer already exists",
        },
      };
    }

    // Update existing customer
    const data = {
      companyName,
      companyNameLower,

      contactPerson,
      routeId: routeId || "",
      routeName: routeName || "",

      phone,
      email,

      address,
      city,
      state,
      pincode,

      gstNumber,
      panNumber,
      fssaiLicenseNumber,

      type,
      taxCollectedAtSource,

      notes,
      isActive,

      updatedAt:
        admin.firestore.FieldValue.serverTimestamp(),
    };

    await customerRef.update(data);

    revalidateTag("wholeSaleCustomer", "max");

    revalidatePath("/admin/stock-finished/customer");
    revalidatePath("/admin/stock-finished/customer/add");
    revalidatePath(`/admin/stock-finished/customer/${customerId}`);

    return {
      success: true,
      id: customerId,
      message: "Customer updated successfully",
    };

  } catch (error) {
    console.error("❌ customer update failed:", error);

    return {
      errors: {
        general: "Could not update customer",
      },
    };
  }
}

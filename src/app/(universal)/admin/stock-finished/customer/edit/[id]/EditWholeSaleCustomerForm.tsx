
"use client";

import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { Button } from "@/components/ui/button";

import {
  TWholeCustomerSchema,
  WholeCustomerSchema,
} from "@/lib/types/WholeSaleCustomerType";

import { updateWholeSaleCutomer } from "@/app/(universal)/action/stock-finished/customer/updateWholeSaleCutomer";

import { DistributionRoute } from "@/app/(universal)/action/distribution/sale-route/getRoutes";
import toast from "react-hot-toast";

type CustomerData = Partial<TWholeCustomerSchema> & {
  id: string;
  routeName?: string;
};

type Props = {
  customer: CustomerData;
  routes: DistributionRoute[];
};

const EditWholeSaleCustomerForm = ({
  customer,
  routes,
}: Props) => {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<TWholeCustomerSchema>({
    resolver: zodResolver(WholeCustomerSchema),

    defaultValues: {
      companyName: customer.companyName || "",
      contactPerson: customer.contactPerson || "",
      routeId: customer.routeId || "",
      phone: customer.phone || "",
      email: customer.email || "",

      address: customer.address || "",
      city: customer.city || "",
      state: customer.state || "",
      pincode: customer.pincode || "",

      gstNumber: customer.gstNumber || "",
      panNumber: customer.panNumber || "",
      fssaiLicenseNumber: customer.fssaiLicenseNumber || "",

      type: customer.type || "purchase",

      taxCollectedAtSource: customer.taxCollectedAtSource ?? false,

      notes: customer.notes || "",
      isActive: customer.isActive ?? true,
    },
  });

  // Update form values if another customer is loaded
  useEffect(() => {
    reset({
      companyName: customer.companyName || "",
      contactPerson: customer.contactPerson || "",
      routeId: customer.routeId || "",
      phone: customer.phone || "",
      email: customer.email || "",

      address: customer.address || "",
      city: customer.city || "",
      state: customer.state || "",
      pincode: customer.pincode || "",

      gstNumber: customer.gstNumber || "",
      panNumber: customer.panNumber || "",
      fssaiLicenseNumber: customer.fssaiLicenseNumber || "",

      type: customer.type || "purchase",

      taxCollectedAtSource: customer.taxCollectedAtSource ?? false,

      notes: customer.notes || "",
      isActive: customer.isActive ?? true,
    });
  }, [customer, reset]);

  async function onSubmit(data: TWholeCustomerSchema) {
    if (isSubmitting) return;

    if (!customer?.id) {
      alert("Customer ID is missing");
      return;
    }

    setIsSubmitting(true);

    try {
      const formData = new FormData();

      Object.entries(data).forEach(([key, value]) => {
        formData.append(key, String(value ?? ""));
      });

      const result = await updateWholeSaleCutomer(
        customer.id,
        formData
      );

      if (result?.errors) {
        const errorMessage =
          result.errors.general ||
          result.errors.companyName ||
          result.errors.contactPerson ||
          result.errors.phone ||
          result.errors.routeId ||
          "Could not update customer";

        alert(errorMessage);
        return;
      }

      if (result?.success) {
        toast("Customer updated successfully");
      }
    } catch (error) {
      console.error("Customer update failed:", error);
      alert("Something went wrong while updating customer");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="max-w-7xl mx-auto p-4 md:p-6"
    >
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800">
          Edit Customer
        </h1>

        <p className="text-sm text-gray-500 mt-1">
          Update customer information and sales settings
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">

        {/* LEFT */}
        <div className="xl:col-span-2 flex flex-col gap-5">

          {/* Company Details */}
          <div className="bg-white border border-gray-100 rounded-2xl shadow-sm p-5">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">
              Company Details
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

              <div>
                <label className="label-style-4">
                  Company Name *
                </label>

                <input
                  {...register("companyName")}
                  placeholder="ABC Foods Pvt Ltd"
                  className="input-style-4 mt-1"
                />

                {errors.companyName && (
                  <p className="text-xs text-red-500 mt-1">
                    {errors.companyName.message}
                  </p>
                )}
              </div>

              <div>
                <label className="label-style-4">
                  Contact Person *
                </label>

                <input
                  {...register("contactPerson")}
                  placeholder="John Smith"
                  className="input-style-4 mt-1"
                />

                {errors.contactPerson && (
                  <p className="text-xs text-red-500 mt-1">
                    {errors.contactPerson.message}
                  </p>
                )}
              </div>

            </div>
          </div>

          {/* Distribution Route */}
          <div className="bg-white border border-gray-100 rounded-2xl shadow-sm p-5">

            <div className="flex items-center gap-3 mb-4">
              <div className="h-10 w-10 rounded-xl bg-blue-50 flex items-center justify-center">
                <span className="text-blue-600 text-lg">↗</span>
              </div>

              <div>
                <h2 className="text-lg font-semibold text-gray-800">
                  Distribution Route
                </h2>

                <p className="text-xs text-gray-500">
                  Customer delivery assignment
                </p>
              </div>
            </div>

            <label className="label-style-4">
              Select Route
            </label>

            <select
              {...register("routeId")}
              className="input-style-4 mt-1"
            >
              <option value="">
                No Route - Customer Self Pickup
              </option>

              {routes.map((route) => (
                <option key={route.id} value={route.id}>
                  {route.routeCode} - {route.routeName}
                  {route.salesmanName
                    ? ` (${route.salesmanName})`
                    : ""}
                </option>
              ))}
            </select>

            <p className="text-xs text-gray-500 mt-2">
              Leave blank if the customer collects goods themselves
              or does not belong to any distribution route.
            </p>

            {errors.routeId && (
              <p className="text-xs text-red-500 mt-1">
                {errors.routeId.message}
              </p>
            )}

            {routes.length === 0 && (
              <p className="text-xs text-orange-600 mt-2">
                No active routes available.
              </p>
            )}
          </div>

          {/* Contact Information */}
          <div className="bg-white border border-gray-100 rounded-2xl shadow-sm p-5">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">
              Contact Information
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

              <div>
                <label className="label-style-4">
                  Phone *
                </label>

                <input
                  {...register("phone")}
                  className="input-style-4 mt-1"
                />

                {errors.phone && (
                  <p className="text-xs text-red-500 mt-1">
                    {errors.phone.message}
                  </p>
                )}
              </div>

              <div>
                <label className="label-style-4">
                  Email
                </label>

                <input
                  {...register("email")}
                  className="input-style-4 mt-1"
                />
              </div>

            </div>
          </div>

          {/* Address */}
          <div className="bg-white border border-gray-100 rounded-2xl shadow-sm p-5">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">
              Address Information
            </h2>

            <div className="space-y-4">

              <div>
                <label className="label-style-4">
                  Address
                </label>

                <textarea
                  {...register("address")}
                  rows={3}
                  className="input-style-4 mt-1"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

                <input
                  {...register("city")}
                  placeholder="City"
                  className="input-style-4"
                />

                <input
                  {...register("state")}
                  placeholder="State"
                  className="input-style-4"
                />

                <input
                  {...register("pincode")}
                  placeholder="Pincode"
                  className="input-style-4"
                />

              </div>
            </div>
          </div>

          {/* Notes */}
          <div className="bg-white border border-gray-100 rounded-2xl shadow-sm p-5">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">
              Notes
            </h2>

            <textarea
              {...register("notes")}
              rows={4}
              placeholder="Additional notes..."
              className="input-style-4"
            />
          </div>

        </div>

        {/* RIGHT */}
        <div className="flex flex-col gap-5">

          {/* Tax */}
          <div className="bg-white border border-gray-100 rounded-2xl shadow-sm p-5">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">
              Tax & Licenses
            </h2>

            <div className="space-y-4">

              <input
                {...register("gstNumber")}
                placeholder="GST Number"
                className="input-style-4"
              />

              <input
                {...register("fssaiLicenseNumber")}
                placeholder="FSSAI License Number"
                className="input-style-4"
              />

            </div>
          </div>

          {/* Business Settings */}
          <div className="bg-white border border-gray-100 rounded-2xl shadow-sm p-5">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">
              Business Settings
            </h2>

            <div className="space-y-4">

              <div>
                <label className="label-style-4">
                  Customer Type
                </label>

                <select
                  {...register("type")}
                  className="input-style-4 mt-1"
                >
                  <option value="purchase">
                    Purchase
                  </option>

                  <option value="sale">
                    Sale
                  </option>

                  <option value="both">
                    Both
                  </option>
                </select>
              </div>

              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  {...register("taxCollectedAtSource")}
                  className="h-4 w-4"
                />

                <label className="label-style-4">
                  Tax Collected At Source
                </label>
              </div>

            </div>
          </div>

          {/* Status */}
          <div className="bg-white border border-gray-100 rounded-2xl shadow-sm p-5">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">
              Customer Status
            </h2>

            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                {...register("isActive")}
                className="h-4 w-4"
              />

              <label className="label-style-4">
                Active Customer
              </label>
            </div>
          </div>

          {/* Update */}
          <div className="bg-gradient-to-br from-blue-50 to-white border border-blue-100 rounded-2xl shadow-sm p-5">

            <h3 className="text-lg font-semibold text-gray-800">
              Update Customer
            </h3>

            <p className="text-sm text-gray-500 mt-1 mb-5">
              Save the updated customer information.
            </p>

            <Button
              type="submit"
              disabled={isSubmitting}
              className="btn-save-4 w-full"
            >
              {isSubmitting
                ? "Updating Customer..."
                : "Update Customer"}
            </Button>

          </div>

        </div>
      </div>
    </form>
  );
};

export default EditWholeSaleCustomerForm;

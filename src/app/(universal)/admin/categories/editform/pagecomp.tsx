"use client";
import { Button } from "@/components/ui/button";
import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter, useSearchParams } from "next/navigation";
import imageCompression from "browser-image-compression";
import {
  editCategorySchema,
  TeditCategorySchema,
} from "@/lib/types/categoryType";
import {

  fetchCategoryById,
} from "@/app/(universal)/action/category/dbOperations";
import Link from "next/link";
import { getMasterCategories } from "@/app/(universal)/action/master-category/getMasterCategories";
import { MasterCategoryType } from "@/lib/types/masterCategoryType";
import { editCategory } from "@/app/(universal)/action/category/editCategory";
import toast from "react-hot-toast";


interface PageCompProps {
  masterCategories: MasterCategoryType[];
}

const PageComp = ({
  masterCategories,
}: PageCompProps) => {
  const searchParams = useSearchParams();
  const id = searchParams.get("id") || "";
  const router = useRouter();

  const {
    register,
    formState: { errors, isSubmitting },
    setValue,
    handleSubmit,
  } = useForm<TeditCategorySchema>({
    resolver: zodResolver(editCategorySchema),
  });

  useEffect(() => {
    async function prefetch() {
      const categoryData = await fetchCategoryById(id);

      setValue("id", id);
      setValue("name", categoryData.name);
      setValue("desc", categoryData.desc);
      setValue("oldImageUrl", categoryData.image);
      setValue("sortOrder", categoryData.sortOrder!.toString());
      setValue("isFeatured", categoryData.isFeatured!.toString());

      setValue(
        "masterCategoryId",
        categoryData.masterCategoryId ?? ""
      );

      setValue(
        "taxRate",
        categoryData.taxRate?.toString() ?? ""
      );

      setValue(
        "taxType",
        categoryData.taxType ?? "inclusive"
      );

      setValue(
        "taxRate1",
        categoryData.taxRate1?.toString() ?? ""
      );

      setValue(
        "taxType1",
        categoryData.taxType1 ?? "inclusive"
      );
    }

    prefetch();
  }, [id, setValue]);

  async function onsubmit(data: TeditCategorySchema) {
    const formData = new FormData();
    formData.append("name", data.name);
    formData.append("oldImageUrl", data.oldImageUrl);
    formData.append("desc", data.desc ?? "");
    formData.append("isFeatured", data.isFeatured!);
    formData.append("id", data.id!);
    formData.append("sortOrder", data.sortOrder!);
    formData.append("taxRate", String(data.taxRate ?? 0)); //  added tax info
    formData.append("taxType", data.taxType as string);
    formData.append("taxRate1", String(data.taxRate1 ?? 0));
    formData.append("taxType1", data.taxType1 as string);
    formData.append("masterCategoryId", data.masterCategoryId ?? "");

    if (data.image?.[0]) {
      const compressedFile =
        await imageCompression(data.image[0], {
          maxWidthOrHeight: 500,
          maxSizeMB: 0.2,
          initialQuality: 0.8,
          useWebWorker: true,
        });

      formData.append("image", compressedFile);
    } else {
      formData.append("image", "0");
    }

    const result = await editCategory(formData);

    console.log(result);

    if (result?.errors) {
      if (typeof result.errors === "string") {
        toast.error(result.errors);
      } else {
        const firstError = Object.values(result.errors)[0] as string;
        toast.error(firstError);
      }
      return;
    }

    toast.success("Category updated successfully");

    router.push("/admin/categories");
  }


  return (
    <div className="my-5">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 bg-white rounded-2xl p-4 shadow-sm">

        {/* Left Side */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex gap-2">
            {/* Right Side */}
            <Link href="/admin/master-category">
              <Button
                className="
          h-10
          rounded-xl
          bg-slate-400
          hover:bg-[#00796b]
          text-slate-100
          shadow-none
        "
              >
                Master Category
              </Button>
            </Link>


          </div>

        </div>
        <div className="flex gap-2">
          {/* Right Side */}
          <Link href="/admin/categories/display-category">
            <Button
              className="
          h-10
          rounded-xl
          bg-slate-400
          hover:bg-[#00796b]
          text-white
          shadow-none
        "
            >
              Display Category
            </Button>
          </Link>

          <Link href="/admin/categories">
            <Button
              className="
          h-10
          rounded-xl
          bg-slate-400
          hover:bg-[#00796b]
          text-white
          shadow-none
        "
            >
              All Category
            </Button>
          </Link>
        </div>

      </div>
      <form onSubmit={handleSubmit(onsubmit)} className="min-h-screen bg-gray-50">
        <div className="max-w-6xl mx-auto p-4 sm:p-6 space-y-6">
          {/* Page Title */}
          <h1 className="text-xl sm:text-2xl font-semibold text-gray-800   pb-3">
            Edit Category
          </h1>

          <div className="flex flex-col lg:flex-row gap-6">
            {/* Left Section */}
            <div className="flex-1 flex flex-col gap-5">
              <div className="bg-white border rounded-2xl shadow-sm p-4 sm:p-6 space-y-4">
                <h2 className="text-lg font-semibold text-gray-700">
                  Category Info
                </h2>

                <input {...register("id")} hidden />

                {/* Name */}
                <div className="flex flex-col gap-1">
                  <label className="text-sm font-medium text-gray-700">
                    Name<span className="text-red-500">*</span>
                  </label>
                  <input
                    {...register("name")}
                    className="w-full border border-gray-300 rounded-lg px-2 py-1 focus:ring-2 focus:ring-blue-500 outline-none text-gray-800"
                  />
                  {errors.name && (
                    <p className="text-[0.8rem] text-red-500">
                      {errors.name.message}
                    </p>
                  )}
                </div>
                <div className="flex flex-col gap-1">
                  <label className="label-style">
                    Master Category
                  </label>

                  <select
                    {...register("masterCategoryId")}
                    className="input-style"
                  >
                    <option value="">
                      Select Master Category
                    </option>

                    {masterCategories.map((item) => (
                      <option
                        key={item.id}
                        value={item.id}
                      >
                        {item.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Sort Order */}
                <div className="flex flex-col gap-1">
                  <label className="text-sm font-medium text-gray-700">
                    Sort Order<span className="text-red-500">*</span>
                  </label>
                  <input
                    {...register("sortOrder")}
                    className="w-full border border-gray-300 rounded-lg px-2 py-1 focus:ring-2 focus:ring-blue-500 outline-none text-gray-800"
                  />
                  {errors.sortOrder && (
                    <p className="text-[0.8rem] text-red-500">
                      {errors.sortOrder.message}
                    </p>
                  )}
                </div>
              </div>

             {/* General Info + Tax */}
<div className="bg-white rounded-xl p-4 border shadow-sm flex flex-col gap-3">
  <h2 className="font-semibold text-lg text-gray-800">
    Tax Details
  </h2>

  {/* FIRST TAX */}
  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
    <div>
      <label className="label-style">Tax Rate (%)</label>
      <input
        {...register("taxRate")}
        className="input-style py-1"
        placeholder="e.g. 5, 12, 18"
      />
      <p className="text-xs text-destructive">
        {errors.taxRate?.message}
      </p>
    </div>

    <div>
      <label className="label-style">Tax Type</label>
      <select
        {...register("taxType")}
        className="input-style py-1"
      >
        <option value="inclusive">
          Inclusive (Deducted from total)
        </option>
        <option value="exclusive">
          Exclusive (Added on total)
        </option>
      </select>
    </div>
  </div>

  {/* SECOND TAX */}
  <div className="border-t pt-3 mt-2">
    <h3 className="text-sm font-semibold text-gray-700 mb-3">
      Second Tax
    </h3>

    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
      <div>
        <label className="label-style">Tax Rate 2 (%)</label>
        <input
          {...register("taxRate1")}
          className="input-style py-1"
          placeholder="e.g. 5, 12, 18"
        />
        <p className="text-xs text-destructive">
          {errors.taxRate1?.message}
        </p>
      </div>

      <div>
        <label className="label-style">Tax Type 2</label>
        <select
          {...register("taxType1")}
          className="input-style py-1"
        >
          <option value="inclusive">
            Inclusive (Deducted from total)
          </option>
          <option value="exclusive">
            Exclusive (Added on total)
          </option>
        </select>
      </div>
    </div>
  </div>
</div>
            </div>

            {/* Right Section */}
            <div className="flex-1 flex flex-col gap-5">
              {/* Image Upload */}
              <div className="bg-white border rounded-2xl shadow-sm p-4 sm:p-6 space-y-3">
                <h2 className="text-lg font-semibold text-gray-700">Picture</h2>
                <input {...register("oldImageUrl")} hidden />

                <div className="flex flex-col gap-1">
                  <label className="text-sm font-medium text-gray-700">
                    Image<span className="text-red-500">*</span>
                  </label>
                  <input
                    {...register("image", { required: true })}
                    type="file"
                    className="w-full border border-gray-300 rounded-lg px-2 py-1 focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                  {errors.image && (
                    <p className="text-[0.8rem] text-red-500">
                      Select category image
                    </p>
                  )}
                </div>
              </div>

              {/* General Detail */}
              <div className="bg-white border rounded-2xl shadow-sm p-4 sm:p-6 space-y-4">
                <h2 className="text-lg font-semibold text-gray-700">
                  General Details
                </h2>

                {/* Description */}
                <div className="flex flex-col gap-1">
                  <label className="text-sm font-medium text-gray-700">
                    Description
                  </label>
                  <textarea
                    {...register("desc")}
                    className="w-full border border-gray-300 rounded-lg px-2 py-1 focus:ring-2 focus:ring-blue-500 outline-none h-24 resize-none text-gray-800"
                  />
                  {errors.desc && (
                    <p className="text-[0.8rem] text-red-500">
                      Category description is required
                    </p>
                  )}
                </div>

                {/* Active */}
                <div className="flex flex-col gap-1">
                  <label className="text-sm font-medium text-gray-700">
                    Active<span className="text-red-500">*</span>
                  </label>
                  <select
                    {...register("isFeatured")}
                    className="w-full border border-gray-300 rounded-lg px-2 py-1 focus:ring-2 focus:ring-blue-500 outline-none text-gray-800"
                  >
                    <option value="yes">Yes</option>
                    <option value="no">No</option>
                  </select>
                  {errors.isFeatured && (
                    <p className="text-[0.8rem] text-red-500">
                      {errors.isFeatured.message}
                    </p>
                  )}
                </div>

                {/* Submit Button */}
                <div className="pt-3">
                  <Button
                    type="submit"
                    disabled={isSubmitting}
                    className={`btn-save w-full ${isSubmitting ? "opacity-80" : ""}`}
                  >
                    {isSubmitting ? "Saving..." : "Save"}
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};

export default PageComp;

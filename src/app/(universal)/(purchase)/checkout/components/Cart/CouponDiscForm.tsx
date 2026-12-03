
"use client";

import { fetchcouponByCode } from "@/app/(universal)/action/coupon/dbOperation";
import {
  couponCodeSchema,
  TcouponCodeSchema,
} from "@/lib/types/couponDiscType";

import { UseSiteContext } from "@/SiteContext/SiteContext";
import { useTranslation } from "@/hooks/useTranslation";

import { zodResolver } from "@hookform/resolvers/zod";
import React, { useState } from "react";
import { useForm } from "react-hook-form";

export default function CouponPercent() {
  const { setCouponDisc, couponDisc } = UseSiteContext();

  const t = useTranslation();

  const [couponSuccess, setCouponSuccess] = useState("");

  const {
    register,
    formState: { errors },
    handleSubmit,
  } = useForm<TcouponCodeSchema>({
    resolver: zodResolver(couponCodeSchema),
  });

  async function onSubmit(data: TcouponCodeSchema) {
  const couponCode = data.coupon.toUpperCase();

  const result = await fetchcouponByCode(couponCode);

  if (result.length !== 0) {
    setCouponSuccess(t.coupon.success);
  } else {
    setCouponSuccess(t.coupon.invalid);
  }

  setCouponDisc(result[0]);
}

  return (
    <div className="w-full border rounded-xl py-2 px-2 shadow-md">
      <div className="flex flex-col gap-2">
        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="flex flex-col items-start gap-1">

            <label className="text-left label-style text-[.5rem]">
              {t.coupon.label}
              <span className="text-red-500">*</span>
            </label>

            <div className="flex gap-2">

              <div className="flex flex-col">
                <input
                  {...register("coupon")}
                  className="input-style"
                />

                <span className="text-[0.8rem] font-medium text-destructive">
                  {errors.coupon?.message}
                </span>
              </div>

              <button
                type="submit"
                className={`w-[200px] py-1 h-8 text-center text-white font-semibold rounded-2xl text-[1rem] ${
                  couponDisc === undefined
                    ? "bg-red-300"
                    : "bg-green-300"
                }`}
              >
                {t.coupon.apply}
              </button>

            </div>
          </div>
        </form>
      </div>

      <div className="text-red-300 text-sm">
        {couponSuccess}
      </div>

      <div className="text-slate-400 text-sm">
        {couponDisc?.message}
      </div>
    </div>
  );
}

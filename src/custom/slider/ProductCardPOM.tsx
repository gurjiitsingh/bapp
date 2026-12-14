
"use client";

import { UseSiteContext } from "@/SiteContext/SiteContext";
import { ProductType } from "@/lib/types/productType";
import { formatCurrencyNumber } from "@/utils/formatCurrency";
import { Lato } from "next/font/google";

const lato = Lato({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-lato",
  display: "swap",
});

export default function ProductCardPrductOfMonth({
  product,
}: {
  product: ProductType;
}) {
  const { settings } = UseSiteContext();

  const priceRegular = formatCurrencyNumber(
    product.price ?? 0,
    settings.currency as string,
    settings.locale as string
  );

  const hasDiscount =
    product.discountPrice !== undefined &&
    product.discountPrice > 0;

  const priceDiscounted = hasDiscount
    ? formatCurrencyNumber(
        product.discountPrice!,
        settings.currency as string,
        settings.locale as string
      )
    : null;

  const discountPercentage =
    hasDiscount && product.price && product.price > 0
      ? Math.round(
          100 - (product.discountPrice! / product.price) * 100
        )
      : 0;

  return (
    <div
      className={`${lato.className} w-full rounded-b-2xl px-3 pb-3 pt-2`}
    >
      {/* Product name */}
      <h3 className="line-clamp-1 text-base font-bold tracking-wide text-[#3B0A12] sm:text-lg">
        {product.name}
      </h3>

      {/* Price */}
      <div className="mt-2 flex items-center justify-between gap-2">

        {hasDiscount ? (
          <div className="flex min-w-0 items-center gap-2">
            <span className="text-sm text-gray-400 line-through">
              {priceRegular}
            </span>

            <span className="text-lg font-bold text-[#800020]">
              {priceDiscounted}
            </span>
          </div>
        ) : (
          <span className="text-lg font-bold text-[#800020]">
            {priceRegular}
          </span>
        )}

        {/* Discount badge */}
        {hasDiscount && discountPercentage > 0 && (
          <span className="shrink-0 rounded-full border border-[#EA9244]/30 bg-[#FFF3DF] px-2.5 py-1 text-[10px] font-bold tracking-wide text-[#800020]">
            {discountPercentage}% OFF
          </span>
        )}
      </div>

      {/* Small decorative accent */}
      <div className="mt-3 h-px w-full bg-gradient-to-r from-[#800020]/20 via-[#EA9244]/40 to-transparent" />
    </div>
  );
}

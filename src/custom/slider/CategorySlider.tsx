"use client";

import { useEffect, useRef, useState } from "react";
import { FaChevronLeft, FaChevronRight } from "react-icons/fa";
import { UseSiteContext } from "@/SiteContext/SiteContext";
import { Lato, Poppins } from "next/font/google";

//  Category type definition
export type CategoryType = {
  id: string;
  name: string;
  desc?: string;
  productDesc?: string;
  slug?: string;
  image?: string;
  isFeatured?: boolean | string;
  sortOrder?: number;
  disablePickupDiscount?: boolean;
};

const lato = Lato({
  subsets: ["latin"],
  weight: ["400", "700"],
});

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
});

export default function CategorySlider() {
  const [categoryData, setCategoryData] = useState<CategoryType[]>([]);
  const [displayCategory, setDisplayCategory] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const {
    productCategoryIdG,
    setProductCategoryIdG,
    setDisablePickupCatDiscountIds,
    settings,
  } = UseSiteContext();

  //  Handle displayCategory selection


useEffect(() => {
  if (!productCategoryIdG) {
   setDisplayCategory(settings.display_category?.toString() ?? null);
  } else {
    setDisplayCategory(productCategoryIdG);
  }
}, [settings, productCategoryIdG]);

  //  Fetch categories
useEffect(() => {
  const fetchData = async () => {
    try {
      const res = await fetch("/api/categories");
      const categories: CategoryType[] = await res.json();

      categories.sort((a, b) => Number(a.sortOrder ?? 0) - Number(b.sortOrder ?? 0));

      const featured = categories.filter(
        (category) => category.isFeatured !== "no"
      );
      setCategoryData(featured);

      const disablePickupCategoryIds = categories
        .filter((category) => category.disablePickupDiscount === true)
        .map((category) => category.id);

      setDisablePickupCatDiscountIds(disablePickupCategoryIds);
    } catch (err) {
      console.error("Error fetching categories:", err);
    }
  };



  fetchData();
}, []);


  //  Scroll handler
  const scroll = (direction: "left" | "right") => {
    if (scrollRef.current) {
      const { scrollLeft, clientWidth } = scrollRef.current;
      const scrollAmount =
        direction === "left" ? -clientWidth / 1.5 : clientWidth / 1.5;
      scrollRef.current.scrollTo({
        left: scrollLeft + scrollAmount,
        behavior: "smooth",
      });
    }
  };


return (
  <div
    id="order_now"
    className="relative mx-auto my-6 max-w-7xl scroll-mt-24 px-4 sm:px-6 lg:px-12"
  >
    {/* =====================================================
        SCROLL LEFT BUTTON
    ===================================================== */}
    <button
      onClick={() => scroll("left")}
      className="absolute left-0 top-[37%] z-10 -translate-y-1/2
      rounded-full border border-[#C6A15B]/70
      bg-[#765239]/90 p-2.5 text-[#FFF9EF]
      shadow-md backdrop-blur-sm transition-all duration-200
      hover:scale-105 hover:bg-[#5F402C]
      active:scale-95 sm:p-3"
      aria-label="Scroll Left"
    >
      <FaChevronLeft className="text-sm sm:text-base" />
    </button>

    {/* =====================================================
        SCROLL RIGHT BUTTON
    ===================================================== */}
    <button
      onClick={() => scroll("right")}
      className="absolute right-0 top-[37%] z-10 -translate-y-1/2
      rounded-full border border-[#C6A15B]/70
      bg-[#765239]/90 p-2.5 text-[#FFF9EF]
      shadow-md backdrop-blur-sm transition-all duration-200
      hover:scale-105 hover:bg-[#5F402C]
      active:scale-95 sm:p-3"
      aria-label="Scroll Right"
    >
      <FaChevronRight className="text-sm sm:text-base" />
    </button>

    {/* =====================================================
        CATEGORY SCROLL AREA
    ===================================================== */}
    <div
      ref={scrollRef}
      className="flex snap-x snap-mandatory justify-start gap-3
      overflow-x-auto scroll-smooth px-1 py-2
      scrollbar-hide sm:gap-4"
    >
      {categoryData.length > 0 ? (
        categoryData.map((category) => {
          const isActive = displayCategory === category.id;

          return (
            <div
              key={category.id}
              className="flex-shrink-0 snap-start"
            >
              <button
                type="button"
                onClick={() => setProductCategoryIdG(category.id)}
                className={`
                  group relative flex h-[170px] w-[120px]
                  flex-col items-center gap-3 overflow-hidden
                  rounded-2xl border bg-[#FFF9EF]
                  p-2 transition-all duration-300 ease-out
                  sm:h-[180px] sm:w-[140px] sm:p-2.5

                  ${
                    isActive
                      ? "border-[#B58B4D] ring-2 ring-[#C6A15B]/50 bg-[#F1E4D0] shadow-[0_5px_18px_rgba(91,65,42,0.16)]"
                      : "border-[#C6A15B]/60 ring-1 ring-[#D8BD82]/40 shadow-[0_3px_12px_rgba(91,65,42,0.08)] hover:-translate-y-1 hover:border-[#B58B4D] hover:shadow-[0_7px_18px_rgba(91,65,42,0.14)]"
                  }
                `}
              >
                {/* =================================================
                    CATEGORY IMAGE
                ================================================= */}
                <div
                  className={`
                    relative h-[100px] w-full shrink-0
                    overflow-hidden rounded-xl border
                    transition-all duration-300
                    sm:h-[110px]

                    ${
                      isActive
                        ? "border-[#B58B4D] shadow-inner"
                        : "border-[#C6A15B]/30"
                    }
                  `}
                >
                  <img
                    src={category.image || "/com.jpg"}
                    alt={category.name || "Category"}
                    loading="lazy"
                    className={`
                      h-full w-full object-cover
                      transition-transform duration-500
                      group-hover:scale-110
                      ${isActive ? "scale-105" : ""}
                    `}
                  />

                  {/* Image overlay */}
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#493322]/20 to-transparent" />

                  {/* Active gold corner accent */}
                  {isActive && (
                    <div className="absolute right-2 top-2 flex h-5 w-5 items-center justify-center rounded-full border border-[#D8BD82] bg-[#765239] text-[10px] text-[#FFF9EF] shadow-sm">
                      ✦
                    </div>
                  )}
                </div>

                {/* =================================================
                    CATEGORY NAME
                ================================================= */}
                <div className="flex min-h-0 flex-1 items-center justify-center px-1">
                  <span
                    className={`
                      line-clamp-2 text-center text-[13px]
                      font-bold leading-tight transition-colors
                      sm:text-[14px]

                      ${
                        isActive
                          ? "text-[#5C3D2E]"
                          : "text-[#80664F] group-hover:text-[#5C3D2E]"
                      }
                    `}
                  >
                    {category.name}
                  </span>
                </div>

                {/* Active bottom gold indicator */}
                {isActive && (
                  <div className="absolute bottom-0 left-1/4 h-[3px] w-1/2 rounded-t-full bg-gradient-to-r from-[#B58B4D] via-[#D8BD82] to-[#B58B4D]" />
                )}
              </button>
            </div>
          );
        })
      ) : (
        /* =====================================================
            SKELETON LOADER
        ===================================================== */
        [...Array(4)].map((_, i) => (
          <div
            key={i}
            className="h-[170px] w-[120px] flex-shrink-0
            animate-pulse snap-start rounded-2xl
            border border-[#C6A15B]/40 bg-[#F1E4D0]
            sm:h-[180px] sm:w-[140px]"
          >
            <div className="m-2 h-[100px] rounded-xl bg-[#E2D2BC] sm:h-[110px]" />
            <div className="mx-auto mt-3 h-3 w-2/3 rounded-full bg-[#E2D2BC]" />
          </div>
        ))
      )}
    </div>
  </div>
);

}

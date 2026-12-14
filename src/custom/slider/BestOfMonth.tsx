
"use client";

import { useEffect, useRef, useState } from "react";
import {
  FaStar,
  FaChevronLeft,
  FaChevronRight,
  FaUtensils,
} from "react-icons/fa";
 
import ProductCardPrductOfMonth from "./ProductCardPOM";

  const headingFont1 = "Cormorant";
 // const headingFont = "Unna";
 // const headingFont = "Prata";
  const headingFont = "Italiana";
 const headingFont2 = "playfair display"

  //  const headingFont = "Ovo";
 // const headingFont = "Mate";
 // const headingFont = "Bellefair";
 // const headingFont = "Noto Serif Display";
 // const headingFont = "Libre Bodoni";
 //

export default function BestOfMonth() {
  const [featuredProducts, setFeaturedProducts] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await fetch("/api/products/featured", {
          cache: "no-store",
        });

        if (!res.ok) {
          throw new Error("Failed to fetch featured products");
        }

        const products = await res.json();
        setFeaturedProducts(products);
      } catch (err) {
        console.error("Error fetching featured products:", err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  const scroll = (direction: "left" | "right") => {
    if (!scrollRef.current) return;

    const { scrollLeft, clientWidth } = scrollRef.current;
    const amount = clientWidth * 0.72;

    scrollRef.current.scrollTo({
      left: scrollLeft + (direction === "left" ? -amount : amount),
      behavior: "smooth",
    });
  };

  return (
    
<section className="relative   overflow-hidden bg-gradient-to-br from-[#17070B] via-[#3B0B18] to-[#24170F] py-12 text-[#F8EBDD]   sm:py-16">

  {/* Subtle burgundy glow */}
  <div className="pointer-events-none absolute -right-32 -top-32 h-80 w-80 rounded-full bg-[#800020]/25 blur-[100px]" />
  <div className="pointer-events-none absolute -bottom-40 -left-32 h-80 w-80 rounded-full bg-[#800020]/20 blur-[100px]" />

  <div className="relative z-10 px-5 sm:px-8 lg:px-10">

    {/* Heading */}
    <div className="mb-8 flex flex-col gap-5 sm:mb-10 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p className="mb-3 text-[10px] font-semibold tracking-[0.2em] text-[#E8B978]">
          CUSTOMER FAVOURITES
        </p>

       {/* <h2
  style={{ fontFamily: `"${headingFont}", serif` }}
  className="text-4xl   leading-tight tracking-wide text-[#FFF3E5] sm:text-5xl md:text-6xl"
>
  Our Popular{" "}
  <span className="text-[#E8B978]">Mithai</span>
</h2>
*/}
 
  <h2
  style={{ fontFamily: `"${headingFont2}", serif` }}
  className="font-thin text-4xl   leading-tight tracking-wide text-[#FFF3E5] sm:text-5xl md:text-6xl"
>
  Our Popular{" "}
  <span className="text-[#E8B978]">Mithai</span>
</h2>


        <p className="mt-3 max-w-xl text-sm leading-7 text-[#D5C1B5] sm:text-base">
          Discover the sweets everyone loves, from timeless Indian
          favourites to our most-loved traditional mithai.
        </p>
      </div>

      {/* Desktop navigation */}
      <div className="hidden shrink-0 items-center gap-3 sm:flex">
        <button
          type="button"
          onClick={() => scroll("left")}
          aria-label="Scroll products left"
          className="flex h-10 w-10 items-center justify-center rounded-full border border-[#D6AD70]/25 bg-[#800020]/35 text-[#E8B978] transition-all hover:border-[#E8B978] hover:bg-[#D6AD70] hover:text-[#3B0B18]"
        >
          <FaChevronLeft size={13} />
        </button>

        <button
          type="button"
          onClick={() => scroll("right")}
          aria-label="Scroll products right"
          className="flex h-10 w-10 items-center justify-center rounded-full border border-[#D6AD70]/25 bg-[#800020]/35 text-[#E8B978] transition-all hover:border-[#E8B978] hover:bg-[#D6AD70] hover:text-[#3B0B18]"
        >
          <FaChevronRight size={13} />
        </button>
      </div>
    </div>

    {/* Product slider */}
    <div className="relative">

      {/* Mobile navigation */}
      <button
        type="button"
        onClick={() => scroll("left")}
        aria-label="Scroll products left"
        className="absolute -left-2 top-[40%] z-30 flex h-9 w-9 items-center justify-center rounded-full border border-[#D6AD70]/30 bg-[#800020]/95 text-[#F1C98F] shadow-lg transition hover:bg-[#D6AD70] hover:text-[#3B0B18] sm:hidden"
      >
        <FaChevronLeft size={12} />
      </button>

      <button
        type="button"
        onClick={() => scroll("right")}
        aria-label="Scroll products right"
        className="absolute -right-2 top-[40%] z-30 flex h-9 w-9 items-center justify-center rounded-full border border-[#D6AD70]/30 bg-[#800020]/95 text-[#F1C98F] shadow-lg transition hover:bg-[#D6AD70] hover:text-[#3B0B18] sm:hidden"
      >
        <FaChevronRight size={12} />
      </button>

      <div
        ref={scrollRef}
        className="scrollbar-hide flex snap-x snap-mandatory gap-5 overflow-x-auto scroll-smooth px-1 pb-3 pt-1 sm:gap-6"
      >
        {isLoading ? (
          [...Array(4)].map((_, i) => (
            <div
              key={i}
              className="w-[270px] shrink-0 animate-pulse sm:w-[290px]"
            >
              <div className="h-60 rounded-2xl border border-[#D6AD70]/10 bg-[#800020]/20 sm:h-64" />
            </div>
          ))
        ) : featuredProducts.length > 0 ? (
          featuredProducts.map((product, i) => (
            <div
              key={product.id ?? `${product.name}-${i}`}
              className="group w-[270px] shrink-0 snap-start sm:w-[290px]"
            >
              {/* Product image */}
              <div className="relative h-60 overflow-hidden rounded-2xl bg-gradient-to-br from-[#800020] via-[#3B0B18] to-[#24170F] sm:h-64">

                {product.image ? (
                  <img
                    src={product.image}
                    alt={product.name || "Traditional Indian mithai"}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-[#E8B978]/70">
                    <FaUtensils className="text-4xl" />
                  </div>
                )}

                {/* Burgundy image overlay */}
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#240009]/90 via-[#800020]/15 to-transparent" />

                {/* Product name */}
                <div className="absolute inset-x-0 bottom-0 z-10 px-4 pb-4 pt-14">
                  <h3 className="text-lg font-semibold tracking-wide text-red-900 drop-shadow-md sm:text-xl">
                    {product.name}
                  </h3>
                </div>

              </div>
            </div>
          ))
        ) : (
          <div className="flex min-h-[180px] w-full flex-col items-center justify-center px-5 text-center">
            <FaStar className="mb-3 text-2xl text-[#E8B978]" />

            <p className="font-semibold text-[#FFF3E5]">
              Our delicious mithai is coming soon!
            </p>

            <p className="mt-2 text-sm text-[#D5C1B5]">
              Check back soon to discover our customer favourites.
            </p>
          </div>
        )}
      </div>
    </div>
  </div>
</section>

 );
}


{/* <section className="my-10 bg-gradient-to-br from-[#080807] via-[#17100C] to-[#24170F] py-12 text-[#F8EBDD] sm:my-12 sm:py-16">
  <div className="px-5 sm:px-8 lg:px-10">

    
    <div className="mb-8 flex flex-col gap-5 sm:mb-10 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p className="mb-3 text-[10px] font-semibold tracking-[0.2em] text-[#D6AD70]">
          CUSTOMER FAVOURITES
        </p>

        <h2
          className={`${chicle.className} text-4xl leading-tight tracking-wide text-[#F8EBDD] sm:text-5xl md:text-6xl`}
        >
          Our Popular{" "}
          <span className="text-[#D6AD70]">Mithai</span>
        </h2>

        <p className="mt-3 max-w-xl text-sm leading-7 text-[#C1B5A5] sm:text-base">
          Discover the sweets everyone loves, from timeless Indian
          favourites to our most-loved traditional mithai.
        </p>
      </div>

     
      <div className="hidden shrink-0 items-center gap-3 sm:flex">
        <button
          type="button"
          onClick={() => scroll("left")}
          aria-label="Scroll products left"
          className="flex h-10 w-10 items-center justify-center rounded-full bg-white/[0.07] text-[#D6AD70] transition-colors hover:bg-[#D6AD70] hover:text-[#17100C]"
        >
          <FaChevronLeft size={13} />
        </button>

        <button
          type="button"
          onClick={() => scroll("right")}
          aria-label="Scroll products right"
          className="flex h-10 w-10 items-center justify-center rounded-full bg-white/[0.07] text-[#D6AD70] transition-colors hover:bg-[#D6AD70] hover:text-[#17100C]"
        >
          <FaChevronRight size={13} />
        </button>
      </div>
    </div>

 
    <div className="relative">

     
      <button
        type="button"
        onClick={() => scroll("left")}
        aria-label="Scroll products left"
        className="absolute -left-2 top-[40%] z-30 flex h-9 w-9 items-center justify-center rounded-full bg-[#24170F]/95 text-[#D6AD70] shadow-lg transition hover:bg-[#D6AD70] hover:text-[#17100C] sm:hidden"
      >
        <FaChevronLeft size={12} />
      </button>

      <button
        type="button"
        onClick={() => scroll("right")}
        aria-label="Scroll products right"
        className="absolute -right-2 top-[40%] z-30 flex h-9 w-9 items-center justify-center rounded-full bg-[#24170F]/95 text-[#D6AD70] shadow-lg transition hover:bg-[#D6AD70] hover:text-[#17100C] sm:hidden"
      >
        <FaChevronRight size={12} />
      </button>

      <div
        ref={scrollRef}
        className="scrollbar-hide flex snap-x snap-mandatory gap-5 overflow-x-auto scroll-smooth px-1 pb-3 pt-1 sm:gap-6"
      >
        {isLoading ? (
          [...Array(4)].map((_, i) => (
            <div
              key={i}
              className="w-[270px] shrink-0 animate-pulse sm:w-[290px]"
            >
              <div className="h-60 rounded-2xl bg-white/[0.07] sm:h-64" />
            </div>
          ))
        ) : featuredProducts.length > 0 ? (
          featuredProducts.map((product, i) => (
            <div
              key={product.id ?? `${product.name}-${i}`}
              className="group w-[270px] shrink-0 snap-start sm:w-[290px]"
            >
             
              <div className="relative h-60 overflow-hidden rounded-2xl bg-gradient-to-t from-[#080807] via-[#24170F] to-[#4A3020] sm:h-64">

                {product.image ? (
                  <img
                    src={product.image}
                    alt={product.name || "Traditional Indian mithai"}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-[#D6AD70]/60">
                    <FaUtensils className="text-4xl" />
                  </div>
                )}

             
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#080807]/75 via-[#24170F]/15 to-transparent" />

              
                <div className="absolute inset-x-0 bottom-0 z-10 px-4 pb-4 pt-14">
                  <h3 className="text-lg font-semibold tracking-wide text-white drop-shadow-md sm:text-xl">
                    {product.name}
                  </h3>
                </div>

              </div>
            </div>
          ))
        ) : (
          <div className="flex min-h-[180px] w-full flex-col items-center justify-center px-5 text-center">
            <FaStar className="mb-3 text-2xl text-[#D6AD70]" />

            <p className="font-semibold text-[#F8EBDD]">
              Our delicious mithai is coming soon!
            </p>

            <p className="mt-2 text-sm text-[#C1B5A5]">
              Check back soon to discover our customer favourites.
            </p>
          </div>
        )}
      </div>
    </div>
  </div>
</section> */}
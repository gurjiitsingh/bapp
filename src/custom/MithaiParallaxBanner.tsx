
"use client";

import React from "react";

export default function MithaiParallaxBanner() {
  return (
  

<section
  className="relative isolate flex min-h-[440px] items-center justify-center overflow-hidden bg-[#24100F] py-20 sm:min-h-[500px] sm:py-24"
  style={{
    backgroundImage: `
      linear-gradient(
        90deg,
        rgba(35, 5, 13, 0.88),
        rgba(55, 8, 20, 0.70),
        rgba(20, 10, 8, 0.78)
      ),
      url('/images/bg-image.webp')
    `,
    backgroundSize: "cover",
    backgroundPosition: "center",
    backgroundAttachment: "fixed",
  }}
>
  {/* Decorative glow */}
  <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(214,173,112,0.16),transparent_65%)]" />

  {/* Gold top and bottom lines */}
  <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#D6AD70] to-transparent opacity-70" />
  <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-[#D6AD70] to-transparent opacity-70" />

  <div className="relative z-10 mx-auto w-full max-w-4xl px-6 text-center">

    {/* Eyebrow */}
    <div className="mb-6 flex items-center justify-center gap-4">
      <span className="h-px w-10 bg-[#D6AD70]" />
      <span className="text-[10px] font-semibold uppercase tracking-[0.35em] text-[#E8C995] sm:text-xs">
        A Taste of Tradition
      </span>
      <span className="h-px w-10 bg-[#D6AD70]" />
    </div>

    {/* Heading */}
    <h2 className="font-serif text-4xl font-medium leading-tight text-[#FFF8ED] sm:text-5xl lg:text-6xl">
      Every Sweet Has
      <span className="mt-2 block italic text-[#E8C995]">
        A Story to Tell
      </span>
    </h2>

    {/* Description */}
    <p className="mx-auto mt-7 max-w-2xl text-sm leading-7 text-[#F3E5D5] sm:text-base sm:leading-8">
      From timeless Indian mithai to little moments of sweetness,
      discover the flavours, traditions and craftsmanship that bring
      people together. Made to be shared, remembered and celebrated.
    </p>

    {/* Decorative ornament */}
    <div className="my-8 flex items-center justify-center gap-3">
      <span className="h-px w-12 bg-[#D6AD70]/60" />
      <span className="text-lg text-[#E8C995]">✦</span>
      <span className="h-px w-12 bg-[#D6AD70]/60" />
    </div>

    {/* Signature */}
    <p className="font-serif text-lg italic tracking-wide text-[#FFF3DF] sm:text-xl">
      Chhappan Bhog — Sweetness in Every Celebration
    </p>

  </div>
</section>
  );
}

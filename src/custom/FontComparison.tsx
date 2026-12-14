
import React from "react";

const TITLE_TEXT = "A Sweet Tradition, Chhappan Bhog";

const DESCRIPTION_TEXT =
  "At Chhappan Bhog, we celebrate the timeless art of traditional Indian sweets. From cherished mithai classics to delightful treats, every sweet brings a little taste of India's rich heritage and the joy of sharing.";

const fonts = [
  "Rufina",
  "Arbutus Slab",
  "Caudex",
  "Bellefair",
  "IM Fell English",
  "Inria Serif",
  "Adamina",
  "Darker Grotesque",
  "Ovo",
  "Castoro",
  "Besley",
  "Alice",
  "Mate",
  "Julius Sans One",
  "Italiana",
  "Noto Serif Display",
  "Vidaloka",
  "Libre Bodoni",
  "Volkhov",
  "Raleway Dots",
  "Cinzel Decorative",
  "GFS Didot",
  "Gilda Display",
  "Sen",
  "Unna",
  "Arsenal",
  "Poiret One",
  "Gelasio",
  "Kumbh Sans",
  "Philosopher",
  "Headland One",
  "Prata",
  "Literata",
  "Cormorant",
  "Source Serif 4",
  "Instrument Serif",
  "PT Serif",
  "Crimson Text",
  "Newsreader",
  "Cormorant Garamond",
  "Quicksand",
];


function FontComparison() {
  return (
    <section className="min-h-screen bg-[#FFF9F1] px-4 py-12 sm:px-8 lg:px-12">
      <div className="mx-auto max-w-6xl">

        {/* Page Heading */}
        <div className="mb-12 text-center">
          <p className="mb-3 text-xs font-semibold tracking-[0.3em] text-[#A67C49]">
            CHHAPPAN BHOG TYPOGRAPHY
          </p>

          <h1 className="font-serif text-3xl font-semibold text-[#3B0A12] sm:text-4xl">
            Google Font Comparison
          </h1>

          <p className="mt-3 text-sm text-[#786456]">
            Compare all font styles and choose the perfect typography for your brand.
          </p>
        </div>

        {/* ========================================= */}
        {/* COMPACT SINGLE-LINE FONT COMPARISON */}
        {/* ========================================= */}

        <div className="mb-14 overflow-hidden rounded-2xl border border-[#E8D9C5] bg-white shadow-sm">

          <div className="border-b border-[#E8D9C5] bg-[#3B0A12] px-5 py-4 sm:px-7">
            <h2 className="font-serif text-xl text-[#FFF3DF] sm:text-2xl">
              All Fonts — Side-by-Side Style
            </h2>

            <p className="mt-1 text-xs text-[#E8C995]">
              Compare the same heading in every font, one line at a time.
            </p>
          </div>

          <div className="divide-y divide-[#F0E5D6]">
            {fonts.map((font, index) => (
              <div
                key={font}
                className="grid grid-cols-1 items-center gap-2 px-5 py-4 transition-colors hover:bg-[#FFF9F1] sm:grid-cols-[180px_1fr] sm:gap-5 sm:px-7"
              >
                {/* Font Name */}
                <div className="flex items-center gap-2">
                  <span className="text-[10px] tabular-nums text-[#B18A58]">
                    {String(index + 1).padStart(2, "0")}
                  </span>

                  <span className="text-xs font-semibold text-[#800020]">
                    {font}
                  </span>
                </div>

                {/* Font Preview */}
                <p
                  style={{
                    fontFamily: `"${font}", serif`,
                  }}
                  className="overflow-hidden text-ellipsis whitespace-nowrap text-2xl text-[#3B0A12] sm:text-3xl"
                >
                  {TITLE_TEXT}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* ========================================= */}
        {/* FULL FONT COMPARISON CARDS */}
        {/* ========================================= */}

        <div className="mb-8 text-center">
          <p className="text-xs font-semibold tracking-[0.25em] text-[#A67C49]">
            DETAILED FONT PREVIEW
          </p>
          <h2 className="mt-2 font-serif text-2xl text-[#3B0A12] sm:text-3xl">
            Heading & Paragraph Comparison
          </h2>
        </div>

        <div className="space-y-5">
          {fonts.map((font, index) => (
            <div
              key={font}
              className="rounded-2xl border border-[#E8D9C5] bg-white px-5 py-7 shadow-sm transition duration-300 hover:border-[#C49A5A] hover:shadow-md sm:px-8 sm:py-9"
            >
              <div className="mb-5 flex items-center justify-between">
                <span className="text-[10px] font-semibold tracking-[0.2em] text-[#B18A58]">
                  FONT SAMPLE {String(index + 1).padStart(2, "0")}
                </span>

                <span className="rounded-full bg-[#FFF3DF] px-3 py-1 text-[10px] font-medium text-[#800020]">
                  Preview
                </span>
              </div>

              <h2
                style={{
                  fontFamily: `"${font}", serif`,
                }}
                className="text-3xl leading-tight text-[#800020] sm:text-4xl md:text-5xl"
              >
                {TITLE_TEXT}
              </h2>

              <p
                style={{
                  fontFamily: `"${font}", serif`,
                }}
                className="mt-5 max-w-4xl text-base leading-8 text-[#786456] sm:text-lg sm:leading-9"
              >
                {DESCRIPTION_TEXT}
              </p>

              <div className="mt-7 border-t border-[#F0E5D6] pt-4">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#A67C49]">
                  {font}
                </p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-12 text-center">
          <p className="font-serif text-lg italic text-[#800020]">
            Made for Moments Worth Celebrating
          </p>
        </div>

      </div>
    </section>
  );
}

export default FontComparison;


 


"use client";

import React from "react";
import Link from "next/link";

export default function AboutUs() {
  return (
    <section className="relative overflow-hidden bg-[#FFF9F1] py-16 sm:py-20 lg:py-28">

      {/* Background decoration */}
      <div className="pointer-events-none absolute -right-40 top-0 h-[400px] w-[400px] rounded-full bg-[#D6AD70]/15 blur-[110px]" />
      <div className="pointer-events-none absolute -bottom-40 -left-40 h-[400px] w-[400px] rounded-full bg-[#800020]/[0.06] blur-[110px]" />

      <div className="relative mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">

        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-20">

          {/* LEFT - IMAGE */}
          <div className="relative mx-auto w-full max-w-[570px]">

            {/* Decorative frame */}
            <div className="absolute -left-3 -top-3 h-full w-full rounded-[28px] border border-[#D6AD70]/70 sm:-left-5 sm:-top-5" />

            {/* Main image */}
            <div className="group relative h-[370px] overflow-hidden rounded-[24px] bg-[#EAD8C4] sm:h-[480px] lg:h-[550px]">

              {/* Replace with your own image */}
              <img
                src="/images/about-us.webp"
                alt="Beautiful assortment of traditional Indian sweets"
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
              />

              {/* Image overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-[#260009]/50 via-transparent to-transparent" />

              {/* Image caption */}
              <div className="absolute bottom-6 left-6 right-6 sm:bottom-8 sm:left-8">
                <p className="font-serif text-2xl italic text-white drop-shadow-lg sm:text-3xl">
                  A tradition of sweetness.
                </p>
                <p className="mt-2 text-[10px] font-semibold uppercase tracking-[0.25em] text-[#F1D4A5]">
                  The Art of Indian Mithai
                </p>
              </div>
            </div>

            {/* Floating heritage badge */}
            <div className="absolute -bottom-7 -right-3 flex h-[105px] w-[105px] flex-col items-center justify-center rounded-full border-[5px] border-[#FFF9F1] bg-[#800020] text-center text-[#FFF3DF] shadow-xl sm:-bottom-8 sm:-right-7 sm:h-[125px] sm:w-[125px]">
              <span className="font-serif text-3xl italic sm:text-4xl">
                56
              </span>
              <span className="mt-1 text-[8px] font-semibold uppercase tracking-[0.2em] sm:text-[9px]">
                Bhog
              </span>
              <span className="mt-1 text-xs text-[#E8C995]">✦</span>
            </div>
          </div>

          {/* RIGHT - CONTENT */}
          <div className="relative pt-5 lg:pt-0">

            {/* Eyebrow */}
            <div className="mb-5 flex items-center gap-3">
              <span className="h-px w-10 bg-[#C49A5A]" />
              <span className="text-[10px] font-bold uppercase tracking-[0.28em] text-[#986C3F] sm:text-xs">
                Our Story & Heritage
              </span>
            </div>

            {/* Main heading */}
            <h1 className="font-serif text-4xl font-medium leading-[1.15] text-[#3B0A12] sm:text-5xl lg:text-[60px]">
              A Love for
              <span className="block italic text-[#800020]">
                Indian Sweets.
              </span>
            </h1>

            {/* Intro */}
            <p className="mt-7 text-base font-semibold leading-7 text-[#563B35]">
              Bringing the joy of traditional Indian mithai to every
              celebration and every special moment.
            </p>

            {/* Description */}
            <p className="mt-4 text-sm leading-8 text-[#75615A] sm:text-base">
              At Chhappan Bhog, we believe that sweets are more than just
              a treat. They are a part of our traditions, our celebrations
              and the memories we share with the people we love.
            </p>

            <p className="mt-4 text-sm leading-8 text-[#75615A] sm:text-base">
              From much-loved Indian classics to delightful sweet
              creations, we celebrate the flavours and richness of
              India's mithai heritage. Every occasion deserves a little
              sweetness, and we are delighted to be part of yours.
            </p>

            {/* Highlights */}
            <div className="mt-8 grid grid-cols-2 gap-5 border-y border-[#E8D9C7] py-6">

              <div>
                <span className="mb-2 block text-xl text-[#B8894F]">
                  ✦
                </span>
                <h3 className="text-sm font-bold text-[#3B0A12]">
                  Rich Traditions
                </h3>
                <p className="mt-1 text-xs leading-5 text-[#89766D]">
                  Inspired by India's sweet heritage.
                </p>
              </div>

              <div>
                <span className="mb-2 block text-xl text-[#B8894F]">
                  ❋
                </span>
                <h3 className="text-sm font-bold text-[#3B0A12]">
                  Made to Share
                </h3>
                <p className="mt-1 text-xs leading-5 text-[#89766D]">
                  A little joy for every occasion.
                </p>
              </div>

            </div>

            {/* Signature */}
            <p className="mt-6 font-serif text-lg italic text-[#800020]">
              Chhappan Bhog — Sweetness in Every Celebration.
            </p>

            {/* CTA */}
            <div className="mt-7">
              <Link
                href="/about"
                className="group inline-flex items-center gap-3 rounded-full bg-[#800020] px-7 py-3.5 text-sm font-semibold text-white shadow-lg shadow-[#800020]/20 transition-all duration-300 hover:-translate-y-1 hover:bg-[#5B0018] hover:shadow-xl"
              >
                Discover Our Story
                <span className="transition-transform duration-300 group-hover:translate-x-1">
                  →
                </span>
              </Link>
            </div>

          </div>
        </div>
      </div>
    </section>
  );
}

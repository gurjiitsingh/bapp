
"use client";

import Image from "next/image";
import {
  FaStar,
  FaArrowRight,
  FaFire,
} from "react-icons/fa";
import { Bree_Serif } from "next/font/google";
import Link from "next/link";

const breeSerif = Bree_Serif({
  subsets: ["latin"],
  weight: "400",
});

export default function HeroSectionCustom() {
  return (
    <section className="relative isolate min-h-[60vh] w-full overflow-hidden bg-[#24170f]">
{/*    <section className="relative isolate min-h-[50vh] w-full  mt-30 ">  */}
      {/* Background */}
      <Image
        src="/images/hero-101.webp"
        alt="Traditional Indian sweets and mithai"
        fill
        priority
        sizes="100vw"
        className="pointer-events-none z-0 scale-105 object-cover object-center"
      />

      {/* Soft edge shading - bright centre */}
      <div className="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-r from-black/45 via-transparent to-black/10" />

      <div className="pointer-events-none absolute inset-0 z-[2] bg-gradient-to-t from-black/45 via-transparent to-transparent" />

      {/* Warm golden glow */}
      <div className="pointer-events-none absolute -left-24 top-20 z-[3] h-80 w-80 rounded-full bg-[#ea9244]/20 blur-[100px]" />

      {/* Main Content */}
      <div className="relative z-10 mx-auto flex min-h-[90vh] max-w-7xl items-center px-6 py-24 md:px-12">

        <div className="max-w-2xl text-white">

          {/* Top Label */}
          {/* <div className="mb-6 mt-14 inline-flex items-center gap-2 rounded-full border border-white/25 bg-black/20 px-4 py-2 text-sm font-medium tracking-wide text-[#ffbd78] backdrop-blur-sm">
            <FaFire className="text-[#ea9244]" />
            <span>TRADITIONAL INDIAN SWEETS</span>
          </div> */}

          {/* Main Heading */}
          {/* <h1
            className={`${breeSerif.className} mb-5 text-6xl leading-[1.05] tracking-wide drop-shadow-lg md:text-8xl`}
          >
            Chhappan
            <span className="block text-[#ffad5c]">
              Bhog
            </span>
          </h1> */}

          {/* Decorative Line */}
          {/* <div className="mb-6 flex items-center gap-3">
            <div className="h-[3px] w-16 rounded-full bg-[#ea9244]" />
            <div className="h-[3px] w-5 rounded-full bg-white/70" />
          </div> */}

          {/* Description */}
          {/* <p className="mb-40  max-w-lg text-base leading-8 text-white/90 drop-shadow-md md:text-md">
            Discover the authentic taste of India with our
            traditional Indian mithai
            , lovingly prepared
            to bring sweetness to every celebration and
            special moment.
          </p> */}

          {/* Buttons */}
          {/* <div className="flex flex-wrap items-center gap-4">

            <Link
              href="/#order_now"
              className="group inline-flex min-h-14 items-center justify-center gap-3 rounded-full bg-[#ea9244] px-8 py-4 text-sm font-bold text-white shadow-xl shadow-black/20 transition-all duration-300 hover:-translate-y-1 hover:bg-[#ff7b00] hover:shadow-2xl"
            >
                Order Sweets
              <FaArrowRight className="transition-transform duration-300 group-hover:translate-x-1" />
            </Link>

            <Link
              href="/menu"
              className="inline-flex min-h-14 items-center justify-center gap-2 rounded-full border border-white/60 bg-white/10 px-8 py-4 text-sm font-semibold text-white backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 hover:border-white hover:bg-white hover:text-[#24170f]"
            >
              Explore Our Mithai
            </Link>

          </div> */}

          {/* Brand Tagline */}
          {/* <div className="mt-10 flex items-center gap-3 text-sm text-white/90">
            <div className="flex -space-x-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-white bg-[#ea9244] text-sm">
                🍬
              </span>
              <span className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-white bg-[#a85d32] text-sm">
                🍯
              </span>
              <span className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-white bg-[#d18b42] text-sm">
                🪔
              </span>
            </div>

            <span>
              Bringing India's Sweet Traditions to the UK.
            </span>
          </div> */}

        </div>
      </div>

      
    

    </section>
  );
}

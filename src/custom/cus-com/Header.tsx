
"use client";

import { useEffect, useState } from "react";
import { UseSiteContext } from "@/SiteContext/SiteContext";
import dynamic from "next/dynamic";
import Navbar from "@/custom/menu/Navbar";
import Image from "next/image";
import Link from "next/link";

import { Cormorant_Garamond } from "next/font/google";
import CartHeader from "../CartBottom/CartHeader";

export const headerFlags = {
  SHOW_LANGUAGE_SWITCHER: process.env.NEXT_PUBLIC_SHOW_LANGUAGE_SWITCHER === "1",
  SHOW_LOGIN_BUTTON: process.env.NEXT_PUBLIC_SHOW_LOGIN_BUTTON === "1",
};

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const FaBars = dynamic(
  () => import("react-icons/fa6").then((mod) => mod.FaBars),
  { ssr: false }
);

const Header = () => {
  const { bargerMenuToggle } = UseSiteContext();
  const [hasMounted, setHasMounted] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    setHasMounted(true);

    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };

    window.addEventListener("scroll", handleScroll);

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  if (!hasMounted) return null;

  return (
    <header className="fixed left-0 top-0 z-10 w-full">

      {/* Noble Burgundy Top Bar */}
      <div
        className={`overflow-hidden bg-gradient-to-r from-[#5B0018] via-[#800020] to-[#5B0018] transition-all duration-300 ${
          scrolled ? "h-0" : "h-14"
        }`}
      >
        <div className="flex h-14 items-center justify-center">
          <span
            className={`
              ${cormorant.className}
              text-xl font-semibold italic tracking-[4px]
              text-white md:text-2xl
            `}
          >
            ✦ Chhappan Bhog ✦
          </span>
        </div>
      </div>

      {/* Main Header */}
      <div className="relative h-20 bg-white shadow-sm">

        <div className="mx-auto flex h-full max-w-7xl items-center px-4 sm:px-6 lg:px-12">

          {/* Mobile Hamburger */}
          <button
            onClick={() => bargerMenuToggle(false)}
            className="p-2 lg:hidden"
            aria-label="Open menu"
          >
            <FaBars size={28} className="text-[#800020]" />
          </button>

          {/* Logo: Center on Mobile, Left on Desktop */}
          <Link
            href="/"
            className="
              absolute left-1/2 top-1/2
              -translate-x-1/2 -translate-y-1/2
              lg:static lg:translate-x-0 lg:translate-y-0
              flex shrink-0 items-center
              lg:mr-8
            "
          >
            <Image
              src="/images/logo.jpg"
              alt="Chhappan Bhog - Indian Sweets"
              width={180}
              height={70}
              priority
              className="h-14 w-auto object-contain md:h-16"
            />
          </Link>

          {/* Desktop Navigation: After Logo */}
          <div className="hidden items-center lg:flex">
            <Navbar />
          </div>

          {/* Right Side */}
        {/* Right Side - Desktop Cart */}
{/* <div className="ml-auto flex items-center gap-3"> */}
<div className="ml-auto flex shrink-0 items-center"> 
  {/* <div className="hidden lg:flex items-center"> */}
    <CartHeader />
  {/* </div> */}

</div>

        </div>
      </div>

    </header>
  );
};

export default Header;

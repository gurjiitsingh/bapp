
"use client";

import Link from "next/link";
import React from "react";
import { useLanguage } from "@/store/LanguageContext";
import { Cinzel, Lato, Roboto, Abel } from "next/font/google";

const cinzel = Cinzel({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
});

const lato = Lato({
  subsets: ["latin"],
  weight: ["400", "700"],
});

const roboto = Roboto({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
});

const abel = Abel({
  subsets: ["latin"],
  weight: "400",
});

const fonts = {
  Cinzel: cinzel,
  Abel: abel,
  Lato: lato,
  Roboto: roboto,
};

const fontTitle =
  fonts[process.env.NEXT_PUBLIC_FONT_TITLE as keyof typeof fonts] || cinzel;

const fontDescription =
  fonts[process.env.NEXT_PUBLIC_FONT_DESCRIPTION as keyof typeof fonts] || lato;

const fontPrice =
  fonts[process.env.NEXT_PUBLIC_FONT_PRICE as keyof typeof fonts] || roboto;

type FooterLink = {
  href: string;
  name: string;
};

type Props = {
  outlet?: any;
};

export default function Footer({ outlet }: Props) {
  const { TEXT, BRANDING } = useLanguage();

  // Branding fallbacks
  const fallbackBrand = {
    brand_name:
      outlet?.outletName || BRANDING?.brand_name || "Chhappan Bhog",

    poweredBy: BRANDING?.poweredBy || "Powered by",

    poweredByUrl:
      BRANDING?.poweredByUrl || "https://www.gstadeveloper.com",

    copyright: {
      prefix: BRANDING?.copyright?.prefix || "Copyright ©",
      suffix:
        BRANDING?.copyright?.suffix || "All Rights Reserved by",

      company:
        outlet?.outletName ||
        BRANDING?.copyright?.company ||
        "",
    },
  };

  const fallbackText = {
    logo_alt: TEXT?.logo_alt || "Chhappan Bhog Logo",

    sections: {
      links: {
        title: BRANDING?.sections?.links?.title || "Explore",
        items: BRANDING?.sections?.links?.items || [
          { name: "Home", href: "/" },
          { name: "Menu", href: "/menu" },
          { name: "About Us", href: "/about" },
          { name: "Contact", href: "/contact" },
          { name: "Table Reservation", href: "/reservation" },
          { name: "Allergens", href: "/allergene" },
        ],
      },

      company: {
        title: BRANDING?.sections?.company?.title || "Information",
        items: BRANDING?.sections?.company?.items || [
          { name: "Privacy Policy", href: "/privacy" },
          { name: "Terms of Service", href: "#" },
        ],
      },

      social: {
        title: BRANDING?.sections?.social?.title || "Follow Us",
      },
    },
  };

  // Safely get website hostname
  const getHostname = (url?: string) => {
    if (!url) return "";

    try {
      return new URL(
        url.startsWith("http") ? url : `https://${url}`
      ).hostname;
    } catch {
      return url;
    }
  };

  const companyName =
    getHostname(outlet?.web) ||
    outlet?.outletName ||
    fallbackBrand.brand_name;

  const poweredByHostname = getHostname(fallbackBrand.poweredByUrl);

  return (
    <footer className="relative -mb-20 overflow-hidden bg-gradient-to-br from-[#260009] via-[#3B0B18] to-[#17070B] pt-16 text-[#FFF3E5] sm:pt-20">

      {/* Decorative background glows */}
      <div className="pointer-events-none absolute -left-40 -top-40 h-[400px] w-[400px] rounded-full bg-[#800020]/30 blur-[120px]" />
      <div className="pointer-events-none absolute -bottom-40 -right-40 h-[400px] w-[400px] rounded-full bg-[#D6AD70]/10 blur-[120px]" />

      <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">

        {/* Main footer content */}
        <div className="grid grid-cols-1 gap-12 border-b border-[#D6AD70]/20 pb-12 sm:grid-cols-2 lg:grid-cols-4 lg:gap-10 lg:pb-16">

          {/* Brand section */}
          <div className="lg:pr-8">

            {/* Logo */}
            <Link
              href="/"
              className="inline-flex items-center rounded-xl bg-white/95 px-4 py-2 transition-transform duration-300 hover:scale-[1.02]"
            >
              <img
                className="h-20 w-auto max-w-[220px] object-contain"
                src={outlet?.logo || "/logo.jpg"}
                alt={fallbackText.logo_alt}
              />
            </Link>

            {/* Brand name */}
            <h3
              className={`${fontPrice.className} mt-5 text-lg font-bold tracking-wide text-[#F1D4A5]`}
            >
              {fallbackBrand.brand_name}
            </h3>

            {/* Description */}
            <p className="mt-4 max-w-sm text-sm leading-7 text-[#D6C2B9]">
              Bringing the timeless flavours of traditional Indian sweets
              to life's sweetest moments. Discover the joy of sharing
              authentic mithai with the people you love.
            </p>

            {/* Decorative ornament */}
            <div className="mt-6 flex items-center gap-3 text-[#D6AD70]">
              <span className="h-px w-10 bg-[#D6AD70]/50" />
              <span className="text-sm">✦</span>
              <span className="h-px w-10 bg-[#D6AD70]/50" />
            </div>
          </div>

          {/* Explore links */}
          <div>
            <h3
              className={`${fontTitle.className} mb-6 text-lg font-semibold tracking-wider text-[#F1D4A5]`}
            >
              {fallbackText.sections.links.title}
            </h3>

            <ul className="space-y-3">
              {fallbackText.sections.links.items.map(
                (item: FooterLink, idx: number) => (
                  <li key={`${item.href}-${idx}`}>
                    <Link
                      href={item.href}
                      className={`${fontDescription.className} group inline-flex items-center gap-2 text-sm text-[#D6C2B9] transition-all duration-300 hover:translate-x-1 hover:text-[#F1D4A5]`}
                    >
                      <span className="text-[10px] text-[#D6AD70] opacity-0 transition-opacity group-hover:opacity-100">
                        ✦
                      </span>
                      {item.name}
                    </Link>
                  </li>
                )
              )}
            </ul>
          </div>

          {/* Company links */}
          <div>
            <h3
              className={`${fontTitle.className} mb-6 text-lg font-semibold tracking-wider text-[#F1D4A5]`}
            >
              {fallbackText.sections.company.title}
            </h3>

            <ul className="space-y-3">
              {fallbackText.sections.company.items.map(
                (item: FooterLink, idx: number) => (
                  <li key={`${item.href}-${idx}`}>
                    <Link
                      href={item.href}
                      className={`${fontDescription.className} group inline-flex items-center gap-2 text-sm text-[#D6C2B9] transition-all duration-300 hover:translate-x-1 hover:text-[#F1D4A5]`}
                    >
                      <span className="text-[10px] text-[#D6AD70] opacity-0 transition-opacity group-hover:opacity-100">
                        ✦
                      </span>
                      {item.name}
                    </Link>
                  </li>
                )
              )}
            </ul>
          </div>

          {/* Social media */}
          <div>
            <h3
              className={`${fontTitle.className} mb-6 text-lg font-semibold tracking-wider text-[#F1D4A5]`}
            >
              {fallbackText.sections.social.title}
            </h3>

            <p className="max-w-xs text-sm leading-7 text-[#D6C2B9]">
              Stay connected with us for sweet updates, festive
              inspiration and delicious treats.
            </p>

            {/* Add your social media links/icons here */}
            <div className="mt-6 flex items-center gap-3">
              {/* Example:
              <a
                href="YOUR_INSTAGRAM_URL"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[#D6AD70]/30 bg-white/[0.06] text-[#F1D4A5] transition-all hover:border-[#D6AD70] hover:bg-[#800020]"
              >
                <FaInstagram />
              </a>
              */}
            </div>
          </div>

        </div>

        {/* Sweet closing message */}
        <div className="py-8 text-center">
          <p className="font-serif text-lg italic tracking-wide text-[#F1D4A5] sm:text-xl">
            Sweetness in Every Celebration
          </p>
          <p className="mt-2 text-[10px] font-medium uppercase tracking-[0.25em] text-[#C9A99A]">
            Made to be shared • Loved by everyone
          </p>
        </div>

      </div>

      {/* Footer bottom */}
      <div className="relative border-t border-[#D6AD70]/20 bg-[#17050A]/70 px-5 py-5 sm:px-8">

        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 text-center sm:flex-row sm:text-left">

          {/* Powered by */}
          <p className="text-xs text-[#C9B3A9]">
            {fallbackBrand.poweredBy}{" "}
            <a
              href={fallbackBrand.poweredByUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-[#E8C995] transition-colors hover:text-white"
            >
              {poweredByHostname}
            </a>
          </p>

          {/* Copyright */}
          <p className="text-xs leading-6 text-[#C9B3A9]">
            {fallbackBrand.copyright.prefix} {new Date().getFullYear()}{" "}
            {fallbackBrand.copyright.suffix}{" "}
            <span className="font-semibold text-[#E8C995]">
              {companyName}
            </span>
          </p>

        </div>
      </div>

    </footer>
  );
}


import Link from "next/link";
import React from "react";
import { useLanguage } from "@/store/LanguageContext";

function Navbar() {
  const { BRANDING } = useLanguage();

  return (
    <nav>
      <ul className="hidden lg:flex lg:w-full lg:items-center lg:gap-7">
        {BRANDING.menu.map((item: { link: string; name: string }) => (
          <li key={item.name} className="group relative">
            <Link
              href={item.link}
              className="
                relative inline-flex items-center
                py-2
                text-[14px]
                font-semibold
                tracking-[0.035em]
                text-[#3B0A12]
                transition-colors duration-300
                hover:text-[#800020]
                after:absolute
                after:bottom-0
                after:left-0
                after:h-[2px]
                after:w-0
                after:rounded-full
                after:bg-[#C49A5A]
                after:transition-all
                after:duration-300
                hover:after:w-full
              "
            >
              {item.name}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export default Navbar;

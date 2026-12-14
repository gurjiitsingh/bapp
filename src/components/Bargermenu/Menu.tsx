"use client";

import { useRef, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useClickAway } from "react-use";
import { UseSiteContext } from "@/SiteContext/SiteContext";
import { IoClose } from "react-icons/io5";
import {
  BiHomeSmile,
  BiUser
} from "react-icons/bi";
import { HiOutlineChatBubbleBottomCenterText } from "react-icons/hi2";
import { TbBrandBooking } from "react-icons/tb";
import {  BRANDING } from "@/config/languages";

// Icon mapping (optional)
const iconMap: Record<string, any> = {
  "/": BiHomeSmile,
  "/about": BiUser,
  "/contact": HiOutlineChatBubbleBottomCenterText,
  "/reservation": TbBrandBooking,
};

// Framer Motion Variants
const framerMenuBackground = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit: { opacity: 0, transition: { delay: 0.2 } },
  transition: { duration: 0.3 },
};

const framerMenuPanel = {
  initial: { y: "-100%" },
  animate: { y: 0 },
  exit: { y: "-100%" },
  transition: { duration: 0.3 },
};

const framerText = (delay: number) => ({
  initial: { opacity: 0, y: -50 },
  animate: { opacity: 1, y: 0 },
  transition: {
    delay: 0.5 + delay / 10,
  },
});

const framerIcon = {
  initial: { scale: 0 },
  animate: { scale: 1 },
  transition: {
    type: "spring" as const,
    stiffness: 260,
    damping: 20,
    delay: 1.5,
  },
};

export const BargerMenu = () => {
  const { openBargerMenu, bargerMenuToggle } = UseSiteContext();
  const ref = useRef(null);

  const [hasMounted, setHasMounted] = useState(false);
  useEffect(() => {
    setHasMounted(true);
  }, []);

  useClickAway(ref, () => bargerMenuToggle(false));

  if (!hasMounted) return null;


return (
  <AnimatePresence mode="wait" initial={false}>
    {openBargerMenu && (
      <>
        {/* Background overlay */}
        <motion.div
          {...framerMenuBackground}
          aria-hidden="true"
         className="fixed inset-0 z-[9998] bg-[#684A3C]/20 backdrop-blur-sm"
        />

        {/* Menu panel */}
        <motion.div
          {...framerMenuPanel}
         className="fixed left-3 right-3 top-3 z-[9999] overflow-hidden rounded-3xl border border-[#EAD7C9] bg-[#FFF8F0] px-5 pb-6 pt-5 shadow-2xl shadow-[#684A3C]/15 sm:left-auto sm:right-5 sm:w-[380px] sm:px-7"
          ref={ref}
          aria-label="Menu"
        >

          {/* Header */}
          <div
            translate="no"
            className="mb-5 flex w-full items-center justify-between border-b border-[#EAD7C9] pb-4"
          >

            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#A85F45]">
                Chhappan Bhog Sweets
              </p>

              <p className="mt-1 text-sm font-semibold text-[#684A3C]">
                Explore Our Store
              </p>
            </div>

            {/* Close button */}
            <button
              onClick={() => bargerMenuToggle(false)}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-[#EAD7C9] bg-white text-[#A85F45] transition-all duration-300 hover:border-[#A85F45] hover:bg-[#A85F45] hover:text-white"
              aria-label="Close menu"
            >
              <IoClose className="text-xl" />
            </button>

          </div>

          {/* Menu items */}
          <ul className="space-y-2">

            {BRANDING.menu.map((item, idx) => {
              const Icon = iconMap[item.link] || BiHomeSmile;

              return (
                <li key={item.name}>

                  <a
                    onClick={() => bargerMenuToggle(false)}
                    href={item.link}
                    className="group flex items-center justify-between gap-4 rounded-2xl border border-transparent px-4 py-4 transition-all duration-300 hover:border-[#EAD7C9] hover:bg-[#FBEFE5]"
                  >

                    <motion.span
                      {...framerText(idx)}
                      className="text-sm font-semibold text-[#684A3C] transition-colors group-hover:text-[#A85F45]"
                    >
                      {item.name}
                    </motion.span>

                    <motion.div
                      {...framerIcon}
                      className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FBE9DC] text-[#A85F45] transition-all duration-300 group-hover:bg-[#A85F45] group-hover:text-white"
                    >
                      <Icon className="text-lg" />
                    </motion.div>

                  </a>

                </li>
              );
            })}

          </ul>

          {/* Bottom branding */}
          <div className="mt-5 border-t border-[#EAD7C9] pt-4 text-center">
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#A85F45]">
              Sharing Sweetness 
            </p>
          </div>

        </motion.div>
      </>
    )}
  </AnimatePresence>
);

};

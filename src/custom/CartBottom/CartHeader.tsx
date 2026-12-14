
"use client";

import { IoBagOutline } from "react-icons/io5";
import CartCount from "./CartCount";
import { UseSiteContext } from "@/SiteContext/SiteContext";

const CartHeader = () => {
  const { sideBarToggle } = UseSiteContext();

  return (
    <button
      type="button"
      onClick={() => sideBarToggle(true)}
      aria-label="Open shopping cart"
      className="
        group flex items-center gap-1.5
        text-[#800020]
        transition-colors duration-300
        hover:text-[#C49A5A]
      "
    >
      <IoBagOutline
        size={27}
        className="transition-transform duration-300 group-hover:-translate-y-0.5"
      />

      <span className="
        flex min-w-[19px] h-[19px]
        items-center justify-center
        rounded-full
        bg-[#800020]
        px-1
        text-[10px]
        font-bold
        text-white
      ">
        <CartCount />
      </span>
    </button>
  );
};

export default CartHeader;

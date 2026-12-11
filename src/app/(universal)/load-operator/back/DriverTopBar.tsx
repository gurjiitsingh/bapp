
"use client";

import { ArrowLeft, Menu } from "lucide-react";

export default function DriverTopBar() {
  return (
    <header className="sticky top-0 z-50 flex h-14 items-center justify-between border-b border-gray-100 bg-white px-4 shadow-sm">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => window.history.back()}
          className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-gray-100"
        >
          <ArrowLeft size={20} className="text-gray-700" />
        </button>

        <div>
          <h1 className="text-base font-semibold text-gray-800">
            Driver Sales
          </h1>
          <p className="text-[10px] text-gray-500">
            Delivery Management
          </p>
        </div>
      </div>

      <button
        type="button"
        className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-gray-100"
      >
        <Menu size={21} className="text-gray-700" />
      </button>
    </header>
  );
}

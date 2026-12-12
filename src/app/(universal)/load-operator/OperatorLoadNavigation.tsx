
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Truck, ClipboardCheck } from "lucide-react";

const tabs = [
  {
    href: "/load-operator",
    label: "Load",
    icon: Truck,
  },
  {
    href: "/load-operator/verify",
    label: "Verify",
    icon: ClipboardCheck,
  },
   {
    href: "/load-operator/back",
    label: "Return",
    icon: ClipboardCheck,
  },
];

export default function OperatorLoadNavigation() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white shadow-sm">
      <div className="mx-auto w-full max-w-[1600px] px-2 md:px-4 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-1">

          <div className="flex shrink-0 items-center gap-1">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white">
              <Truck size={23} />
            </div>

            <div>
              <h1 className="text-lg font-bold tracking-tight text-slate-900 md:text-xl">
             Load
              </h1>
              <p className="text-xs text-slate-500">
              Operations
              </p>
            </div>
          </div>

          <nav className="flex gap-1">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const active =
                tab.href === "/load-operator"
                  ? pathname === "/load-operator"
                  : pathname === tab.href;

              return (
                <Link
                  key={tab.href}
                  href={tab.href}
                  className={`
                    flex shrink-0 items-center gap-3
                    rounded-lg px-2.5 py-2.5 
                    text-sm font-semibold transition-colors
                    ${
                      active
                        ? "bg-blue-600 text-white shadow-sm"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                    }
                  `}
                >
                  <Icon size={15} />
                  {tab.label}
                </Link>
              );
            })}
          </nav>

        </div>
      </div>
    </header>
  );
}

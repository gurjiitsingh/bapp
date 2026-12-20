"use client";

import Image from "next/image";
import Link from "next/link";
import { FormEvent, useState } from "react";
import { signIn, getSession } from "next-auth/react";

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

import {
  FaBoxOpen,
  FaChartLine,
  FaStore,
  FaReceipt,
  FaCandyCane,
} from "react-icons/fa";

import {
  FiEye,
  FiEyeOff,
  FiShield,
} from "react-icons/fi";

const SignIn = () => {
  const [error, setError] = useState("");
const [showPassword, setShowPassword] = useState(false);
  async function submitHandler(
  event: FormEvent<HTMLFormElement>
) {
  event.preventDefault();

  setError("");

  const formData = new FormData(
    event.currentTarget
  );

  const email = formData.get(
    "email"
  ) as string;

  const password = formData.get(
    "password"
  ) as string;

  const res = await signIn(
    "credentials",
    {
      email,
      password,
      redirect: false,
    }
  );

  if (res?.error) {
    setError("Invalid email or password");
    return;
  }

  // Read the newly created NextAuth session
  const session = await getSession();

  console.log("SESSION:", session);

  switch (session?.user?.role) {
    case "admin":
      window.location.href = "/admin";
      break;

    case "driver":
      window.location.href = "/driver";
      break;

    case "chef":
      window.location.href = "/chef";
      break;

    case "storeKeeper":
      window.location.href = "/storeKeeper";
      break;

    default:
      window.location.href = "/";
      break;
  }
}

 

return (
  <section className="relative min-h-screen overflow-hidden bg-[#160B0D] text-white">

    {/* Background */}
    <Image
      src="/images/login-bg.jpg"
      alt="SMART ERP ERP"
      fill
      priority
      className="object-cover opacity-30"
    />

    <div className="absolute inset-0 bg-gradient-to-br from-[#17090D]/95 via-[#260D16]/90 to-[#10090B]/95" />

    {/* Decorative glow */}
    <div className="pointer-events-none absolute -left-40 top-10 h-96 w-96 rounded-full bg-amber-500/10 blur-[120px]" />
    <div className="pointer-events-none absolute -bottom-40 right-0 h-96 w-96 rounded-full bg-rose-900/30 blur-[120px]" />

    {/* Main */}
    <div className="relative z-10 mx-auto flex min-h-screen max-w-7xl items-center justify-center px-5 py-12 lg:px-12">

      <div className="grid w-full items-center gap-14 lg:grid-cols-[1.2fr_0.8fr]">

        {/* Left Content */}
        <div className="hidden lg:block">

          {/* Brand */}
          <div className="mb-10 flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-amber-400/30 bg-amber-400/10 text-amber-400">
              <FaCandyCane size={25} />
            </div>

            <div>
              <h2 className="text-xl font-bold tracking-wide">
                SMART ERP
              </h2>
              <p className="text-[10px] tracking-[0.3em] text-amber-400">
                BUSINESS MANAGEMENT SYSTEM
              </p>
            </div>
          </div>

          {/* Heading */}
          <p className="mb-4 text-xs font-bold uppercase tracking-[0.35em] text-amber-400">
            Smart Business Management
          </p>

          <h1 className="max-w-xl text-6xl font-bold leading-[1.15] tracking-tight xl:text-7xl">
            Manage Your
            <span className="block text-amber-400">
              Business
            </span>
            Smarter.
          </h1>

          <p className="mt-6 max-w-lg text-base leading-8 text-white/60">
            One powerful ERP platform to manage your inventory,
            production, billing, purchases, accounting and
            business operations.
          </p>

          {/* Features */}
          <div className="mt-12 grid max-w-xl grid-cols-2 gap-x-8 gap-y-6">

            {[
              { icon: FaBoxOpen, label: "Inventory Management" },
              { icon: FaReceipt, label: "Billing & Sales" },
              { icon: FaChartLine, label: "Business Analytics" },
              { icon: FaStore, label: "Multi Branch Operations" },
              { icon: FaCandyCane, label: "Recipe & Production" },
              { icon: FaChartLine, label: "Expense & Profit Reports" },
            ].map((item, index) => (
              <div
                key={index}
                className="flex items-center gap-3 text-sm text-white/75"
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-amber-400/20 bg-amber-400/10 text-amber-400">
                  <item.icon size={15} />
                </div>

                {item.label}
              </div>
            ))}

          </div>

          {/* Bottom text */}
          <div className="mt-14 flex items-center gap-3 text-xs text-white/40">
            <div className="h-px w-10 bg-amber-400/50" />
            Everything your business needs, in one place.
          </div>

        </div>

        {/* Login Card */}
        <div className="mx-auto w-full max-w-md">

          {/* Mobile Brand */}
          <div className="mb-8 flex items-center justify-center gap-3 lg:hidden">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-amber-400/30 bg-amber-400/10 text-amber-400">
              <FaCandyCane size={25} />
            </div>

            <div>
              <h2 className="text-lg font-bold tracking-wide">
                SMART ERP
              </h2>
              <p className="text-[9px] tracking-[0.25em] text-amber-400">
                BUSINESS MANAGEMENT SYSTEM
              </p>
            </div>
          </div>

          <Card className="rounded-3xl border border-white/10 bg-[#251519]/90 p-7 shadow-[0_25px_80px_rgba(0,0,0,0.5)] backdrop-blur-2xl sm:p-10">

            {/* Card Heading */}
            <div className="mb-9 text-center">

              <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl border border-amber-400/20 bg-amber-400/10 text-amber-400">
                <FiShield size={25} />
              </div>

              <h2 className="text-2xl font-bold tracking-tight text-white">
                Welcome Back
              </h2>

              <p className="mt-2 text-sm text-white/45">
                Sign in to access your ERP dashboard
              </p>

            </div>

            <form
              onSubmit={submitHandler}
              className="space-y-6"
            >

              {/* Error */}
              {error && (
                <div className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-center text-sm text-red-400">
                  {error}
                </div>
              )}

              {/* Email */}
              <div>
                <label className="mb-2 block text-xs font-semibold tracking-wide text-white/70">
                  EMAIL ADDRESS
                </label>

                <input
                  type="email"
                  name="email"
                  required
                  autoComplete="username"
                  placeholder="Enter your email"
                  className="h-13 w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-white outline-none transition placeholder:text-white/25 focus:border-amber-400/60 focus:ring-2 focus:ring-amber-400/10"
                />
              </div>

              {/* Password */}
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <label className="text-xs font-semibold tracking-wide text-white/70">
                    PASSWORD
                  </label>

                  <Link
                    href="/forgot-password"
                    className="text-xs font-medium text-amber-400 transition hover:text-amber-300"
                  >
                    Forgot Password?
                  </Link>
                </div>

                <div className="relative">

                  <input
                    type={showPassword ? "text" : "password"}
                    name="password"
                    required
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    className="h-13 w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3 pr-12 text-sm text-white outline-none transition placeholder:text-white/25 focus:border-amber-400/60 focus:ring-2 focus:ring-amber-400/10"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    aria-pressed={showPassword}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-white/40 transition hover:text-amber-400"
                  >
                    {showPassword ? (
                      <FiEyeOff size={18} />
                    ) : (
                      <FiEye size={18} />
                    )}
                  </button>

                </div>
              </div>

              {/* Submit */}
              <Button
                type="submit"
                className="h-13 w-full rounded-xl bg-gradient-to-r from-amber-500 to-yellow-600 text-sm font-bold tracking-wide text-[#251519] shadow-lg shadow-amber-900/20 transition hover:from-amber-400 hover:to-yellow-500"
              >
                Sign In to Dashboard
              </Button>

            </form>

            {/* Footer */}
            <div className="mt-8 border-t border-white/10 pt-6 text-center">

              <p className="text-xs text-white/40">
                Need an account?
                <Link
                  href="/auth/register"
                  className="ml-1 font-semibold text-amber-400 hover:text-amber-300"
                >
                  Contact Administrator
                </Link>
              </p>

            </div>

          </Card>

          {/* Security text */}
          <div className="mt-6 flex items-center justify-center gap-2 text-xs text-white/35">
            <FiShield size={13} />
            Secure access · Role-based permissions
          </div>

        </div>

      </div>
    </div>

  </section>
);


};

export default SignIn;
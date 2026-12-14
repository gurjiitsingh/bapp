
"use client";

import {
  FaMapMarkedAlt,
  FaPhoneAlt,
  FaEnvelope,
  FaCalendarAlt,
   
} from "react-icons/fa";

export default function ContactInfo({ outlet, schedule }: any) {
  if (!outlet) return null;

  const contactCards = [
    {
      title: "Our Location",
      subtitle: "Come and visit us",
      icon: FaMapMarkedAlt,
      content: (
        <div className="space-y-1 text-sm leading-6 text-[#75615A]">
          <p className="font-semibold text-[#3B0A12]">
            {outlet.outletName}
          </p>
          <p>{outlet.addressLine1}</p>
          {outlet.addressLine2 && <p>{outlet.addressLine2}</p>}
          <p>{outlet.city}</p>
        </div>
      ),
    },
    {
      title: "Phone",
      subtitle: "We're happy to help",
      icon: FaPhoneAlt,
      content: (
        <div className="space-y-2 text-sm">
          {outlet.phone ? (
            <a
              href={`tel:${outlet.phone}`}
              className="block font-medium text-[#75615A] transition-colors hover:text-[#800020]"
            >
              {outlet.phone}
            </a>
          ) : (
            <p className="text-[#9A8980]">Not available</p>
          )}

          {outlet.phone2 && (
            <a
              href={`tel:${outlet.phone2}`}
              className="block font-medium text-[#75615A] transition-colors hover:text-[#800020]"
            >
              {outlet.phone2}
            </a>
          )}
        </div>
      ),
    },
    {
      title: "Email",
      subtitle: "Send us a message",
      icon: FaEnvelope,
      content: outlet.email ? (
        <a
          href={`mailto:${outlet.email}`}
          className="break-all text-sm font-medium text-[#75615A] transition-colors hover:text-[#800020]"
        >
          {outlet.email}
        </a>
      ) : (
        <p className="text-sm text-[#9A8980]">Not available</p>
      ),
    },
    {
      title: "Opening Hours",
      subtitle: "Plan your visit",
      icon: FaCalendarAlt,
      content: (
        <div className="space-y-2 text-sm leading-6 text-[#75615A]">
          {schedule?.length > 0 ? (
            schedule.map((line: string, i: number) => (
              <p key={i}>{line}</p>
            ))
          ) : (
            <p className="text-[#9A8980]">Hours not available</p>
          )}
        </div>
      ),
    },
  ];

  return (
    <section className="relative overflow-hidden bg-white px-5 py-16 sm:px-8 sm:py-20 lg:py-24 bg-green-500">
      {/* Decorative background glows */}
      <div className="pointer-events-none absolute -left-32 -top-32 h-80 w-80 rounded-full bg-[#800020]/[0.06] blur-[90px]" />
      <div className="pointer-events-none absolute -bottom-32 -right-32 h-80 w-80 rounded-full bg-[#D6AD70]/20 blur-[90px]" />

      <div className="relative mx-auto max-w-7xl">

        {/* Section heading */}
        <div className="mb-12 text-center sm:mb-14">
          <div className="mb-4 flex items-center justify-center gap-3">
            <span className="h-px w-9 bg-[#C49A5A]" />
            <span className="text-[10px] font-bold uppercase tracking-[0.28em] text-[#986C3F] sm:text-xs">
              We'd Love to Hear From You
            </span>
            <span className="h-px w-9 bg-[#C49A5A]" />
          </div>

          <h2 className="font-serif text-4xl font-medium text-[#3B0A12] sm:text-5xl">
            Get in <span className="italic text-[#800020]">Touch</span>
          </h2>

          <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-[#806D63] sm:text-base">
            Whether you're planning a visit, placing an order or simply
            have a question, we're always happy to help.
          </p>
        </div>

        {/* Contact cards */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">

          {contactCards.map((card, index) => {
            const Icon = card.icon;

            return (
              <div
                key={card.title}
                className="group relative overflow-hidden rounded-2xl border border-[#EADAC8] bg-white/80 p-6 text-center shadow-[0_8px_30px_rgba(59,10,18,0.04)] backdrop-blur-sm transition-all duration-300 hover:-translate-y-2 hover:border-[#D6AD70] hover:shadow-[0_18px_40px_rgba(128,0,32,0.10)] sm:p-7"
              >
                {/* Top accent */}
                <div className="absolute inset-x-0 top-0 h-1 origin-left scale-x-0 bg-gradient-to-r from-[#800020] via-[#D6AD70] to-[#800020] transition-transform duration-300 group-hover:scale-x-100" />

                {/* Icon */}
                <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-[#800020] to-[#4A0013] text-xl text-[#F4D9A8] shadow-lg shadow-[#800020]/20 transition-transform duration-300 group-hover:rotate-[-5deg] group-hover:scale-110">
                  <Icon />
                </div>

                {/* Card title */}
                <h3 className="text-base font-bold tracking-wide text-[#3B0A12]">
                  {card.title}
                </h3>

                <p className="mb-5 mt-1 text-[11px] font-medium uppercase tracking-wider text-[#B18B69]">
                  {card.subtitle}
                </p>

                {/* Divider */}
                <div className="mx-auto mb-5 h-px w-10 bg-[#D6AD70]/70 transition-all duration-300 group-hover:w-16 group-hover:bg-[#800020]" />

                {/* Card content */}
                <div className="min-h-[76px]">
                  {card.content}
                </div>

              </div>
            );
          })}

        </div>

        {/* Bottom decorative message */}
        <div className="mt-12 text-center sm:mt-14">
          <p className="font-serif text-lg italic text-[#800020] sm:text-xl">
            Sweet moments begin with a simple hello.
          </p>
          <div className="mt-4 flex items-center justify-center gap-2 text-[#C49A5A]">
            <span className="h-px w-10 bg-[#D6AD70]/60" />
            <span className="text-xs">✦</span>
            <span className="h-px w-10 bg-[#D6AD70]/60" />
          </div>
        </div>

      </div>
    </section>
  );
}

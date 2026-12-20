
"use client";

import { useSession } from "next-auth/react";
import { UseSiteContext } from "@/SiteContext/SiteContext";
import { useTranslation } from "@/hooks/useTranslation";
import { Check, ShoppingBag, Truck } from "lucide-react";

export default function SetDeliveryType() {
  const t = useTranslation();
  const { data: session } = useSession();

  const {
    chageDeliveryType,
    deliveryType,
    setdeliveryDis,
    setCustomerAddressIsComplete,
  } = UseSiteContext();

  const options = [
    {
      type: "pickup" as const,
      label: t.delivery.pickup,
      description: t.delivery.pickupDescription,
      Icon: ShoppingBag,
    },
    {
      type: "delivery" as const,
      label: t.delivery.delivery,
      description: t.delivery.deliveryDescription,
      Icon: Truck,
    },
  ];

  function handleDeliveryTypeChange(type: "pickup" | "delivery") {
    if (deliveryType === type) return;

    if (type === "pickup") {
      const user = session?.user;

      if (!user?.id) {
        console.error("Logged-in customer information is missing.");
        return;
      }

      // Only registered customer details for pickup.
      const pickupCustomer = {
        id: user.id,
        userId: user.id,

        firstName: user.name?.split(" ")[0] ?? "",
        lastName: user.name?.split(" ").slice(1).join(" ") ?? "",
        mobNo: user.mobile ?? "",
        email: user.email ?? "",

        addressLine1: "",
        addressLine2: "",
        city: "",
        state: "",
        zipCode: "",
        portal: "",
        staircase: "",
        floor: "",
        door: "",
        deliveryNotes: "",
      };

      localStorage.setItem(
        "customer_address",
        JSON.stringify(pickupCustomer)
      );

      localStorage.setItem("customer_address_Id", user.id);
      localStorage.setItem("order_user_Id", user.id);

      localStorage.setItem(
        "customer_name",
        user.name ?? ""
      );

      // Pickup does not require delivery information.
      setdeliveryDis(null);
      setCustomerAddressIsComplete(false);
    }

    localStorage.setItem("orderType", deliveryType);
    chageDeliveryType(type);
  }

  return (
 
<div className="mt-1 mb-1 w-full min-w-0 max-w-full px-1">

  <h3 className="mb-6 text-base font-semibold text-slate-800">
    {t.delivery.title}
  </h3>

  <div className="grid w-full min-w-0 grid-cols-2 gap-2">

    {options.map(({ type, label, description, Icon }) => {
      const selected = deliveryType === type;

      return (
        <button
          key={type}
          type="button"
          onClick={() => handleDeliveryTypeChange(type)}
          aria-pressed={selected}
          className={`relative flex min-w-0 w-full flex-col items-start gap-3
            rounded-xl border-2 p-3 sm:p-4 text-left
            transition-all duration-200
            ${
              selected
                ? "border-green-500 bg-green-50 shadow-sm"
                : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50"
            }`}
        >

          {/* Icon Row */}
          <div className="flex w-full min-w-0 items-center justify-between">

            <div
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg
                ${
                  selected
                    ? "bg-green-100 text-green-700"
                    : "bg-slate-100 text-slate-600"
                }`}
            >
              <Icon size={22} />
            </div>

            {selected && (
              <Check size={19} className="shrink-0 text-green-600" />
            )}

          </div>

          {/* Text */}
          <div className="w-full min-w-0">
            <p className="break-words text-sm font-semibold text-slate-800">
              {label}
            </p>

            <p className="mt-1 break-words text-xs leading-5 text-slate-500">
              {description}
            </p>
          </div>

        </button>
      );
    })}

  </div>
</div>

  );
}

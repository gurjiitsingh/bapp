"use client";

import { useEffect, useMemo } from "react";
import { UseSiteContext } from "@/SiteContext/SiteContext";
import { ProductType } from "@/lib/types/productType";
import { addOnType } from "@/lib/types/addOnType";
import { cartProductType } from "@/lib/types/cartDataType";
import { formatCurrencyNumber } from "@/utils/formatCurrency";
 
import Image from "next/image";
import { useState } from "react";
import type { TnewModifierItemSchema } from "@/lib/types/modifierItemType";
import { IoClose } from "react-icons/io5";

import CartButtonAddINDE from "@/custom/CartBottom/CartButtonAddINDE";
import CompositCatButton from "@/custom/CartBottom/CompositCatButton";
import CartButtonAdd from "@/custom/CartBottom/CartButtonAdd";
export default function ProductCardHorizontical({
  product,
  variants,
  allAddOns,
  modifierGroups,
  productModifiers,
}: {
  product: ProductType;
  variants: ProductType[];
  allAddOns: addOnType[];
  modifierGroups: any[];
  productModifiers: any[];

}) {

  type ModifierItem = TnewModifierItemSchema & {
  id: string;
};
  const { settings } = UseSiteContext();
  const [isOpen, setIsOpen] = useState(false);
  const [selectedVariant, setSelectedVariant] = useState<ProductType | null>(null);

  const [selectedModifiers, setSelectedModifiers] = useState<{
    [groupId: string]: any[];
  }>({});



  const shouldOpenPopup =
    product.hasVariants || product.hasModifier;

   


  const [simpleNoteOpen, setSimpleNoteOpen] = useState(false);


  const [popupNote, setPopupNote] = useState("");
  const [quickNote, setQuickNote] = useState("");

  //  FILTER VARIANTS FOR THIS PRODUCT
  const productVariants = useMemo(() => {
    if (!product.hasVariants) return [];
    return variants
      .filter((v) => v.parentId === product.id)
      .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
  }, [product.id, product.hasVariants, variants]);
  const [modifiersLoaded, setModifiersLoaded] = useState(false);

  const productGroupIds = useMemo(() => {
    return productModifiers
      .filter((pm) => pm.productId === product.id)
      .map((pm) => pm.groupId);
  }, [product.id, productModifiers]);

  const productModifierGroups = useMemo(() => {
    return modifierGroups.filter((g) =>
      productGroupIds.includes(g.group.id)
    );
  }, [modifierGroups, productGroupIds]);

  useEffect(() => {
    if (!productModifierGroups.length) return;

    console.log("🍕 Product:", product.name);
    console.log("🔥 FULL GROUPS:", productModifierGroups);
  }, [productModifierGroups]);



  useEffect(() => {
    if (isOpen) {
      setSelectedModifiers({});
      setPopupNote(""); // ✅ reset properly

      if (productVariants.length > 0) {
        setSelectedVariant(productVariants[0]);
      }
    }
  }, [isOpen]);

  // ---------------- PRICE ----------------
  const priceRegular = formatCurrencyNumber(
    product.price ?? 0,
    settings.currency as string,
    settings.locale as string
  );

  const priceTarget =
    product.discountPrice && product.discountPrice > 0
      ? product.discountPrice
      : product.price ?? 0;

  const priceDiscounted =
    product.discountPrice && product.discountPrice > 0
      ? formatCurrencyNumber(
        product.discountPrice,
        settings.currency as string,
        settings.locale as string
      )
      : null;

  const cartProduct: cartProductType = {
    id: product.id,
    uniqueKey:
      product.id.toString() +
      "_" +
      (quickNote?.trim() || ""),
    note: quickNote,
    quantity: 1,
    currentStock: product.currentStock!,
    price: priceTarget,
    basePrice: priceTarget,
    name: product.name,
    image: product.image,
    categoryId: product.categoryId,
    productCat: product.productCat!,
    taxRate: product.taxRate,
    taxType: product.taxType,

  };

  const modifiersFlat = Object.values(selectedModifiers).flat();



  const uniqueKey =
    (selectedVariant?.id ?? product.id) +
    "_" +
    modifiersFlat.map((m) => m.id).sort().join("_") +
    "_" +
    (popupNote?.trim() || "");

  useEffect(() => {
    if (isOpen && productVariants.length > 0) {
      setSelectedVariant(productVariants[0]);
    }
  }, [isOpen, productVariants]);

  const selectedProduct = selectedVariant ?? product;

  const modifiersTotal = Object.values(selectedModifiers)
    .flat()
    .reduce((sum, item) => sum + (item.price ?? 0), 0);

  const basePrice = selectedProduct.price ?? 0;

  const finalPrice = basePrice + modifiersTotal;


  const isValidSelection = productModifierGroups.every((groupData) => {
    const selected = selectedModifiers[groupData.group.id] || [];

    return (
      selected.length >= groupData.group.minSelection &&
      selected.length <= groupData.group.maxSelection
    );
  });

  // ---------------- UI ----------------



return (
  <>
    {/* =====================================================
        CHHAPPAN BHOG - VERTICAL PREMIUM SWEET CARD
    ===================================================== */}

    <div 
   className="group relative flex w-full flex-col overflow-hidden
rounded-2xl border border-[#C6A15B]
ring-1 ring-[#D8BD82]/60
bg-[#FFF9EF]
shadow-[0_5px_20px_rgba(91,65,42,0.10)]
transition-all duration-300
hover:shadow-[0_10px_28px_rgba(91,65,42,0.17)]
sm:w-[48%] lg:w-[31.5%]"    >

      {/* =================================================
          PRODUCT IMAGE
      ================================================= */}

      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#F5EDE4]">

        {product.image ? (
          <Image
            src={product.image}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 48vw, 32vw"
            className="object-cover transition-transform duration-700 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-[#A58C82]">
            No Image Available
          </div>
        )}

        {/* IMAGE GRADIENT */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#493322]/35 to-transparent" />

        {/* DISCOUNT BADGE */}
        {priceDiscounted && (
          <div className="absolute left-3 top-3 rounded-full border border-white/60 bg-[#800020] px-3 py-1.5 text-[11px] font-bold tracking-wide text-white shadow-md">
            SPECIAL PRICE
          </div>
        )}

        {/* PRICE LABEL */}
        {shouldOpenPopup && (
          <div className="absolute bottom-3 right-3 rounded-full border border-white/70 bg-white/90 px-3 py-1.5 text-[10px] font-bold text-[#800020] shadow-sm backdrop-blur-md">
            CUSTOMIZE
          </div>
        )}

      </div>


      {/* =================================================
          PRODUCT DETAILS
      ================================================= */}

    <div className="flex flex-1 flex-col bg-[#F1E4D0] p-3.5 sm:p-4">

        {/* PRODUCT NAME */}
      <div className="flex flex-1 flex-col">

          <h3  className="line-clamp-2 font-serif text-lg font-bold leading-snug text-[#3B0A12] sm:text-xl">
            {product.name}
          </h3>

          {product.productDesc && (
            <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#88736D] sm:text-sm">
              {product.productDesc}
            </p>
          )}

        </div>


        {/* DECORATIVE GOLD DIVIDER */}
        <div className="my-3 flex items-center gap-2">
          <div className="h-px flex-1 bg-gradient-to-r from-transparent via-[#C9A76A]/70 to-[#C9A76A]/70" />

          <span className="text-[11px] text-[#B18A4A]">✦</span>

          <div className="h-px flex-1 bg-gradient-to-l from-transparent via-[#C9A76A]/70 to-[#C9A76A]/70" />
        </div>


        {/* PRICE */}
        <div className="mb-3 flex min-h-[32px] flex-wrap items-center justify-between gap-2">

          <div className="flex flex-wrap items-baseline gap-x-2">

            {priceDiscounted ? (
              <>
                <span className="text-xl font-extrabold text-[#800020]">
                  {priceDiscounted}
                </span>

                <span className="text-xs text-[#A89890] line-through">
                  {priceRegular}
                </span>
              </>
            ) : (
              <span className="text-xl font-extrabold text-[#800020]">
                {priceRegular}
              </span>
            )}

          </div>

          {priceDiscounted && (
            <span className="rounded-full bg-[#F8E8E8] px-2.5 py-1 text-[10px] font-bold text-[#800020]">
              OFFER
            </span>
          )}

        </div>


        {/* =================================================
            ACTIONS
        ================================================= */}

        <div className="mt-auto flex items-center gap-2">

          {shouldOpenPopup ? (

            <button
              type="button"
              onClick={() => setIsOpen(true)}
              className="flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-[#800020] px-3 py-2.5 text-sm font-bold text-white shadow-[0_4px_10px_rgba(128,0,32,0.18)] transition-all duration-200 hover:bg-[#650019] active:scale-[0.98] touch-manipulation"
            >
              <span className="text-lg leading-none">+</span>
              Choose Options
            </button>

          ) : (

            <>
              <div className="min-w-0 flex-1">

                <CartButtonAdd
                  cartProduct={{
                    ...cartProduct,
                    note: "",
                    uniqueKey: product.id.toString(),
                  }}
                />

              </div>

              <button
                type="button"
                onClick={() => {
                  setQuickNote("");
                  setSimpleNoteOpen(true);
                }}
                title="Add special instructions"
                aria-label="Add special instructions"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#800020]/20 bg-[#FFF9F3] text-[#800020] transition hover:bg-[#800020] hover:text-white touch-manipulation"
              >
                <span className="text-lg">✎</span>
              </button>
            </>

          )}

        </div>

      </div>

    </div>


    {/* =====================================================
        VARIANT AND MODIFIER POPUP
    ===================================================== */}

    {isOpen && (
      <div
        className="fixed inset-0 z-[9999] flex items-center justify-center bg-[#21080F]/65 p-3 backdrop-blur-sm sm:p-4"
        onClick={() => setIsOpen(false)}
      >

        <div
          className="flex max-h-[88dvh] w-full max-w-md flex-col overflow-hidden rounded-2xl border border-[#C9A76A]/35 bg-[#FFFEFC] shadow-[0_20px_70px_rgba(35,8,15,0.30)]"
          onClick={(e) => e.stopPropagation()}
        >

          {/* HEADER */}
          <div className="flex shrink-0 items-center justify-between border-b border-[#800020]/10 bg-[#FFF8F0] px-4 py-3.5">

            <div className="min-w-0 pr-3">

              <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.2em] text-[#B18A4A]">
                CHHAPPAN BHOG
              </p>

              <h2 className="truncate font-serif text-lg font-bold text-[#3B1019]">
                {product.name}
              </h2>

            </div>

            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Close customization"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#800020]/10 bg-white text-[#800020] hover:bg-[#800020] hover:text-white"
            >
              <IoClose size={21} />
            </button>

          </div>


          {/* SCROLLABLE CONTENT */}
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-4">

            {/* VARIANTS */}
            {productVariants.length > 0 && (

              <div>

                <p className="font-serif text-base font-bold text-[#3B1019]">
                  Choose Your Pack
                </p>

                <p className="mb-3 mt-1 text-xs text-[#917E76]">
                  Select your preferred size or quantity.
                </p>

                {productVariants.map((variant) => (

                  <label
                    key={variant.id}
                    onClick={() => setSelectedVariant(variant)}
                    className={`mb-2 flex cursor-pointer items-center justify-between gap-3 rounded-xl border px-3 py-3 transition ${
                      selectedVariant?.id === variant.id
                        ? "border-[#800020]/40 bg-[#800020]/[0.05]"
                        : "border-[#EDE4DC] bg-white hover:border-[#C9A76A]"
                    }`}
                  >

                    <div className="flex min-w-0 items-center gap-2.5">

                      <input
                        type="radio"
                        name={`size-${product.id}`}
                        checked={selectedVariant?.id === variant.id}
                        onChange={() => setSelectedVariant(variant)}
                        className="h-4 w-4 accent-[#800020]"
                      />

                      <span className="text-sm font-semibold text-[#4B252A]">
                        {variant.name}
                      </span>

                    </div>

                    <span className="shrink-0 text-sm font-bold text-[#800020]">
                      {formatCurrencyNumber(variant.price ?? 0)}
                    </span>

                  </label>

                ))}

              </div>

            )}


            {/* MODIFIERS */}
            {productModifierGroups.length > 0 && (

              <div className="mt-4">

                {productModifierGroups.map((groupData) => (

                  <div
                    key={groupData.group.id}
                    className="mb-4 border-b border-[#EDE4DC] pb-4 last:border-0"
                  >

                    <p className="font-serif text-base font-bold text-[#3B1019]">
                      {groupData.group.name}
                    </p>

                    <p className="mb-2 mt-1 text-xs text-[#917E76]">
                      Min: {groupData.group.minSelection} | Max:{" "}
                      {groupData.group.maxSelection}
                    </p>


                    {groupData.items.map((item: ModifierItem) => {

                      const selectedItems =
                        selectedModifiers[groupData.group.id] || [];

                      const isChecked = selectedItems.some(
                        (i) => i.id === item.id
                      );

                      const handleChange = () => {

                        setSelectedModifiers((prev) => {

                          const prevItems =
                            prev[groupData.group.id] || [];

                          let updated = [...prevItems];

                          if (groupData.group.maxSelection === 1) {

                            updated = isChecked ? [] : [item];

                          } else {

                            const exists = prevItems.some(
                              (i) => i.id === item.id
                            );

                            if (exists) {

                              updated = prevItems.filter(
                                (i) => i.id !== item.id
                              );

                            } else if (
                              prevItems.length <
                              groupData.group.maxSelection
                            ) {

                              updated.push(item);

                            }

                          }

                          return {
                            ...prev,
                            [groupData.group.id]: updated,
                          };

                        });

                      };


                      return (

                        <label
                          key={item.id}
                          className={`mt-1 flex min-h-11 cursor-pointer items-center justify-between gap-3 rounded-lg px-3 py-2 ${
                            isChecked
                              ? "bg-[#800020]/[0.06]"
                              : "hover:bg-[#F9F3ED]"
                          }`}
                        >

                          <span className="min-w-0 flex-1 text-sm font-medium text-[#594044]">
                            {item.name}
                          </span>

                          <div className="flex shrink-0 items-center gap-2.5">

                            <span className="text-sm font-bold text-[#800020]">
                              +{formatCurrencyNumber(item.price ?? 0)}
                            </span>

                            <input
                              type={
                                groupData.group.maxSelection === 1
                                  ? "radio"
                                  : "checkbox"
                              }
                              name={`modifier-${groupData.group.id}`}
                              checked={isChecked}
                              onChange={handleChange}
                              className="h-4 w-4 accent-[#800020]"
                            />

                          </div>

                        </label>

                      );

                    })}

                  </div>

                ))}

              </div>

            )}

          </div>


          {/* FIXED FOOTER */}
          <div className="shrink-0 border-t border-[#800020]/10 bg-[#FFFCF8] px-4 pb-3 pt-3">
          

            <label className="mb-1.5 block text-sm font-semibold text-[#4B252A]">
              Special Instructions{" "}
              <span className="font-normal text-[#A18D85]">
                (optional)
              </span>
            </label>

            <textarea
              value={popupNote}
              onChange={(e) => setPopupNote(e.target.value)}
              placeholder="Any special request for your order..."
              className="w-full resize-none rounded-xl border border-[#E8DCD2] bg-white p-2.5 text-sm text-[#4B252A] placeholder:text-[#B5A6A0] focus:border-[#800020]/50 focus:outline-none focus:ring-2 focus:ring-[#800020]/10"
              rows={2}
            />


            {/* TOTAL */}
            <div className="mt-3 flex items-center justify-between rounded-xl border border-[#C9A76A]/30 bg-[#FFF7ED] px-3.5 py-3">

              <span className="text-sm font-semibold text-[#59383B]">
                Total Amount
              </span>

              <span className="text-lg font-extrabold text-[#800020]">
                {formatCurrencyNumber(finalPrice)}
              </span>

            </div>


            {/* ACTIONS */}
            <div className="mt-3 flex items-center justify-between gap-3">

              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close popup"
             className="rounded-xl border border-[#B58B4D] bg-[#765239]
px-4 py-3 font-semibold text-[#FFF9EF]
shadow-sm transition-all duration-200
hover:bg-[#5F402C] hover:shadow-md"
              >
                <IoClose size={21} />
              </button>

              <div className="min-w-0 flex-1">

                <CartButtonAdd
                  cartProduct={{
                    id: selectedVariant?.id ?? product.id,
                    uniqueKey: uniqueKey,
                    price: finalPrice,
                    basePrice: selectedVariant?.price ?? product.price ?? 0,
                    name: selectedVariant?.name ?? product.name,
                    quantity: 1,

                    currentStock:
                      selectedVariant?.currentStock ?? product.currentStock!,

                    image: product.image,
                    categoryId: product.categoryId,
                    productCat: product.productCat!,

                    taxRate: selectedProduct.taxRate,
                    taxType: selectedProduct.taxType,

                    parentProductId: product.id,

                    modifiers: Object.values(selectedModifiers).flat(),

                    note: popupNote,
                  }}
                />

              </div>

            </div>

          </div>

        </div>

      </div>
    )}


    {/* =====================================================
        QUICK NOTE POPUP
    ===================================================== */}

    {simpleNoteOpen && (

      <div
        className="fixed inset-0 z-[10000] flex items-center justify-center bg-[#21080F]/60 p-4 backdrop-blur-sm"
        onClick={() => setSimpleNoteOpen(false)}
      >

        <div
          className="w-full max-w-[350px] rounded-2xl border border-[#C9A76A]/35 bg-[#FFFEFC] p-5 shadow-[0_20px_60px_rgba(35,8,15,0.30)]"
          onClick={(e) => e.stopPropagation()}
        >

          <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.2em] text-[#B18A4A]">
            CHHAPPAN BHOG
          </p>

          <h2 className="mb-1 break-words font-serif text-lg font-bold text-[#3B1019]">
            {product.name}
          </h2>

          <p className="mb-4 text-xs text-[#917E76]">
            Add any special instructions for your order.
          </p>


          <textarea
            value={quickNote}
            onChange={(e) => setQuickNote(e.target.value)}
            placeholder="Enter your special request..."
            className="h-24 w-full resize-none rounded-xl border border-[#E8DCD2] bg-white p-3 text-sm text-[#4B252A] placeholder:text-[#B5A6A0] focus:border-[#800020]/50 focus:outline-none focus:ring-2 focus:ring-[#800020]/10"
          />


          <div className="mt-5 flex items-center justify-between gap-3">

            <button
              type="button"
              onClick={() => {
                setSimpleNoteOpen(false);
                setQuickNote("");
              }}
              aria-label="Cancel note"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#800020]/15 bg-white text-[#800020] hover:bg-[#800020]/5"
            >
              <IoClose size={20} />
            </button>

            <div className="min-w-0 flex-1">

              <CartButtonAdd
                cartProduct={{
                  ...cartProduct,
                  note: quickNote,
                  uniqueKey: product.id.toString() + "_" + quickNote,
                }}
              />

            </div>

          </div>

        </div>

      </div>

    )}

  </>
);



}

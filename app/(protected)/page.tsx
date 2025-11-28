"use client";

import React, { useMemo, useState, useEffect } from "react";
import { signOut } from "next-auth/react";

// === Site Settings =========================================================
const SITE = {
  name: "Brulée – Patisserie & Boulangerie",
  hours: "Open • 12:00–22:00",
  phone: "+91-97886 66750",
  pickupAddress: "11C, Olympia Opaline, Diamond Block, Navalur, Chennai",
};

const CURRENCY = "₹";
const TAX_RATE = "0";
const DELIVERY_FEE =
  "Olympia Opaline: Free Delivery. Other locations: Shipping via Porter, cost borne by customer.";

type CheckoutMode = "pickup" | "olympia" | "delivery";

type CheckoutPayload = {
  name: string;
  phone: string;
  email?: string;
  mode: CheckoutMode;
  door?: string;
  address1?: string;
  address2?: string;
  city?: string;
  pin?: string;
  payment: "online" | "cod";
  apartment?: string;
  slot: string;
  promoCode?: string;
};

type CheckoutProps = {
  cart: any[];
  onBack: () => void;
  onPlaceOrder: (payload: CheckoutPayload) => void;
  isPlacingOrder: boolean;
};

const MENU = [
  {
    id: "cat_Tiramisu",
    name: "Tiramisu",
    items: [
      {
        id: "Classic Tiramisu",
        name: "Classic Tiramisu",
        available: true,
        desc: "Layers of espresso-soaked savoiardi and creamy, rich mascarpone, dusted with cocoa.",
        veg: true,
        price: 300,
        img: "/Menu/Classic.png",
        variants: [
          { id: "Small", label: "Signature", delta: 0, available: true },
          { id: "Large", label: "Celebration", delta: 400, available: false },
        ],
        addons: [],
      },
      {
        id: "Biscoff Tiramisu",
        name: "Lotus Biscoff Tiramisu",
        available: true,
        desc: "Layers of evaporated milk-soaked savoiardi and Biscoff-blended mascarpone, finished with a Biscoff ganache",
        veg: true,
        price: 350,
        img: "/Menu/Lotus.png",
        variants: [
          { id: "Small", label: "Signature", delta: 0, available: true },
          { id: "Large", label: "Celebration", delta: 400, available: false },
        ],
        addons: [],
      },
      {
        id: "Mango Tiramisu",
        name: "Mango Tiramisu",
        available: true,
        desc: "Layers of evaporated milk-soaked savoiardi and Mango-blended mascarpone, finished with a Mango gel couli",
        veg: true,
        price: 350,
        img: "/Menu/Mango.png",
        variants: [
          { id: "Small", label: "Signature", delta: 0, available: true },
          { id: "Large", label: "Celebration", delta: 400, available: false },
        ],
        addons: [],
      },
      {
        id: "Raffaelo Tiramisu",
        name: "Raffaelo Tiramisu",
        available: false,
        desc: "Layers of Almond milk-soaked savoiardi and Coconut-blended mascarpone, finished with a white chocolate Ganache, Dry coconut",
        veg: true,
        price: 400,
        img: "/Menu/Raffaello.png",
        variants: [
          { id: "Small", label: "Signature", delta: 0, available: false },
          { id: "Large", label: "Celebration", delta: 400, available: false },
        ],
        addons: [],
      },
    ],
  },
  {
    id: "cat_Cheesecake",
    name: "Cheesecake",
    items: [
      {
        id: "No-Bake Classic",
        name: "Classic New York Cheesecake",
        available: true,
        desc: "A rich, velvety smooth cheesecake with a signature tangy finish",
        veg: true,
        price: 300,
        images: [
          {
            src: "/Menu/Classicberry.png",
            alt: "Classic tiramisu Berry topping",
          },
          {
            src: "/Menu/Classicmango.png",
            alt: "Classic tiramisu mango topping",
          },
        ],
        img: "/Menu/Classicberry.png",
        variants: [
          { id: "Small", label: "Signature", delta: 0, available: true },
          { id: "Large", label: "Celebration", delta: 400, available: false },
        ],
        addons: [
          { id: "berries", label: "Berry Compote", price: 30, available: true },
          {
            id: "bitterorange",
            label: "Bitter Orange Compote",
            price: 30,
            available: true,
          },
          { id: "Mango", label: "Mango Jelly", price: 30, available: true },
        ],
      },
      {
        id: "No-Bake Dark",
        name: "Dark Chocolate New York Cheesecake",
        available: true,
        desc: "A rich, velvety smooth and chocolaty cheesecake with a signature Sweet-bitter finish",
        veg: true,
        price: 350,
        img: "/Menu/DarkChocolate.png",
        variants: [
          { id: "Small", label: "Signature", delta: 0, available: true },
          { id: "Large", label: "Celebration", delta: 400, available: false },
        ],
        addons: [
          {
            id: "Callets",
            label: "Dark Chocolate Callets",
            price: 50,
            available: true,
          },
          {
            id: "Ganche",
            label: "Spl Chocolate Ganache",
            price: 30,
            available: true,
          },
        ],
      },
      {
        id: "No-Bake Filter",
        name: "Filter Coffee New York Cheesecake",
        available: false,
        desc: "A rich, velvety smooth and chocolaty cheesecake with a signature Sweet-bitter finish",
        veg: true,
        price: 350,
        img: "/Menu/FilterCoffee.png",
        variants: [
          { id: "Small", label: "Signature", delta: 0, available: false },
          { id: "Large", label: "Celebration", delta: 400, available: false },
        ],
        addons: [
          {
            id: "Callets",
            label: "Coffee Ganache",
            price: 50,
            available: false,
          },
        ],
      },
    ],
  },
];

const currency = (n: number) => `₹${n.toFixed(0)}`;

function calcItemTotal(
  base: number,
  variantDelta: number,
  selectedAddons: { price: number }[]
) {
  return base + variantDelta + selectedAddons.reduce((s, a) => s + a.price, 0);
}

/* ------------------------------------------------------------------------ */
/* SCROLL HOOK                                                              */
/* ------------------------------------------------------------------------ */

function useScrollFlag(threshold = 40) {
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setIsScrolled(window.scrollY > threshold);
    };

    onScroll(); // run once on mount
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, [threshold]);

  return isScrolled;
}

/* ------------------------------------------------------------------------ */
/* HEADER                                                                   */
/* ------------------------------------------------------------------------ */

function Header({
  onOpenProfile,
  isScrolled,
}: {
  onOpenProfile: () => void;
  isScrolled: boolean;
}) {
  const [activeSection, setActiveSection] = useState<
    "contact" | "about" | "Delivery" | null
  >(null);

  const toggleSection = (section: "contact" | "about" | "Delivery") => {
    setActiveSection((prev) => (prev === section ? null : section));
  };

  const logout = () => {
    // Clear your custom cookies and local storage
    localStorage.removeItem("userEmail");

    document.cookie = "userEmail=; Max-Age=0; path=/;";
    document.cookie = "userAuth=; Max-Age=0; path=/;";
    document.cookie = "userPhone=; Max-Age=0; path=/;";

    // Tell NextAuth to clear its own session cookie
    signOut({
      callbackUrl: "/login",
    });
  };

  return (
    <header className="sticky top-0 z-40 bg-[#121146] backdrop-blur border-b border-[#721113]">
      {/* TOP ROW ------------------------------------------------------------ */}
      <div className="max-w-6xl mx-auto px-5 py-1 flex items-center gap-3">
        {/* LEFT: profile button */}
        <button
          onClick={onOpenProfile}
          className="px-1 py-1 text-sm rounded-full border-[#FED38D]/60 text-[#FED38D] hover:bg-[#F5F2F0] hover:text-[#121146]"
        >
          <img src="/icons/Profile.png" alt="" className="w-4 h-4" />
        </button>

        {/* CENTER: logo */}
        <div className="flex-1 flex justify-center">
          <div className="flex items-center gap-1">
            <img
              src="/Logofull.png"
              alt="Brulée logo"
              className="px-3 py-1 w-39 h-15 object-cover"
            />
          </div>
        </div>

        {/* RIGHT: logout */}
        <button
          onClick={logout}
          className="px-1 py-1 text-sm rounded-full border-[#FED38D]/60 text-[#FED38D] hover:bg-[#F5F2F0] hover:text-[#121146]"
        >
          <img src="/icons/Exit.png" alt="" className="w-4 h-4" />
        </button>
      </div>

      {/* SECOND BAR (Contact / Delivery / About) – hides on scroll ---------- */}
      <div
        className={`border-t border-[#C4A26C] bg-[#121146] overflow-hidden transition-all duration-300
        ${
          isScrolled
            ? "max-h-0 opacity-0 -translate-y-2 pointer-events-none"
            : "max-h-16 opacity-100 translate-y-0"
        }`}
      >
        <div className="max-w-6xl mx-auto px-4 flex justify-center gap-4 py-1">
          <button
            onClick={() => toggleSection("contact")}
            className={`px-3 py-1 text-sm rounded-full border ${
              activeSection === "contact"
                ? "bg-[#F5F2F0] text-[#121146] border-[#C4A26C]]"
                : "text-[#ede0d1] border-transparent hover:border-[#FED38D]/60"
            }`}
          >
            Contact
          </button>
          <button
            onClick={() => toggleSection("Delivery")}
            className={`px-3 py-1 text-sm rounded-full border ${
              activeSection === "Delivery"
                ? "bg-[#F5F2F0] text-[#121146] border-[#C4A26C]"
                : "text-[#ede0d1] border-transparent hover:border-[#FED38D]/60"
            }`}
          >
            Delivery
          </button>
          <button
            onClick={() => toggleSection("about")}
            className={`px-3 py-1 text-sm rounded-full border ${
              activeSection === "about"
                ? "bg-[#F5F2F0] text-[#121146] border-[#C4A26C]"
                : "text-[#ede0d1] border-transparent hover:border-[#FED38D]/60"
            }`}
          >
            About Us
          </button>
        </div>
      </div>

      {/* DROPDOWNS ---------------------------------------------------------- */}
      {activeSection === "contact" && (
        <div className="border-t border-[#C4A26C] bg-[#F5F2F0]">
          <div className="max-w-6xl mx-auto px-4 py-3 grid grid-cols-1 md:grid-cols-4 gap-4 text-sm">
            <div>
              <div className="font-semibold text-[#121146]">Working Hours</div>
              <div className="text-gray-900">Mon - Sun • 12:00 – 22:00</div>
            </div>
            <div>
              <div className="font-semibold text-[#121146]">Location</div>
              <div className="text-gray-900">
                11C, Olympia Opaline, Diamond Block, Navalur, Chennai
              </div>
            </div>
            <div>
              <div className="font-semibold text-[#121146]">Instagram</div>
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                className="underline text-gray-900"
              >
                @bruleeindia
              </a>
              <div className="font-semibold text-[#121146] mt-2">E-mail</div>
              <div className="text-gray-900">byraviventures@gmail.com</div>
            </div>
            <div>
              <div className="font-semibold text-[#121146]">Contact</div>
              <div className="text-gray-900">
                +91-97886 66750 / +91-91501 75026
              </div>
            </div>
          </div>
        </div>
      )}

      {activeSection === "Delivery" && (
        <div className="border-t border-[#] bg-[#F5F2F0]">
          <div className="max-w-6xl mx-auto px-4 py-3 text-sm text-center md:text-left text-[#121146]">
            Olympia Opaline: Free Delivery. Other Locations: Shipping via
            Porter, Cost borne by Customer
          </div>
        </div>
      )}

      {activeSection === "about" && (
        <div className="border-t border-[#C4A26C] bg-[#F5F2F0]">
          <div className="max-w-6xl mx-auto px-4 py-3 text-sm text-center md:text-left text-[#121146]">
            Artisanal patisserie and boulangerie in Navalur, hand-crafted
            desserts baked in small batches with French technique and local
            soul.
          </div>
        </div>
      )}
    </header>
  );
}

/* ------------------------------------------------------------------------ */
/* CATEGORY TABS                                                            */
/* ------------------------------------------------------------------------ */

function CategoryTabs({
  categories,
  active,
  setActive,
  q,
  setQ,
}: {
  categories: { id: string; name: string }[];
  active: string;
  setActive: (id: string) => void;
  q: string;
  setQ: (s: string) => void;
}) {
  return (
    <div className="max-w-6xl mx-auto px-4 mt-4">
      <div className="flex flex-wrap items-center gap-2">
        {categories.map((c) => (
          <button
            key={c.id}
            onClick={() => setActive(c.id)}
            className={`px-3 py-1.5 rounded-full text-[#121146] shadow-xl ${
              active === c.id
                ? "bg-[#121146] text-[#FED38D] border-[#FED38D]/60"
                : "hover:bg-[#F5F2F0]"
            }`}
          >
            {c.name}
          </button>
        ))}
        <div className="ml-auto" />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search menu…"
          className="w-full md:w-64 px-3 py-2 rounded-xl text-[#C4A26C] bg-[#F5F2F0] border-[#] shadow-xl"
        />
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------------ */
/* DISH CARD                                                                */
/* ------------------------------------------------------------------------ */

function DishCard({
  item,
  onAdd,
}: {
  item: any;
  onAdd: (item: any, variant: any, addons: any[], total: number) => void;
}) {
  const [variant, setVariant] = useState<string>(
    item.variants?.[0]?.id || "std"
  );
  const [addons, setAddons] = useState<string[]>([]);
  const [imageIndex, setImageIndex] = useState(0);

  const productAvailable = item.available !== false;

  const images = (item.images as { src: string; alt?: string }[]) || [];
  const hasMultipleImages = images.length > 1;

  const mainImageSrc = images[imageIndex]?.src || item.img || "/fallback.jpg";
  const mainImageAlt =
    images[imageIndex]?.alt || item.name || "Product image";

  const variantObj = useMemo(() => {
    const v = (item.variants || []).find((x: any) => x.id === variant);
    return v ?? { id: "std", label: "Regular", delta: 0, available: true };
  }, [item, variant]);

  const addonObjs = useMemo(
    () => (item.addons || []).filter((a: any) => addons.includes(a.id)),
    [item, addons]
  );

  const variantAvailable = variantObj.available !== false;
  const total = calcItemTotal(item.price, variantObj.delta ?? 0, addonObjs);
  const canAdd = productAvailable && variantAvailable;

  const goPrevImage = () => {
    if (!hasMultipleImages) return;
    setImageIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1));
  };

  const goNextImage = () => {
    if (!hasMultipleImages) return;
    setImageIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1));
  };

  return (
    <div className="rounded-2xl border-line shadow-sm overflow-hidden bg-[#F5F2F0] shadow-xl">
      {/* IMAGE BLOCK WITH ARROWS ON TOP */}
      <div className="relative">
        <img
          src={mainImageSrc}
          alt={mainImageAlt}
          className="h-64 w-full object-cover"
        />

        {hasMultipleImages && (
          <div className="absolute top-2 right-2 flex items-center gap-1 bg-black/20 backdrop-blur-sm rounded-full px-2 py-1 text-xs text-white">
            <button
              type="button"
              onClick={goPrevImage}
              className="px-1.5 py-0.5 rounded-full hover:bg-white/20"
            >
              ←
            </button>
            <span className="px-1">
              {imageIndex + 1}/{images.length}
            </span>
            <button
              type="button"
              onClick={goNextImage}
              className="px-1.5 py-0.5 rounded-full hover:bg-white/20"
            >
              →
            </button>
          </div>
        )}

        {!productAvailable && (
          <div className="absolute inset-0 bg-black/40 grid place-items-center">
            <span className="px-3 py-1 rounded-full bg-[#121146]/80 backdrop-blur text-[#C4A26C] text-xs font-thin border-[#C4A26C]">
              Coming Soon
            </span>
          </div>
        )}
      </div>

      {/* REST OF THE CARD */}
      <div className="p-4 space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="font-semibold text-lg text-[#121146]">
              {item.name}
            </h3>
            <p className="text-sm text-textMuted text-gray-600">
              {item.desc}
            </p>
          </div>
          <div className="text-right font-semibold text-[#121146]">
            {currency(total)}
          </div>
        </div>

        {/* Variants */}
        {item.variants?.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {(item.variants || []).map((v: any) => {
              const vAvail = v.available !== false;
              const active = variant === v.id;
              return (
                <button
                  key={v.id}
                  onClick={() => vAvail && setVariant(v.id)}
                  disabled={!vAvail}
                  className={`px-3 py-1.5 rounded-full text-sm transition hover:bg-[#121146] hover:text-[#FED38D]
                    ${
                      active
                        ? "bg-[#121146] text-[#ede0d1] border-[#]"
                        : "bg-surfaceAlt text-[#121146] border-brand hover:bg-brand/10"
                    }
                    ${vAvail ? "" : "opacity-50 cursor-not-allowed"}`}
                >
                  {v.label}
                  {!vAvail ? " • sold out" : ""}
                </button>
              );
            })}
          </div>
        )}

        {/* Add-ons */}
        {item.addons?.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {(item.addons || []).map((a: any) => {
              const aAvail = a.available !== false;
              const checked = addons.includes(a.id);
              return (
                <label
                  key={a.id}
                  className={`px-3 py-1.5 rounded-full text-sm select-none border-line text-[#121146] hover:bg-[#121146] hover:text-[#FED38D]
                    ${
                      aAvail
                        ? "cursor-pointer bg-surfaceAlt"
                        : "opacity-50 cursor-not-allowed"
                    }`}
                >
                  <input
                    type="checkbox"
                    className="mr-2 align-middle"
                    disabled={!aAvail}
                    checked={checked}
                    onChange={(e) =>
                      setAddons((prev) =>
                        e.target.checked
                          ? [...prev, a.id]
                          : prev.filter((x) => x !== a.id)
                      )
                    }
                  />
                  {a.label} (+{currency(a.price)})
                  {!aAvail ? " • sold out" : ""}
                </label>
              );
            })}
          </div>
        )}

        <button
          onClick={() => canAdd && onAdd(item, variantObj, addonObjs, total)}
          disabled={!canAdd}
          className={`w-full py-2 rounded-xl transition
            ${
              canAdd
                ? "bg-[#121146] text-[#ede0d1] border border-[#ede0d1] hover:bg-[#121146] hover:text-[#FED38D]"
                : "bg-gray-300 text-gray-500 cursor-not-allowed"
            }`}
        >
          {canAdd ? `Add to Cart • ${currency(total)}` : "Unavailable"}
        </button>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------------ */
/* CART DRAWER                                                              */
/* ------------------------------------------------------------------------ */

function CartDrawer({
  open,
  onClose,
  cart,
  setCart,
  onCheckout,
}: {
  open: boolean;
  onClose: () => void;
  cart: any[];
  setCart: (fn: any) => void;
  onCheckout: () => void;
}) {
  const subtotal = cart.reduce((s, it) => s + it.total * it.qty, 0);
  const canCheckout = cart.length > 0;

  const [promo, setPromo] = useState("");
  const [promoStatus, setPromoStatus] = useState<string | null>(null);
  const [discount, setDiscount] = useState(0);

  const total = Math.max(0, subtotal - discount);

  const applyPromo = () => {
    const code = promo.trim().toUpperCase();
    if (!code) {
      setPromoStatus("Enter a promo code.");
      setDiscount(0);
      return;
    }

    if (code === "BRULEE50") {
      setDiscount(50);
      setPromoStatus("BRULEE50 applied: ₹50 off.");
    } else if (code === "BRULEE10") {
      const d = Math.round(subtotal * 0.1);
      setDiscount(d);
      setPromoStatus("BRULEE10 applied: 10% off.");
    } else {
      setDiscount(0);
      setPromoStatus("Invalid or expired code.");
    }
  };

  const updateQty = (lineKey: string, delta: number) => {
    setCart((prev: any[]) =>
      prev
        .map((line) =>
          line.lineKey === lineKey ? { ...line, qty: line.qty + delta } : line
        )
        .filter((line) => line.qty > 0)
    );
  };

  const removeLine = (lineKey: string) => {
    setCart((prev: any[]) => prev.filter((line) => line.lineKey !== lineKey));
  };

  return (
    <div className={`fixed inset-0 z-50 ${open ? "" : "pointer-events-none"}`}>
      <div
        className={`absolute inset-0 bg-brand/30 transition ${
          open ? "opacity-100" : "opacity-0"
        }`}
        onClick={onClose}
      />
      <div
        className={`absolute right-0 top-0 h-full w-full sm:w-[420px] bg-[#121146]/80 backdrop-blur border-b border-[#121146] shadow-xl transition-transform ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex flex-col h-full">
          {/* HEADER */}
          <div className="p-4 border-b flex items-center justify-between border-[#C4A26C]">
            <h2 className="font-semibold text-[#FED38D]">Your Cart</h2>
            <button
              onClick={onClose}
              className="text-sm underline text-[#FED38D]"
            >
              Close
            </button>
          </div>

          {/* ITEMS */}
          <div className="flex-1 p-4 space-y-4 overflow-y-auto">
            {cart.length === 0 ? (
              <p className="text-sm text-[#ede0d1]">Cart is empty.</p>
            ) : (
              cart.map((it: any) => (
                <div
                  key={it.lineKey}
                  className="flex gap-3 border rounded-xl p-3 bg-[#F5F2F0]/80 backdrop-blur border-bold border-[#FED38D]"
                >
                  <img
                    src={it.img}
                    alt={it.name}
                    className="w-19 h-19 object-cover rounded-lg"
                  />
                  <div className="flex-1">
                    <div className="font-bold text-[#121146]">
                      {it.name}
                    </div>
                    <div className="text-xs text-[#121146]">
                      {it.variant?.label}
                    </div>
                    {it.addons?.length ? (
                      <div className="text-xs text-[#121146]">
                        Add-ons:{" "}
                        {it.addons.map((a: any) => a.label).join(", ")}
                      </div>
                    ) : null}
                    <div className="mt-1 flex items-center justify-between">
                      <div className="font-semibold text-[#121146]">
                        {currency(it.total * it.qty)}
                      </div>
                      <div className="flex items-center gap-2 text-[#121146]">
                        <button
                          className="px-2 py-1 rounded border-[#] hover:text-[#FED38D] hover:bg-[#121146]"
                          onClick={() => updateQty(it.lineKey, -1)}
                        >
                          -
                        </button>
                        <div className="min-w-6 text-center">
                          {it.qty}
                        </div>
                        <button
                          className="px-2 py-1 rounded border-[#] hover:text-[#FED38D] hover:bg-[#121146]"
                          onClick={() => updateQty(it.lineKey, +1)}
                        >
                          +
                        </button>
                      </div>
                    </div>
                    <button
                      onClick={() => removeLine(it.lineKey)}
                      className="mt-1 text-xs text-red-600 underline"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* FOOTER */}
          <div className="p-5 border-t space-y-4 bg-[#721113]/5 backdrop-blur border-[#C4A26C]">
            <div className="flex items-center justify-between">
              <span className="text-sm text-[#FED38D]">Subtotal</span>
              <span className="font-semibold text-[#FED38D]">
                {currency(subtotal)}
              </span>
            </div>

            {cart.length > 0 && (
              <>
                <div className="space-y-2">
                  <label className="text-xs text-[#ede0d1]/80">
                    Promo code
                  </label>
                  <div className="flex gap-2">
                    <input
                      value={promo}
                      onChange={(e) => setPromo(e.target.value)}
                      placeholder="e.g. BRULEE50"
                      className="flex-1 px-3 py-2 rounded-xl border border-[#ede0d1]/40 bg-[#ede0d1]/10 text-[#ede0d1] placeholder:text-[#ede0d1]/50"
                    />
                    <button
                      onClick={applyPromo}
                      className="px-3 py-2 rounded-xl bg-[#F5F2F0]/80 text-[#121146] text-sm font-semibold hover:bg-[#121146] hover:text-[#FED38D]"
                    >
                      Apply
                    </button>
                  </div>
                  {promoStatus && (
                    <p className="text-xs text-[#ede0d1]">
                      {promoStatus}
                    </p>
                  )}
                </div>

                {discount > 0 && (
                  <div className="flex items-center justify-between text-sm text-[#ede0d1]">
                    <span>Discount</span>
                    <span>-{currency(discount)}</span>
                  </div>
                )}

                <div className="flex items-center justify-between text-sm text-[#FED38D]">
                  <span>Total</span>
                  <span className="font-semibold text-[#FED38D]">
                    {currency(total)}
                  </span>
                </div>
              </>
            )}

            <button
              onClick={() => canCheckout && onCheckout()}
              disabled={!canCheckout}
              className={`font-bold w-full py-3 rounded-xl border-[#] ${
                canCheckout
                  ? "bg-[#F5F2F0]/80 border-[#] text-[#121146] hover:bg-[#121146] hover:text-[#FED38D] hover:border-[#FED38D]"
                  : "bg-gray-300 text-gray-500 cursor-not-allowed"
              }`}
            >
              Checkout
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------------ */
/* PROFILE DRAWER                                                           */
/* ------------------------------------------------------------------------ */

function ProfileDrawer({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [data, setData] = React.useState<any | null>(null);

  React.useEffect(() => {
    if (!open) return;
    setLoading(true);
    setError(null);

    fetch("/api/session/profile")
      .then(async (res) => {
        if (!res.ok) {
          const body = await res.json().catch(() => ({}));
          throw new Error(body.error || "Failed to load profile");
        }
        return res.json();
      })
      .then((json) => setData(json))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [open]);

  const profile = data?.profile;
  const currentOrder = data?.currentOrder;
  const lastOrders = data?.lastOrders ?? [];
  const promos = data?.promos ?? [];

  let lastFulfilment: any = null;
  const source =
    data?.lastFulfilment ||
    (lastOrders.length > 0 ? lastOrders[0] : currentOrder);

  if (source) {
    lastFulfilment = {
      mode: source.mode || source.fulfilmentMode,
      timeSlot: source.timeSlot,
      door: source.door,
      address1: source.address1 || source.addressLine1,
      address2: source.address2 || source.addressLine2,
      city: source.city,
      pin: source.pin,
      apartment: source.apartment,
    };
  }

  const modeLabel = (m?: string) => {
    const up = (m || "").toUpperCase();
    if (up === "PICKUP") return "Pickup at Brulée";
    if (up === "OLYMPIA") return "Olympia Delivery";
    if (up === "DELIVERY") return "Delivery";
    return "—";
  };

  return (
    <div className={`fixed inset-0 z-50 ${open ? "" : "pointer-events-none"}`}>
      <div
        className={`absolute inset-0 bg-black/30 transition ${
          open ? "opacity-100" : "opacity-0"
        }`}
        onClick={onClose}
      />
      <div
        className={`absolute left-0 top-0 h-full w-full sm:w-[420px] bg-[#300709] text-[#fcefe2] shadow-xl transition-transform ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex flex-col h-full">
          {/* header */}
          <div className="p-4 border-b border-[#C4A26C] sm:w-[420px] bg-[#121146]/80 backdrop-blur border-b border-[#121146] shadow-xl flex items-center justify-between">
            <h2 className="font-semibold text-[#FED38D]">My Brulée</h2>
            <button
              onClick={onClose}
              className="text-sm underline text-[#FED38D]/80"
            >
              Close
            </button>
          </div>

          {/* content */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-[#F5F2F0] border-b border-[#121146] shadow-xlr">
            {loading && <p className="text-sm">Loading profile…</p>}
            {error && (
              <p className="text-sm text-red-400">
                {error}
              </p>
            )}

            {!loading && !error && !profile && (
              <p className="text-sm">
                No profile found. Please place an order to create your profile.
              </p>
            )}

            {profile && (
              <>
                {/* profile box */}
                <div className="rounded-2xl border border-[#FED38D] bg-[#121146] p-4 space-y-1">
                  <div className="text-xs uppercase tracking-wide opacity-70">
                    Profile
                  </div>
                  <div className="text-lg font-semibold">
                    {profile.name}
                  </div>
                  <div className="text-sm opacity-80">
                    {profile.phone}
                  </div>
                  {profile.email && (
                    <div className="text-xs opacity-70">
                      {profile.email}
                    </div>
                  )}
                  <div className="text-xs opacity-60 mt-2">
                    Member since{" "}
                    {new Date(profile.createdAt).toLocaleDateString()}
                  </div>
                </div>

                {/* last fulfilment preference */}
                {lastFulfilment && (
                  <div className="rounded-2xl border border-[#FED38D] bg-[#121146] p-4 space-y-1">
                    <div className="text-xs uppercase tracking-wide opacity-70">
                      Saved fulfilment preference
                    </div>
                    <div className="text-sm font-semibold">
                      {modeLabel(lastFulfilment.mode)}
                      {lastFulfilment.timeSlot && (
                        <> • {lastFulfilment.timeSlot}</>
                      )}
                    </div>
                    {(lastFulfilment.address1 ||
                      lastFulfilment.city ||
                      lastFulfilment.pin) && (
                      <div className="text-xs opacity-80 leading-snug">
                        {lastFulfilment.door && (
                          <>{lastFulfilment.door}, </>
                        )}
                        {lastFulfilment.apartment && (
                          <>{lastFulfilment.apartment}, </>
                        )}
                        {lastFulfilment.address1 && (
                          <>{lastFulfilment.address1}, </>
                        )}
                        {lastFulfilment.address2 && (
                          <>{lastFulfilment.address2}, </>
                        )}
                        {lastFulfilment.city && <>{lastFulfilment.city} </>}
                        {lastFulfilment.pin && <>- {lastFulfilment.pin}</>}
                      </div>
                    )}
                    <div className="text-[11px] opacity-60 mt-1">
                      We&apos;ll use this as the default on your next checkout.
                      You can always change it on the order page.
                    </div>
                  </div>
                )}

                {/* current order */}
                <div className="rounded-2xl border border-[#FED38D] bg-[#121146] p-4">
                  <div className="flex items-center justify-between mb-2">
                    <div className="text-xs uppercase tracking-wide opacity-70">
                      Current order
                    </div>
                    {currentOrder && (
                      <span className="text-xs px-2 py-0.5 rounded-full bg-[#fcefe2] text-[#300709]">
                        #{currentOrder.id} • {currentOrder.status}
                      </span>
                    )}
                  </div>

                  {!currentOrder && (
                    <p className="text-sm opacity-80">
                      No active orders right now.
                    </p>
                  )}

                  {currentOrder && (
                    <div className="space-y-2">
                      <div className="text-sm opacity-80">
                        {currentOrder.fulfilmentMode === "PICKUP"
                          ? "Pickup"
                          : currentOrder.fulfilmentMode === "OLYMPIA"
                          ? "Olympia Delivery"
                          : "Delivery"}{" "}
                        • {currentOrder.timeSlot}
                      </div>
                      <ul className="text-sm space-y-1">
                        {currentOrder.items.map((it: any) => (
                          <li key={it.id} className="flex justify-between">
                            <span>
                              {it.productName}
                              {it.variantLabel
                                ? ` (${it.variantLabel})`
                                : ""}
                            </span>
                            <span>x{it.quantity}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

                {/* last orders */}
                <div className="rounded-2xl border border-[#FED38D] bg-[#121146] p-4 space-y-2">
                  <div className="text-xs uppercase tracking-wide opacity-70">
                    Last orders
                  </div>
                  {lastOrders.length === 0 && (
                    <p className="text-sm opacity-80">
                      No previous orders yet.
                    </p>
                  )}
                  {lastOrders.slice(0, 5).map((o: any) => (
                    <div
                      key={o.id}
                      className="text-xs border border-[#FED38D] rounded-xl px-3 py-2 space-y-1"
                    >
                      <div className="flex justify-between">
                        <span className="font-semibold">
                          #{o.id} • {o.status}
                        </span>
                        <span className="opacity-75">
                          {new Date(o.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <div className="opacity-80">
                        {o.items.map((it: any) => it.productName).join(", ")}
                      </div>
                      <div className="opacity-80">Total: ₹{o.total}</div>
                    </div>
                  ))}
                </div>

                {/* promo codes */}
                <div className="rounded-2xl border border-[#FED38D] bg-[#121146] p-4 space-y-2">
                  <div className="text-xs uppercase tracking-wide opacity-70">
                    Available offers
                  </div>
                  {promos.length === 0 && (
                    <p className="text-sm opacity-80">
                      No active promo codes right now.
                    </p>
                  )}
                  {promos.map((p: any) => (
                    <div
                      key={p.id}
                      className="flex items-center justify-between text-xs border border-[#] rounded-xl px-3 py-2"
                    >
                      <div>
                        <div className="font-semibold">{p.code}</div>
                        {p.description && (
                          <div className="opacity-80">
                            {p.description}
                          </div>
                        )}
                      </div>
                      <div className="text-right opacity-80">
                        {p.type === "FLAT"
                          ? `₹${p.value} off`
                          : `${p.value}% off`}
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------------ */
/* CHECKOUT                                                                 */
/* ------------------------------------------------------------------------ */

function Checkout({
  cart,
  onBack,
  onPlaceOrder,
  isPlacingOrder,
}: CheckoutProps) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");

  const [door, setDoor] = useState("");
  const [address1, setAddress1] = useState("");
  const [address2, setAddress2] = useState("");
  const [city, setCity] = useState("");
  const [pin, setPin] = useState("");

  const [payment, setPayment] = useState<"" | "online" | "cod">("");
  const [error, setError] = useState("");

  const [mode, setMode] = useState<CheckoutMode>("delivery");
  const [apartment, setApartment] = useState("");
  const [slot, setSlot] = useState("ASAP (30-45 min)");

  const [porterConfirmed, setPorterConfirmed] = useState(false);

  useEffect(() => {
    const loadProfileDefaults = async () => {
      try {
        const res = await fetch("/api/session/profile", { cache: "no-store" });
        if (!res.ok) return;
        const data = await res.json();

        const p = data?.profile;
        if (p) {
          setName((prev) => (prev ? prev : p.name || ""));
          setPhone((prev) => (prev ? prev : p.phone || ""));
          setEmail((prev) => (prev ? prev : p.email || ""));
        }

        const source =
          data?.lastFulfilment ||
          (data?.lastOrders && data.lastOrders[0]) ||
          data?.currentOrder;

        if (!source) return;

        const backendMode =
          (source.mode || source.fulfilmentMode || "").toUpperCase();

        if (backendMode === "PICKUP") setMode("pickup");
        else if (backendMode === "OLYMPIA") setMode("olympia");
        else if (backendMode === "DELIVERY") {
          setMode("delivery");
          setPorterConfirmed(true);
        }

        const lf: any = {
          timeSlot: source.timeSlot || source.slot,
          door: source.door,
          address1: source.address1 || source.addressLine1,
          address2: source.address2 || source.addressLine2,
          city: source.city,
          pin: source.pin,
          apartment: source.apartment,
        };

        setSlot((prev) => (prev ? prev : lf.timeSlot || "ASAP (30-45 min)"));
        setDoor((prev) => (prev ? prev : lf.door || ""));
        setAddress1((prev) => (prev ? prev : lf.address1 || ""));
        setAddress2((prev) => (prev ? prev : lf.address2 || ""));
        setCity((prev) => (prev ? prev : lf.city || ""));
        setPin((prev) => (prev ? prev : lf.pin || ""));
        setApartment((prev) => (prev ? prev : lf.apartment || ""));
      } catch (e) {
        console.error("Failed to prefill checkout from profile", e);
      }
    };

    loadProfileDefaults();
  }, []);

  const OLYMPIA_BLOCKS = [
    "Citrine Block",
    "Coral Block",
    "Sapphire-1 Block",
    "Sapphire-2 Block",
    "Garnet Block",
    "Amber Block",
    "Amethyst Block",
    "Jade Block",
    "Ruby Block",
    "Emerald Block",
    "Moon Stone Block",
    "Topaz Block",
    "Sky Villa Block",
    "Jasper Block",
    "Cristal Block",
    "Diamond Block",
  ];

  const slots = [
    "ASAP (30-45 min)",
    "Today 12:00-13:00",
    "Today 14:00-15:00",
    "Today 15:00-16:00",
    "Today 16:00-17:00",
    "Today 17:00-18:00",
    "Today 18:00-19:00",
    "Today 19:00-20:00",
    "Today 20:00-21:00",
    "Today 21:00-22:00",
    "Tomorrow 12:00-13:00",
  ];

  const handlePlaceOrder = () => {
    setError("");

    if (!name.trim()) return setError("Please enter your name.");
    if (!phone.trim()) return setError("Please enter your phone number.");
    if (!payment) return setError("Please select a payment method.");

    if (mode === "delivery") {
      if (!address1.trim())
        return setError("Address is required for delivery.");
      if (!city.trim()) return setError("City is required.");
      if (!pin.trim()) return setError("PIN code is required.");

      if (!porterConfirmed) {
        return setError(
          "Please confirm that shipping via Porter is at your cost."
        );
      }

      if (payment === "cod") {
        return setError(
          "Cash on Delivery is not available for Other Delivery. Please choose Card / UPI."
        );
      }
    }

    if (mode === "olympia") {
      if (!door.trim())
        return setError("Door Number is required for Olympia delivery.");
      if (!apartment.trim())
        return setError("Please select your apartment block.");

      if (payment === "online") {
        return setError(
          "Card / UPI is not available for Other Olympia. Please choose Cash on Delivery."
        );
      }
    }

    onPlaceOrder({
      name,
      phone,
      email,
      mode,
      door,
      address1,
      address2,
      city,
      pin,
      payment: payment === "online" ? "online" : "cod",
      apartment,
      slot,
      promoCode: undefined,
    });
  };

  return (
    <form
      className="max-w-3xl mx-auto px-4 py-6"
      onSubmit={(e) => {
        e.preventDefault();
        if (!isPlacingOrder) handlePlaceOrder();
      }}
    >
      <div className="flex items-center gap-2 mb-4">
        <button
          type="button"
          onClick={onBack}
          className="text-sm  text-[#121146]"
        >
          ← Back
        </button>
        <h2 className="font-semibold text-lg text-[#121146]">Checkout</h2>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        {/* LEFT: contact + fulfilment */}
        <div className="space-y-4">
          {/* CONTACT */}
          <div className="p-4 rounded-2xl bg-[#F5F2F0] border-[#121146] shadow-xl">
            <div className="font-semibold mb-2 text-[#121146]">Contact</div>
            <input
              className="w-full mb-2 px-3 py-2 border rounded-xl text-[#121146]"
              placeholder="Your name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <input
              className="w-full mb-2 px-3 py-2 border rounded-xl text-[#121146]"
              placeholder="Phone number"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
            <input
              className="w-full px-3 py-2 border rounded-xl text-[#121146]"
              placeholder="Email (for receipt)"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          {/* FULFILMENT */}
          <div className="p-4 rounded-2xl bg-[#F5F2F0] border-[#121146] shadow-xl">
            <div className="font-semibold mb-2 text-[#121146]">Fulfilment</div>

            <div className="flex gap-2 mb-3">
              {[
                { id: "pickup", label: "Pickup" },
                { id: "olympia", label: "Olympia" },
                { id: "delivery", label: "Other Delivery" },
              ].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    setMode(m.id as CheckoutMode);
                    if (m.id !== "delivery") setPorterConfirmed(false);
                  }}
                  className={`px-3 py-1.5 rounded-full border ${
                    mode === m.id
                      ? "bg-[#121146] text-[#FED38D] border-[#FED38D]"
                      : "text-[#121146] hover:bg-[#121146] hover:text-[#FED38D]"
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            {mode === "delivery" && (
              <>
                <input
                  className="w-full mb-2 px-3 py-2 border rounded-xl text-[#121146]"
                  placeholder="Address line 1"
                  value={address1}
                  onChange={(e) => setAddress1(e.target.value)}
                />
                <input
                  className="w-full mb-2 px-3 py-2 border rounded-xl text-[#121146]"
                  placeholder="Address line 2"
                  value={address2}
                  onChange={(e) => setAddress2(e.target.value)}
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    className="px-3 py-2 border rounded-xl text-[#121146]"
                    placeholder="City"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                  />
                  <input
                    className="px-3 py-2 border rounded-xl text-[#121146]"
                    placeholder="PIN code"
                    value={pin}
                    onChange={(e) => setPin(e.target.value)}
                  />
                </div>

                <label className="mt-3 flex items-start gap-2 text-sm text-[#121146]">
                  <input
                    type="checkbox"
                    className="mt-1"
                    checked={porterConfirmed}
                    onChange={(e) => setPorterConfirmed(e.target.checked)}
                  />
                  <span>
                    Shipping via Porter, cost borne by customer. I agree to
                    these terms.
                  </span>
                </label>
              </>
            )}

            {mode === "olympia" && (
              <>
                <input
                  className="w-full mb-2 px-3 py-2 border rounded-xl text-[#121146]"
                  placeholder="Door number (e.g. 11C)"
                  value={door}
                  onChange={(e) => setDoor(e.target.value)}
                />
                <select
                  className="w-full mb-2 px-3 py-2 border rounded-xl text-[#ede0d1] bg-[#121146]"
                  value={apartment}
                  onChange={(e) => setApartment(e.target.value)}
                >
                  <option value="">Select block…</option>
                  {OLYMPIA_BLOCKS.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
                <p className="text-xs text-gray-600">
                  Olympia Opaline deliveries are free.
                </p>
              </>
            )}

            {mode === "pickup" && (
              <div className="text-sm text-gray-600">
                Pickup: 11C, Olympia Opaline, Diamond Block, Navalur, Chennai
              </div>
            )}

            <div className="mt-3">
              <label className="text-sm font-medium text-[#121146]">
                Time slot
              </label>
              <select
                value={slot}
                onChange={(e) => setSlot(e.target.value)}
                className="w-full mt-1 px-3 py-2 border rounded-xl text-[#ede0d1] bg-[#121146]"
              >
                {slots.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* RIGHT: payment + submit */}
        <div className="space-y-4">
          <div className="p-4 rounded-2xl bg-[#F5F2F0] border-[#121146] shadow-xl">
            <div className="font-semibold mb-2 text-[#121146]">Payment</div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                className={`px-3 py-2 border rounded-xl ${
                  payment === "online"
                    ? "bg-[#121146] text-[#FED38D]"
                    : "hover:bg-[#121146] hover:text-[#FED38D]"
                } ${
                  mode === "olympia" ? "opacity-50 cursor-not-allowed" : ""
                }`}
                onClick={() => setPayment("online")}
              >
                Card / UPI
              </button>

              <button
                type="button"
                disabled={mode === "delivery"}
                className={`px-3 py-2 border rounded-xl ${
                  payment === "cod"
                    ? "bg-[#121146] text-[#FED38D]"
                    : "hover:bg-[#121146] hover:text-[#FED38D]"
                } ${
                  mode === "delivery"
                    ? "opacity-50 cursor-not-allowed"
                    : ""
                }`}
                onClick={() => {
                  if (mode !== "delivery") setPayment("cod");
                }}
              >
                Cash on Delivery
              </button>
            </div>
            {mode === "delivery" && (
              <p className="text-xs text-red-600 mt-2">
                Cash on Delivery is not available for Other Delivery.
              </p>
            )}
            {mode === "olympia" && (
              <p className="text-xs text-red-600 mt-2">
                Card / UPI is not available for Other Olympia.
              </p>
            )}
            <p className="text-xs text-gray-600 mt-1">
              (Integrate Razorpay/Stripe on the server side)
            </p>
          </div>

          <button
            type="submit"
            disabled={isPlacingOrder}
            className="w-full py-3 rounded-xl bg-[#121146] text-[#FED38D] border-[#FED38D] disabled:opacity-60"
          >
            {isPlacingOrder ? "Placing order..." : "Place Order"}
          </button>

          {error && <p className="text-red-600 text-sm mt-2">{error}</p>}
        </div>
      </div>
    </form>
  );
}

/* ------------------------------------------------------------------------ */
/* ORDER STATUS                                                             */
/* ------------------------------------------------------------------------ */

function OrderStatus({ onBackHome }: { onBackHome: () => void }) {
  const logout = () => {
    localStorage.removeItem("userEmail");
    document.cookie = "userEmail=; Max-Age=0; path=/;";
    window.location.href = "/login";
  };

  return (
    <div className="max-w-xl mx-auto px-4 py-10 text-center">
      <div className="mx-auto w-16 h-16 rounded-2xl bg-brand text-[#1A1A1A] grid place-items-center text-2xl">
        ✓
      </div>

      <h2 className="mt-4 font-semibold text-xl text-[#121146]">
        Order Placed
      </h2>
      <p className="text-gray-600">
        Your order #CK{Math.floor(Math.random() * 9000) + 1000} is being
        prepared. ETA 40 mins.
      </p>

      <div className="mt-6 grid gap-2 text-left font-semibold text-[#121146]">
        {[
          { t: "Order Confirmed", d: "We've received your order" },
          { t: "Baking in Progress", d: "The Magic is Happening!" },
          { t: "Quality Check & Packaging", d: "Perfectly Prepared!" },
          { t: "Out for Delivery", d: "On the Way" },
          { t: "Delivered", d: "Enjoy Your Treat!" },
        ].map((s, i) => (
          <div key={i} className="flex items-start gap-3">
            <div
              className={`w-5 h-5 rounded-full border mt-1 ${
                i < 2 ? "bg-brand" : ""
              }`}
            ></div>
            <div>
              <div className="font-medium">{s.t}</div>
              <div className="text-sm text-gray-600">{s.d}</div>
            </div>
          </div>
        ))}
      </div>
      <div className="mt-8 flex flex-col items-center gap-3">
        <button
          onClick={onBackHome}
          className="w-48 px-4 py-2 border rounded-xl text-[#121146] border-[#121146] hover:bg-[#F5F2F0]/50"
        >
          Back to Menu
        </button>
        <button
          onClick={logout}
          className="w-30 px-4 py-2 border rounded-xl text-[#FED38D] border-[#121146] bg-[#121146]"
        >
          Logout
        </button>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------------ */
/* PAGE                                                                     */
/* ------------------------------------------------------------------------ */

export default function Page() {
  const [activeCat, setActiveCat] = useState(MENU[0].id);
  const [q, setQ] = useState("");
  const [cartOpen, setCartOpen] = useState(false);
  const [cart, setCart] = useState<any[]>([]);
  const [route, setRoute] = useState<"menu" | "checkout" | "status">("menu");
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const isScrolled = useScrollFlag(40);
  const cartCount = cart.reduce((s, it) => s + it.qty, 0);

  const categories = MENU.map((c) => ({ id: c.id, name: c.name }));
  const activeItems = useMemo(() => {
    const cat = MENU.find((c) => c.id === activeCat) || MENU[0];
    const items = cat.items;
    if (!q) return items;
    const qq = q.toLowerCase();
    return items.filter(
      (it: any) =>
        it.name.toLowerCase().includes(qq) ||
        it.desc.toLowerCase().includes(qq)
    );
  }, [activeCat, q]);

  const addToCart = (
    item: any,
    variant: any,
    addons: any[],
    total: number
  ) => {
    setCart((prev) => {
      const variantId = variant?.id ?? "std";
      const addonKey = (addons || [])
        .map((a) => a.id)
        .sort()
        .join(",");

      const lineKey = `${item.id}|${variantId}|${addonKey}`;

      const existingIndex = prev.findIndex(
        (line: any) => line.lineKey === lineKey
      );

      if (existingIndex !== -1) {
        const copy = [...prev];
        copy[existingIndex] = {
          ...copy[existingIndex],
          qty: copy[existingIndex].qty + 1,
        };
        return copy;
      }

      return [
        ...prev,
        {
          lineKey,
          id: item.id,
          name: item.name,
          img: item.img,
          variant,
          addons,
          total,
          qty: 1,
        },
      ];
    });

    setCartOpen(true);
  };

  const handleOrderPlacement = async (payload: CheckoutPayload) => {
    if (isPlacingOrder) return;
    setIsPlacingOrder(true);

    try {
      const subtotal = cart.reduce((s, it) => s + it.total * it.qty, 0);
      const discount = 0;
      const total = subtotal - discount;

      const res = await fetch("/api/session/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer: {
            name: payload.name,
            phone: payload.phone,
            email: payload.email,
          },
          fulfilment: {
            mode: payload.mode,
            door: payload.door,
            address1: payload.address1,
            address2: payload.address2,
            city: payload.city,
            pin: payload.pin,
            apartment: payload.apartment,
          },
          payment: {
            method: payload.payment,
          },
          timeSlot: payload.slot,
          cart,
          totals: {
            subtotal,
            discount,
            total,
            promoCode: payload.promoCode,
          },
        }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({} as any));
        alert(data.error || "Failed to place order");
        return;
      }

      const data = await res.json();
      console.log("Order saved with ID:", data.orderId);

      setCart([]);
      setRoute("status");
    } catch (err) {
      console.error("Place order error", err);
      alert("Something went wrong while placing your order. Please try again.");
    } finally {
      setIsPlacingOrder(false);
    }
  };

  return (
    <div className="min-h-screen bg-surface pb-16 text-text">
      <Header
        onOpenProfile={() => setProfileOpen(true)}
        isScrolled={isScrolled}
      />

      {route === "menu" && (
        <>
          <CategoryTabs
            categories={categories}
            active={activeCat}
            setActive={setActiveCat}
            q={q}
            setQ={setQ}
          />
          <div className="max-w-6xl mx-auto px-4 mt-4 grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {activeItems.map((it: any) => (
              <DishCard key={it.id} item={it} onAdd={addToCart} />
            ))}
          </div>
          <div className="max-w-6xl mx-auto px-4 mt-10 mb-20">
            <div className="rounded-2xl p-4 border-[#] bg-[#F5F2F0] shadow-xl">
              <div className="font-semibold mb-1 text-[#121146]">
                Allergy & Kitchen Info
              </div>
              <p className="text-sm text-gray-600">
                We handle gluten, nuts, dairy, and eggs. For severe allergies,
                call before ordering: +91-97886-66750.
              </p>
            </div>
          </div>
        </>
      )}

      {route === "checkout" && (
        <Checkout
          cart={cart}
          onBack={() => setRoute("menu")}
          onPlaceOrder={handleOrderPlacement}
          isPlacingOrder={isPlacingOrder}
        />
      )}

      {route === "status" && (
        <OrderStatus
          onBackHome={() => {
            setRoute("menu");
          }}
        />
      )}

      <ProfileDrawer
        open={profileOpen}
        onClose={() => setProfileOpen(false)}
      />

      <CartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        cart={cart}
        setCart={setCart}
        onCheckout={() => {
          setCartOpen(false);
          setRoute("checkout");
        }}
      />

      {/* FLOATING CART BAR / ISLAND -------------------------------------- */}
      <div className="fixed bottom-0 left-0 right-0 z-40 px-3 pb-3 pointer-events-none">
        <div
          className={`pointer-events-auto flex items-center justify-between gap-3 shadow-xl transition-all duration-300 ease-out bg-[#121146]/95 text-[#F5F2F0]
          ${
            isScrolled
              ? "max-w-xs mx-auto rounded-full px-4 py-2 text-xs"
              : "max-w-6xl mx-auto rounded-t-2xl px-5 py-3 text-sm"
          }`}
        >
          <div className={`flex flex-col ${isScrolled ? "truncate" : ""}`}>
            <span className="font-medium">
              Cart: {cartCount} item{cartCount !== 1 ? "s" : ""}
            </span>
            {!isScrolled && (
              <span className="text-[11px] text-[#F5F2F0]/80">
                Order direct &amp; save fees
              </span>
            )}
          </div>

          <button
            onClick={() => setCartOpen(true)}
            className={`rounded-full font-semibold transition bg-[#F5F2F0]/95 text-[#121146] border border-[#F5F2F0]
            ${
              isScrolled
                ? "px-3 py-1 text-xs"
                : "px-4 py-1.5 text-sm"
            } hover:bg-[#121146] hover:text-[#FED38D] hover:border-[#FED38D]`}
          >
            View Cart
          </button>
        </div>
      </div>
    </div>
  );
}

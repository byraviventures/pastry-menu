'use client';
// === Site Settings (edit freely) ==========================================
const SITE = {
  name: "Brulée – Patisserie & Boulangerie",
  hours: "Open • 12:00–22:00",
  phone: "+91-97886 66750",
  pickupAddress: "11C, Olympia Opaline, Diamond Block, Navalur, Chennai",
};

const CURRENCY = "₹";         // change to "€" if needed
const TAX_RATE = "0";        // 5% GST (set to 0 to hide)
const DELIVERY_FEE = "Olympia Opaline: Free Delivery. Other locations: Shipping via Porter, cost borne by customer." ;      // flat fee (set to 0 to hide)

import React, { useMemo, useState } from "react";

/* Minimal Cloud Kitchen Page (client component) */

const MENU = [
  { id: "cat_Tiramisu", name: "Tiramisu", items: [
    { id: "Classic Tiramisu", name: "Classic Tiramisu", available: true, desc: "Layers of espresso-soaked savoiardi and creamy, rich mascarpone, dusted with cocoa.", veg: true, price: 300,
      img: "/Menu/Classic.png",
      variants: [{id:"Small",label:"Signature",delta:0,available: true},{id:"Large",label:"Celebration",delta:400,available: false}],
      addons: []
    },
    { id: "Biscoff Tiramisu", name: "Lotus Biscoff Tiramisu", available: true, desc: "Layers of evaporated milk-soaked savoiardi and Biscoff-blended mascarpone, finished with a Biscoff ganache", veg: true, price: 350,
      img: "/Menu/Lotus.png",
      variants: [{id:"Small",label:"Signature",delta:0,available: true},{id:"Large",label:"Celebration",delta:400,available: false}],
      addons: []
    },
    { id: "Mango Tiramisu", name: "Mango Tiramisu", available: true, desc: "Layers of evaporated milk-soaked savoiardi and Mango-blended mascarpone, finished with a Mango gel couli", veg: true, price: 350,
      img: "https://images.unsplash.com/photo-1499636136210-6f4ee915583e?q=80&w=1200&auto=format&fit=crop",
      variants: [{id:"Small",label:"Signature",delta:0,available: true},{id:"Large",label:"Celebration",delta:400,available: false}],
      addons: []
    },
    { id: "Raffaelo Tiramisu", name: "Raffaelo Tiramisu", available: false, desc: "Layers of Almond milk-soaked savoiardi and Coconut-blended mascarpone, finished with a white chocolate Ganache, Dry coconut", veg: true, price: 400,
      img: "https://images.unsplash.com/photo-1499636136210-6f4ee915583e?q=80&w=1200&auto=format&fit=crop",
      variants: [{id:"Small",label:"Signature",delta:0,available: false},{id:"Large",label:"Celebration",delta:400,available: false}],
      addons: []
    }
  ]},
  { id: "cat_Cheesecake", name: "Cheesecake", items: [
    { id: "No-Bake Classic", name: "Classic New York Cheesecake", available: true, desc: "A rich, velvety smooth cheesecake with a signature tangy finish", veg: true, price: 300,
      img: "https://images.unsplash.com/photo-1606313564200-e75d5e30476b?q=80&w=1200&auto=format&fit=crop",
      variants: [{id:"Small",label:"Signature",delta:0,available: true},{id:"Large",label:"Celebration",delta:400,available: false}],
      addons: [{id:"berries",label:"Berry Compote",price:30,available: true},{id:"Mango",label:"Mango Jelly",price:30,available: true}]
    },
    { id: "No-Bake Dark", name: "Dark Chocolate New York Cheesecake", available: true, desc: "A rich, velvety smooth and chocolaty cheesecake with a signature Sweet-bitter finish", veg: true, price: 350,
      img: "https://images.unsplash.com/photo-1606313564200-e75d5e30476b?q=80&w=1200&auto=format&fit=crop",
      variants: [{id:"Small",label:"Signature",delta:0,available: true},{id:"Large",label:"Celebration",delta:400,available: false}],
      addons: [{id:"Callets",label:"Dark Chocolate Callets",price:50,available: true}]
    },
    { id: "No-Bake Filter", name: "Filter Coffee New York Cheesecake", available: false, desc: "A rich, velvety smooth and chocolaty cheesecake with a signature Sweet-bitter finish", veg: true, price: 350,
      img: "https://images.unsplash.com/photo-1606313564200-e75d5e30476b?q=80&w=1200&auto=format&fit=crop",
      variants: [{id:"Small",label:"Signature",delta:0,available: false},{id:"Large",label:"Celebration",delta:400,available: false}],
      addons: [{id:"Callets",label:"Coffee Ganache",price:50,available: false}]
    }
  ]}
];

const currency = (n:number) => `₹${n.toFixed(0)}`;
function calcItemTotal(base:number, variantDelta:number, selectedAddons:{price:number}[]) {
  return base + variantDelta + selectedAddons.reduce((s, a) => s + a.price, 0);
}

function Header({ onOpenCart, cartCount }:{ onOpenCart:()=>void; cartCount:number }) {
  return (
    <header className="sticky top-0 z-40 bg-[#721113]/80 backdrop-blur border-b border-[#721113]">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center gap-3">
        <div className="flex items-center gap-2">
          <img src="logo.png" alt="Logo" className="w-12 h-12 rounded-xl object-cover"/>
          <div className="font-bold text-[#E2C4A6]">Brulée – Patisserie & Boulangerie</div>
          <span className="mx-3 font-bold text-[#721113]">•</span>
          <div className="text-sm text-[#ede0d1]">Open • 12:00 – 22:00</div>
          <span className="mx-3 font-bold text-[#721113]">•</span>
          <div className="text-sm text-[#ede0d1]">Olympia Opaline, Navalur</div>
        </div>
        <div className="ml-auto">
          <button className="px-3 py-1 text-sm text-[#721113] font-bold border rounded-xl bg-[#ede0d1]/80 backdrop-blur border-b border-[#721113]" onClick={onOpenCart}>
            Cart{cartCount ? ` • ${cartCount}` : ""}
          </button>
        </div>
      </div>
    </header>
  );
}

function CategoryTabs({
  categories, active, setActive, q, setQ
}:{
  categories:{id:string;name:string}[];
  active:string; setActive:(id:string)=>void;
  q:string; setQ:(s:string)=>void;
}) {
  return (
    <div className="max-w-6xl mx-auto px-4 mt-4">
      <div className="flex flex-wrap items-center gap-2">
        {categories.map((c) => (
          <button key={c.id} onClick={() => setActive(c.id)}
            className={`px-3 py-1.5 rounded-full border ${active===c.id ? "bg-[#721113] text-[#ede0d1] border-[#ede0d1]":"hover:bg-gray-100"}`}>
            {c.name}
          </button>
        ))}
        <div className="ml-auto" />
        <input value={q} onChange={(e)=>setQ(e.target.value)} placeholder="Search menu…"
          className="w-full md:w-64 px-3 py-2 rounded-xl border" />
      </div>
    </div>
  );
}

function DishCard({
  item,
  onAdd,
}: {
  item: any;
  onAdd: (item: any, variant: any, addons: any[], total: number) => void;
}) {
  const [variant, setVariant] = useState<string>(item.variants?.[0]?.id || "std");
  const [addons, setAddons] = useState<string[]>([]);

  // Availability flags
  const productAvailable = item.available !== false;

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

  return (
    <div className="rounded-2xl border border-line shadow-sm overflow-hidden bg-surfaceAlt">
      {/* Image with optional SOLD OUT overlay */}
      <div className="relative">
        {/* use a valid Tailwind height like h-64 (not h-65) */}
        <img src={item.img} alt={item.name} className="h-64 w-full object-cover" />
        {!productAvailable && (
          <div className="absolute inset-0 bg-black/40 grid place-items-center">
            <span className="px-3 py-1 rounded-full bg-[#721113]/80 backdrop-blur text-[#ede0d1] text-xs font-semibold">
              Coming Soon
            </span>
          </div>
        )}
      </div>

      <div className="p-4 space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="font-semibold text-lg">{item.name}</h3>
            <p className="text-sm text-textMuted">{item.desc}</p>
          </div>
          <div className="text-right font-semibold">{currency(total)}</div>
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
                  className={`px-3 py-1.5 rounded-full border text-sm transition
                    ${
                      active
                        ? "bg-[#721113] text-[#ede0d1] border-[#721113]"
                        : "bg-surfaceAlt text-brand border-brand hover:bg-brand/10"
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
                  className={`px-3 py-1.5 rounded-full border text-sm select-none border-line
                    ${aAvail ? "cursor-pointer bg-surfaceAlt" : "opacity-50 cursor-not-allowed"}`}
                >
                  <input
                    type="checkbox"
                    className="mr-2 align-middle"
                    disabled={!aAvail}
                    checked={checked}
                    onChange={(e) =>
                      setAddons((prev) =>
                        e.target.checked ? [...prev, a.id] : prev.filter((x) => x !== a.id)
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

        {/* Add to Cart */}
        <button
          onClick={() => canAdd && onAdd(item, variantObj, addonObjs, total)}
          disabled={!canAdd}
          className={`w-full py-2 rounded-xl transition
            ${
              canAdd
                ? "bg-[#721113] text-[#ede0d1] border border-[#ede0d1] hover:opacity-95"
                : "bg-gray-300 text-gray-500 cursor-not-allowed"
            }`}
        >
          {canAdd ? `Add to Cart • ${currency(total)}` : "Unavailable"}
        </button>
      </div>
    </div>
  );
}


function CartDrawer({
  open, onClose, cart, setCart, onCheckout
}:{
  open:boolean; onClose:()=>void; cart:any[]; setCart:(fn:any)=>void; onCheckout:()=>void
}) {
  const subtotal = cart.reduce((s, it)=> s + it.total * it.qty, 0);
  const updateQty = (idx:number, delta:number)=>{
    setCart((prev:any[])=>{
      const copy = [...prev];
      copy[idx].qty = Math.max(1, copy[idx].qty + delta);
      return copy;
    });
  };
  return (
    <div className={`fixed inset-0 z-50 ${open ? "" : "pointer-events-none"}`}>
      <div className={`absolute inset-0 bg-brand/30 transition ${open ? "opacity-100":"opacity-0"}`} onClick={onClose} />
      <div className={`absolute right-0 top-0 h-full w-full sm:w-[420px] bg-[#721113]/80 backdrop-blur border-b border-gray-200 shadow-xl transition-transform ${open ? "translate-x-0":"translate-x-full"}`}>
        <div className="p-4 border-b flex items-center justify-between">
          <h2 className="font-semibold text-[#ede0d1]">Your Cart</h2>
          <button onClick={onClose} className="text-sm underline text-[#ede0d1]">Close</button>
        </div>
        <div className="p-4 space-y-4 overflow-y-auto h-[calc(100%-200px)]">
          {cart.length===0 ? (<p className="text-sm text-[#ede0d1]">Cart is empty.</p>) : (
            cart.map((it:any, idx:number)=>(
              <div key={idx} className="flex gap-3 border rounded-xl p-3 bg-[#ede0d1]/60 backdrop-blur border-bold border-[#721113]">
                <img src={it.img} alt={it.name} className="w-19 h-19 object-cover rounded-lg" />
                <div className="flex-1">
                  <div className="font-medium">{it.name}</div>
                  <div className="text-xs text-[#ede0d1]">{it.variant?.label}</div>
                  {it.addons?.length ? (<div className="text-xs text-[#ede0d1]">Add-ons: {it.addons.map((a:any)=>a.label).join(", ")}</div>) : null}
                  <div className="mt-1 flex items-center justify-between">
                    <div className="font-semibold">{currency(it.total)}</div>
                    <div className="flex items-center gap-2">
                      <button className="px-2 py-1 border rounded" onClick={()=>updateQty(idx,-1)}>-</button>
                      <div className="min-w-6 text-center">{it.qty}</div>
                      <button className="px-2 py-1 border rounded" onClick={()=>updateQty(idx,1)}>+</button>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
        <div className="p-5 border-t space-y-5">
          <div className="flex items-center justify-between">
            <span className="text-sm text-[#ede0d1]">Subtotal</span>
            <span className="font-semibold text-[#ede0d1]">{currency(subtotal)}</span>
          </div>
          <button onClick={onCheckout} className="font-bold w-full py-3 rounded-xl bg-[#ede0d1] text-[#721113] border-[#721113]">Checkout</button>
        </div>
      </div>
    </div>
  );
}

function Checkout({ onBack, onPlaceOrder }:{ onBack:()=>void; onPlaceOrder:()=>void }) {
  const [mode, setMode] = useState("delivery");
  const [slot, setSlot] = useState("ASAP (30-45 min)");
  const slots = ["ASAP (30-45 min)", "Today 6:00-7:00 pm", "Today 7:00-8:00 pm", "Tomorrow 8:00-9:00 am"];

  return (
    <div className="max-w-3xl mx-auto px-4 py-6">
      <div className="flex items-center gap-2 mb-4">
        <button onClick={onBack} className="text-sm underline">← Back</button>
        <h2 className="font-semibold text-lg">Checkout</h2>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <div className="space-y-4">
          <div className="p-4 border rounded-2xl">
            <div className="font-medium mb-2">Contact</div>
            <input className="w-full mb-2 px-3 py-2 border rounded-xl" placeholder="Your name" />
            <input className="w-full mb-2 px-3 py-2 border rounded-xl" placeholder="Phone number" />
            <input className="w-full px-3 py-2 border rounded-xl" placeholder="Email (for receipt)" />
          </div>

          <div className="p-4 border rounded-2xl">
            <div className="font-medium mb-2">Fulfilment</div>
            <div className="flex gap-2 mb-3">
              {[{id:"pickup",label:"Pickup"},{id:"delivery",label:"Delivery"}].map((m)=>(
                <button key={m.id} onClick={()=>setMode(m.id)}
                  className={`px-3 py-1.5 rounded-full border ${mode===m.id ? "bg-[#721113] text-[#ede0d1] border-[#721113]":""}`}>
                  {m.label}
                </button>
              ))}
            </div>
            {mode==="delivery" ? (
              <>
                <input className="w-full mb-2 px-3 py-2 border rounded-xl" placeholder="Address line" />
                <div className="grid grid-cols-2 gap-2">
                  <input className="px-3 py-2 border rounded-xl" placeholder="City" />
                  <input className="px-3 py-2 border rounded-xl" placeholder="PIN code" />
                </div>
              </>
            ) : (
              <div className="text-sm text-gray-600">Pickup: 11C, Olympia Opaline, Diamond Block, Navalur, Chennai</div>
            )}
            <div className="mt-3">
              <label className="text-sm">Time slot</label>
              <select value={slot} onChange={(e)=>setSlot(e.target.value)} className="w-full mt-1 px-3 py-2 border rounded-xl">
                {slots.map((s)=>(<option key={s} value={s}>{s}</option>))}
              </select>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="p-4 border rounded-2xl">
            <div className="font-medium mb-2">Payment</div>
            <div className="grid grid-cols-2 gap-2">
              <button className="px-3 py-2 border rounded-xl">Card / UPI</button>
              <button className="px-3 py-2 border rounded-xl">Cash on Delivery</button>
            </div>
            <p className="text-xs text-gray-600 mt-2">(Integrate Razorpay/Stripe on the server side)</p>
          </div>
          <button onClick={onPlaceOrder} className="w-full py-3 rounded-xl bg-[#721113] text-[#ede0d1] border-[#721113] text-white">Place Order</button>
        </div>
      </div>
    </div>
  );
}

function OrderStatus({ onBackHome }:{ onBackHome:()=>void }) {
  return (
    <div className="max-w-xl mx-auto px-4 py-10 text-center">
      <div className="mx-auto w-16 h-16 rounded-2xl bg-brand text-white grid place-items-center text-2xl">✓</div>
      <h2 className="mt-4 font-semibold text-xl">Order Confirmed</h2>
      <p className="text-gray-600">Your order #CK{Math.floor(Math.random()*9000)+1000} is being prepared. ETA 40 mins.</p>
      <div className="mt-6 grid gap-2 text-left">
        {[{t:"Order Received",d:"We got your order"},{t:"Preparing",d:"Chef is on it"},{t:"Out for Delivery",d:"Partner assigned"},{t:"Delivered",d:"Enjoy!"}].map((s,i)=>(
          <div key={i} className="flex items-start gap-3">
            <div className={`w-5 h-5 rounded-full border mt-1 ${i<2 ? "bg-brand":""}`}></div>
            <div>
              <div className="font-medium">{s.t}</div>
              <div className="text-sm text-gray-600">{s.d}</div>
            </div>
          </div>
        ))}
      </div>
      <button onClick={onBackHome} className="mt-6 px-4 py-2 border rounded-xl">Back to Menu</button>
    </div>
  );
}

export default function Page() {
  const [activeCat, setActiveCat] = useState(MENU[0].id);
  const [q, setQ] = useState("");
  const [cartOpen, setCartOpen] = useState(false);
  const [cart, setCart] = useState<any[]>([]);
  const [route, setRoute] = useState<"menu"|"checkout"|"status">("menu");

  const categories = MENU.map((c)=>({id:c.id, name:c.name}));
  const activeItems = useMemo(()=>{
    const cat = MENU.find((c)=>c.id===activeCat) || MENU[0];
    const items = cat.items;
    if (!q) return items;
    const qq = q.toLowerCase();
    return items.filter((it:any)=> it.name.toLowerCase().includes(qq) || it.desc.toLowerCase().includes(qq));
  }, [activeCat, q]);

  const addToCart = (item:any, variant:any, addons:any[], total:number)=>{
    setCart((prev)=>[...prev, { id:`${item.id}_${Date.now()}`, name:item.name, img:item.img, variant, addons, total, qty:1 }]);
    setCartOpen(true);
  };

  return (
    <div className="min-h-screen bg-surface pb-16 text-text">
      <Header onOpenCart={()=>setCartOpen(true)} cartCount={cart.length} />

      {route==="menu" && (
        <>
          <CategoryTabs categories={categories} active={activeCat} setActive={setActiveCat} q={q} setQ={setQ}/>
          <div className="max-w-6xl mx-auto px-4 mt-4 grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {activeItems.map((it:any)=>(<DishCard key={it.id} item={it} onAdd={addToCart}/>))}
          </div>
          <div className="max-w-6xl mx-auto px-4 mt-10 mb-20">
            <div className="rounded-2xl border p-4 bg-">
              <div className="font-semibold mb-1">Allergy & Kitchen Info</div>
              <p className="text-sm text-gray-600">
                We handle gluten, nuts, dairy, and eggs. For severe allergies, call before ordering: +91-90000-00000.
              </p>
            </div>
          </div>
          <div className="max-w-6xl mx-auto px-4 mt-10 mb-20">
            <div className="rounded-2xl border p-4 bg">
              <div className="font-semibold mb-1">Allergy & Kitchen Info</div>
              <p className="text-sm text-gray-600">
                We handle gluten, nuts, dairy, and eggs. For severe allergies, call before ordering: +91-90000-00000.
              </p>
            </div>
          </div>
        </>
      )},
      

      {route==="checkout" && (<Checkout onBack={()=>setRoute("menu")} onPlaceOrder={()=>setRoute("status")}/> )}
      {route==="status" && (<OrderStatus onBackHome={()=>setRoute("menu")}/> )}

      <CartDrawer
        open={cartOpen}
        onClose={()=>setCartOpen(false)}
        cart={cart}
        setCart={setCart}
        onCheckout={()=>{ setCartOpen(false); setRoute("checkout"); }}
      />

      <div className="fixed bottom-3 inset-x-0 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center gap-2 bg-[#721113]/90 backdrop-blur border-b border-[#721113] text-[#ede0d1] rounded-2xl shadow-lg px-4 py-3">
            <div className="text-sm opacity-90">Order direct & save fees</div>
            <div className="ml-auto text-sm">Cart: {cart.length} item(s)</div>
            <button onClick={()=>setCartOpen(true)} className="px-3 py-1.5 bg-[#ede0d1]/90 backdrop-blur border-b border-gray-200 text-[#721113] font-semibold rounded-xl">View Cart</button>
          </div>
        </div>
      </div>
    </div>
  );
}
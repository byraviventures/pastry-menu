// app/api/session/profile/route.ts
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma"; // keep your original path

export async function GET() {
  // 👇 IMPORTANT: await cookies()
  const cookieStore = await cookies();

  const authed = cookieStore.get("userAuth")?.value === "1";
  const email = cookieStore.get("userEmail")?.value;
  const phone = cookieStore.get("userPhone")?.value;

  // If they really aren't logged in, send 401
  if (!authed) {
    return NextResponse.json(
      { error: "Not logged in" },
      { status: 401 }
    );
  }

  // Find customer by phone first, then email
  let customer = null;

  if (phone) {
    customer = await prisma.customer.findUnique({
      where: { phone },
      include: {
        orders: {
          orderBy: { createdAt: "desc" },
          take: 10,
          include: { items: true },
        },
      },
    });
  }

  if (!customer && email) {
    customer = await prisma.customer.findFirst({
      where: { email },
      include: {
        orders: {
          orderBy: { createdAt: "desc" },
          take: 10,
          include: { items: true },
        },
      },
    });
  }

  // Logged in but no customer yet → EMPTY PROFILE (no 401)
  if (!customer) {
    return NextResponse.json(
      {
        profile: null,
        currentOrder: null,
        lastOrders: [],
        promos: [],
      },
      { status: 200 }
    );
  }

  const [currentOrder, ...lastOrders] = customer.orders;

  return NextResponse.json({
    profile: {
      id: customer.id,
      name: customer.name,
      phone: customer.phone,
      email: customer.email,
      createdAt: customer.createdAt,
    },
    currentOrder: currentOrder || null,
    lastOrders,
    promos: [],
  });
}

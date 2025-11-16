import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const cookieStore = await cookies();               // ⬅️ add await
    const email = cookieStore.get("userEmail")?.value; // now .get is fine

    if (!email) {
      return NextResponse.json(
        { error: "Not logged in", profile: null },
        { status: 401 }
      );
    }

    const customer = await prisma.customer.findUnique({
      where: { email },
      include: {
        orders: {
          orderBy: { createdAt: "desc" },
          include: { items: true },
        },
      },
    });

    if (!customer) {
      return NextResponse.json({ profile: null });
    }

    const [currentOrder, ...restOrders] = customer.orders;
    const lastOrders = restOrders;

    const promos = await prisma.promoCode.findMany({
      where: { active: true },
      orderBy: { createdAt: "desc" },
      take: 5,
    });

    return NextResponse.json({
      profile: {
        id: customer.id,
        name: customer.name,
        phone: customer.phone,
        email: customer.email,
        createdAt: customer.createdAt,
      },
      currentOrder,
      lastOrders,
      promos,
    });
  } catch (err: any) {
    console.error("GET /api/session/profile error", err);
    return NextResponse.json(
      { error: err?.message ?? "Failed to load profile" },
      { status: 500 }
    );
  }
}

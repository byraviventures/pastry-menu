import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

function startOfToday() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

export async function GET() {
  try {
    const orders = await prisma.order.findMany({
      where: {
        createdAt: {
          gte: startOfToday(),
        },
      },
      orderBy: { createdAt: "desc" },
      include: {
        customer: true,
        items: true,
      },
    });

    return NextResponse.json(orders);
  } catch (e: any) {
    console.error("GET /api/admin/orders error", e);
    return NextResponse.json(
      { error: e?.message ?? "Failed to load orders" },
      { status: 500 }
    );
  }
}

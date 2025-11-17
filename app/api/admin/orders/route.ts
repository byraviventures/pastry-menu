import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// ensure this route is always dynamic (no caching)
export const dynamic = "force-dynamic";

export async function GET(_req: NextRequest) {
  // If you only want today's orders, keep this; else you can remove the filter
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const orders = await prisma.order.findMany({
    where: {
      createdAt: {
        gte: today,
      },
    },
    orderBy: {
      createdAt: "desc",
    },
    include: {
      customer: true,
      items: true,
    },
  });

  // 🔥 VERY IMPORTANT: we return the status exactly as stored in DB.
  // No mapping, no overriding.
  return NextResponse.json(orders, { status: 200 });
}

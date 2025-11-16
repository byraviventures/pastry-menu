import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";

const ALLOWED_STATUSES = [
  "PENDING",
  "CONFIRMED",
  "PREPARING",
  "OUT_FOR_DELIVERY",
  "COMPLETED",
  "CANCELLED",
] as const;

export async function PATCH(
  req: NextRequest,
  context: any         // 👈 loosen the type so it satisfies the validator
) {
  const { params } = context as { params: { id: string } };

  try {
    const body = (await req.json()) as { status: string };
    const { status } = body;
    

    if (!ALLOWED_STATUSES.includes(status as (typeof ALLOWED_STATUSES)[number])) {
      return NextResponse.json(
        { error: "Invalid status" },
        { status: 400 }
      );
    }

    const idNum = Number(params.id);
    if (Number.isNaN(idNum)) {
      return NextResponse.json(
        { error: "Invalid order id" },
        { status: 400 }
      );
    }

    const order = await prisma.order.update({
    where: { id: idNum },
    data: { status: status as (typeof ALLOWED_STATUSES)[number] },
    include: { customer: true, items: true },
  });

    return NextResponse.json(order);
  } catch (e: any) {
    console.error("PATCH /api/admin/orders/[id]/status error", e);
    return NextResponse.json(
      { error: e?.message ?? "Failed to update status" },
      { status: 500 }
    );
  }
}

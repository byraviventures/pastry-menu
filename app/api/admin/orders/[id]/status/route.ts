import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

const ALLOWED_STATUSES = [
  "PENDING",
  "CONFIRMED",
  "PREPARING",
  "OUT_FOR_DELIVERY",
  "COMPLETED",
  "CANCELLED",
] as const;

type AllowedStatus = (typeof ALLOWED_STATUSES)[number];

export async function PATCH(req: NextRequest, context: any) {
  const { params } = context as { params: { id: string } };

  try {
    const body = (await req.json()) as { status?: string };
    const status = body.status as AllowedStatus | undefined;

    console.log("PATCH status body:", body, "params:", params);

    if (!status) {
      return NextResponse.json(
        { error: "Missing status" },
        { status: 400 }
      );
    }

    if (!ALLOWED_STATUSES.includes(status)) {
      return NextResponse.json(
        { error: "Invalid status" },
        { status: 400 }
      );
    }

    const idNum = Number(params.id);
    if (!idNum || Number.isNaN(idNum)) {
      return NextResponse.json(
        { error: "Invalid order id" },
        { status: 400 }
      );
    }

    const order = await prisma.order.update({
      where: { id: idNum },
      data: { status }, // persisted in DB
      include: {
        customer: true,
        items: true,
      },
    });

    console.log("PATCH updated order:", {
      id: order.id,
      status: order.status,
    });

    return NextResponse.json(order, { status: 200 });
  } catch (e: any) {
    console.error("PATCH /api/admin/orders/[id]/status error", e);
    return NextResponse.json(
      { error: e?.message ?? "Failed to update status" },
      { status: 500 }
    );
  }
}

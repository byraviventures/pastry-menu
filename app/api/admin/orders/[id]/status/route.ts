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

// 👇 Signature that Next 16's validator expects
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params; // params is a Promise in Next 16 types
    const idNum = Number(id);

    if (!idNum || Number.isNaN(idNum)) {
      return NextResponse.json(
        { error: "Invalid order id" },
        { status: 400 }
      );
    }

    const body = (await request.json()) as { status?: string };
    const status = body.status as AllowedStatus | undefined;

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

    const order = await prisma.order.update({
      where: { id: idNum },
      data: { status },
      include: {
        customer: true,
        items: true,
      },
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

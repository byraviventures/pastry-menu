import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const idNum = Number(id);
    if (!idNum || Number.isNaN(idNum)) {
      return NextResponse.json(
        { error: "Invalid product id" },
        { status: 400 }
      );
    }

    const body = await request.json();

    const product = await prisma.product.update({
      where: { id: idNum },
      data: {
        name: body.name,
        basePrice: body.basePrice,
        category: body.category,
        isAvailable: body.isAvailable,
        isSignature: body.isSignature,
        isHidden: body.isHidden,
      },
    });

    return NextResponse.json(product, { status: 200 });
  } catch (e: any) {
    console.error("PATCH /api/admin/products/[id] error", e);
    return NextResponse.json(
      { error: e?.message ?? "Failed to update product" },
      { status: 500 }
    );
  }
}
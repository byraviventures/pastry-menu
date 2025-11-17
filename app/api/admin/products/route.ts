import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET(_req: NextRequest) {
  const products = await prisma.product.findMany({
    orderBy: { name: "asc" },
  });
  return NextResponse.json(products);
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const product = await prisma.product.create({
      data: {
        name: body.name,
        basePrice: body.basePrice,
        category: body.category,
        isAvailable: body.isAvailable ?? true,
        isSignature: body.isSignature ?? false,
        isHidden: body.isHidden ?? false,
      },
    });

    return NextResponse.json(product, { status: 201 });
  } catch (e: any) {
    console.error("POST /api/admin/products error", e);
    return NextResponse.json(
      { error: e?.message ?? "Failed to create product" },
      { status: 500 }
    );
  }
}

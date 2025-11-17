import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

function slugify(name: string): string {
  const base =
    name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")   // non-alphanumerics -> -
      .replace(/^-+|-+$/g, "")       // trim leading/trailing -
      || "product";

  // add a short suffix to reduce unique clashes
  const suffix = Math.random().toString(36).slice(2, 6);
  return `${base}-${suffix}`;
}

export async function GET(_req: NextRequest) {
  const products = await prisma.product.findMany({
    orderBy: { name: "asc" },
  });
  return NextResponse.json(products);
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const name: string = (body.name ?? "").toString().trim();
    if (!name) {
      return NextResponse.json(
        { error: "Name is required" },
        { status: 400 }
      );
    }

    const basePriceNum = Number(body.basePrice);
    if (Number.isNaN(basePriceNum) || basePriceNum < 0) {
      return NextResponse.json(
        { error: "Invalid basePrice" },
        { status: 400 }
      );
    }

    const slug = body.slug
      ? String(body.slug)
      : slugify(name);

    const product = await prisma.product.create({
      data: {
        name,
        slug,
        basePrice: basePriceNum,
        category: body.category ?? null,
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

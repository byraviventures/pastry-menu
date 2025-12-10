// app/api/admin/customers/[id]/route.ts
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function PATCH(req: Request, context: any) {
  try {
    const { params } = context;
    const id = Number(params.id);
    if (Number.isNaN(id)) return NextResponse.json({ error: "Invalid id" }, { status: 400 });

    const body = await req.json();
    const up = await prisma.customer.update({
      where: { id },
      data: {
        name: body.name,
        phone: body.phone,
        email: body.email ?? null,
        // add other columns if present in your schema
      },
    });
    return NextResponse.json(up);
  } catch (err: any) {
    console.error("PATCH /api/admin/customers/[id] error", err);
    return NextResponse.json({ error: err?.message ?? "Failed" }, { status: 500 });
  }
}

export async function DELETE(req: Request, context: any) {
  try {
    const { params } = context;
    const id = Number(params.id);
    if (Number.isNaN(id)) return NextResponse.json({ error: "Invalid id" }, { status: 400 });

    await prisma.customer.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (err: any) {
    console.error("DELETE /api/admin/customers/[id] error", err);
    return NextResponse.json({ error: err?.message ?? "Failed" }, { status: 500 });
  }
}

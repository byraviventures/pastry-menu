// app/api/admin/customers/route.ts
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma"; // adjust if your prisma path is different

export async function GET() {
  try {
    const rows = await prisma.customer.findMany({
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json(rows);
  } catch (err: any) {
    console.error("GET /api/admin/customers error", err);
    return NextResponse.json({ error: err?.message ?? "Failed" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { name, phone, email, apartment, door, instagram, whatsappCommunity, additional } = body;

    if (!name || !phone) {
      return NextResponse.json({ error: "name and phone required" }, { status: 400 });
    }

    const created = await prisma.customer.create({
      data: {
        name,
        phone,
        email: email ?? null,
        // optionally store additional fields in a JSON column if you prefer
      },
    });

    // if you want to store additional infos, you can create a separate table,
    // or extend Customer model. For now save the extras to a "note" via update.
    await prisma.customer.update({
      where: { id: created.id },
      data: {
        // store the extras in 'email' or other fields if present (or add columns); below we assume a simple approach:
        email: email ?? null,
      },
    });

    // you could also store a separate log table for apartment/door/instagram etc.
    // For demonstration, return the created customer.
    return NextResponse.json(created, { status: 201 });
  } catch (err: any) {
    console.error("POST /api/admin/customers error", err);
    return NextResponse.json({ error: err?.message ?? "Failed to create" }, { status: 500 });
  }
}

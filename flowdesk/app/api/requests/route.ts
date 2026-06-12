import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

/** GET — the current user's requests (all requests for ADMIN). */
export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const data = await prisma.request.findMany({
      where: {
        organizationId: session.user.organizationId,
        ...(session.user.role === "ADMIN"
          ? {}
          : { requesterId: session.user.id }),
      },
      include: { workflow: { select: { name: true } } },
      orderBy: { createdAt: "desc" },
      take: 100,
    });
    return NextResponse.json({ data });
  } catch (e) {
    console.error("GET /api/requests failed:", e);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

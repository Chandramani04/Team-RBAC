import { verifyToken } from "@/lib/auth";
import prisma from "@/lib/PrismaClient";
import { status401 } from "@/lib/statuscode";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export async function POST() {
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;
  if (!token) {
    return status401("Unauthorized");
  }

  const response = NextResponse.json(
    {
      success: true,
      message: "user logged out successfully",
    },
    {
      status: 200,
    },
  );
  response.cookies.set("token", "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 0,
  });
  return response;
}

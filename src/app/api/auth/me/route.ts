import { getCurrentUser, verifyToken } from "@/lib/auth";
import prisma from "@/lib/PrismaClient";
import { status400, status401, status500 } from "@/lib/statuscode";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return status401("invalid token , please login first ");
    }
    return NextResponse.json(
      {
        success: true,
        message: "fetchec current user successfully",
        user: user,
      },
      {
        status: 200,
      },
    );
  } catch (error) {
    console.log(error);
    return status500();
  }
}

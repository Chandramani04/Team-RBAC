import { checkUserPermission, generateToken, verifyPassword } from "@/lib/auth";
import prisma from "@/lib/PrismaClient";
import { status400, status401, status403, status500 } from "@/lib/statuscode";
import { Role } from "@/types";
import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const { email, password, role} = await req.json();
    // valid ate  email and password
    if (!email || !password || !role) {
      return status400("missing required fields");
    }

    // get user from database  using unique email
    const dbUser = await prisma.user.findUnique({
      where: { email },
      include: { team: true },
    });

    if (!dbUser) {
      return status401("No user found with this email");
    }

    // compare input password with hashed password in DB
    const checkPassword = await verifyPassword(
      password as string,
      dbUser.password,
    );
    if (!checkPassword) {
      return status401("wrong password");
    }

    // validate role
    if (!(typeof role === "string")) {
      return status400("invalid role");
    }

    if (!checkUserPermission(role, dbUser.role as Role)) {
      return status403("access denied - wrong role");
    }

    // generate token
    const token = generateToken(dbUser.id);

    // generate response
    const response = NextResponse.json(
      {
        success: true,
        message: " logged in successfully ",
        user: {
          id: dbUser.id,
          name: dbUser.name,
          email: dbUser.email,
          teamId: dbUser.teamId,
          role: dbUser.role,
        },
      },
      {
        status: 200,
      },
    );

    // attach cookie in response
    response.cookies.set("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 7,
    });
    // return response
    return response;
  } catch (error) {
    console.log(error);
    return status500();
  }
}

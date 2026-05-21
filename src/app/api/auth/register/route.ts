import { generateToken, hashPassword } from "@/lib/auth";
import prisma from "@/lib/PrismaClient";
import { status400, status409, status500 } from "@/lib/statuscode";
import { Role } from "@/types";
import { stringToUint8Array } from "next/dist/server/app-render/encryption-utils";
import { NextRequest, NextResponse } from "next/server";


export async function POST(req: NextRequest) {
  try {
    const { name, email, password, teamcode } = await req.json();
    // validate input
    if (!name || !email || !password) {
      return status400("invalid credentials");
    }
    // check existing user
    const existingUser = await prisma.user.findUnique({
      where: {
        email,
      },
    });

    if (existingUser) {
      return status409("user already exists with this email");
    }

    // find if a team exists with the teamcode
    let teamid: string | undefined;
    if (!teamcode && typeof teamcode === "string") {
      const existingTeam = await prisma.team.findUnique({
        where: {
          code: teamcode,
        },
      });
      if (existingTeam) {
        teamid = existingTeam.id;
      } else {
        return status400("enter valid teamcode");
      }
    }

    // hash password
    const hashedPass = await hashPassword(password);

    // assign role
    //1st user becomes admin , others become user
    const userCount = await prisma.user.count();
    let role: Role;
    if (userCount == 0) {
      role = Role.ADMIN;
    } else {
      role = Role.USER;
    }
    // create new user

    const dbUser = await prisma.user.create({
      data: {
        email,
        name,
        password: hashedPass,
        role,
        teamId: teamid,
      },
      include: {
        team: true,
      },
    });

    if (!dbUser) {
      return status500();
    }

    // generate token
    const strDbid = dbUser.id as string;
    const token = generateToken(strDbid);

    // return response

    // user object which will be returned to client

    const response = NextResponse.json(
      {
        success: true,
        message: "user created successfully",
        user: {
          id: dbUser.id,
          email: dbUser.email,
          name: dbUser.name,
          role: dbUser.role,
          teamId: dbUser.teamId,
          team: dbUser.team,
          token,
        },
      },
      {
        status: 201,
      },
    );

    response.cookies.set("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 7,
    });

    return response;
  } catch (error) {
    console.log(error);
    return status500();
  }
}

import { UserWhereInput } from "@/generated/prisma/models";
import { getCurrentUser } from "@/lib/auth";
import prisma from "@/lib/PrismaClient";
import { status401, status500 } from "@/lib/statuscode";
import { Role } from "@/types";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return status401("unauthorized to view /user page , login first");
    }

    // get role and teamid from query parameters
    const params = req.nextUrl.searchParams;
    const teamId = params.get("teamId");
    const role = params.get("role");

    // build dynamic where clause which we will use to get current user data
    const where: UserWhereInput = {};

    // role based filters
    if (user.role === Role.ADMIN) {
      // admin can see everything , no filter condition in where clause
    } else if (user.role === Role.MANAGER) {
      // can see everything of his team , can see users of cross teams , but can't see
      // managers of cross team because they are at same level
      where.OR = [{ teamId: teamId }, { role: Role.USER }];
    } else if (user.role === Role.USER) {
      // can only see members of their team only , can't see admin
      where.teamId = teamId;
      where.role = {
        not: Role.ADMIN,
      };
    }

    const users = await prisma.user.findMany({
      where,
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        team: {
          select: {
            id: true,
            name: true,
          },
        },
        createdAt: true,
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(
      {
        success: true,
        users,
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

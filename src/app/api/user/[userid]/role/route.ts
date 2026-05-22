// assign role to user with userid coming from dynamic route

import { checkUserPermission, getCurrentUser } from "@/lib/auth";
import prisma from "@/lib/PrismaClient";
import { status400, status401, status404, status500 } from "@/lib/statuscode";
import { Role } from "@/types";
import { NextRequest, NextResponse } from "next/server";

interface Iparams {
  params: Promise<{
    userid: string;
  }>;
}

export async function PATCH(req: NextRequest, { params }: Iparams) {
  try {
    const resolvedParams = await params;
    const userId = resolvedParams.userid;
    const body = await req.json();
    const user = await getCurrentUser();
    // only admin can change the role of a user
    if (!user || !checkUserPermission(Role.ADMIN, user.role as Role)) {
      return status401("you are not authorized for changing role ");
    }

    if (userId === user.id) {
      // can't change current user role
      return status404("can't change your own role");
    }

    const targetRole = body.role;
    if (!Object.values(Role).includes(targetRole)) {
      return status400("invalid role");
    }
    // can't make anyone admin as well
    if (!targetRole) {
      return status400("role field is required");
    }

    if (targetRole === Role.ADMIN) {
      return status401("cannot assign admin role");
    }

    // validate role 

    const targetUser = await prisma.user.findUnique({
      where: { id: userId },
    });
    if (!targetUser) {
      return status404("no user found with usreid sent in url params");
    }

    if (targetUser.role === user.role) {
      // can't change admin role
      return status404("can't change admin role");
    }

    const updatedUser = await prisma.user.update({
      where: {
        id: userId,
      },
      data: {
        role: targetRole,
      },
      include: {
        team: true,
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: `user role updated to ${targetRole}  successfully`,
        user: updatedUser,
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

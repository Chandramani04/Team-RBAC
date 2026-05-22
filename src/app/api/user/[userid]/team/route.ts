// patch request to update the user team information

import { checkUserPermission, getCurrentUser } from "@/lib/auth";
import prisma from "@/lib/PrismaClient";
import { status400, status401, status404, status500 } from "@/lib/statuscode";
import { Role } from "@/types";
import { NextRequest, NextResponse } from "next/server";

interface IParams {
  params: Promise<{
    userid: string;
  }>;
}

export async function PATCH(req: NextRequest, { params }: IParams) {
  try {
    const resolvedParams = await params;
    const userid = resolvedParams.userid; // user id of the user whom date we want to update
    const body = await req.json();

    // if current logged in user is ADMIN -> then only patch request possible
    const user = await getCurrentUser();
    if (!user) {
      return status401("login as admin first to assign team");
    }
    if (!checkUserPermission(Role.ADMIN, user.role as Role)) {
      return status401("you are not authorized to assign team");
    }

    // check if there exists with userid whose team we want to update
    const targetUser = await prisma.user.findUnique({
      where: { id: userid },
    });
    if (!targetUser) {
      return status400("enter valid userid whose team you want to update");
    }

    // admin can't change own team
    if (user.id === userid) {
      return status400("cannot change your own team");
    }

    const teamId: string = body.teamId;
    if (!teamId) {
      return status400("please enter teamid field first");
    }
    // is Valid teamId ?
    const dbTeam = await prisma.team.findUnique({
      where: {
        id: teamId,
      },
    });
    if (!dbTeam) {
      return status404("team not found");
    }

    // update team
    const updatedUser = await prisma.user.update({
      where: {
        id: userid,
      },
      data: {
        teamId: dbTeam.id,
      },
      include: {
        team: true,
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "user updated successfully",
        user: {
          id: updatedUser.id,
          name: updatedUser.name,
          email: updatedUser.email,
          role: updatedUser.role,
          teamId: updatedUser.teamId,
          team: updatedUser.team,
        },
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

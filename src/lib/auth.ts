import bcrypt from "bcryptjs";

import jwt from "jsonwebtoken";
import "dotenv/config";
import { cookies } from "next/headers";
import prisma from "./PrismaClient";
import { Role, User } from "@/types";

const secret: string = process.env.JWT_SECRET!;

export async function hashPassword(password: string) {
  const res = await bcrypt.hash(password, 10);
  return res;
}

export async function verifyPassword(password: string, hashPassword: string) {
  const res = await bcrypt.compare(password, hashPassword);
  return res;
}

export function generateToken(userId: string) {
  const token = jwt.sign({ userId }, secret, {
    expiresIn: "7d",
  });
  return token;
}

export function verifyToken(token: string): { userId: string } {
  const decode = jwt.verify(token, secret) as { userId: string };
  if (!decode.userId) {
    throw new Error("Invalid token");
  }
  return decode;
}

export async function getCurrentUser() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("token")?.value;
    if (!token) return null;
    const decode = verifyToken(token);
    const dbUser = await prisma.user.findUnique({
      where: {
        id: decode.userId,
      },
      include: {
        team: true,
      },
    });

    if (!dbUser) return null;
    const { password, ...restOfUserDetails } = dbUser;
    return restOfUserDetails;
  } catch (error) {
    console.log(error);
    return null;
  }
}

export function isValidRole(role: string) {
  const roleArr = Object.values(Role);
  for (const val of roleArr) {
    if (val === role) {
      return true;
    }
  }
  return false;
}

export function checkUserPermission(inputRole: string, actualRole: Role) {
  if (!isValidRole(inputRole)) return false;
  const roleHierarchy = {
    [Role.GUEST]: 0,
    [Role.USER]: 1,
    [Role.MANAGER]: 2,
    [Role.ADMIN]: 3,
  };
  return roleHierarchy[actualRole] >= roleHierarchy[inputRole as Role];
  // admin can access user role , but user can't access admin role 
  // similarly manager can access user role , but user can't access manager role

}

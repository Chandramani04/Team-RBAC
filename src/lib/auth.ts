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

export function generateToken(userdId: string) {
  const id: string = userdId;
  const token = jwt.sign({ id }, secret, {
    expiresIn: "7d",
  });
  return token;
}

/* 
takes a token in string format and returns a object with key userId and value as string.
it throws an error if the token is invalid or expired.
*/

export function verifyToken(token: string): { userId: string } {
  const payload = jwt.verify(token, secret) as { userId: string };
  // we did object type assertion to the payload to ensure that the payload is an object with key userId and value as string.
  if (!payload.userId) {
    throw new Error("Invalid token");
  }
  return payload;
}

export async function getCurrentUser() {
  try {
    const Cookies = await cookies();
    const token = Cookies.get("token")?.value;
    if (!token) return null;
    const payload = verifyToken(token);
    const dbUser = await prisma.user.findUnique({
      where: {
        id: payload.userId,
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
}

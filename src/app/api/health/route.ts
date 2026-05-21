import { checkDBConnection } from "@/lib/dbHealth";
import { NextResponse } from "next/server";

export async function GET() {
  const isConnected = await checkDBConnection();
  if (!isConnected) {
    return NextResponse.json({
      success: false,
      message: "db not running",
    });
  }
  return NextResponse.json({
    success: true,
    message: "db connection working properly",
  });
}

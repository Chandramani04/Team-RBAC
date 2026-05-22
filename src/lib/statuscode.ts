import { NextResponse } from "next/server";

export function status400(message: string) {
  return NextResponse.json(
    {
      success: false,
      message: message,
    },
    {
      status: 400, // missing required fields
    },
  );
}

export function status401(message: string) {
  return NextResponse.json(
    {
      success: false,
      message: message,
    },
    {
      status: 401, // invalid credentials
    },
  );
}

export function status403(message: string) {
  return NextResponse.json(
    {
      success: false,
      message: message,
    },
    {
      status: 403, // valid credentials but Access denied
    },
  );
}
export function status404(message: string) {
  return NextResponse.json(
    {
      success: false,
      message: message,
    },
    {
      status: 404, // resource doesn't exists
    },
  );
}

export function status409(message: string) {
  return NextResponse.json(
    {
      success: false,
      message: message,
    },
    {
      status: 409, // resource state conflict
    },
  );
}

export function status500() {
  return NextResponse.json(
    {
      success: false,
      message: "internal server error , something went wrong",
    },
    {
      status: 500,
    },
  );
}

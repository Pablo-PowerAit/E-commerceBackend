import { NextRequest, NextResponse } from "next/server";

export function middleware(request: NextRequest) {
  const response = request.method === "OPTIONS" ? new NextResponse(null, { status: 204 }) : NextResponse.next();
  response.headers.set("Access-Control-Allow-Origin", "*");
  response.headers.set("Access-Control-Allow-Methods", "GET, POST, PATCH, PUT, DELETE, OPTIONS");
  response.headers.set("Access-Control-Allow-Headers", "Content-Type, Authorization, X-Signature, X-Request-Id");
  return response;
}
export const config = { matcher: "/api/:path*" };

import { NextResponse } from "next/server";

export function rejectCrossSite(request: Request) {
  const site = request.headers.get("sec-fetch-site");
  if (site) {
    if (site === "same-origin" || site === "none") return null;
    return NextResponse.json({ error: "Cross-site request blocked" }, { status: 403 });
  }
  const origin = request.headers.get("origin");
  if (!origin || origin === "null") {
    return NextResponse.json({ error: "Cross-site request blocked" }, { status: 403 });
  }
  return null;
}

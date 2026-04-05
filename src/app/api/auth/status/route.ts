import { authEnabled } from "@/lib/auth";

export function GET() {
  return Response.json({ authEnabled });
}

import { getServerSession } from "next-auth";
import { authOptions } from "../auth/[...nextauth]/route";
import { fetchEmails } from "../../../lib/gmail";

export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return Response.json({ error: "Unauthorized" }, { status: 401 });

    const accessToken = (session as any).accessToken;
    if (!accessToken) return Response.json({ error: "No access token available" }, { status: 401 });

    const url = new URL(req.url);
    const max = parseInt(url.searchParams.get("max") || "15", 10);

    const emails = await fetchEmails(accessToken, max);
    return Response.json({ emails });
  } catch (error) {
    console.error("Error in /api/gmail:", error);
    return Response.json({ error: "Failed to fetch emails" }, { status: 500 });
  }
}

import { auth, clerkClient } from "@clerk/nextjs/server";

export function failure(message: string, status = 400) {
    return Response.json({ message }, { status });
}

export async function access(request: Request, adminOnly = true) {
    const { userId } = await auth();
    if (!userId) return failure("Sign in required", 401);
    if (request.method !== "GET" && request.headers.get("content-type")?.split(";")[0] !== "application/json")
        return failure("JSON required", 415);
    const client = await clerkClient();
    if (adminOnly && (await client.users.getUser(userId)).privateMetadata?.role !== "admin")
        return failure("Administrator access required", 403);
    return { client, userId };
}

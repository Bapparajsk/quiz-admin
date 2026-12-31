import { access, failure } from "../access";

function validId(id: unknown): id is string {
    return typeof id === "string" && /^user_[a-zA-Z0-9]+$/.test(id);
}

export async function GET(request: Request) {
    const session = await access(request);
    if (session instanceof Response) return session;
    const params = new URL(request.url).searchParams;
    const users = session.client.users;
    const headers = { "Cache-Control": "private, no-store" };
    const viewer = session.userId;
    function member(user: Awaited<ReturnType<typeof users.getUser>>) {
        return {
            id: user.id, name: user.fullName || user.username || user.id,
            email: user.primaryEmailAddress?.emailAddress ?? "",
            banned: user.banned, self: user.id === viewer,
        };
    }
    const id = params.get("id");
    if (id !== null) {
        if (!validId(id)) return failure("Invalid user ID");
        try {
            return Response.json(member(await users.getUser(id)), { headers });
        } catch (error) {
            if (error && typeof error === "object" && "status" in error && error.status === 404)
                return failure("User not found", 404);
            throw error;
        }
    }
    const page = Number(params.get("page") ?? 1);
    if (!Number.isSafeInteger(page) || page < 1) return failure("Invalid page");
    const { data, totalCount } = await session.client.users.getUserList({
        query: params.get("query")?.trim() || undefined, limit: 20, offset: (page - 1) * 20,
    });
    return Response.json({
        total: totalCount,
        users: data.map(member),
    }, { headers });
}

export async function PATCH(request: Request) {
    const session = await access(request);
    if (session instanceof Response) return session;
    const body = await request.json().catch(() => null);
    if (!validId(body?.id) || typeof body.banned !== "boolean")
        return failure("Invalid user or action");
    if (body.id === session.userId) return failure("You cannot change your own access", 403);
    const users = session.client.users;
    const user = body.banned ? await users.banUser(body.id) : await users.unbanUser(body.id);
    return Response.json({ id: user.id, banned: user.banned });
}

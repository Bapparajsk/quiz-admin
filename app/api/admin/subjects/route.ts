import { openSubjects } from "@/lib/subjects";
import { access, failure } from "../access";

export async function GET(request: Request) {
    const session = await access(request, false);
    if (session instanceof Response) return session;
    const db = openSubjects();
    try {
        const id = new URL(request.url).searchParams.get("id");
        if (id !== null) {
            if (!/^[1-9]\d*$/.test(id) || !Number.isSafeInteger(Number(id))) return failure("Invalid subject ID");
            const row = db.prepare("SELECT id, name FROM subjects WHERE id=?").get(Number(id));
            return row ? Response.json(row) : failure("Subject not found", 404);
        }
        return Response.json(db.prepare("SELECT id, name FROM subjects ORDER BY normalized").all());
    } finally { db.close(); }
}

async function save(request: Request) {
    const session = await access(request);
    if (session instanceof Response) return session;
    const body = await request.json().catch(() => null);
    const name = typeof body?.name === "string" ? body.name.trim() : "";
    if (name.length < 2 || name.length > 50) return failure("Use 2 to 50 characters");
    const edit = request.method === "PATCH";
    if (edit && !Number.isSafeInteger(body.id)) return failure("Invalid subject ID");
    const db = openSubjects();
    try {
        const key = name.normalize().toLowerCase();
        const row = edit
            ? db.prepare("UPDATE subjects SET name=?, normalized=? WHERE id=? RETURNING id,name").get(name, key, body.id)
            : db.prepare("INSERT INTO subjects(name,normalized) VALUES (?,?) RETURNING id,name").get(name, key);
        return row ? Response.json(row, { status: edit ? 200 : 201 }) : failure("Subject not found", 404);
    } catch (error) {
        if (error instanceof Error && error.message.includes("UNIQUE constraint")) return failure("Subject already exists", 409);
        throw error;
    } finally { db.close(); }
}
export { save as POST, save as PATCH };

export async function DELETE(request: Request) {
    const session = await access(request);
    if (session instanceof Response) return session;
    const body = await request.json().catch(() => null);
    if (!Number.isSafeInteger(body?.id) || body.id < 1) return failure("Invalid subject ID");
    const db = openSubjects();
    try {
        const row = db.prepare("DELETE FROM subjects WHERE id=? RETURNING id,name").get(body.id);
        return row ? Response.json(row) : failure("Subject not found", 404);
    } finally { db.close(); }
}

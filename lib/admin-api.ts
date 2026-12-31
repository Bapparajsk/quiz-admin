export type Subject = { id: number; name: string };
export type Member = { id: string; name: string; email: string; banned: boolean; self: boolean };

async function request<T>(path: string, method = "GET", body?: unknown): Promise<T> {
    const response = await fetch("/api/admin/" + path, {
        method, cache: "no-store",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
    });
    const result = await response.json().catch(() => null);
    if (!response.ok || !result) throw new Error(result?.message ?? "Request failed (" + response.status + ")");
    return result;
}

export const getSubjects = () => request<Subject[]>("subjects");
export const createSubject = (name: string) => request<Subject>("subjects", "POST", { name });
export const updateSubject = (id: number, name: string) => request<Subject>("subjects", "PATCH", { id, name });
export const getUsers = (query = "", page = 1) =>
    request<{ users: Member[]; total: number }>("users?" + new URLSearchParams({ query, page: String(page) }));
export const setUserBanned = (id: string, banned: boolean) =>
    request<{ id: string; banned: boolean }>("users", "PATCH", { id, banned });
export const getUserById = (id: string) => request<Member>("users?id=" + encodeURIComponent(id));
export const getSubjectById = (id: number) => request<Subject>("subjects?id=" + id);
export const deleteSubject = (id: number) => request<Subject>("subjects", "DELETE", { id });

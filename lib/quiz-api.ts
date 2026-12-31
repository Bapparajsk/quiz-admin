export type Difficulty = "EASY" | "MEDIUM" | "HARD";

export interface Quiz {
    id: string;
    title: string;
    description: string | null;
    category: string | null;
    timeLimit: number | null;
    difficulty: Difficulty;
    isPublished: boolean;
    createdById: string;
}

export type CreateQuiz = Pick<Quiz, "title"> &
    Partial<Pick<Quiz, "difficulty" | "isPublished">> & {
        description?: string;
        category?: string;
        timeLimit?: number;
    };
export type UpdateQuiz = Partial<Omit<Quiz, "id" | "createdById">>;
export type QuizFilters = {
    page?: number;
    limit?: number;
    search?: string;
    category?: string;
    difficulty?: Difficulty;
    published?: boolean;
};
export interface QuizPage {
    data: Quiz[];
    pagination: { page: number; limit: number; total: number; totalPages: number };
}

export class ApiError extends Error {
    status: number;
    code?: string;
    errors?: { field: string; message: string }[];

    constructor(status: number, payload?: { message?: string; code?: string; errors?: ApiError["errors"] }) {
        super(payload?.message || `Request failed (HTTP ${status})`);
        this.status = status;
        this.code = payload?.code;
        this.errors = payload?.errors;
    }
}

const collection = "/api/v1/quizzes";
function item(id: string) {
    if (!id.trim() || id === "." || id === "..") throw new Error("Invalid quiz ID");
    return collection + "/" + encodeURIComponent(id);
}

type Message = { success: true; message: string };
type Result<T> = { success: true; data: T };

export function quizApi(getToken?: () => Promise<string | null>) {
    async function request<T>(path: string, method = "GET", body?: unknown, signal?: AbortSignal): Promise<T> {
        const token = await getToken?.();
        if (method !== "GET" && !token) throw new ApiError(401, { message: "Sign in to modify quizzes" });
        const response = await fetch(path, {
            method,
            signal,
            headers: {
                Accept: "application/json",
                ...(token && { Authorization: "Bearer " + token }),
                ...(body !== undefined && { "Content-Type": "application/json" }),
            },
            body: JSON.stringify(body),
        });
        const payload = await response.json().catch((error) => {
            if (error instanceof SyntaxError) return null;
            throw error;
        });
        if (!response.ok || payload?.success !== true) throw new ApiError(response.status, payload);
        return payload;
    }

    return {
        health: (signal?: AbortSignal) => request<Message>("/api/health", "GET", undefined, signal),
        async getQuizzes(filters: QuizFilters = {}, signal?: AbortSignal) {
            const params = new URLSearchParams();
            for (const [key, value] of Object.entries(filters)) {
                if (value !== undefined) params.set(key, String(value));
            }
            const path = params.size ? collection + "?" + params : collection;
            return (await request<Result<QuizPage>>(path, "GET", undefined, signal)).data;
        },
        async getQuizById(id: string, signal?: AbortSignal) {
            return (await request<Result<Quiz>>(item(id), "GET", undefined, signal)).data;
        },
        async createQuiz(input: CreateQuiz) {
            return (await request<Result<Quiz>>(collection, "POST", input)).data;
        },
        async updateQuiz(id: string, input: UpdateQuiz) {
            return (await request<Result<Quiz>>(item(id), "PATCH", input)).data;
        },
        deleteQuiz: (id: string) => request<Message>(item(id), "DELETE"),
    };
}

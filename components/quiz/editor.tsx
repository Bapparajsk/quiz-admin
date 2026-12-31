"use client";

import { useAuth } from "@clerk/nextjs";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getSubjects } from "@/lib/fetchers";
import { quizApi, type Difficulty } from "@/lib/fetchers";
import { AdminPanel } from "../admin-panel";

export function QuizEditor({ id }: { id?: string }) {
    const { getToken, userId } = useAuth();
    const api = quizApi(getToken);
    const cache = useQueryClient();
    const router = useRouter();
    const subjects = useQuery({ queryKey: ["subjects"], queryFn: getSubjects });
    const quiz = useQuery({
        queryKey: ["quiz", userId, id], enabled: !!id && !!userId,
        queryFn: ({ signal }) => api.getQuizById(id!, signal),
    });
    const save = useMutation({
        mutationFn: (form: FormData) => {
            const fields = {
                title: String(form.get("title")).trim(),
                difficulty: form.get("difficulty") as Difficulty,
                isPublished: form.get("published") === "on",
            };
            const description = String(form.get("description")).trim();
            const category = String(form.get("category")).trim();
            const timeLimit = Number(form.get("timeLimit"));
            if (id) return api.updateQuiz(id, {
                ...fields, description: description || null, category: category || null, timeLimit: timeLimit || null,
            });
            return api.createQuiz({
                ...fields, description: description || undefined, category: category || undefined, timeLimit: timeLimit || undefined,
            });
        },
        onSuccess: async result => {
            cache.setQueryData(["quiz", userId, result.id], result);
            await cache.invalidateQueries({ queryKey: ["quizzes"] });
            router.replace("/dashboard/quizzes");
        },
    });
    const item = quiz.data;
    return <AdminPanel title={id ? "Edit quiz" : "Create quiz"}>
        {quiz.error && <p role="alert">{quiz.error.message}</p>}
        {id && quiz.isPending && <p>Loading quiz…</p>}
        {(!id || item) && <form onSubmit={e => {
            e.preventDefault();
            save.mutate(new FormData(e.currentTarget));
        }}>
            <fieldset disabled={save.isPending || save.isSuccess} className="grid gap-5">
                <label>Quiz title
                    <input name="title" required minLength={3} maxLength={100} defaultValue={item?.title} />
                </label>
                <label>Description
                    <textarea className="rounded-lg border p-3" name="description" maxLength={500} defaultValue={item?.description ?? ""} />
                </label>
                <label>Subject
                    <input name="category" list="subjects" minLength={2} maxLength={50} defaultValue={item?.category ?? ""} placeholder="Choose or enter a category" />
                    <datalist id="subjects">{subjects.data?.map(s => <option key={s.id} value={s.name} />)}</datalist>
                </label>
                {subjects.error && <p role="alert">Subject suggestions unavailable. Enter a category manually.</p>}
                <div className="grid gap-4 sm:grid-cols-2">
                    <label>Difficulty
                        <select name="difficulty" defaultValue={item?.difficulty ?? "MEDIUM"}>
                            <option value="EASY">Easy</option><option value="MEDIUM">Medium</option><option value="HARD">Hard</option>
                        </select>
                    </label>
                    <label>Time limit in minutes
                        <input type="number" min={1} max={180} name="timeLimit" defaultValue={item?.timeLimit ?? ""} />
                    </label>
                </div>
                <label className="grid-cols-[auto_1fr]"><input type="checkbox" name="published" defaultChecked={item?.isPublished} /> Published</label>
                {save.error && <p role="alert">{save.error.message}</p>}
                <div className="flex items-center gap-5">
                    <button>{save.isPending ? "Saving…" : id ? "Save changes" : "Create quiz"}</button>
                    <Link href="/dashboard/quizzes">Cancel</Link>
                </div>
            </fieldset>
        </form>}
    </AdminPanel>;
}

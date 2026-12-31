"use client";

import { useAuth } from "@clerk/nextjs";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { AdminPanel } from "@/components/admin-panel";
import { quizApi } from "@/lib/fetchers";

export default function QuizDetails() {
    const { id } = useParams<{ id: string }>();
    const { userId, getToken } = useAuth();
    const api = quizApi(getToken);
    const cache = useQueryClient();
    const router = useRouter();
    const queryKey = ["quiz", userId, id];
    const quiz = useQuery({
        queryKey, enabled: !!userId,
        queryFn: ({ signal }) => api.getQuizById(id, signal),
    });
    const remove = useMutation({
        mutationFn: () => api.deleteQuiz(id),
        onSuccess: async () => {
            await cache.invalidateQueries({ queryKey, exact: true, refetchType: "none" });
            await cache.invalidateQueries({ queryKey: ["quizzes"] });
            router.replace("/dashboard/quizzes");
        },
    });
    const item = quiz.data;
    return <AdminPanel title={item?.title ?? "Quiz details"}>
        {quiz.isPending && <p>Loading quiz…</p>}
        {(quiz.error || remove.error) && <p role="alert">{(quiz.error || remove.error)?.message}</p>}
        {item && <>
            <p>{item.description}</p>
            <dl className="grid grid-cols-2 gap-3">
                <dt>Subject</dt><dd>{item.category ?? "Unassigned"}</dd>
                <dt>Difficulty</dt><dd>{item.difficulty}</dd>
                <dt>Time limit</dt><dd>{item.timeLimit ? item.timeLimit + " minutes" : "None"}</dd>
                <dt>Status</dt><dd>{item.isPublished ? "Published" : "Draft"}</dd>
            </dl>
            <div className="flex items-center gap-5">
                <Link href={`/dashboard/quizzes/${encodeURIComponent(id)}/edit`}>Edit quiz</Link>
                <button disabled={remove.isPending || remove.isSuccess} onClick={() => {
                    if (confirm("Permanently delete " + item.title + "?")) remove.mutate();
                }}>Delete quiz</button>
            </div>
        </>}
        <Link href="/dashboard/quizzes">Back to quizzes</Link>
    </AdminPanel>;
}

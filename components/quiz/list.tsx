"use client";

import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@clerk/nextjs";
import { Card } from "@heroui/react";
import Link from "next/link";
import { QuizItem } from "./quizItem";

import { useState } from "react";
import { getSubjects } from "@/lib/fetchers";
import { quizApi, type QuizFilters } from "@/lib/fetchers";

export type QuizListProps = {
    showHeader?: boolean;
}

export const QuizList = ({ showHeader = true }: QuizListProps) => {
    const { getToken, userId, isLoaded, isSignedIn } = useAuth();
    const [page, setPage] = useState(1);
    const [filters, setFilters] = useState<QuizFilters>({});
    const subjects = useQuery({ queryKey: ["subjects"], queryFn: getSubjects, enabled: !showHeader && !!isSignedIn });
    const limit = showHeader ? 5 : 20;
    const { data, isLoading, error } = useQuery({
        queryKey: ["quizzes", userId, page, limit, filters],
        queryFn: ({ signal }) => quizApi(getToken).getQuizzes({ page, limit, ...filters }, signal),
        enabled: isLoaded && isSignedIn,
    });

    const quizzes = data?.data ?? [];
    const headerClasses = "px-6 py-3 font-label-mono text-label-mono font-normal text-on-surface-variant";


    return (
        <section className="w-full col-span-12 flex flex-col gap-lg lg:col-span-9">
            {!showHeader && <form className="flex flex-wrap gap-4 rounded-xl bg-surface p-4 [&_select]:bg-surface" onSubmit={event => {
                event.preventDefault();
                const form = new FormData(event.currentTarget);
                const status = form.get("status");
                setPage(1);
                setFilters({
                    search: String(form.get("search")).trim() || undefined,
                    category: String(form.get("subject")) || undefined,
                    difficulty: (form.get("difficulty") || undefined) as QuizFilters["difficulty"],
                    published: status ? status === "published" : undefined,
                });
            }}>
                <input className="grow" type="search" name="search" placeholder="Search quizzes" aria-label="Search quizzes" maxLength={100} />
                <select name="subject" aria-label="Subject">
                    <option value="">All subjects</option>
                    {subjects.data?.map(s => <option key={s.id} value={s.name}>{s.name}</option>)}
                </select>
                <select name="difficulty" aria-label="Difficulty">
                    <option value="">All difficulties</option>
                    <option value="EASY">Easy</option><option value="MEDIUM">Medium</option><option value="HARD">Hard</option>
                </select>
                <select name="status" aria-label="Status">
                    <option value="">All statuses</option>
                    <option value="published">Published</option><option value="draft">Draft</option>
                </select>
                <button className="text-primary">Apply filters</button>
            </form>}
            <Card className="overflow-hidden border border-[#1E293B] bg-surface shadow-none">
                {showHeader && (
                    <Card.Header className="flex flex-row items-center justify-between border-b border-[#1E293B] p-4">
                        <Card.Title className="font-headline-md text-headline-md text-2xl text-on-surface">Recent Quizzes</Card.Title>
                        <Link className="font-label-mono text-label-mono text-primary-container transition-colors hover:text-primary" href="/dashboard/quizzes">
                            View All
                        </Link>
                    </Card.Header>)}
                <Card.Content className="p-0">
                    <div className="overflow-x-auto">
                        <table className="w-full border-collapse text-left">
                            <thead className="border-b border-[#1E293B] bg-[#12141A]">
                                <tr>
                                    <th className={headerClasses}>Quiz Title</th>
                                    <th className={headerClasses}>Category</th>
                                    <th className={headerClasses}>Difficulty</th>
                                    <th className={headerClasses}>Status</th>
                                    <th className={headerClasses + " text-right"}>Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[#1E293B] font-body-md text-body-md text-on-surface">
                                {isLoading || !isLoaded ? (
                                    <tr>
                                        <td colSpan={5} className="px-6 py-8 text-center text-on-surface-variant">
                                            Loading quizzes...
                                        </td>
                                    </tr>
                                ) : error ? (
                                    <tr>
                                        <td colSpan={5} className="px-6 py-8 text-center text-error">
                                            {error.message}
                                        </td>
                                    </tr>
                                ) : quizzes.length === 0 ? (
                                    <tr>
                                        <td colSpan={5} className="px-6 py-8 text-center text-on-surface-variant">
                                            No quizzes found
                                        </td>
                                    </tr>
                                ) : (
                                    quizzes.map((quiz) => (
                                        <QuizItem key={quiz.id} quiz={quiz} />
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                    {!showHeader && data && data.pagination.totalPages > 1 && (
                        <nav aria-label="Quiz pages" className="flex justify-end gap-4 p-4">
                            <button disabled={page === 1} onClick={() => setPage(page - 1)}>Previous</button>
                            <span>Page {page} of {data.pagination.totalPages}</span>
                            <button disabled={page >= data.pagination.totalPages} onClick={() => setPage(page + 1)}>Next</button>
                        </nav>
                    )}
                </Card.Content>
            </Card>
        </section>
    )
}
"use client";

import { Chip, cn } from "@heroui/react";
import Link from "next/link";
import type { Quiz } from "@/lib/fetchers";

const itemClassName = "px-6 py-4";

export const QuizItem = ({ quiz }: { quiz: Quiz }) => {
    const { difficulty } = quiz;
    const status = quiz.isPublished ? "PUBLISHED" : "DRAFT";

    return (
        <tr className="transition-colors duration-200 hover:bg-[#1E293B] hover:cursor-pointer">
            <td className={cn("font-semibold", itemClassName)}>
                <Link className="hover:underline" href={`/dashboard/quizzes/${encodeURIComponent(quiz.id)}`}>{quiz.title}</Link>
            </td>
            <td className={cn("text-on-surface-variant", itemClassName)}>{quiz.category ?? "—"}</td>
            <td className={cn(itemClassName)}>
                <Chip variant={"primary"} color={difficulty === "EASY" ? "success" : difficulty === "MEDIUM" ? "warning" : difficulty === "HARD" ? "danger" : "accent"}>
                    {difficulty}
                </Chip>
            </td>
            <td className={cn(itemClassName)}>
                <Chip
                    variant={status === "PUBLISHED" ? "soft" : "secondary"}
                    color={status === "PUBLISHED" ? "accent" : "default"}
                >
                    {status}
                </Chip>
            </td>
            <td className={cn("text-right", itemClassName)}>
                <Link className="text-primary hover:underline" href={`/dashboard/quizzes/${encodeURIComponent(quiz.id)}/edit`}>Edit</Link>
            </td>
        </tr>
    );
};

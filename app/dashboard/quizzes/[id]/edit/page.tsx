import { QuizEditor } from "@/components/quiz/editor";

export default async function EditQuiz({ params }: { params: Promise<{ id: string }> }) {
    return <QuizEditor id={(await params).id} />;
}

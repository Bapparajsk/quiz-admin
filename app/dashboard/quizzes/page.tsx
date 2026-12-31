import { QuizList } from "@/components/quiz";
import { QuizzersHeader } from "@/components/quizzers";
import { ScreenWrapper } from "@/components/ui/screenWrapper";

export default function page() {
    return (
        <ScreenWrapper>
            <QuizzersHeader />
            <QuizList showHeader={false} />
        </ScreenWrapper>
    )
}

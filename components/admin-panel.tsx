import { ScreenWrapper } from "./ui/screenWrapper";

export function AdminPanel({ title, children }: { title: string; children: React.ReactNode }) {
    return <ScreenWrapper>
        <h1 className="text-3xl font-bold">{title}</h1>
        <section className="grid gap-5 max-w-4xl rounded-2xl border border-outline-variant bg-surface p-6
            [&_input]:rounded-lg [&_input]:border [&_input]:p-3 [&_select]:bg-surface [&_select]:rounded-lg [&_select]:border [&_select]:p-3
            [&_button]:rounded-lg [&_button]:bg-primary [&_button]:text-on-primary [&_button]:px-4 [&_button]:py-2
            [&_button:disabled]:opacity-50 [&_button:enabled]:cursor-pointer [&_label]:grid [&_label]:gap-2 [&_[role=alert]]:text-error">
            {children}
        </section>
    </ScreenWrapper>;
}

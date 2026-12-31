"use client";

import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { AdminPanel } from "@/components/admin-panel";
import { createSubject, deleteSubject, getSubjects, updateSubject, type Subject } from "@/lib/fetchers";

export default function Subjects() {
    const [id, setId] = useState<number>();
    const [name, setName] = useState("");
    const subjects = useQuery({ queryKey: ["subjects"], queryFn: getSubjects });
    const save = useMutation({
        mutationFn: () => id ? updateSubject(id, name) : createSubject(name),
        onSuccess: () => { select(); return subjects.refetch(); },
    });
    const remove = useMutation({
        mutationFn: deleteSubject,
        onSuccess: () => subjects.refetch(),
    });
    function select(subject?: Subject) {
        setId(subject?.id);
        setName(subject?.name ?? "");
        save.reset();
    }
    return <AdminPanel title="Subjects">
        <form className="flex flex-wrap items-end gap-3" onSubmit={event => { event.preventDefault(); save.mutate(); }}>
            <label className="grow">Subject name
                <input required minLength={2} maxLength={50} value={name} disabled={save.isPending} onChange={e => setName(e.target.value)} />
            </label>
            <button disabled={save.isPending}>{id ? "Save changes" : "Add subject"}</button>
            {id && <button type="button" disabled={save.isPending} onClick={() => select()}>Cancel</button>}
        </form>
        {id && <p>Renaming a subject leaves existing quiz categories unchanged.</p>}
        {(save.error || subjects.error) && <p role="alert">{(save.error || subjects.error)?.message}</p>}
        {remove.error && <p role="alert">{remove.error.message}</p>}
        {subjects.isLoading && <p>Loading subjects…</p>}
        {subjects.data?.length === 0 && <p>No subjects yet.</p>}
        {subjects.data?.map(subject => <div key={subject.id} className="flex items-center justify-between border-t border-outline-variant pt-4">
            {subject.name}
            <div className="flex gap-3">
                <button disabled={save.isPending || remove.isPending} onClick={() => select(subject)}>Edit</button>
                <button disabled={!!id || save.isPending || remove.isPending} onClick={() => {
                    if (confirm("Delete " + subject.name + "? Existing quiz categories will stay unchanged."))
                        remove.mutate(subject.id);
                }}>Delete</button>
            </div>
        </div>)}
    </AdminPanel>;
}

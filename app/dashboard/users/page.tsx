"use client";

import { useState } from "react";
import { useAuth } from "@clerk/nextjs";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AdminPanel } from "@/components/admin-panel";
import { getUsers, setUserBanned, type Member } from "@/lib/fetchers";

export default function Users() {
    const { userId } = useAuth();
    const [page, setPage] = useState(1);
    const [query, setQuery] = useState("");
    const cache = useQueryClient();
    const users = useQuery({
        queryKey: ["users", userId, query, page], enabled: !!userId, retry: false,
        queryFn: () => getUsers(query, page),
    });
    const change = useMutation({
        mutationFn: (user: Member) => setUserBanned(user.id, !user.banned),
        onSuccess: () => cache.invalidateQueries({ queryKey: ["users"] }),
    });
    return <AdminPanel title="Users">
        <form className="flex gap-3" onSubmit={e => {
            e.preventDefault();
            setQuery(String(new FormData(e.currentTarget).get("query")).trim());
            setPage(1);
        }}>
            <input className="grow" name="query" type="search" aria-label="Search users" placeholder="Name or email" />
            <button>Search</button>
        </form>
        {(change.error || users.error) && <p role="alert">{(change.error || users.error)?.message}</p>}
        {users.isLoading && <p>Loading users…</p>}
        {users.data?.users.length === 0 && <p>No matching users.</p>}
        {users.data?.users.map(user => {
            const action = user.banned ? "Unban" : "Ban";
            return <div key={user.id} className="flex flex-wrap gap-4 items-center border-t border-outline-variant pt-4">
                <div className="grow"><strong>{user.name}</strong><p>{user.email}</p></div>
                <span>{user.banned ? "Banned" : "Active"}</span>
                {user.self ? "You" : <button disabled={change.isPending} onClick={() => {
                    if (confirm(action + " " + (user.email || user.name) + " across this Clerk application?")) change.mutate(user);
                }}>{action}</button>}
            </div>;
        })}
        {users.data && users.data.total > 20 && <nav className="flex gap-3 items-center">
            <button disabled={page === 1} onClick={() => setPage(page - 1)}>Previous</button>
            Page {page}
            <button disabled={page * 20 >= users.data.total} onClick={() => setPage(page + 1)}>Next</button>
        </nav>}
    </AdminPanel>;
}

import test from "node:test";
import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import * as api from "../lib/admin-api.ts";

test("admin fetchers call protected routes with a temporary database and simulated Clerk", async t => {
    const dir = mkdtempSync(join(tmpdir(), "quiz-"));
    process.env.SUBJECTS_DB_PATH = join(dir, "test.sqlite");
    t.after(() => {
        delete process.env.SUBJECTS_DB_PATH;
        rmSync(dir, { recursive: true });
    });
    const clerk = `
        export const auth = () => ({ userId: globalThis.actor });
        export const clerkClient = () => ({ users: {
            getUser: id => ({ id, banned: false, privateMetadata: id === "user_admin" ? { role: "admin" } : {}, publicMetadata: id === "user_member" ? { role: "admin" } : {} }),
            getUserList: ({ query, offset }) => ({
                data: [{ id: "user_member", fullName: query, banned: false, privateMetadata: {} }],
                totalCount: offset + 1
            }),
            banUser: id => ({ id, banned: true }),
            unbanUser: id => ({ id, banned: false })
        } });
    `;
    const hooks = registerHooks({
        resolve(specifier, context, next) {
            const aliases = {
                "@clerk/nextjs/server": "data:text/javascript," + encodeURIComponent(clerk),
                "../access": new URL("../app/api/admin/access.ts", import.meta.url).href,
                "@/lib/subjects": new URL("../lib/subjects.ts", import.meta.url).href,
            };
            return Object.hasOwn(aliases, specifier) ? { shortCircuit: true, url: aliases[specifier] } : next(specifier, context);
        },
    });
    t.after(() => { hooks.deregister(); delete globalThis.actor; });
    const routes = {
        "/api/admin/subjects": await import("../app/api/admin/subjects/route.ts"),
        "/api/admin/users": await import("../app/api/admin/users/route.ts"),
    };
    t.mock.method(globalThis, "fetch", (path, init) => {
        const url = new URL(path, "http://localhost");
        return routes[url.pathname][init.method](new Request(url, init));
    });
    await assert.rejects(api.getSubjects(), /Sign in/);
    globalThis.actor = "user_member";
    await assert.rejects(api.getUserById("user_admin"), /Administrator/);
    await assert.rejects(api.deleteSubject(1), /Administrator/);
    await assert.rejects(api.getUsers(), /Administrator/);
    await assert.rejects(api.setUserBanned("user_admin", true), /Administrator/);
    await assert.rejects(api.createSubject("Math"), /Administrator/);
    globalThis.actor = "user_admin";
    const subject = await api.createSubject(" Math ");
    assert.equal(subject.name, "Math");
    await assert.rejects(api.createSubject("math"), /already exists/);
    await assert.rejects(api.updateSubject(99, "Science"), /not found/);
    await api.updateSubject(subject.id, "Physics");
    assert.deepEqual(await api.getSubjects(), [{ id: subject.id, name: "Physics" }]);
    const physics = await api.getSubjectById(subject.id);
    assert.equal(physics.name, "Physics");
    assert.deepEqual(await api.deleteSubject(subject.id), physics);
    await assert.rejects(api.getSubjectById(subject.id), /not found/);
    await assert.rejects(api.deleteSubject(subject.id), /not found/);
    assert.deepEqual(await api.getSubjects(), []);
    await assert.rejects(api.getUserById("../users"), /Invalid user ID/);
    assert.deepEqual(await api.getUserById("user_member"), {
        id: "user_member", name: "user_member", banned: false, email: "", self: false,
    });
    const { users, total } = await api.getUsers("A & B", 2);
    assert.equal(total, 21);
    assert.equal(users[0].name, "A & B");
    assert.ok(!("privateMetadata" in users[0]));
    await assert.rejects(api.setUserBanned("user_admin", true), /own access/);
    assert.equal((await api.setUserBanned("user_member", true)).banned, true);
    assert.equal((await api.setUserBanned("user_member", false)).banned, false);
});

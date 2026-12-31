import test from "node:test";
import assert from "node:assert/strict";
import { ApiError, quizApi } from "../lib/quiz-api.ts";

test("health and quiz requests match the Express routes", async t => {
    const quiz = { id: "a/b", title: "Math" };
    const page = { data: [quiz], pagination: { page: 1, limit: 5, total: 1, totalPages: 1 } };
    const message = { success: true, message: "OK" };
    const root = "/api/v1/quizzes";
    const item = root + "/a%2Fb";
    const requests = [
        ["GET", "/api/health", undefined, message],
        ["GET", root + "?limit=5&search=a%26b&published=false", undefined, { success: true, data: page }],
        ["GET", item, undefined, { success: true, data: quiz }],
        ["POST", root, { title: "Math" }, { success: true, data: quiz }],
        ["PATCH", item, { category: null }, { success: true, data: quiz }],
        ["DELETE", item, undefined, message],
    ];
    t.mock.method(globalThis, "fetch", async (path, options) => {
        const [method, url, body, response] = requests.shift();
        assert.equal(path, url);
        assert.equal(options.method, method);
        assert.equal(options.body, JSON.stringify(body));
        assert.equal(options.headers.Authorization, "Bearer session");
        return Response.json(response, { status: method === "POST" ? 201 : 200 });
    });
    const api = quizApi(async () => "session");
    assert.deepEqual(await api.health(), message);
    assert.deepEqual(await api.getQuizzes({ limit: 5, search: "a&b", published: false }), page);
    assert.deepEqual(await api.getQuizById(quiz.id), quiz);
    assert.deepEqual(await api.createQuiz({ title: "Math" }), quiz);
    assert.deepEqual(await api.updateQuiz(quiz.id, { category: null }), quiz);
    assert.deepEqual(await api.deleteQuiz(quiz.id), message);
    assert.equal(requests.length, 0);
});

test("rejects unsigned writes and preserves validation errors", async t => {
    const errors = [{ field: "query.limit", message: "Too large" }];
    const fetch = t.mock.method(globalThis, "fetch", async () =>
        Response.json({ success: false, code: "VALIDATION_ERROR", errors }, { status: 400 }));
    await assert.rejects(quizApi().deleteQuiz("id"), { status: 401 });
    assert.equal(fetch.mock.callCount(), 0);
    await assert.rejects(quizApi().getQuizzes({ limit: 101 }), {
        constructor: ApiError, status: 400, code: "VALIDATION_ERROR", errors,
    });
});

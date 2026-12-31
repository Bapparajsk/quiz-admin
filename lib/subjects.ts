import { DatabaseSync } from "node:sqlite";

export function openSubjects(path = process.env.SUBJECTS_DB_PATH || "subjects.sqlite") {
    const db = new DatabaseSync(path);
    db.exec("CREATE TABLE IF NOT EXISTS subjects (id INTEGER PRIMARY KEY, name TEXT NOT NULL, normalized TEXT UNIQUE NOT NULL)");
    return db;
}

import { existsSync, renameSync } from "node:fs";
import { execSync } from "node:child_process";
import path from "node:path";

const root = process.cwd();
const appDir = path.join(root, "src", "app");

// Список папок для временного скрытия от сборки.
// Каждая запись: { from, to } относительно src/app
const dirsToHide = [
    { from: "api",     to: "_api" },
    { from: "(admin)", to: "_(admin)" },
];

const moved = [];

function hide(dir) {
    const from = path.join(appDir, dir.from);
    const to   = path.join(appDir, dir.to);

    if (!existsSync(from)) {
        console.log(`ℹ ${dir.from} не найдена, пропускаю`);
        return;
    }
    if (existsSync(to)) {
        throw new Error(`⚠ ${dir.to} уже существует, не могу переименовать ${dir.from}`);
    }

    renameSync(from, to);
    moved.push(dir);
    console.log(`→ ${dir.from} → ${dir.to} (скрыта от сборки)`);
}

function restoreAll() {
    while (moved.length) {
        const dir = moved.pop();
        const from = path.join(appDir, dir.from);
        const to   = path.join(appDir, dir.to);

        if (existsSync(from)) {
            console.warn(`⚠ ${dir.from} уже существует, не восстанавливаю ${dir.to} автоматически`);
            continue;
        }
        if (!existsSync(to)) {
            console.warn(`⚠ ${dir.to} не найдена, пропускаю восстановление`);
            continue;
        }

        renameSync(to, from);
        console.log(`↩ ${dir.to} → ${dir.from} восстановлена`);
    }
}

try {
    for (const dir of dirsToHide) hide(dir);

    execSync("next build", { stdio: "inherit" });
} catch (error) {
    console.error("✖ Сборка завершилась с ошибкой");
    process.exitCode = 1;
} finally {
    restoreAll();
}
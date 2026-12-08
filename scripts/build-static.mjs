import { existsSync, renameSync } from "node:fs";
import { execSync } from "node:child_process";
import path from "node:path";

const root = process.cwd();
const apiDir = path.join(root, "src", "app", "api");
const hiddenApiDir = path.join(root, "src", "app", "_api");

let renamed = false;

function restore() {
    if (!renamed) return;
    if (existsSync(apiDir)) {
        console.warn("⚠ src/app/api уже существует, не восстанавливаю автоматически.");
        return;
    }
    renameSync(hiddenApiDir, apiDir);
    renamed = false;
    console.log("↩ src/app/_api → src/app/api восстановлена");
}

try {
    if (existsSync(apiDir)) {
        renameSync(apiDir, hiddenApiDir);
        renamed = true;
        console.log("→ src/app/api → src/app/_api (скрыта от сборки)");
    } else {
        console.log("ℹ src/app/api не найдена, пропускаю переименование");
    }

    execSync("next build", { stdio: "inherit" });
} catch (error) {
    console.error("✖ Сборка завершилась с ошибкой");
    process.exitCode = 1;
} finally {
    restore();
}
import path from "path";

import { NextResponse } from "next/server";

import { readFile, writeFile } from "fs/promises";

const filePath = path.join(process.cwd(), "data", "articles.json");

// Получение статей
export async function GET() {
	try {
		const data = await readFile(filePath, "utf-8");

		return NextResponse.json(JSON.parse(data));
	} catch (error) {
		console.error("Ошибка загрузки статей:", error);

		return NextResponse.json({ error: "Не удалось загрузить статьи" }, { status: 500 });
	}
}

// Сохранение статей
export async function POST(request: Request) {
	try {
		const data = await request.json();

		await writeFile(filePath, JSON.stringify(data, null, 4), "utf-8");

		return NextResponse.json({ success: true });
	} catch (error) {
		console.error("Ошибка сохранения статей:", error);

		return NextResponse.json({ error: "Не удалось сохранить статьи" }, { status: 500 });
	}
}

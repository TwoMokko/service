import path from "path";

import { NextResponse } from "next/server";

import type { Promo } from "@/src/shared/data/promo/types";

import { readFile, writeFile } from "fs/promises";

const PROMOS_FILE_PATH = path.join(process.cwd(), "data/promos.json");

export async function GET() {
	try {
		const file = await readFile(PROMOS_FILE_PATH, "utf-8");
		const data: Promo[] = JSON.parse(file);

		return NextResponse.json(data);
	} catch (error) {
		console.error("Ошибка чтения акций:", error);

		return NextResponse.json({ error: "Не удалось загрузить акции" }, { status: 500 });
	}
}

export async function POST(request: Request) {
	try {
		const data: Promo[] = await request.json();

		await writeFile(PROMOS_FILE_PATH, JSON.stringify(data, null, 2), "utf-8");

		return NextResponse.json({ success: true });
	} catch (error) {
		console.error("Ошибка сохранения акций:", error);

		return NextResponse.json({ error: "Не удалось сохранить акции" }, { status: 500 });
	}
}

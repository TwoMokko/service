import path from "path";

import { NextResponse } from "next/server";

import fs from "fs/promises";

const DATA_PATH = path.join(process.cwd(), "data/services.json");
const PROMOS_PATH = path.join(process.cwd(), "data/promos.json");

interface ServicesData {
	services: Record<string, unknown>;
	categories: Record<string, unknown>;
}

interface PromoData {
	categorySlugs: string[];
	tags: string[];
	[key: string]: unknown;
}

function isValidData(data: unknown): data is ServicesData {
	if (!data || typeof data !== "object") return false;

	const value = data as Record<string, unknown>;

	return (
		!!value.services &&
		typeof value.services === "object" &&
		!Array.isArray(value.services) &&
		!!value.categories &&
		typeof value.categories === "object" &&
		!Array.isArray(value.categories)
	);
}

function syncPromos(
	promos: PromoData[],
	oldCategories: Record<string, unknown>,
	newCategories: Record<string, unknown>,
): PromoData[] {
	const newCategoriesById = new Map(
		Object.entries(newCategories).map(([slug, category]) => {
			const value = category as Record<string, unknown>;

			return [String(value.id), { slug, title: value.title }];
		}),
	);

	return promos.map((promo) => {
		const categories = promo.categorySlugs
			.map((oldSlug) => {
				const oldCategory = oldCategories[oldSlug] as Record<string, unknown> | undefined;

				if (!oldCategory || oldCategory.id === undefined) return null;

				return newCategoriesById.get(String(oldCategory.id)) ?? null;
			})
			.filter(
				(category): category is { slug: string; title: unknown } =>
					category !== null && typeof category.title === "string",
			);

		return {
			...promo,
			categorySlugs: categories.map((category) => category.slug),
			tags: categories.map((category) => category.title as string),
		};
	});
}

export async function GET() {
	try {
		const file = await fs.readFile(DATA_PATH, "utf-8");
		const data: unknown = JSON.parse(file);

		if (!isValidData(data)) {
			return NextResponse.json({ error: "Некорректная структура данных" }, { status: 500 });
		}

		return NextResponse.json(data);
	} catch (error) {
		console.error("Ошибка чтения services.json:", error);

		return NextResponse.json({ error: "Не удалось прочитать данные" }, { status: 500 });
	}
}

export async function POST(request: Request) {
	try {
		const data: unknown = await request.json();

		if (!isValidData(data)) {
			return NextResponse.json({ error: "Некорректная структура данных" }, { status: 400 });
		}

		await fs.mkdir(path.dirname(DATA_PATH), { recursive: true });

		// Синхронизация акций
		try {
			const oldFile = await fs.readFile(DATA_PATH, "utf-8");
			const oldData: ServicesData = JSON.parse(oldFile);

			const promosFile = await fs.readFile(PROMOS_PATH, "utf-8");
			const promos: PromoData[] = JSON.parse(promosFile);

			const updatedPromos = syncPromos(promos, oldData.categories, data.categories);

			await fs.writeFile(PROMOS_PATH, JSON.stringify(updatedPromos, null, 2), "utf-8");
		} catch (error) {
			console.error("Не удалось синхронизировать акции:", error);
		}

		// Сохраняем услуги
		await fs.writeFile(DATA_PATH, JSON.stringify(data, null, 2), "utf-8");

		return NextResponse.json({ success: true });
	} catch (error) {
		console.error("Ошибка сохранения services.json:", error);

		return NextResponse.json({ error: "Ошибка сохранения" }, { status: 500 });
	}
}

import { useMemo, useState } from "react";

import { getAllArticles } from "@/src/shared/data/articles";
import { brands } from "@/src/shared/data/brands";
import { getAllCategoriesWithServices } from "@/src/shared/data/services";
import { matchesSearch } from "@/src/shared/lib/helpers/search";
import type { SearchResult } from "@/src/shared/types/types";

// Получаем данные один раз при загрузке модуля
const categories = getAllCategoriesWithServices();
const articles = getAllArticles();

export function useSearchService() {
	const [searchQuery, setSearchQuery] = useState("");

	const results = useMemo<SearchResult[]>(() => {
		const query = searchQuery.trim().toLocaleLowerCase("ru");

		if (!query) return [];

		const articleResults: SearchResult[] = articles
			.filter((article) => matchesSearch(article.title, query))
			.map((article) => ({
				title: article.title,
				href: `/articles/${article.slug}`,
				type: "article",
				description: "",
			}));

		const brandResults: SearchResult[] = Object.entries(brands)
			.filter(([slug, brand]) => matchesSearch(brand.title, query))
			.map(([slug, brand]) => ({
				title: brand.title,
				href: `/brands/${slug}`,
				type: "brand",
				description: brand.description,
			}));

		const serviceAndCategoryResults = categories.flatMap((category) => {
			const categoryResults: SearchResult[] = [];

			// Поиск по категории
			if (matchesSearch(category.title, query)) {
				categoryResults.push({
					title: category.title,
					href: `/services/${category.slug}`,
					type: "category",
					description: category.description,
				});
			}

			// Поиск по услугам внутри категории
			const servicesResults: SearchResult[] = category.items
				.filter((service) => matchesSearch(service.title, query))
				.map((service) => ({
					title: service.title,
					href: `/services/${category.slug}/${service.slug}`,
					type: "service" as const,
					description: service.shortDescription || service.description,
				}));

			return [...categoryResults, ...servicesResults];
		});

		return [...serviceAndCategoryResults, ...brandResults, ...articleResults];
	}, [searchQuery]);

	const handleSearch = (query: string) => {
		setSearchQuery(query);
	};

	const clearSearch = () => {
		setSearchQuery("");
	};

	return {
		searchQuery,
		results,
		handleSearch,
		clearSearch,
	};
}

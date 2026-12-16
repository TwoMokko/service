"use client";

import { useEffect, useRef, useState } from "react";

import type { Category, Service } from "@/src/shared/data/services/types";

import {
	AdminData,
	addCategory,
	addService,
	deleteCategory,
	deleteService,
	renameCategory,
	renameService,
	updateCategory,
	updateService,
} from "../../_lib/services";

import CategoryEditor from "./CategoryEditor";

import styles from "../../admin.module.scss";

interface ServicesEditorProps {
	onUnsavedChanges: (hasChanges: boolean) => void;
}
export default function ServicesEditor({ onUnsavedChanges }: ServicesEditorProps) {
	const [data, setData] = useState<AdminData | null>(null);
	const initialData = useRef<AdminData | null>(null);
	const [loading, setLoading] = useState(true);
	const [saving, setSaving] = useState(false);
	const [message, setMessage] = useState("");
	const [slugDrafts, setSlugDrafts] = useState<Record<string, string>>({});
	const [expandedCategories, setExpandedCategories] = useState<Record<string, boolean>>({});

	const hasUnsavedChanges =
		data !== null &&
		initialData.current !== null &&
		JSON.stringify(data) !== JSON.stringify(initialData.current);

	useEffect(() => {
		async function loadData() {
			try {
				const response = await fetch("/api/admin/data");

				if (!response.ok) {
					throw new Error("Не удалось загрузить данные");
				}

				const result: AdminData = await response.json();

				setData(result);
				initialData.current = result;

				setExpandedCategories(
					Object.fromEntries(Object.keys(result.categories).map((slug) => [slug, false])),
				);
			} catch {
				setMessage("Ошибка загрузки данных");
			} finally {
				setLoading(false);
			}
		}

		loadData();
	}, []);

	useEffect(() => {
		onUnsavedChanges(hasUnsavedChanges);
	}, [hasUnsavedChanges, onUnsavedChanges]);

	const handleSave = async () => {
		if (!data) return;

		setSaving(true);
		setMessage("");

		try {
			// Применяем новые slug к данным перед сохранением
			let updatedData = data;

			// Сначала переименовываем категории
			for (const oldSlug of Object.keys(updatedData.categories)) {
				const newSlug = slugDrafts[`category:${oldSlug}`];

				if (newSlug !== undefined && newSlug.trim() !== oldSlug) {
					updatedData = renameCategory(updatedData, oldSlug, newSlug);
				}
			}

			// Затем переименовываем услуги
			for (const oldSlug of Object.keys(updatedData.services)) {
				const newSlug = slugDrafts[`service:${oldSlug}`];

				if (newSlug !== undefined && newSlug.trim() !== oldSlug) {
					updatedData = renameService(updatedData, oldSlug, newSlug);
				}
			}

			const response = await fetch("/api/admin/data", {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
				},
				body: JSON.stringify(updatedData),
			});

			if (!response.ok) {
				throw new Error("Ошибка сохранения");
			}

			const result = await response.json();

			if (!result.success) {
				throw new Error("Не удалось сохранить данные");
			}

			// Обновляем состояние после успешного сохранения
			setData(updatedData);
			initialData.current = updatedData;
			setSlugDrafts({});
			setMessage("Сохранено!");
		} catch (error) {
			setMessage(error instanceof Error ? error.message : "Ошибка сохранения данных");
		} finally {
			setSaving(false);
		}
	};

	const handleUpdateCategory = (slug: string, changes: Partial<Category>) => {
		setData((prev) => (prev ? updateCategory(prev, slug, changes) : prev));
	};

	const handleUpdateService = (slug: string, changes: Partial<Service>) => {
		setData((prev) => (prev ? updateService(prev, slug, changes) : prev));
	};

	const handleAddCategory = () => {
		setData((prev) => {
			if (!prev) return prev;

			const next = addCategory(prev);
			const newSlug = Object.keys(next.categories).find((slug) => !prev.categories[slug]);

			if (newSlug) {
				setExpandedCategories((current) => ({
					...current,
					[newSlug]: true,
				}));
			}

			return next;
		});
	};

	const handleAddService = (categorySlug: string) => {
		setData((prev) => (prev ? addService(prev, categorySlug) : prev));
	};

	const handleDeleteService = async (slug: string) => {
		if (!data) return;
		if (!confirm("Удалить услугу?")) return;

		const updatedData = deleteService(data, slug);

		try {
			const response = await fetch("/api/admin/data", {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
				},
				body: JSON.stringify(updatedData),
			});

			if (!response.ok) {
				throw new Error("Не удалось удалить услугу");
			}

			const result = await response.json();

			if (!result.success) {
				throw new Error("Не удалось удалить услугу");
			}

			setData(updatedData);
			initialData.current = updatedData;
			setMessage("Услуга удалена");
		} catch (error) {
			console.error(error);
			setMessage("Ошибка удаления услуги");
		}
	};

	const handleDeleteCategory = async (slug: string) => {
		if (!data) return;
		if (!confirm("Удалить категорию и все её услуги?")) return;

		const updatedData = deleteCategory(data, slug);

		try {
			const response = await fetch("/api/admin/data", {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
				},
				body: JSON.stringify(updatedData),
			});

			if (!response.ok) {
				throw new Error("Не удалось удалить категорию");
			}

			const result = await response.json();

			if (!result.success) {
				throw new Error("Не удалось удалить категорию");
			}

			setData(updatedData);
			initialData.current = updatedData;

			setExpandedCategories((prev) => {
				const updated = { ...prev };
				delete updated[slug];
				return updated;
			});

			setMessage("Категория удалена");
		} catch (error) {
			console.error(error);
			setMessage("Ошибка удаления категории");
		}
	};

	const handleToggleCategory = (slug: string) => {
		setExpandedCategories((prev) => ({
			...prev,
			[slug]: !prev[slug],
		}));
	};

	if (loading) {
		return <div className={styles.loading}>Загрузка...</div>;
	}

	if (!data) {
		return <div className={styles.errorText}>{message || "Ошибка загрузки"}</div>;
	}

	const categoryEntries = Object.entries(data.categories);

	return (
		<>
			<div className={styles.sectionHeader}>
				<h2>Категории и услуги ({categoryEntries.length})</h2>

				<button onClick={handleAddCategory} className={`${styles.btn} ${styles.btnAdd}`}>
					+ Добавить категорию
				</button>
				<button
					onClick={handleSave}
					disabled={saving}
					className={`${styles.btn} ${styles.btnSave}`}
				>
					{saving ? "Сохранение..." : "Сохранить всё с услугами"}
				</button>
			</div>

			{message && (
				<div
					className={`${styles.message} ${
						message === "Сохранено!" ? styles.messageSuccess : styles.messageError
					}`}
				>
					{message}
				</div>
			)}

			<section className={styles.section}>
				{categoryEntries.map(([categorySlug, category]) => {
					const categoryServices = category.serviceSlugs
						.map((slug) => data.services[slug])
						.filter((service): service is Service => Boolean(service));

					return (
						<CategoryEditor
							key={categorySlug}
							category={category}
							categorySlug={categorySlug}
							categoryServices={categoryServices}
							allCategorySlugs={Object.keys(data.categories)}
							allServiceSlugs={Object.keys(data.services)}
							isExpanded={Boolean(expandedCategories[categorySlug])}
							onToggle={handleToggleCategory}
							onUpdateCategory={handleUpdateCategory}
							onUpdateService={handleUpdateService}
							onAddService={handleAddService}
							onDeleteCategory={handleDeleteCategory}
							onDeleteService={handleDeleteService}
							slugDrafts={slugDrafts}
							onSlugDraftChange={(key, value) =>
								setSlugDrafts((prev) => ({
									...prev,
									[key]: value,
								}))
							}
						/>
					);
				})}
			</section>

			<div className={styles.footer}>
				Всего: {Object.keys(data.services).length} услуг,{" "}
				{Object.keys(data.categories).length} категорий
			</div>
		</>
	);
}

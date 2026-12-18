"use client";

import { useEffect, useMemo, useRef, useState } from "react";

import { Article } from "@/src/shared/data/articles/types";
import { getAllCategories } from "@/src/shared/data/services";

import ArticleEditor from "./ArticleEditor";

import styles from "../../admin.module.scss";

type ArticlesData = Record<string, Article>;
interface ArticlesEditorProps {
	onUnsavedChanges: (hasChanges: boolean) => void;
}
export default function ArticlesEditor({ onUnsavedChanges }: ArticlesEditorProps) {
	const [articles, setArticles] = useState<ArticlesData>({});
	const initialData = useRef<ArticlesData | null>(null);
	const [selectedSlug, setSelectedSlug] = useState<string | null>(null);
	const [search, setSearch] = useState("");

	const [loading, setLoading] = useState(true);
	const [saving, setSaving] = useState(false);
	const [message, setMessage] = useState("");

	const hasUnsavedChanges =
		initialData.current !== null &&
		JSON.stringify(articles) !== JSON.stringify(initialData.current);

	useEffect(() => {
		onUnsavedChanges(hasUnsavedChanges);
	}, [hasUnsavedChanges, onUnsavedChanges]);

	useEffect(() => {
		const loadArticles = async () => {
			try {
				const response = await fetch("/api/admin/articles");

				if (!response.ok) {
					throw new Error("Ошибка загрузки статей");
				}

				const data: ArticlesData = await response.json();

				setArticles(data);
				initialData.current = data;
				setSelectedSlug(Object.keys(data)[0] ?? null);
			} catch (error) {
				console.error(error);
				setMessage("Не удалось загрузить статьи");
			} finally {
				setLoading(false);
			}
		};

		loadArticles();
	}, []);

	const filteredArticles = useMemo(() => {
		const query = search.trim().toLowerCase();

		return Object.entries(articles).filter(([slug, article]) => {
			return (
				article.title.toLowerCase().includes(query) || slug.toLowerCase().includes(query)
			);
		});
	}, [articles, search]);

	const selectedArticle = selectedSlug ? articles[selectedSlug] : null;

	const handleUpdateArticle = (updatedArticle: Article) => {
		if (!selectedSlug) return;

		const newSlug = updatedArticle.slug.trim();

		if (!newSlug) {
			setMessage("Slug не может быть пустым");
			return;
		}

		if (newSlug !== selectedSlug && articles[newSlug]) {
			setMessage("Статья с таким slug уже существует");
			return;
		}

		setArticles((prev) => {
			const updated = { ...prev };

			delete updated[selectedSlug];

			updated[newSlug] = {
				...updatedArticle,
				slug: newSlug,
			};

			return updated;
		});

		setSelectedSlug(newSlug);
		setMessage("");
	};

	const handleSave = async () => {
		setSaving(true);
		setMessage("");

		try {
			const response = await fetch("/api/admin/articles", {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
				},
				body: JSON.stringify(articles),
			});

			if (!response.ok) {
				throw new Error("Ошибка сохранения статей");
			}

			initialData.current = articles;
			setMessage("Сохранено!");
		} catch (error) {
			console.error(error);
			setMessage("Не удалось сохранить статьи");
		} finally {
			setSaving(false);
		}
	};

	const handleAddArticle = () => {
		const categories = getAllCategories();

		if (!categories.length) {
			setMessage("Сначала добавь категорию услуг");
			return;
		}

		const title = "Новая статья";
		const slug = `new-article-${Object.keys(articles).length + 1}`;

		const newArticle: Article = {
			slug,
			title,
			serviceSlug: categories[0].slug,
			date: new Date().toISOString().slice(0, 10),
			img: "",
			content: [],
			meta: {
				title: "",
				description: "",
			},
		};

		setArticles((prev) => ({
			...prev,
			[slug]: newArticle,
		}));

		setSelectedSlug(slug);
		setMessage("");
	};

	const handleDeleteArticle = async () => {
		if (!selectedSlug) return;

		const confirmed = confirm("Удалить эту статью?");

		if (!confirmed) return;

		const updatedArticles = { ...articles };
		delete updatedArticles[selectedSlug];

		try {
			const response = await fetch("/api/admin/articles", {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
				},
				body: JSON.stringify(updatedArticles),
			});

			if (!response.ok) {
				throw new Error("Ошибка удаления статьи");
			}

			setArticles(updatedArticles);
			initialData.current = updatedArticles;
			setSelectedSlug(null);
			setMessage("Статья удалена");
		} catch (error) {
			console.error(error);
			setMessage("Не удалось удалить статью");
		}
	};

	if (loading) return <p>Загрузка статей...</p>;

	return (
		<section>
			<div className={styles.sectionHeader}>
				<h2>Статья ({Object.keys(articles).length})</h2>
				<button
					type="button"
					onClick={handleAddArticle}
					className={`${styles.btn} ${styles.btnAdd}`}
				>
					+ Добавить статью
				</button>

				<button
					type="button"
					className={`${styles.btn} ${styles.btnSave}`}
					onClick={handleSave}
					disabled={saving}
				>
					{saving ? "Сохранение..." : "Сохранить всё со статьями"}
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

			<div className={styles.editorLayout}>
				<aside className={styles.aside}>
					<input
						className={styles.input}
						type="search"
						value={search}
						onChange={(event) => setSearch(event.target.value)}
						placeholder="Поиск статей..."
					/>

					<div className={styles.brandsList}>
						{filteredArticles.map(([slug, article]) => (
							<button
								key={slug}
								type="button"
								onClick={() => setSelectedSlug(slug)}
								className={`${styles.brand} ${selectedSlug === slug ? styles.brandActive : ""}`}
							>
								{article.title}
							</button>
						))}
					</div>
				</aside>

				<div>
					{selectedArticle ? (
						<ArticleEditor
							article={selectedArticle}
							onChange={handleUpdateArticle}
							onDelete={handleDeleteArticle}
						/>
					) : (
						<p>Выбери статью из списка</p>
					)}
				</div>
			</div>
		</section>
	);
}

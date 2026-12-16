"use client";

import { Article } from "@/src/shared/data/articles/types";
import { getAllCategories } from "@/src/shared/data/services";
import { ServiceSlug } from "@/src/shared/data/services/types";

import ContentBlocksEditor from "./ContentBlocksEditor";

import styles from "../../admin.module.scss";

interface ArticleEditorProps {
	article: Article;
	onChange: (article: Article) => void;
	onDelete: () => void;
}

export default function ArticleEditor({ article, onChange, onDelete }: ArticleEditorProps) {
	const handleChange = (field: keyof Article, value: string) => {
		onChange({
			...article,
			[field]: value,
		});
	};

	const categories = getAllCategories();

	return (
		<div>
			<div className={styles.serviceCard}>
				<div className={styles.serviceHeader}>
					<h3 className={styles.serviceTitle}>Основная информация</h3>
					<button
						type="button"
						onClick={onDelete}
						className={`${styles.btn} ${styles.btnDelete}`}
					>
						Удалить статью
					</button>
				</div>

				<div className={styles.serviceFields}>
					<label className={styles.label}>
						Название статьи
						<input
							className={styles.input}
							value={article.title}
							onChange={(event) => handleChange("title", event.target.value)}
						/>
					</label>

					<label className={styles.label}>
						Slug
						<input
							className={styles.input}
							value={article.slug}
							onChange={(event) => onChange({ ...article, slug: event.target.value })}
						/>
					</label>

					<label className={styles.label}>
						Категория услуги
						<select
							className={styles.inputSelect}
							value={article.serviceSlug}
							onChange={(event) =>
								onChange({
									...article,
									serviceSlug: event.target.value as ServiceSlug,
								})
							}
						>
							{categories.map((category) => (
								<option key={category.slug} value={category.slug}>
									{category.title}
								</option>
							))}
						</select>
					</label>

					<label className={styles.label}>
						Дата
						<input
							className={styles.inputNumber}
							type="date"
							value={article.date}
							onChange={(event) => handleChange("date", event.target.value)}
						/>
					</label>

					<label className={styles.label}>
						Изображение <br />
						(название + расширение 4.png)
						<input
							className={styles.input}
							value={article.img}
							onChange={(event) => handleChange("img", event.target.value)}
						/>
					</label>
				</div>

				<div>
					<h3 className={styles.serviceTitle}>SEO</h3>

					<label className={styles.label}>
						Title
						<input
							className={styles.input}
							value={article.meta.title}
							onChange={(event) =>
								onChange({
									...article,
									meta: {
										...article.meta,
										title: event.target.value,
									},
								})
							}
						/>
					</label>

					<label className={styles.label}>
						Description
						<textarea
							className={styles.textarea}
							value={article.meta.description}
							onChange={(event) =>
								onChange({
									...article,
									meta: {
										...article.meta,
										description: event.target.value,
									},
								})
							}
						/>
					</label>
				</div>
			</div>

			<ContentBlocksEditor
				title="Содержание статьи"
				blocks={article.content}
				onChange={(content) => onChange({ ...article, content })}
			/>
		</div>
	);
}

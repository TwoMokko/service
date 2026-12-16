import type { Category, Service } from "@/src/shared/data/services/types";

import ServiceEditor from "./ServiceEditor";

import styles from "../../admin.module.scss";

interface CategoryEditorProps {
	category: Category;
	categorySlug: string;
	categoryServices: Service[];
	allCategorySlugs: string[];
	allServiceSlugs: string[];
	isExpanded: boolean;

	onToggle: (slug: string) => void;
	onUpdateCategory: (slug: string, changes: Partial<Category>) => void;
	onUpdateService: (slug: string, changes: Partial<Service>) => void;

	onAddService: (categorySlug: string) => void;
	onDeleteCategory: (slug: string) => void;
	onDeleteService: (slug: string) => void;

	slugDrafts: Record<string, string>;
	onSlugDraftChange: (key: string, value: string) => void;
}

export default function CategoryEditor({
	category,
	categorySlug,
	categoryServices,
	allCategorySlugs,
	allServiceSlugs,
	isExpanded,
	onToggle,
	onUpdateCategory,
	onUpdateService,
	onAddService,
	onDeleteCategory,
	onDeleteService,
	slugDrafts,
	onSlugDraftChange,
}: CategoryEditorProps) {
	const categoryDraftKey = `category:${categorySlug}`;

	const categorySlugDraft = slugDrafts[categoryDraftKey] ?? categorySlug;
	const normalizedCategorySlug = categorySlugDraft.trim();

	const categorySlugError = !normalizedCategorySlug
		? "Slug не может быть пустым"
		: normalizedCategorySlug !== categorySlug &&
			  allCategorySlugs.includes(normalizedCategorySlug)
			? "Такая категория уже существует"
			: "";

	return (
		<div className={styles.categoryCard}>
			<div className={styles.categoryHeader} onClick={() => onToggle(categorySlug)}>
				<div className={styles.categoryInfo}>
					<span>{category.order}</span>
					<h3 className={styles.categoryTitle}>{category.title || "Без названия"}</h3>

					<span className={styles.categoryBadge}>{categoryServices.length} услуг</span>

					<span>{categorySlug}</span>
				</div>

				<div className={styles.categoryActions}>
					<button
						type="button"
						className={styles.btnCollapse}
						onClick={(event) => {
							event.stopPropagation();
							onToggle(categorySlug);
						}}
					>
						{isExpanded ? "Свернуть" : "Развернуть"}
					</button>

					<button
						type="button"
						className={styles.btnDelete}
						onClick={(event) => {
							event.stopPropagation();
							onDeleteCategory(categorySlug);
						}}
					>
						Удалить категорию
					</button>
				</div>
			</div>

			{isExpanded && (
				<div className={styles.categoryContent}>
					<div className={styles.categoryFields}>
						<input
							value={category.title}
							onChange={(event) =>
								onUpdateCategory(categorySlug, {
									title: event.target.value,
								})
							}
							className={styles.input}
							placeholder="Название категории"
						/>
						<label className={styles.label}>
							Порядок отображения
							<input
								type="number"
								min={0}
								value={category.order}
								onChange={(event) =>
									onUpdateCategory(categorySlug, {
										order: Number(event.target.value),
									})
								}
								className={styles.input}
							/>
						</label>

						<div className={styles.slugWrap}>
							<label className={styles.label}>Slug категории</label>

							<input
								className={`${styles.input} ${categorySlugError ? styles.inputError : ""}`}
								value={categorySlugDraft}
								onChange={(event) =>
									onSlugDraftChange(categoryDraftKey, event.target.value)
								}
							/>
						</div>
						{categorySlugError && (
							<span className={styles.errorText}>{categorySlugError}</span>
						)}

						<textarea
							value={category.description}
							onChange={(event) =>
								onUpdateCategory(categorySlug, {
									description: event.target.value,
								})
							}
							rows={3}
							className={`${styles.textarea} ${styles.categoryDescription}`}
							placeholder="Описание категории"
						/>

						<div className={styles.categoryMeta}>
							<input
								value={category.meta.title}
								onChange={(event) =>
									onUpdateCategory(categorySlug, {
										meta: {
											...category.meta,
											title: event.target.value,
										},
									})
								}
								className={styles.input}
								placeholder="SEO заголовок"
							/>

							<input
								value={category.meta.description}
								onChange={(event) =>
									onUpdateCategory(categorySlug, {
										meta: {
											...category.meta,
											description: event.target.value,
										},
									})
								}
								className={styles.input}
								placeholder="SEO описание"
							/>
						</div>
					</div>

					<div className={styles.servicesHeader}>
						<h4 className={styles.subheading}>Услуги категории</h4>
					</div>

					{categoryServices.map((service) => {
						const serviceDraftKey = `service:${service.slug}`;

						return (
							<ServiceEditor
								key={service.slug}
								service={service}
								onUpdate={onUpdateService}
								onDelete={onDeleteService}
								slugDraft={slugDrafts[serviceDraftKey] ?? service.slug}
								onSlugDraftChange={(value) =>
									onSlugDraftChange(serviceDraftKey, value)
								}
								allServiceSlugs={allServiceSlugs}
							/>
						);
					})}

					<button
						type="button"
						className={`${styles.btn} ${styles.btnAdd}`}
						onClick={() => onAddService(categorySlug)}
					>
						+ Добавить услугу
					</button>
				</div>
			)}
		</div>
	);
}

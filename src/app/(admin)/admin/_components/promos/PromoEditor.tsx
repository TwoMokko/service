import type { Promo } from "@/src/shared/data/promo/types";

import type { AdminData } from "../../_lib/services";

import styles from "../../admin.module.scss";

interface PromoEditorProps {
	promo: Promo;
	categories: AdminData["categories"];
	onChange: (promo: Promo) => void;
	onDelete: () => void;
}

export default function PromoEditor({ promo, categories, onChange, onDelete }: PromoEditorProps) {
	const handleTitleChange = (index: number, text: string) => {
		const title = promo.title.map((part, i) => (i === index ? { ...part, text } : part));

		onChange({ ...promo, title });
	};

	const handleAccentChange = (index: number, accent: boolean) => {
		const title = promo.title.map((part, i) => (i === index ? { ...part, accent } : part));

		onChange({ ...promo, title });
	};

	const handleAddTitlePart = () => {
		onChange({
			...promo,
			title: [...promo.title, { text: "" }],
		});
	};

	const handleDeleteTitlePart = (index: number) => {
		onChange({
			...promo,
			title: promo.title.filter((_, i) => i !== index),
		});
	};

	const handleCategoryChange = (slug: string, checked: boolean) => {
		const categorySlugs = checked
			? [...promo.categorySlugs, slug]
			: promo.categorySlugs.filter((item) => item !== slug);

		const tags = categorySlugs
			.map((categorySlug) => categories[categorySlug]?.title)
			.filter((title): title is string => Boolean(title));

		onChange({ ...promo, categorySlugs, tags });
	};

	return (
		<div className={styles.serviceCard}>
			<div className={styles.serviceHeader}>
				<h3 className={styles.serviceTitle}>Акция</h3>
				<button type="button" className={styles.btnDelete} onClick={onDelete}>
					✕
				</button>
			</div>

			<div className={styles.innerServices}>
				<div className={styles.label}>Заголовок:*</div>

				{promo.title.map((part, index) => (
					<div key={index} className={styles.innerItem}>
						<input
							value={part.text}
							onChange={(event) => handleTitleChange(index, event.target.value)}
							className={styles.input}
							placeholder="Фрагмент заголовка"
						/>

						<label className={styles.checkboxLabel}>
							<input
								type="checkbox"
								checked={Boolean(part.accent)}
								onChange={(event) =>
									handleAccentChange(index, event.target.checked)
								}
							/>
							выделенный текст
						</label>

						<button
							type="button"
							className={styles.btnRemoveItem}
							onClick={() => handleDeleteTitlePart(index)}
						>
							✕
						</button>
					</div>
				))}

				<button type="button" className={styles.btnAddItem} onClick={handleAddTitlePart}>
					+ Добавить фрагмент
				</button>
			</div>

			<label className={styles.label}>
				Подзаголовок
				<input
					value={promo.subtitle}
					onChange={(event) => onChange({ ...promo, subtitle: event.target.value })}
					className={styles.input}
					placeholder="Подзаголовок"
				/>
			</label>

			<div className={styles.rowGap}>
				<label className={styles.label}>
					Дата окончания*
					<input
						value={promo.dateEnd}
						onChange={(event) => onChange({ ...promo, dateEnd: event.target.value })}
						className={styles.input}
						placeholder="05.02.26"
					/>
				</label>

				<label className={styles.label}>
					Изображение*
					<input
						value={promo.img}
						onChange={(event) => onChange({ ...promo, img: event.target.value })}
						className={styles.input}
						placeholder="1.png"
					/>
				</label>
			</div>

			<div className={styles.rowGap}>
				<label className={styles.label}>
					Новая цена
					<input
						type="number"
						value={promo.price ?? ""}
						onChange={(event) =>
							onChange({
								...promo,
								price:
									event.target.value === ""
										? undefined
										: Number(event.target.value),
							})
						}
						className={`${styles.input} ${styles.inputNumber}`}
					/>
				</label>

				<label className={styles.label}>
					Старая цена
					<input
						type="number"
						value={promo.oldPrice ?? ""}
						onChange={(event) =>
							onChange({
								...promo,
								oldPrice:
									event.target.value === ""
										? undefined
										: Number(event.target.value),
							})
						}
						className={`${styles.input} ${styles.inputNumber}`}
					/>
				</label>
			</div>

			<div className={styles.innerServices}>
				<div className={styles.label}>Связанные услуги (категории):</div>

				{Object.entries(categories).map(([slug, category]) => (
					<label key={slug} className={styles.checkboxLabel}>
						<input
							type="checkbox"
							checked={promo.categorySlugs.includes(slug)}
							onChange={(event) => handleCategoryChange(slug, event.target.checked)}
						/>
						{category.title}
					</label>
				))}
			</div>
			<div className={styles.innerServices}>
				<div className={styles.label}>Теги акции (зависят от выбранных категорий):</div>
				<div className={styles.rowGap}>
					{promo.tags.map((tag) => (
						<span key={tag} className={styles.badge}>
							{tag}
						</span>
					))}
				</div>
			</div>
		</div>
	);
}

"use client";

import type { Brand } from "@/src/shared/data/brands/types";

import BrandInfoEditor from "./BrandInfoEditor";
import BrandPricesEditor from "./BrandPricesEditor";

import styles from "../../admin.module.scss";

interface BrandEditorProps {
	brand: Brand;
	onUpdateBrand: (field: keyof Brand, value: Brand[keyof Brand]) => void;
	onUpdateMeta: (field: "title" | "description", value: string) => void;
	onUpdateSlug: (value: string) => void;
	onDelete: () => void;

	onUpdateInfoBlockTitle: (value: string) => void;
	onUpdateInfoTitle: (index: number, value: string) => void;
	onUpdateInfoParagraph: (sectionIndex: number, paragraphIndex: number, value: string) => void;
	onAddInfoParagraph: (sectionIndex: number) => void;
	onDeleteInfoParagraph: (sectionIndex: number, paragraphIndex: number) => void;
	onAddInfoSection: () => void;
	onDeleteInfoSection: (sectionIndex: number) => void;

	onUpdatePriceTitle: (priceIndex: number, value: string) => void;
	onUpdatePriceItem: (
		priceIndex: number,
		itemIndex: number,
		field: "title" | "subtitle" | "price",
		value: string | number,
	) => void;
	onAddPriceItem: (priceIndex: number) => void;
	onDeletePriceItem: (priceIndex: number, itemIndex: number) => void;
	onAddPrice: () => void;
	onDeletePrice: (priceIndex: number) => void;
}

export default function BrandEditor({
	brand,
	onUpdateBrand,
	onUpdateMeta,
	onUpdateSlug,
	onDelete,
	onUpdateInfoBlockTitle,
	onUpdateInfoTitle,
	onUpdateInfoParagraph,
	onAddInfoParagraph,
	onDeleteInfoParagraph,
	onAddInfoSection,
	onDeleteInfoSection,
	onUpdatePriceTitle,
	onUpdatePriceItem,
	onAddPriceItem,
	onDeletePriceItem,
	onAddPrice,
	onDeletePrice,
}: BrandEditorProps) {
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
						Удалить бренд
					</button>
				</div>

				<div className={styles.serviceFields}>
					<label className={styles.label}>
						Название
						<input
							className={styles.input}
							value={brand.title}
							onChange={(event) => onUpdateBrand("title", event.target.value)}
						/>
					</label>

					<label className={styles.label}>
						ID / slug
						<input
							className={styles.input}
							value={brand.id}
							onChange={(event) => onUpdateSlug(event.target.value)}
							placeholder="brand-name"
						/>
					</label>

					{/*<label className={styles.label}>*/}
					{/*	Ссылка*/}
					{/*	<input*/}
					{/*		className={styles.input}*/}
					{/*		value={brand.href}*/}
					{/*		onChange={(event) => onUpdateBrand("href", event.target.value)}*/}
					{/*	/>*/}
					{/*</label>*/}

					<label className={styles.label}>
						Краткое описание
						<textarea
							className={styles.textarea}
							value={brand.description}
							onChange={(event) => onUpdateBrand("description", event.target.value)}
						/>
					</label>
				</div>

				<div>
					<h3 className={styles.serviceTitle}>Салоны</h3>
					<h4 className={styles.subheading}>(в какую группу контаков попадет)</h4>

					{(["salon1", "salon2", "salon3"] as const).map((salon) => (
						<label key={salon}>
							<input
								type="checkbox"
								checked={brand.salons.includes(salon)}
								onChange={(event) => {
									const salons = event.target.checked
										? [...brand.salons, salon]
										: brand.salons.filter((item) => item !== salon);

									onUpdateBrand("salons", salons);
								}}
							/>
							{salon}
						</label>
					))}
				</div>
				<div>
					<h3 className={styles.serviceTitle}>SEO</h3>

					<label className={styles.label}>
						SEO-заголовок
						<input
							className={styles.input}
							value={brand.meta.title}
							onChange={(event) => onUpdateMeta("title", event.target.value)}
						/>
					</label>

					<label className={styles.label}>
						SEO-описание
						<textarea
							className={styles.textarea}
							value={brand.meta.description}
							onChange={(event) => onUpdateMeta("description", event.target.value)}
						/>
					</label>
				</div>
			</div>

			<BrandInfoEditor
				info={brand.info}
				onUpdateBlockTitle={onUpdateInfoBlockTitle}
				onUpdateTitle={onUpdateInfoTitle}
				onUpdateParagraph={onUpdateInfoParagraph}
				onAddParagraph={onAddInfoParagraph}
				onDeleteParagraph={onDeleteInfoParagraph}
				onAddSection={onAddInfoSection}
				onDeleteSection={onDeleteInfoSection}
			/>

			<BrandPricesEditor
				prices={brand.prices}
				onUpdateTitle={onUpdatePriceTitle}
				onUpdateItem={onUpdatePriceItem}
				onAddItem={onAddPriceItem}
				onDeleteItem={onDeletePriceItem}
				onAddPrice={onAddPrice}
				onDeletePrice={onDeletePrice}
			/>
		</div>
	);
}

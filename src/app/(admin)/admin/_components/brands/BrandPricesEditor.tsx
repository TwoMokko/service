"use client";

import type { BrandPrices } from "@/src/shared/data/brands/types";

import styles from "../../admin.module.scss";

interface BrandPricesEditorProps {
	prices: BrandPrices[];
	onUpdateTitle: (priceIndex: number, value: string) => void;
	onUpdateItem: (
		priceIndex: number,
		itemIndex: number,
		field: "title" | "subtitle" | "price",
		value: string | number,
	) => void;
	onAddItem: (priceIndex: number) => void;
	onDeleteItem: (priceIndex: number, itemIndex: number) => void;
	onAddPrice: () => void;
	onDeletePrice: (priceIndex: number) => void;
}

export default function BrandPricesEditor({
	prices,
	onUpdateTitle,
	onUpdateItem,
	onAddItem,
	onDeleteItem,
	onAddPrice,
	onDeletePrice,
}: BrandPricesEditorProps) {
	return (
		<section className={styles.serviceCard}>
			<h3 className={styles.serviceTitle}>Цены</h3>

			{prices.map((price, priceIndex) => (
				<div key={price.id} className={styles.infoFields}>
					<div className={styles.servicesHeader}>
						<h4>Прайс-лист {priceIndex + 1}</h4>

						<button
							className={`${styles.btn} ${styles.btnRemoveItem}`}
							type="button"
							onClick={() => onDeletePrice(priceIndex)}
						>
							Удалить прайс-лист
						</button>
					</div>

					<label className={styles.label}>
						Название прайс-листа
						<input
							className={styles.input}
							value={price.title}
							onChange={(event) => onUpdateTitle(priceIndex, event.target.value)}
						/>
					</label>

					{price.items.map((item, itemIndex) => (
						<div key={itemIndex} className={styles.paragraphFields}>
							<label className={styles.label}>
								Название услуги
								<input
									className={styles.input}
									value={item.title}
									onChange={(event) =>
										onUpdateItem(
											priceIndex,
											itemIndex,
											"title",
											event.target.value,
										)
									}
								/>
							</label>

							<label className={styles.label}>
								Подзаголовок
								<input
									className={styles.input}
									value={item.subtitle}
									onChange={(event) =>
										onUpdateItem(
											priceIndex,
											itemIndex,
											"subtitle",
											event.target.value,
										)
									}
								/>
							</label>

							<label className={styles.label}>
								Цена
								<input
									className={styles.inputNumber}
									type="number"
									value={item.price}
									onChange={(event) =>
										onUpdateItem(
											priceIndex,
											itemIndex,
											"price",
											Number(event.target.value),
										)
									}
								/>
							</label>

							<button
								className={`${styles.btn} ${styles.btnRemoveItem}`}
								type="button"
								onClick={() => onDeleteItem(priceIndex, itemIndex)}
							>
								Удалить позицию
							</button>
						</div>
					))}

					<button
						className={`${styles.btn} ${styles.btnAddItem}`}
						type="button"
						onClick={() => onAddItem(priceIndex)}
					>
						+ Добавить позицию
					</button>
				</div>
			))}

			<button type="button" onClick={onAddPrice} className={`${styles.btn} ${styles.btnAdd}`}>
				+ Добавить прайс-лист
			</button>
		</section>
	);
}

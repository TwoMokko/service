"use client";

import { ContentBlock } from "@/src/shared/data/articles/types";

import styles from "../../admin.module.scss";

interface ContentBlocksEditorProps {
	blocks: ContentBlock[];
	onChange: (blocks: ContentBlock[]) => void;
	title: string;
}

const createBlock = (type: ContentBlock["type"]): ContentBlock => {
	switch (type) {
		case "paragraph":
			return { type, text: "" };

		case "heading":
			return { type, level: 2, text: "" };

		case "list":
			return { type, items: [""] };

		case "image":
			return { type, src: "", alt: "" };

		case "price":
			return { type, price: 0 };
	}
};

export default function ContentBlocksEditor({ blocks, onChange, title }: ContentBlocksEditorProps) {
	const updateBlock = (index: number, updatedBlock: ContentBlock) => {
		onChange(blocks.map((block, i) => (i === index ? updatedBlock : block)));
	};

	const addBlock = (type: ContentBlock["type"]) => {
		onChange([...blocks, createBlock(type)]);
	};

	const removeBlock = (index: number) => {
		onChange(blocks.filter((_, i) => i !== index));
	};

	const changeBlockType = (index: number, type: ContentBlock["type"]) => {
		updateBlock(index, createBlock(type));
	};

	return (
		<div className={styles.serviceCard}>
			<h3 className={styles.serviceTitle}>{title}</h3>

			{blocks.map((block, index) => (
				<div key={index} className={styles.serviceCard}>
					<div className={styles.serviceFields}>
						<label>
							Тип блока (выбрать)
							<select
								className={styles.inputSelect}
								value={block.type}
								onChange={(event) =>
									changeBlockType(
										index,
										event.target.value as ContentBlock["type"],
									)
								}
							>
								<option value="paragraph">Текст</option>
								<option value="heading">Заголовок</option>
								<option value="list">Список</option>
								<option value="image">Изображение</option>
								<option value="price">Цена</option>
							</select>
						</label>

						<button
							type="button"
							onClick={() => removeBlock(index)}
							className={`${styles.btn} ${styles.btnDelete}`}
						>
							Удалить
						</button>
					</div>

					{block.type === "paragraph" && (
						<textarea
							className={styles.textarea}
							value={block.text}
							onChange={(event) =>
								updateBlock(index, {
									...block,
									text: event.target.value,
								})
							}
						/>
					)}

					{block.type === "heading" && (
						<>
							<label className={styles.label}>
								Уровень заголовка
								<select
									className={styles.inputSelect}
									value={block.level}
									onChange={(event) =>
										updateBlock(index, {
											...block,
											level: Number(event.target.value) as 2 | 3,
										})
									}
								>
									<option value={2}>Заголовок 2</option>
									<option value={3}>Заголовок 3</option>
								</select>
							</label>
							<label className={styles.label}>
								Заголовок
								<input
									className={styles.input}
									value={block.text}
									onChange={(event) =>
										updateBlock(index, {
											...block,
											text: event.target.value,
										})
									}
								/>
							</label>
						</>
					)}

					{block.type === "list" && (
						<>
							<label className={styles.checkboxLabel}>
								<input
									type="checkbox"
									checked={Boolean(block.ordered)}
									onChange={(event) =>
										updateBlock(index, {
											...block,
											ordered: event.target.checked,
										})
									}
								/>
								Нумерованный список
							</label>

							<textarea
								className={styles.textarea}
								value={block.items.join("\n")}
								onChange={(event) =>
									updateBlock(index, {
										...block,
										items: event.target.value.split("\n"),
									})
								}
							/>
						</>
					)}

					{block.type === "image" && (
						<>
							<label>
								Путь к картинке (полный)
								<input
									className={styles.input}
									placeholder="Путь к изображению"
									value={block.src}
									onChange={(event) =>
										updateBlock(index, {
											...block,
											src: event.target.value,
										})
									}
								/>
							</label>

							<label className={styles.label}>
								Alt
								<input
									className={styles.input}
									placeholder="Alt"
									value={block.alt}
									onChange={(event) =>
										updateBlock(index, {
											...block,
											alt: event.target.value,
										})
									}
								/>
							</label>
						</>
					)}

					{block.type === "price" && (
						<>
							<input
								className={styles.inputNumber}
								type="number"
								value={block.price}
								onChange={(event) =>
									updateBlock(index, {
										...block,
										price: Number(event.target.value),
									})
								}
							/>

							<input
								className={styles.inputNumber}
								type="number"
								placeholder="Старая цена"
								value={block.oldPrice ?? ""}
								onChange={(event) =>
									updateBlock(index, {
										...block,
										oldPrice: event.target.value
											? Number(event.target.value)
											: undefined,
									})
								}
							/>
						</>
					)}
				</div>
			))}

			<div>
				<span>Добавить блок:</span>

				{(["paragraph", "heading", "list", "image", "price"] as const).map((type) => (
					<button
						key={type}
						type="button"
						onClick={() => addBlock(type)}
						className={`${styles.btn} ${styles.btnAddItem}`}
					>
						{
							{
								paragraph: "Текст",
								heading: "Заголовок",
								list: "Список",
								image: "Изображение",
								price: "Цена",
							}[type]
						}
					</button>
				))}
			</div>
		</div>
	);
}

"use client";

import type { Brand } from "@/src/shared/data/brands/types";

import styles from "../../admin.module.scss";

interface BrandInfoEditorProps {
	info: Brand["info"];
	onUpdateBlockTitle: (value: string) => void;
	onUpdateTitle: (index: number, value: string) => void;
	onUpdateParagraph: (sectionIndex: number, paragraphIndex: number, value: string) => void;
	onAddParagraph: (sectionIndex: number) => void;
	onDeleteParagraph: (sectionIndex: number, paragraphIndex: number) => void;
	onAddSection: () => void;
	onDeleteSection: (sectionIndex: number) => void;
}

export default function BrandInfoEditor({
	info,
	onUpdateBlockTitle,
	onUpdateTitle,
	onUpdateParagraph,
	onAddParagraph,
	onDeleteParagraph,
	onAddSection,
	onDeleteSection,
}: BrandInfoEditorProps) {
	return (
		<section className={styles.serviceCard}>
			<h3 className={styles.serviceTitle}>Информация о бренде</h3>

			<label className={styles.label}>
				Заголовок информационного блока
				<input
					className={styles.input}
					value={info.title ?? ""}
					onChange={(event) => onUpdateBlockTitle(event.target.value)}
				/>
			</label>

			{info.content.map((item, index) => (
				<div key={index} className={styles.infoFields}>
					<div className={styles.serviceFields}>
						<label className={styles.label}>
							Заголовок раздела
							<input
								className={styles.input}
								value={item.title}
								onChange={(event) => onUpdateTitle(index, event.target.value)}
							/>
						</label>

						<button
							className={`${styles.btn} ${styles.btnRemoveItem}`}
							type="button"
							onClick={() => onDeleteSection(index)}
						>
							Удалить раздел
						</button>
					</div>

					{item.paragraphs.map((paragraph, paragraphIndex) => (
						<div key={paragraphIndex} className={styles.paragraphFields}>
							<label className={styles.label}>
								Абзац {paragraphIndex + 1}
								<textarea
									className={styles.textarea}
									value={paragraph}
									onChange={(event) =>
										onUpdateParagraph(index, paragraphIndex, event.target.value)
									}
								/>
							</label>

							<button
								type="button"
								onClick={() => onDeleteParagraph(index, paragraphIndex)}
								className={`${styles.btn} ${styles.btnRemoveItem}`}
								title="Удалить абзац"
							>
								Удалить абзац
							</button>
						</div>
					))}

					<button
						className={`${styles.btn} ${styles.btnAddItem}`}
						type="button"
						onClick={() => onAddParagraph(index)}
					>
						+ Добавить абзац
					</button>
				</div>
			))}

			<button
				type="button"
				onClick={onAddSection}
				className={`${styles.btn} ${styles.btnAdd}`}
			>
				+ Добавить раздел
			</button>
		</section>
	);
}

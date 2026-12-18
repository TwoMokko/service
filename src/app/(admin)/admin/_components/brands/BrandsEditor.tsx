"use client";

import { useEffect, useRef, useState } from "react";

import { Brand } from "@/src/shared/data/brands/types";

import BrandEditor from "./BrandEditor";

import styles from "../../admin.module.scss";

interface BrandsEditorProps {
	onUnsavedChanges: (hasChanges: boolean) => void;
}
export default function BrandsEditor({ onUnsavedChanges }: BrandsEditorProps) {
	const [brands, setBrands] = useState<Record<string, Brand>>({});
	const initialData = useRef<Record<string, Brand> | null>(null);
	const [loading, setLoading] = useState(true);
	const [saving, setSaving] = useState(false);
	const [message, setMessage] = useState("");
	const [selectedSlug, setSelectedSlug] = useState<string | null>(null);
	const [search, setSearch] = useState("");

	const hasUnsavedChanges =
		initialData.current !== null &&
		JSON.stringify(brands) !== JSON.stringify(initialData.current);

	useEffect(() => {
		onUnsavedChanges(hasUnsavedChanges);
	}, [hasUnsavedChanges, onUnsavedChanges]);

	useEffect(() => {
		const loadBrands = async () => {
			try {
				const response = await fetch("/api/admin/brands");

				if (!response.ok) {
					throw new Error("Ошибка загрузки брендов");
				}

				const data: Record<string, Brand> = await response.json();
				const firstSlug = Object.keys(data)[0];

				if (firstSlug) {
					setSelectedSlug(firstSlug);
				}

				setBrands(data);
				initialData.current = data;
			} catch (error) {
				console.error(error);
				setMessage("Не удалось загрузить бренды");
			} finally {
				setLoading(false);
			}
		};

		loadBrands();
	}, []);

	const validateBrands = () => {
		const usedSlugs = new Set<string>();

		for (const [slug, brand] of Object.entries(brands)) {
			const newSlug = brand.id.trim();

			if (!newSlug) {
				return `У бренда «${brand.title || slug}» не указан slug.`;
			}

			if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(newSlug)) {
				return `Slug «${newSlug}» содержит недопустимые символы. Используй латиницу, цифры и дефисы.`;
			}

			if (usedSlugs.has(newSlug)) {
				return `Slug «${newSlug}» используется несколькими брендами.`;
			}

			usedSlugs.add(newSlug);

			if (!brand.title.trim()) {
				return `У бренда «${slug}» не указано название.`;
			}
		}

		return null;
	};

	const handleSave = async () => {
		const validationError = validateBrands();

		if (validationError) {
			setMessage(validationError);
			return;
		}

		// Формируем объект с новыми slug в качестве ключей
		const updatedBrands: Record<string, Brand> = {};

		for (const [oldSlug, brand] of Object.entries(brands)) {
			const newSlug = brand.id.trim();

			if (newSlug in updatedBrands) {
				setMessage(`Slug «${newSlug}» используется несколькими брендами.`);
				return;
			}

			updatedBrands[newSlug] = {
				...brand,
				id: newSlug,
			};
		}

		setSaving(true);
		setMessage("");

		try {
			const response = await fetch("/api/admin/brands", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify(updatedBrands),
			});

			if (!response.ok) {
				throw new Error("Ошибка сохранения брендов");
			}

			setBrands(updatedBrands);
			initialData.current = updatedBrands;

			// После сохранения обновляем выбранный ключ
			if (selectedSlug) {
				const selectedBrand = brands[selectedSlug];
				setSelectedSlug(selectedBrand?.id.trim() ?? null);
			}

			setMessage("Сохранено!");
		} catch (error) {
			console.error(error);
			setMessage("Не удалось сохранить бренды");
		} finally {
			setSaving(false);
		}
	};
	const handleAddBrand = () => {
		const baseSlug = "new-brand";
		let newSlug = baseSlug;
		let counter = 1;

		while (newSlug in brands) {
			newSlug = `${baseSlug}-${counter}`;
			counter++;
		}

		const newBrand: Brand = {
			id: newSlug,
			title: "Новый бренд",
			href: "",
			description: "",
			info: {
				title: "",
				content: [],
			},
			prices: [],
			meta: {
				title: "",
				description: "",
			},
			salons: [],
		};

		setBrands((prev) => ({
			...prev,
			[newSlug]: newBrand,
		}));

		setSelectedSlug(newSlug);
	};

	const handleDeleteBrand = async () => {
		if (!selectedSlug) return;

		const confirmed = window.confirm(
			`Удалить бренд «${brands[selectedSlug].title}»? Это действие нельзя отменить.`,
		);

		if (!confirmed) return;

		const updatedBrands = { ...brands };
		delete updatedBrands[selectedSlug];

		setSaving(true);
		setMessage("");

		try {
			const response = await fetch("/api/admin/brands", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify(updatedBrands),
			});

			if (!response.ok) {
				throw new Error("Ошибка удаления бренда");
			}

			setBrands(updatedBrands);
			setSelectedSlug(Object.keys(updatedBrands)[0] ?? null);
			initialData.current = updatedBrands;
			setMessage("Бренд удалён");
		} catch (error) {
			console.error(error);
			setMessage("Не удалось удалить бренд");
		} finally {
			setSaving(false);
		}
	};
	const handleUpdateSlug = (value: string) => {
		if (!selectedSlug) return;

		const newSlug = value
			.toLowerCase()
			.trim()
			.replace(/[^a-z0-9-]+/g, "-")
			.replace(/-+/g, "-")
			.replace(/^-|-$/g, "");

		setBrands((prev) => ({
			...prev,
			[selectedSlug]: {
				...prev[selectedSlug],
				id: newSlug,
			},
		}));
	};
	const handleUpdateBrand = (field: keyof Brand, value: Brand[keyof Brand]) => {
		if (!selectedSlug) return;

		setBrands((prev) => ({
			...prev,
			[selectedSlug]: {
				...prev[selectedSlug],
				[field]: value,
			},
		}));
	};

	const handleUpdateMeta = (field: "title" | "description", value: string) => {
		if (!selectedSlug) return;

		setBrands((prev) => ({
			...prev,
			[selectedSlug]: {
				...prev[selectedSlug],
				meta: {
					...prev[selectedSlug].meta,
					[field]: value,
				},
			},
		}));
	};
	const handleUpdateInfoBlockTitle = (value: string) => {
		if (!selectedSlug) return;

		setBrands((prev) => ({
			...prev,
			[selectedSlug]: {
				...prev[selectedSlug],
				info: {
					...prev[selectedSlug].info,
					title: value,
				},
			},
		}));
	};

	const handleUpdateInfoTitle = (index: number, value: string) => {
		if (!selectedSlug) return;

		setBrands((prev) => ({
			...prev,
			[selectedSlug]: {
				...prev[selectedSlug],
				info: {
					...prev[selectedSlug].info,
					content: prev[selectedSlug].info.content.map((item, i) =>
						i === index ? { ...item, title: value } : item,
					),
				},
			},
		}));
	};

	const handleUpdateInfoParagraph = (
		sectionIndex: number,
		paragraphIndex: number,
		value: string,
	) => {
		if (!selectedSlug) return;

		setBrands((prev) => ({
			...prev,
			[selectedSlug]: {
				...prev[selectedSlug],
				info: {
					...prev[selectedSlug].info,
					content: prev[selectedSlug].info.content.map((item, i) =>
						i === sectionIndex
							? {
									...item,
									paragraphs: item.paragraphs.map((paragraph, j) =>
										j === paragraphIndex ? value : paragraph,
									),
								}
							: item,
					),
				},
			},
		}));
	};

	const handleAddInfoParagraph = (sectionIndex: number) => {
		if (!selectedSlug) return;

		setBrands((prev) => ({
			...prev,
			[selectedSlug]: {
				...prev[selectedSlug],
				info: {
					...prev[selectedSlug].info,
					content: prev[selectedSlug].info.content.map((item, index) =>
						index === sectionIndex
							? { ...item, paragraphs: [...item.paragraphs, ""] }
							: item,
					),
				},
			},
		}));
	};

	const handleDeleteInfoParagraph = (sectionIndex: number, paragraphIndex: number) => {
		if (!selectedSlug) return;

		setBrands((prev) => ({
			...prev,
			[selectedSlug]: {
				...prev[selectedSlug],
				info: {
					...prev[selectedSlug].info,
					content: prev[selectedSlug].info.content.map((item, index) =>
						index === sectionIndex
							? {
									...item,
									paragraphs: item.paragraphs.filter(
										(_, i) => i !== paragraphIndex,
									),
								}
							: item,
					),
				},
			},
		}));
	};

	const handleAddInfoSection = () => {
		if (!selectedSlug) return;

		setBrands((prev) => ({
			...prev,
			[selectedSlug]: {
				...prev[selectedSlug],
				info: {
					...prev[selectedSlug].info,
					content: [
						...prev[selectedSlug].info.content,
						{
							title: "",
							paragraphs: [""],
						},
					],
				},
			},
		}));
	};

	const handleDeleteInfoSection = (sectionIndex: number) => {
		if (!selectedSlug) return;

		setBrands((prev) => ({
			...prev,
			[selectedSlug]: {
				...prev[selectedSlug],
				info: {
					...prev[selectedSlug].info,
					content: prev[selectedSlug].info.content.filter(
						(_, index) => index !== sectionIndex,
					),
				},
			},
		}));
	};

	const handleUpdatePriceTitle = (priceIndex: number, value: string) => {
		if (!selectedSlug) return;

		setBrands((prev) => ({
			...prev,
			[selectedSlug]: {
				...prev[selectedSlug],
				prices: prev[selectedSlug].prices.map((price, index) =>
					index === priceIndex ? { ...price, title: value } : price,
				),
			},
		}));
	};

	const handleUpdatePriceItem = (
		priceIndex: number,
		itemIndex: number,
		field: "title" | "subtitle" | "price",
		value: string | number,
	) => {
		if (!selectedSlug) return;

		setBrands((prev) => ({
			...prev,
			[selectedSlug]: {
				...prev[selectedSlug],
				prices: prev[selectedSlug].prices.map((price, index) =>
					index === priceIndex
						? {
								...price,
								items: price.items.map((item, i) =>
									i === itemIndex ? { ...item, [field]: value } : item,
								),
							}
						: price,
				),
			},
		}));
	};

	const handleAddPriceItem = (priceIndex: number) => {
		if (!selectedSlug) return;

		setBrands((prev) => ({
			...prev,
			[selectedSlug]: {
				...prev[selectedSlug],
				prices: prev[selectedSlug].prices.map((price, index) =>
					index === priceIndex
						? {
								...price,
								items: [
									...price.items,
									{
										title: "",
										subtitle: "",
										price: 0,
									},
								],
							}
						: price,
				),
			},
		}));
	};

	const handleDeletePriceItem = (priceIndex: number, itemIndex: number) => {
		if (!selectedSlug) return;

		setBrands((prev) => ({
			...prev,
			[selectedSlug]: {
				...prev[selectedSlug],
				prices: prev[selectedSlug].prices.map((price, index) =>
					index === priceIndex
						? {
								...price,
								items: price.items.filter((_, i) => i !== itemIndex),
							}
						: price,
				),
			},
		}));
	};

	const handleAddPrice = () => {
		if (!selectedSlug) return;

		setBrands((prev) => {
			const currentPrices = prev[selectedSlug].prices;

			const newId =
				currentPrices.length > 0
					? Math.max(...currentPrices.map((price) => price.id)) + 1
					: 1;

			return {
				...prev,
				[selectedSlug]: {
					...prev[selectedSlug],
					prices: [
						...currentPrices,
						{
							id: newId,
							title: "",
							items: [
								{
									title: "",
									subtitle: "",
									price: 0,
								},
							],
						},
					],
				},
			};
		});
	};

	const handleDeletePrice = (priceIndex: number) => {
		if (!selectedSlug) return;

		setBrands((prev) => ({
			...prev,
			[selectedSlug]: {
				...prev[selectedSlug],
				prices: prev[selectedSlug].prices.filter((_, index) => index !== priceIndex),
			},
		}));
	};

	const brandSlugs = Object.keys(brands);

	const filteredSlugs = brandSlugs.filter((slug) => {
		const brand = brands[slug];

		return (
			brand.title.toLowerCase().includes(search.toLowerCase()) ||
			slug.toLowerCase().includes(search.toLowerCase())
		);
	});

	const selectedBrand = selectedSlug ? brands[selectedSlug] : null;

	if (loading) {
		return <p>Загрузка брендов...</p>;
	}

	return (
		<section>
			<div className={styles.sectionHeader}>
				<h2>Бренды ({brandSlugs.length})</h2>
				<button
					type="button"
					onClick={handleAddBrand}
					className={`${styles.btn} ${styles.btnAdd}`}
				>
					+ Добавить бренд
				</button>

				<button
					type="button"
					className={`${styles.btn} ${styles.btnSave}`}
					onClick={handleSave}
					disabled={saving}
				>
					{saving ? "Сохранение..." : "Сохранить всё с брендами"}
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
						placeholder="Поиск бренда..."
					/>

					<div className={styles.brandsList}>
						{filteredSlugs.map((slug) => (
							<button
								key={slug}
								type="button"
								onClick={() => setSelectedSlug(slug)}
								aria-pressed={selectedSlug === slug}
								className={`${styles.brand} ${selectedSlug === slug ? styles.brandActive : ""}`}
							>
								{brands[slug].title}
							</button>
						))}
					</div>
				</aside>

				<div>
					{selectedBrand ? (
						<BrandEditor
							brand={selectedBrand}
							onUpdateBrand={handleUpdateBrand}
							onUpdateMeta={handleUpdateMeta}
							onUpdateSlug={handleUpdateSlug}
							onDelete={handleDeleteBrand}
							onUpdateInfoBlockTitle={handleUpdateInfoBlockTitle}
							onUpdateInfoTitle={handleUpdateInfoTitle}
							onUpdateInfoParagraph={handleUpdateInfoParagraph}
							onAddInfoParagraph={handleAddInfoParagraph}
							onDeleteInfoParagraph={handleDeleteInfoParagraph}
							onAddInfoSection={handleAddInfoSection}
							onDeleteInfoSection={handleDeleteInfoSection}
							onUpdatePriceTitle={handleUpdatePriceTitle}
							onUpdatePriceItem={handleUpdatePriceItem}
							onAddPriceItem={handleAddPriceItem}
							onDeletePriceItem={handleDeletePriceItem}
							onAddPrice={handleAddPrice}
							onDeletePrice={handleDeletePrice}
						/>
					) : (
						<p>Выбери бренд из списка</p>
					)}
				</div>
			</div>
		</section>
	);
}

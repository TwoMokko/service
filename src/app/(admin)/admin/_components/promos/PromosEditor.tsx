"use client";

import { useEffect, useRef, useState } from "react";

import styles from "@/src/app/(admin)/admin/admin.module.scss";
import type { Promo } from "@/src/shared/data/promo/types";

import type { AdminData } from "../../_lib/services";

import PromoEditor from "./PromoEditor";

interface PromosEditorProps {
	onUnsavedChanges: (hasChanges: boolean) => void;
}
export default function PromosEditor({ onUnsavedChanges }: PromosEditorProps) {
	const [promos, setPromos] = useState<Promo[]>([]);
	const initialData = useRef<Promo[] | null>(null);
	const [loading, setLoading] = useState(true);
	const [saving, setSaving] = useState(false);
	const [message, setMessage] = useState("");
	const [categories, setCategories] = useState<AdminData["categories"]>({});

	const hasUnsavedChanges =
		initialData.current !== null &&
		JSON.stringify(promos) !== JSON.stringify(initialData.current);

	useEffect(() => {
		onUnsavedChanges(hasUnsavedChanges);
	}, [hasUnsavedChanges, onUnsavedChanges]);

	useEffect(() => {
		async function loadData() {
			try {
				const [promosResponse, servicesResponse] = await Promise.all([
					fetch("/api/admin/promos"),
					fetch("/api/admin/data"),
				]);

				if (!promosResponse.ok || !servicesResponse.ok) {
					throw new Error("Не удалось загрузить данные");
				}

				const [promosData, servicesData]: [Promo[], AdminData] = await Promise.all([
					promosResponse.json(),
					servicesResponse.json(),
				]);

				setPromos(promosData);
				initialData.current = promosData;
				setCategories(servicesData.categories);
			} catch (error) {
				console.error(error);
				setMessage("Ошибка загрузки данных");
			} finally {
				setLoading(false);
			}
		}

		loadData();
	}, []);

	const handleSave = async () => {
		setSaving(true);
		setMessage("");

		try {
			const response = await fetch("/api/admin/promos", {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
				},
				body: JSON.stringify(promos),
			});

			if (!response.ok) {
				throw new Error("Не удалось сохранить акции");
			}

			initialData.current = promos;
			setMessage("Сохранено!");
		} catch (error) {
			console.error(error);
			setMessage("Ошибка сохранения акций");
		} finally {
			setSaving(false);
		}
	};

	const handleAdd = () => {
		const newPromo: Promo = {
			id: Date.now().toString(),
			title: [{ text: "" }],
			subtitle: "",
			dateEnd: "",
			tags: [],
			categorySlugs: [],
			img: "",
		};

		setPromos((prev) => [...prev, newPromo]);
	};

	const handleDelete = async (id: string) => {
		const confirmed = confirm("Удалить эту акцию?");

		if (!confirmed) return;

		const updatedPromos = promos.filter((promo) => promo.id !== id);

		try {
			const response = await fetch("/api/admin/promos", {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
				},
				body: JSON.stringify(updatedPromos),
			});

			if (!response.ok) {
				throw new Error("Не удалось удалить акцию");
			}

			setPromos(updatedPromos);
			initialData.current = updatedPromos;
			setMessage("Акция удалена");
		} catch (error) {
			console.error(error);
			setMessage("Ошибка удаления акции");
		}
	};

	const handleChange = (updatedPromo: Promo) => {
		setPromos((prev) =>
			prev.map((promo) => (promo.id === updatedPromo.id ? updatedPromo : promo)),
		);
	};

	if (loading) return <p>Загрузка акций...</p>;

	return (
		<>
			<div className={styles.sectionHeader}>
				<h2>Акции ({promos.length})</h2>
				<button
					type="button"
					onClick={handleAdd}
					className={`${styles.btn} ${styles.btnAdd}`}
				>
					Добавить акцию
				</button>

				<button
					type="button"
					onClick={handleSave}
					disabled={saving}
					className={`${styles.btn} ${styles.btnSave}`}
				>
					{saving ? "Сохранение..." : "Сохранить всё с акциями"}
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
				{promos.length === 0 ? (
					<p>Пока нет акций</p>
				) : (
					promos.map((promo) => (
						<PromoEditor
							key={promo.id}
							promo={promo}
							categories={categories}
							onChange={handleChange}
							onDelete={() => handleDelete(promo.id)}
						/>
					))
				)}
			</section>
		</>
	);
}

"use client";

import { useState } from "react";

import AdminLayout, { type AdminTab } from "./_components/AdminLayout";
import ArticlesEditor from "./_components/articles/ArticlesEditor";
import BrandsEditor from "./_components/brands/BrandsEditor";
import PromosEditor from "./_components/promos/PromosEditor";
import ReviewsEditor from "./_components/reviews/ReviewsEditor";
import ServicesEditor from "./_components/services/ServicesEditor";
import { useUnsavedChanges } from "./_hooks/useUnsavedChanges";

export default function AdminPage() {
	const [activeTab, setActiveTab] = useState<AdminTab>("services");
	const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
	useUnsavedChanges(hasUnsavedChanges);

	const handleTabChange = (tab: AdminTab) => {
		if (tab === activeTab) return;

		if (!hasUnsavedChanges) {
			setActiveTab(tab);
			return;
		}

		const result = confirm("Есть несохранённые изменения. Переключиться без сохранения?");

		if (result) {
			setActiveTab(tab);
			setHasUnsavedChanges(false);
		}
	};

	return (
		<AdminLayout activeTab={activeTab} onTabChange={handleTabChange}>
			{activeTab === "services" && <ServicesEditor onUnsavedChanges={setHasUnsavedChanges} />}
			{activeTab === "reviews" && <ReviewsEditor onUnsavedChanges={setHasUnsavedChanges} />}
			{activeTab === "brands" && <BrandsEditor onUnsavedChanges={setHasUnsavedChanges} />}
			{activeTab === "promos" && <PromosEditor onUnsavedChanges={setHasUnsavedChanges} />}
			{activeTab === "articles" && <ArticlesEditor onUnsavedChanges={setHasUnsavedChanges} />}
		</AdminLayout>
	);
}

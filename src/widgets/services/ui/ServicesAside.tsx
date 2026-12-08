"use client";

import React, { useState } from "react";
import { IoIosArrowDown } from "react-icons/io";
import { LuArrowUpRight } from "react-icons/lu";

import Link from "next/link";

import { CategoryWithServices } from "@/src/shared/data/services/types";
import { IconBySlug } from "@/src/shared/ui/iconBySlug/IconBySlug";

import styles from "./ServicesPageInfo.module.scss";

interface ServicesAsideProps {
	allServices: CategoryWithServices[];
}
export function ServicesAside({ allServices }: ServicesAsideProps) {
	const [activeCategory, setActiveCategory] = useState<CategoryWithServices | null>(null);

	const count = allServices.reduce((sum, category) => sum + category.items.length, 0);
	const countLabel = count > 99 ? "99+" : String(count);
	const handleCategory = (category: CategoryWithServices) => {
		if (category.id === activeCategory?.id) {
			setActiveCategory(null);
			return;
		}

		setActiveCategory(category);
	};

	return (
		<aside className={`${styles.aside} mob-hide`}>
			<div className={styles.aside__top}>
				<h2 className={`section-title`}>Наши услуги</h2>
				<span className={styles.aside__topCount}>({countLabel})</span>
			</div>

			<nav className={styles.aside__nav}>
				{allServices.map((category) => (
					<div
						key={category.slug}
						className={`${styles.aside__category} ${activeCategory?.slug === category.slug ? styles.active : ""}`}
					>
						<button
							className={styles.aside__categoryBtn}
							aria-label={`Категория ${category.title}`}
							onClick={() => handleCategory(category)}
						>
							<span className={styles.aside__categoryIcon} aria-hidden="true">
								{IconBySlug({ slug: category.slug })}
							</span>
							<span className={styles.aside__categoryTitle}>{category.title}</span>
							<IoIosArrowDown
								size={20}
								aria-hidden="true"
								className={styles.aside__categoryArrow}
							/>
						</button>
						<div className={styles.aside__categoryList}>
							{category.items.map((service, index) => (
								<Link
									className={styles.aside__serviceLink}
									key={service.slug}
									href={`/services/${category.slug}/${service.slug}`}
								>
									<span className={styles.listCount}>{index + 1}</span>
									<div className={styles.listTitle}>{service.title}</div>
									<div className={styles.listArrow}>
										<LuArrowUpRight size={18} />
									</div>
								</Link>
							))}
						</div>
					</div>
				))}
			</nav>
		</aside>
	);
}

import { Metadata } from "next";
import { notFound } from "next/navigation";

import { sectionTitles } from "@/src/shared/config";
import { brandsTitlesData, getBrandBySlug } from "@/src/shared/data/brands";
import { getAllCategoriesWithServices } from "@/src/shared/data/services";
import { SectionId } from "@/src/shared/types/types";
import { Banner } from "@/src/shared/ui/banner/Banner";
import { Breadcrumbs } from "@/src/shared/ui/breadcrumbs/Breadcrumbs";
import { InfoBlock } from "@/src/shared/ui/infoBlock/InfoBlock";
import { About } from "@/src/widgets/about";
import { Brands } from "@/src/widgets/brand";
import { BrandsPriceListOnce } from "@/src/widgets/brandsPriceList";
import { Contacts } from "@/src/widgets/contact";
import { FormService } from "@/src/widgets/form";
import { Rating } from "@/src/widgets/rating";
import { Services } from "@/src/widgets/services";

interface BrandPageProps {
	params: Promise<{ brand: string }>;
}
export const dynamicParams = false; // Чтобы несуществующие бренды отдавали 404

export async function generateStaticParams() {
	const brands = brandsTitlesData.allBrands; // или как называется ваша функция получения списка брендов
	return brands.map((brand) => ({
		brand: brand,
	}));
}

export async function generateMetadata({ params }: BrandPageProps): Promise<Metadata> {
	const { brand } = await params;

	try {
		const brandData = getBrandBySlug(brand);
		return brandData.meta;
	} catch {
		return {
			title: "Бренд не найден",
			description: "Страница бренда не найдена",
		};
	}
}

export default async function BrandPage({ params }: BrandPageProps) {
	const categories = getAllCategoriesWithServices();
	const { brand } = await params;

	let currentBrand;
	try {
		currentBrand = getBrandBySlug(brand);
	} catch {
		notFound();
	}

	const breadcrumbs = [
		{ title: "Главная", href: "/" },
		{ title: "Бренды", href: "/brands" },
		{ title: currentBrand.title, href: `/types/${brand}` },
	];

	const bannerTitle = (
		<>
			Официальный сервис <br />и ремонт {currentBrand.href.toUpperCase()}
		</>
	);

	return (
		<div className="other-page">
			<Breadcrumbs items={breadcrumbs} />
			<Banner
				titlePage
				title={bannerTitle}
				description={currentBrand.description}
				imageSrc="/images/brands/banners/default-desk.webp"
				imageSrcMob="/images/brands/banners/default-mob.webp"
				brand={currentBrand}
			/>
			<BrandsPriceListOnce brand={currentBrand} />
			<Services services={categories} isTitle />
			<section className="container">
				<InfoBlock content={currentBrand.info.content} title={currentBrand.info.title} />
			</section>
			<About />
			<FormService />
			<Brands title="Ремонт и обслуживание популярных брендов" />
			<Contacts
				idSection={SectionId.CONTACTS}
				titleSection={sectionTitles[SectionId.CONTACTS]}
			/>
			<Rating />
		</div>
	);
}

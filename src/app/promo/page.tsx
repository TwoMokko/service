import { Metadata } from "next";

import { metaDataPromoPage, sectionTitles } from "@/src/shared/config";
import { getPromos } from "@/src/shared/data/promo";
import { SectionId } from "@/src/shared/types/types";
import { Breadcrumbs } from "@/src/shared/ui/breadcrumbs/Breadcrumbs";
import { Contacts } from "@/src/widgets/contact";
import { FormSale } from "@/src/widgets/form";
import { PromoGrid } from "@/src/widgets/promo";
import { Rating } from "@/src/widgets/rating";

export const metadata: Metadata = metaDataPromoPage;

export default function PromoPage() {
	const breadcrumbs = [
		{ title: "Главная", href: "/" },
		{ title: "Акции", href: "/promo" },
	];

	const promosData = getPromos();

	return (
		<div className="other-page">
			<Breadcrumbs items={breadcrumbs} />
			<div className="container">
				<h1 className="page-title margin-bot">Акции</h1>
			</div>
			<FormSale />
			<PromoGrid promos={promosData} />
			<Contacts
				idSection={SectionId.CONTACTS}
				titleSection={sectionTitles[SectionId.CONTACTS]}
			/>
			<Rating />
		</div>
	);
}

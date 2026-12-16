import { Metadata } from "next";

import { metaDataHomePage, sectionTitles } from "@/src/shared/config";
import { getPromos } from "@/src/shared/data/promo";
import { getAllCategoriesWithServices } from "@/src/shared/data/services";
import { SectionId } from "@/src/shared/types/types";
import { InfoBlock, InfoBlockProps } from "@/src/shared/ui/infoBlock/InfoBlock";
import { About } from "@/src/widgets/about";
import { Brands } from "@/src/widgets/brand";
import { Contacts } from "@/src/widgets/contact";
import { FormSale, FormService } from "@/src/widgets/form";
import { Hero } from "@/src/widgets/hero";
import { PromoSwiper } from "@/src/widgets/promo";
import { Rating } from "@/src/widgets/rating";
import { Services } from "@/src/widgets/services/ui/Services";
import { ServicesPriceList } from "@/src/widgets/servicesPriceList";

export const metadata: Metadata = metaDataHomePage;

export default async function Home() {
	const categories = getAllCategoriesWithServices();

	const infoBlockData: InfoBlockProps = {
		title: "Рыба текст на 5000 символов",
		content: [
			{
				paragraphs: [
					"Следует отметить, что высокое качество позиционных исследований требует определения и уточнения распределения внутренних резервов и ресурсов. Наше дело не так однозначно, как может показаться: глубокий уровень погружения позволяет выполнить важные задания по разработке первоочередных требований. Противоположная точка зрения подразумевает, что тщательные исследования конкурентов набирают популярность среди определенных слоев населения, а значит, должны быть своевременно верифицированы. А ещё представители современных социальных резервов в равной степени предоставлены сами себе. Но консультация с широким активом представляет собой интересный эксперимент проверки прогресса профессионального сообщества. Повседневная практика показывает, что высокотехнологичная концепция общественного уклада предполагает независимые способы реализации глубокомысленных рассуждений. Таким образом, перспективное планирование обеспечивает широкому кругу (специалистов) участие в формировании поэтапного и последовательного развития общества.",
				],
			},
		],
	};
	const promosData = getPromos();

	return (
		<>
			<Hero />

			<Services services={categories} isTitle />
			<FormService />
			<Brands title="Ремонт и обслуживание популярных брендов" />
			<FormSale />

			<ServicesPriceList services={categories} title="Прайс-лист" />
			<PromoSwiper
				promos={promosData}
				idSection={SectionId.PROMO}
				titleSection={sectionTitles[SectionId.PROMO]}
			/>
			<About />
			<section className="container">
				<InfoBlock content={infoBlockData.content} title={infoBlockData.title} />
			</section>
			<Contacts
				idSection={SectionId.CONTACTS}
				titleSection={sectionTitles[SectionId.CONTACTS]}
			/>
			<Rating />
		</>
	);
}

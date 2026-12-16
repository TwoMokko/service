import Image from "next/image";

import { Promo } from "@/src/shared/data/promo/types";

import styles from "./PromoCard.module.scss";

interface PromoCardProps {
	promo: Promo;
}
export function PromoCard({ promo }: PromoCardProps) {
	return (
		<article className={styles.promo__card}>
			<div className={styles.picture}>
				<Image src={`/images/promo/items/${promo.img}`} alt="" fill sizes="100%" />
			</div>
			<div className={styles.info}>
				<div className={styles.tags}>
					<div className={styles.dateEnd}>до {promo.dateEnd}</div>

					{promo.tags.map((tag) => (
						<div className={styles.serviceTag} key={tag}>
							{tag}
						</div>
					))}
				</div>
				<h3 className={styles.card__title}>
					{promo.title.map((part, index) => (
						<span key={index} className={part.accent ? "text-primary" : undefined}>
							{part.text}
						</span>
					))}
				</h3>
				{(promo.price !== undefined || promo.oldPrice !== undefined) && (
					<div className={styles.card__prices}>
						{promo.price !== undefined && (
							<span className="text-primary">{promo.price}₽</span>
						)}

						{promo.oldPrice !== undefined && (
							<span className="text-strikethrough">{promo.oldPrice}₽</span>
						)}
					</div>
				)}
				{promo.subtitle && <div className={styles.card__subtitle}>{promo.subtitle}</div>}
			</div>
		</article>
	);
}

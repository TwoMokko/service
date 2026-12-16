export interface PromoTextPart {
	text: string;
	accent?: boolean;
}

export interface Promo {
	id: string;
	title: PromoTextPart[];
	subtitle?: string;
	dateEnd: string;
	tags: string[];
	categorySlugs: string[];
	img: string;
	price?: number;
	oldPrice?: number;
}

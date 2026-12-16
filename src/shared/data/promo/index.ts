import { Promo } from "./types";
import promoJson from "@/data/promos.json";

export const getPromos = (): Promo[] => promoJson;

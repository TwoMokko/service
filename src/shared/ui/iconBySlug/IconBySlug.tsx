import React from "react";
import type { IconType } from "react-icons";
import { LuCircleDashed } from "react-icons/lu";
import {
	PiGearSixFill,
	PiPulseBold,
	PiSparkleFill,
	PiTireFill,
	PiWrenchFill,
} from "react-icons/pi";

// TODO: добавить иконки для всех категорий услуг
const iconMap: Record<string, IconType> = {
	"slesarny-remont": PiWrenchFill,
	diagnostika: PiPulseBold,
	shinomontazh: PiTireFill,
	"tekhnicheskoe-obsluzhivanie": PiGearSixFill,
	"kuzovnoi-remont": PiSparkleFill,
};

export type IconBySlugProps = {
	slug: string;
	size?: number;
	className?: string;
} & Omit<React.ComponentProps<IconType>, "size">;

export function IconBySlug({ slug, ...props }: IconBySlugProps) {
	const Icon = iconMap[slug];
	if (!Icon) return <LuCircleDashed />;
	return <Icon {...props} />;
}

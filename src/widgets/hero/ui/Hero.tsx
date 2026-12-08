"use client";

import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";
import { Autoplay, Navigation, Pagination } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";

import React from "react";

import Image from "next/image";
import Link from "next/link";

import { useModal } from "@/src/app/_providers/ModalProvider";
import { brandsTitlesData } from "@/src/shared/data/brands";
import { useDevice } from "@/src/shared/lib/hooks/useDevice";
import { Button } from "@/src/shared/ui/button/Button";

import styles from "./Hero.module.scss";

export function Hero() {
	const { openModal } = useModal();
	const { isMobile, isReady } = useDevice();

	const imageSrc = !isReady
		? "/images/hero/hero_desk.png"
		: isMobile
			? "/images/hero/hero-mob.png"
			: "/images/hero/hero_desk.png";

	return (
		<section className={`${styles.hero} block-bottom`}>
			<Swiper
				modules={[Navigation, Pagination, Autoplay]}
				slidesPerView={1}
				pagination={{
					clickable: true,
				}}
				autoplay={{
					delay: 5000,
					disableOnInteraction: false,
				}}
				loop={false}
				className={styles.heroSwiper}
			>
				<SwiperSlide className={styles.heroItem}>
					<Image
						src={imageSrc}
						alt=""
						width={100}
						height={100}
						sizes="100vw"
						className={styles.heroImage}
						loading="eager"
					/>
					<div className="container">
						<div className={styles.content}>
							<div className={styles.slideTop}>
								<ul className={styles.benefits}>
									<li className={styles.benefits__item}>Опытные мастера</li>
									<li className={styles.benefits__item}>Проверенные запчасти</li>
									<li className={styles.benefits__item}>Гарантия на услуги</li>
								</ul>
								<h1 className={styles.heroTitle}>
									Сеть официальных <br />
									автосервисов <br />
									PELETON в Москве
								</h1>
								<p className={styles.subTitle}>
									Узнайте больше о работе Peleton
									<span className="text-primary"> за 1 мин</span>
									<Image
										className={styles.arrow}
										src="/images/hero/arrow.svg"
										alt=""
										width={74}
										height={45}
									/>
								</p>
							</div>
							<div className={styles.slideBottom}>
								<Button
									minWidth={242}
									onClick={() => openModal("common")}
									className={styles.btn}
								>
									Бесплатная консультация
								</Button>
								<a
									href="/video/video4.mp4"
									data-fancybox="video-hero"
									data-type="html5video"
								>
									<Button variant="outline" className={styles.btn} withIcon>
										Смотреть видео о сервисе
									</Button>
								</a>
							</div>

							<div className={styles.brands__wrap}>
								<h2 className={styles.brands__title}>Официальный сервис:</h2>
								<div className={styles.brands__list}>
									{brandsTitlesData.official.map((brand) => (
										<Link
											prefetch={false}
											href={`/brands/${brand}`}
											key={brand}
											className={styles.brands__item}
										>
											<Image
												src={`/images/brands/icons/${brand}.svg`}
												alt=""
												fill
											/>
										</Link>
									))}
								</div>
							</div>
						</div>
					</div>
				</SwiperSlide>
			</Swiper>
		</section>
	);
}

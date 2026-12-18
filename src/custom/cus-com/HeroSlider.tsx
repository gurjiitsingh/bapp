// "use client";

// import { useEffect, useState } from "react";

// import { Swiper, SwiperSlide } from "swiper/react";
// import { Autoplay } from "swiper/modules";

// import { fetchCarousels } from "@/app/(universal)/action/carousel/carousel";

// import "swiper/css";

// type CarouselImage = {
//   id: string;
//   image: string;
//   mobileImage?: string;
//   sortOrder: number;
//   active: boolean;
// };

// export default function HeroSlider() {
//   const [images, setImages] = useState<CarouselImage[]>([]);

//   useEffect(() => {
//     let cancelled = false;

//     async function loadCarousels() {
//       try {
//         const carousels = await fetchCarousels();

//         if (cancelled) return;

//         const activeImages = carousels
//           .filter(
//             (carousel) =>
//               carousel.active && carousel.image
//           )
//           .sort(
//             (a, b) =>
//               (a.sortOrder ?? 0) -
//               (b.sortOrder ?? 0)
//           )
//           .map((carousel) => ({
//             id: carousel.id,
//             image: carousel.image,
//             mobileImage: carousel.mobileImage || "",
//             sortOrder: carousel.sortOrder,
//             active: carousel.active,
//           }));

//         setImages(activeImages);
//       } catch (error) {
//         console.error(
//           "❌ Failed to load carousel images:",
//           error
//         );
//       }
//     }

//     void loadCarousels();

//     return () => {
//       cancelled = true;
//     };
//   }, []);

//   if (!images.length) return null;

//   return (
//     <section className="w-full overflow-hidden ">
//       <Swiper
//         modules={[Autoplay]}
//         autoplay={{
//           delay: 3000,
//           disableOnInteraction: false,
//         }}
//         loop={images.length > 1}
//         className="w-full"
//       >
//         {images.map((carousel) => (
//           <SwiperSlide key={carousel.id}>
//             <picture>
//               {carousel.mobileImage && (
//                 <source
//                   media="(max-width: 767px)"
//                   srcSet={carousel.mobileImage}
//                 />
//               )}

//               <img
//                 src={carousel.image}
//                 alt="Sweet restaurant special offers"
//                 className="block w-full h-auto"
//                 loading="lazy"
//               />
//             </picture>
//           </SwiperSlide>
//         ))}
//       </Swiper>
//     </section>
//   );
// }
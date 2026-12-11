// kit.js renders components in mocks and artifacts. The map, the photo gallery
// and Markdown pull in mapbox-gl, swiper and streamdown (about 2.5 MB), which
// no mock needs: these stand-ins keep the bundle small and render nothing.
import type { ReactNode } from "react";

const Nothing = (_props: { children?: ReactNode }) => null;

export default Nothing;

export const Layer = Nothing;
export const Marker = Nothing;
export const Source = Nothing;

export const Streamdown = ({ children }: { children?: ReactNode }) =>
  children ?? null;

export const Swiper = Nothing;
export const SwiperSlide = Nothing;
export const EffectCreative = {};
export const Zoom = {};

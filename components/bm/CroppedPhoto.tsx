import Image from "next/image";

// Crop regions as fractions of the original photo, matching the approved design.
const PHOTOS = {
  tim: {
    src: "/tim.jpg", width: 6720, height: 4480,
    crop: { x: 0.285, y: 0, w: 0.377, h: 0.707 },
  },
  tara: {
    src: "/tara.jpg", width: 4388, height: 5158,
    crop: { x: 0.176, y: 0.0246, w: 0.671, h: 0.7135 },
  },
};

type Props = {
  person: keyof typeof PHOTOS;
  alt: string;
  /** Width of the visible crop in vw at [phone, desktop]. */
  vw: [number, number];
};

/** Fills its positioned parent with one region of an original team photo. */
export default function CroppedPhoto({ person, alt, vw }: Props) {
  const p = PHOTOS[person];
  const c = p.crop;
  // The whole photo is drawn larger than the visible crop, so request it at that size.
  const [phone, desktop] = vw.map((v) => Math.round(v / c.w));
  // The pair stops growing at 1200px (.bm-duo), where each photo is about 560px wide
  const widest = Math.round(560 / c.w);
  return (
    <span className="bm-crop">
      <span className="bm-crop-frame" style={{ aspectRatio: (c.w * p.width) / (c.h * p.height) }}>
        <Image
          src={p.src}
          alt={alt}
          width={p.width}
          height={p.height}
          sizes={`(max-width: 760px) ${phone}vw, (min-width: 1200px) ${widest}px, ${desktop}vw`}
          style={{ width: `${100 / c.w}%`, left: `${(-100 * c.x) / c.w}%`, top: `${(-100 * c.y) / c.h}%` }}
        />
      </span>
    </span>
  );
}

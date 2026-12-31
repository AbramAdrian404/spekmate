import FRAMES from "./photo-frames.json";

/**
 * Where the laptop is inside each photo: left, top, width and height, as fractions of the 4:3 box the whole photo fits in.
 * Makers and shops leave very different margins, so without this a 16-inch laptop can look smaller than a 13-inch one.
 * Measured once per photo. A photo that is not in the list is shown whole, the way it came.
 */
const frames = FRAMES as unknown as Record<string, readonly [number, number, number, number]>;

/** Cut along the laptop itself instead of a rectangle: a studio floor that ends in a hard line, or a shop's frame behind it. */
const OUTLINES: Record<string, string> = {
  "https://psrefstuff.lenovo.com/syspool/Sys/Image/IdeaPad/IdeaPad_Slim_5_14AKP10/Compressedimage/IdeaPad_Slim_5_14AKP10_CT1_01.png":
    "polygon(79.9% 7.5%, 81.2% 61.5%, 51.3% 92.2%, 18.8% 90.3%, 18.8% 86.8%, 44.8% 64%, 45.2% 25.5%)",
  "https://megacom.id/wp-content/uploads/2025/03/No-FingerPrint-1200x1200.jpg":
    "polygon(16.0% 23.9%, 84.9% 23.9%, 84.9% 24.8%, 78.0% 33.0%, 78.0% 83.7%, 77.5% 84.1%, 23.4% 84.1%, 23.0% 83.7%, 23.0% 33.3%, 16.0% 24.9%)",
};

const MAX_ZOOM = 1.9;
/** Room kept around the laptop, so a soft edge or its shadow is not cut hard. */
const MARGIN = 0.02;

export interface PhotoFrame {
  /** Moves and scales the photo so that every laptop fills the box about equally and stands on the same line. */
  transform: string;
  /** Leaves out what stands beside the laptop: chip logos, a shop's caption, the edge of a studio floor. */
  clipPath: string;
  zoom: number;
}

export function photoFrame(url: string): PhotoFrame | null {
  const frame = frames[url];
  if (!frame) return null;
  const [left, top, width, height] = frame;
  const zoom = Math.min(0.96 / width, 0.9 / height, MAX_ZOOM);
  const percent = (value: number) => `${(value * 100).toFixed(2)}%`;
  const edge = (value: number) => percent(Math.max(0, value - MARGIN));
  return {
    transform: `translate(${percent(0.5 - zoom * (left + width / 2))}, ${percent(0.96 - zoom * (top + height))}) scale(${zoom.toFixed(3)})`,
    clipPath: OUTLINES[url] ?? `inset(${edge(top)} ${edge(1 - left - width)} ${edge(1 - top - height)} ${edge(left)})`,
    zoom,
  };
}

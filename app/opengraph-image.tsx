import { OG_SIZE, renderOg } from "@/lib/og";

export const alt = "RCintel Design Studio: brand, product and web design";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return renderOg({
    kicker: "Racing + Intelligence",
    title: "Brand, product and web design, from Figma to production.",
    footer: "Founded by Devarsh Kotak, India, working worldwide",
  });
}

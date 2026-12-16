import { OG_SIZE, renderOg } from "@/lib/og";

export const alt = "Mantissa: brand and UI/UX design studio";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return renderOg({
    kicker: "Design studio, India",
    title: "I design the details a fan would check.",
    footer: "Founded by Devarsh Kotak, India, working worldwide",
  });
}

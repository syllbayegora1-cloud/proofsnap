import { toPng } from "html-to-image";

export async function exportTestimonialPng(element: HTMLElement, filename = "proofsnap-temoignage.png") {
  const dataUrl = await toPng(element, { pixelRatio: 3, cacheBust: true, backgroundColor: "#ffffff" });
  const link = document.createElement("a");
  link.download = filename;
  link.href = dataUrl;
  link.click();
}

import { toPng } from "html-to-image";

export async function exportMapImage(
  elementId: string,
  filename: string
): Promise<void> {
  const element = document.getElementById(elementId);
  if (!element) throw new Error("Map element not found");

  const dataUrl = await toPng(element, {
    quality: 0.95,
    backgroundColor: "#ffffff",
  });

  const a = document.createElement("a");
  a.href = dataUrl;
  a.download = `${filename.replace(/[^a-zA-Z0-9]/g, "_")}.png`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

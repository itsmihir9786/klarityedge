import fs from "node:fs/promises";
import path from "node:path";
import QRCode from "qrcode";

export const QUESTIONNAIRE_QR_URL =
  "https://www.klarityedgellp.com/start?utm_source=qr&utm_medium=offline&utm_campaign=questionnaire";

async function generateQrAssets() {
  const outDir = path.join(process.cwd(), "public", "qr");
  await fs.mkdir(outDir, { recursive: true });

  const pngPath = path.join(outDir, "klarity-start-qr.png");
  const svgPath = path.join(outDir, "klarity-start-qr.svg");

  const qrOptions: QRCode.QRCodeToFileOptions = {
    errorCorrectionLevel: "H",
    margin: 4,
    width: 1024,
    color: {
      dark: "#000000",
      light: "#FFFFFF",
    },
  };

  await QRCode.toFile(pngPath, QUESTIONNAIRE_QR_URL, {
    ...qrOptions,
    type: "png",
  });

  const svgMarkup = await QRCode.toString(QUESTIONNAIRE_QR_URL, {
    errorCorrectionLevel: "H",
    margin: 4,
    width: 1024,
    type: "svg",
    color: {
      dark: "#000000",
      light: "#FFFFFF",
    },
  });

  await fs.writeFile(svgPath, svgMarkup, "utf8");

  console.log(`Generated QR PNG: ${pngPath}`);
  console.log(`Generated QR SVG: ${svgPath}`);
  console.log(`Target URL: ${QUESTIONNAIRE_QR_URL}`);
}

generateQrAssets().catch((error) => {
  console.error("Failed to generate QR assets:", error);
  process.exit(1);
});

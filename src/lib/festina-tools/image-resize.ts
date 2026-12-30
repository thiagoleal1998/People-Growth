// Redimensiona/comprime uma foto inteiramente no navegador (canvas) antes
// de embuti-la no PDF — sem isso, fotos de celular sem redimensionar
// geram PDFs de dezenas de MB (ver riscos no plano). Mesma técnica de
// <canvas> já usada em src/components/admin/ImageCropper.tsx, mas sem
// upload nenhum: a imagem nunca sai do navegador do visitante.
const MAX_DIMENSION = 1600;
const JPEG_QUALITY = 0.78;

export function resizeImageFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      const scale = Math.min(1, MAX_DIMENSION / Math.max(img.width, img.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        reject(new Error("Canvas indisponível."));
        return;
      }
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      resolve(canvas.toDataURL("image/jpeg", JPEG_QUALITY));
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("Não foi possível ler a imagem."));
    };
    img.src = objectUrl;
  });
}

// A phone photo is several megabytes; what a reviewer needs is a legible picture. It is shrunk in the browser before it is sent.
const MAX_SIDE = 1400;

export const asDataUrl = (blob: Blob) => new Promise<string>((resolve, reject) => {
  const reader = new FileReader();
  reader.onload = () => resolve(String(reader.result));
  reader.onerror = () => reject(new Error('Không đọc được ảnh.'));
  reader.readAsDataURL(blob);
});

/** The picture as a data URL no larger than `limit` bytes. */
export async function shrinkPhoto(file: File, limit = 450_000): Promise<string> {
  if (!/^image\/(jpeg|png|webp)$/.test(file.type)) throw new Error('Chỉ nhận ảnh JPG, PNG hoặc WebP.');
  if (file.size <= limit) return asDataUrl(file);
  const bitmap = await createImageBitmap(file).catch(() => { throw new Error('Không đọc được ảnh “' + file.name + '”.'); });
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Trình duyệt không xử lý được ảnh này.');
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  for (const quality of [0.82, 0.7, 0.55, 0.4]) {
    const url = canvas.toDataURL('image/jpeg', quality);
    if (url.length * 0.75 <= limit) return url;
  }
  throw new Error('Ảnh “' + file.name + '” quá lớn, hãy chụp lại hoặc chọn ảnh nhỏ hơn.');
}

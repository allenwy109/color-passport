export async function preparePhoto(file: File) {
  const image = await createImageBitmap(file);
  const canvas = document.createElement("canvas");
  const scale = Math.min(1, 1024 / Math.max(image.width, image.height));
  canvas.width = Math.max(1, Math.round(image.width * scale));
  canvas.height = Math.max(1, Math.round(image.height * scale));
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
  ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
  image.close();
  function average(x: number, y: number) {
    const w = Math.ceil(canvas.width * 0.06),
      h = Math.ceil(canvas.height * 0.05);
    const { data } = ctx.getImageData(
      Math.floor(canvas.width * x),
      Math.floor(canvas.height * y),
      w,
      h,
    );
    const rgb = [0, 0, 0];
    for (let i = 0; i < data.length; i += 4)
      for (let k = 0; k < 3; k++) rgb[k] += data[i + k];
    return rgb.map((n) => Math.round(n / (w * h)));
  }
  const left = average(0.38, 0.5),
    right = average(0.56, 0.5);
  const skinStats = {
    skin: left.map((n, i) => (n + right[i]) / 2),
    hair: average(0.47, 0.14),
  };
  const imageBase64 = canvas.toDataURL("image/jpeg", 0.82).split(",")[1];
  canvas.width = canvas.height = 0;
  return { skinStats, imageBase64 };
}

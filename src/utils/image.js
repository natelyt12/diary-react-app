// Đọc File ảnh thành Data URL nguyên bản (dùng cho GIF/SVG hoặc khi không cần nén)
function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error("Không thể đọc tệp ảnh."));
    reader.readAsDataURL(file);
  });
}

// Nén và thu nhỏ ảnh bằng canvas ẩn, trả về Data URL (ưu tiên WebP để giữ nền trong suốt và nhẹ hơn JPEG)
export async function resizeImageToDataUrl(
  file,
  { maxWidth = 1280, maxHeight = 1280, quality = 0.82 } = {},
) {
  if (file.type === "image/gif" || file.type === "image/svg+xml") {
    return readFileAsDataUrl(file);
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error("Không thể tải ảnh."));
      image.src = objectUrl;
    });

    // Chỉ thu nhỏ nếu ảnh lớn hơn giới hạn, giữ nguyên tỷ lệ khung hình
    const scale = Math.min(1, maxWidth / img.width, maxHeight / img.height);
    const width = Math.max(1, Math.round(img.width * scale));
    const height = Math.max(1, Math.round(img.height * scale));

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext("2d");
    if (!ctx) {
      return readFileAsDataUrl(file);
    }

    ctx.drawImage(img, 0, 0, width, height);

    const webpDataUrl = canvas.toDataURL("image/webp", quality);
    // Trình duyệt không hỗ trợ xuất WebP sẽ trả về image/png; khi đó fallback sang JPEG
    if (webpDataUrl.startsWith("data:image/webp")) {
      return webpDataUrl;
    }
    return canvas.toDataURL("image/jpeg", quality);
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

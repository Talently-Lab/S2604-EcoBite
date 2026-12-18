/** An absolute `http://` or `https://` URL, as the backend requires for images. */
export function isHttpUrl(value: string): boolean {
  try {
    return ["http:", "https:"].includes(new URL(value).protocol);
  } catch {
    return false;
  }
}

const IMAGE_CHECK_MS = 8000;

/**
 * Whether the browser can show the URL as an image. Catches links to a web
 * page (an Unsplash or Google Images result) instead of the image itself.
 */
export function loadsAsImage(url: string): Promise<boolean> {
  return new Promise((resolve) => {
    const image = new Image();
    const timer = window.setTimeout(() => finish(false), IMAGE_CHECK_MS);
    function finish(ok: boolean) {
      window.clearTimeout(timer);
      image.onload = image.onerror = null;
      resolve(ok);
    }
    image.onload = () => finish(image.naturalWidth > 0);
    image.onerror = () => finish(false);
    image.src = url;
  });
}

export const notAnImageError =
  "Esa URL no abre una imagen. Abrí la foto, hacé clic derecho → \"Copiar dirección de imagen\" y pegala acá";

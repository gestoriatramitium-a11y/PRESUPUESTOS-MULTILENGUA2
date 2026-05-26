export async function applyImageTransforms(sourceUrl, transforms = {}, options = {}) {
  const image = await loadImage(sourceUrl);
  const crop = transforms.crop ?? { top: 0, right: 0, bottom: 0, left: 0 };
  const sourceWidth = image.naturalWidth || image.width;
  const sourceHeight = image.naturalHeight || image.height;
  const cropLeft = Math.round((crop.left / 100) * sourceWidth);
  const cropTop = Math.round((crop.top / 100) * sourceHeight);
  const cropRight = Math.round((crop.right / 100) * sourceWidth);
  const cropBottom = Math.round((crop.bottom / 100) * sourceHeight);
  const croppedWidth = Math.max(1, sourceWidth - cropLeft - cropRight);
  const croppedHeight = Math.max(1, sourceHeight - cropTop - cropBottom);
  const autoDeskew = options.forOcr && transforms.autoDeskew !== false ? estimateDeskew(image, cropLeft, cropTop, croppedWidth, croppedHeight) : 0;
  const angle = ((transforms.rotation || 0) + (transforms.skew || 0) + autoDeskew) * (Math.PI / 180);
  const sin = Math.abs(Math.sin(angle));
  const cos = Math.abs(Math.cos(angle));
  const canvas = document.createElement('canvas');
  canvas.width = Math.ceil(croppedWidth * cos + croppedHeight * sin);
  canvas.height = Math.ceil(croppedWidth * sin + croppedHeight * cos);

  const context = canvas.getContext('2d', { willReadFrequently: true });
  context.fillStyle = '#ffffff';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.translate(canvas.width / 2, canvas.height / 2);
  context.rotate(angle);
  context.filter = `contrast(${transforms.contrast ?? 120}%) brightness(${transforms.brightness ?? 106}%)`;
  context.drawImage(
    image,
    cropLeft,
    cropTop,
    croppedWidth,
    croppedHeight,
    -croppedWidth / 2,
    -croppedHeight / 2,
    croppedWidth,
    croppedHeight
  );

  if (options.forOcr || transforms.normalize) {
    normalizeCanvas(context, canvas.width, canvas.height, transforms.denoise !== false);
  } else if (transforms.denoise) {
    denoiseCanvas(context, canvas.width, canvas.height);
  }

  return canvas.toDataURL('image/png');
}

function estimateDeskew(image, cropLeft, cropTop, width, height) {
  const maxWidth = 420;
  const scale = Math.min(1, maxWidth / width);
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(width * scale));
  canvas.height = Math.max(1, Math.round(height * scale));
  const context = canvas.getContext('2d', { willReadFrequently: true });
  context.fillStyle = '#ffffff';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(image, cropLeft, cropTop, width, height, 0, 0, canvas.width, canvas.height);
  const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
  const darkPixels = collectDarkPixels(imageData, canvas.width, canvas.height);

  if (darkPixels.length < 80) return 0;

  let bestAngle = 0;
  let bestScore = -Infinity;

  for (let angle = -6; angle <= 6; angle += 1) {
    const score = scoreTextLineAlignment(darkPixels, angle, canvas.height);
    if (score > bestScore) {
      bestScore = score;
      bestAngle = angle;
    }
  }

  return -bestAngle;
}

function collectDarkPixels(imageData, width, height) {
  const pixels = [];
  const data = imageData.data;
  const step = Math.max(1, Math.floor(Math.max(width, height) / 180));

  for (let y = 0; y < height; y += step) {
    for (let x = 0; x < width; x += step) {
      const index = (y * width + x) * 4;
      const gray = data[index] * 0.3 + data[index + 1] * 0.59 + data[index + 2] * 0.11;
      if (gray < 165) pixels.push({ x, y });
    }
  }

  return pixels;
}

function scoreTextLineAlignment(pixels, angle, height) {
  const radians = angle * (Math.PI / 180);
  const sin = Math.sin(radians);
  const cos = Math.cos(radians);
  const bins = new Array(height + 20).fill(0);

  pixels.forEach(({ x, y }) => {
    const rotatedY = Math.round(x * sin + y * cos) + 10;
    if (rotatedY >= 0 && rotatedY < bins.length) bins[rotatedY] += 1;
  });

  return bins.reduce((sum, value, index) => {
    const previous = bins[index - 1] || 0;
    return sum + Math.max(0, value - previous) ** 2;
  }, 0);
}

function normalizeCanvas(context, width, height, shouldDenoise) {
  const imageData = context.getImageData(0, 0, width, height);
  const data = imageData.data;
  let total = 0;

  for (let index = 0; index < data.length; index += 4) {
    total += data[index] * 0.3 + data[index + 1] * 0.59 + data[index + 2] * 0.11;
  }

  const average = total / (data.length / 4);
  const threshold = Math.max(118, Math.min(210, average * 0.92));

  for (let index = 0; index < data.length; index += 4) {
    const gray = data[index] * 0.3 + data[index + 1] * 0.59 + data[index + 2] * 0.11;
    const normalized = shouldDenoise ? (gray > threshold ? 255 : gray < threshold - 55 ? 0 : gray) : gray;
    data[index] = normalized;
    data[index + 1] = normalized;
    data[index + 2] = normalized;
  }

  context.putImageData(imageData, 0, 0);
}

function denoiseCanvas(context, width, height) {
  const imageData = context.getImageData(0, 0, width, height);
  const data = imageData.data;
  for (let index = 0; index < data.length; index += 4) {
    const gray = data[index] * 0.3 + data[index + 1] * 0.59 + data[index + 2] * 0.11;
    const adjusted = gray > 212 ? 255 : gray < 72 ? 0 : gray;
    data[index] = adjusted;
    data[index + 1] = adjusted;
    data[index + 2] = adjusted;
  }
  context.putImageData(imageData, 0, 0);
}

function loadImage(sourceUrl) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = sourceUrl;
  });
}

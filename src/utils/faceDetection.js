import * as faceapi from '@vladmandic/face-api';

const MODEL_URL = 'https://cdn.jsdelivr.net/npm/@vladmandic/face-api@1.7.14/model';
const DISPLAY_WIDTH = 500;

let modelsLoaded = false;

export async function loadFaceModels() {
  if (modelsLoaded) {
    return;
  }

  await faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL);
  modelsLoaded = true;
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => {
      reject(new Error('Unable to load image. Try a direct image URL that allows cross-origin access.'));
    };
    img.src = src;
  });
}

export async function detectFaceInImage(imageUrl) {
  await loadFaceModels();
  const img = await loadImage(imageUrl);
  const detection = await faceapi.detectSingleFace(
    img,
    new faceapi.TinyFaceDetectorOptions()
  );

  if (!detection) {
    return null;
  }

  const scale = DISPLAY_WIDTH / img.naturalWidth;
  const displayHeight = img.naturalHeight * scale;
  const { x, y, width, height } = detection.box;

  return {
    leftCol: x * scale,
    topRow: y * scale,
    rightCol: DISPLAY_WIDTH - (x + width) * scale,
    bottomRow: displayHeight - (y + height) * scale,
  };
}

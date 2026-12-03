import * as THREE from 'three';

export interface ProceduralTexturePack {
  roadCobbleMap: THREE.CanvasTexture;
  plazaStoneMap: THREE.CanvasTexture;
  snowBumpMap: THREE.CanvasTexture;
  woodPlankMap: THREE.CanvasTexture;
  masonryMap: THREE.CanvasTexture;
  hazardStripeMap: THREE.CanvasTexture;
  contactShadowMap: THREE.CanvasTexture;
  dispose: () => void;
}

export function createProceduralTextures(maxAnisotropy: number): ProceduralTexturePack {
  const anisotropy = Math.max(1, Math.min(8, maxAnisotropy));

  // 1. Cozy winter wet-slate cobblestone & wintry avenue texture
  const roadCanvas = document.createElement('canvas');
  roadCanvas.width = 512;
  roadCanvas.height = 512;
  const rCtx = roadCanvas.getContext('2d')!;
  rCtx.fillStyle = '#364152';
  rCtx.fillRect(0, 0, 512, 512);

  const rows = 8;
  const cols = 8;
  const cellW = 512 / cols;
  const cellH = 512 / rows;
  for (let y = 0; y < rows; y++) {
    const offset = (y % 2) * (cellW * 0.5);
    for (let x = -1; x <= cols; x++) {
      const shade = 62 + ((x * 17 + y * 31) % 18);
      const blue = shade + 18;
      rCtx.fillStyle = `rgb(${shade}, ${shade + 8}, ${blue})`;
      const px = x * cellW + offset + 3;
      const py = y * cellH + 3;
      rCtx.beginPath();
      rCtx.roundRect(px, py, cellW - 6, cellH - 6, 8);
      rCtx.fill();

      rCtx.fillStyle = 'rgba(215, 232, 250, 0.16)';
      rCtx.fillRect(px + 4, py + 2, cellW - 14, 4);
    }
  }
  // Subtle frost edge dust & crosswalk/lane seam lines
  rCtx.fillStyle = 'rgba(226, 238, 252, 0.12)';
  for (let i = 0; i < 4; i++) {
    rCtx.fillRect(i * 128 + 18, 250, 42, 8);
    rCtx.fillRect(250, i * 128 + 18, 8, 42);
  }

  const roadCobbleMap = new THREE.CanvasTexture(roadCanvas);
  roadCobbleMap.colorSpace = THREE.SRGBColorSpace;
  roadCobbleMap.wrapS = THREE.RepeatWrapping;
  roadCobbleMap.wrapT = THREE.RepeatWrapping;
  roadCobbleMap.repeat.set(22, 22);
  roadCobbleMap.anisotropy = anisotropy;

  // 2. Warm herringbone / stone plaza tile map
  const plazaCanvas = document.createElement('canvas');
  plazaCanvas.width = 512;
  plazaCanvas.height = 512;
  const pCtx = plazaCanvas.getContext('2d')!;
  pCtx.fillStyle = '#534f4f';
  pCtx.fillRect(0, 0, 512, 512);

  for (let y = 0; y < 8; y++) {
    for (let x = 0; x < 8; x++) {
      const warm = 98 + ((x * 23 + y * 13) % 24);
      pCtx.fillStyle = `rgb(${warm + 12}, ${warm + 5}, ${warm - 2})`;
      pCtx.beginPath();
      pCtx.roundRect(x * 64 + 3, y * 64 + 3, 58, 58, 6);
      pCtx.fill();
      pCtx.strokeStyle = 'rgba(255, 244, 224, 0.14)';
      pCtx.lineWidth = 2;
      pCtx.stroke();
    }
  }

  const plazaStoneMap = new THREE.CanvasTexture(plazaCanvas);
  plazaStoneMap.colorSpace = THREE.SRGBColorSpace;
  plazaStoneMap.wrapS = THREE.RepeatWrapping;
  plazaStoneMap.wrapT = THREE.RepeatWrapping;
  plazaStoneMap.repeat.set(6, 6);
  plazaStoneMap.anisotropy = anisotropy;

  // 3. Linear grayscale snow crystal micro-relief bump map (NoColorSpace)
  const snowCanvas = document.createElement('canvas');
  snowCanvas.width = 256;
  snowCanvas.height = 256;
  const sCtx = snowCanvas.getContext('2d')!;
  sCtx.fillStyle = '#888888';
  sCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2000; i++) {
    const x = (Math.sin(i * 19.13) * 0.5 + 0.5) * 256;
    const y = (Math.cos(i * 47.71) * 0.5 + 0.5) * 256;
    const r = 1 + (i % 4);
    const val = i % 2 === 0 ? 195 : 95;
    sCtx.fillStyle = `rgba(${val},${val},${val},0.28)`;
    sCtx.beginPath();
    sCtx.arc(x, y, r, 0, Math.PI * 2);
    sCtx.fill();
  }
  const snowBumpMap = new THREE.CanvasTexture(snowCanvas);
  snowBumpMap.wrapS = THREE.RepeatWrapping;
  snowBumpMap.wrapT = THREE.RepeatWrapping;
  snowBumpMap.repeat.set(4, 4);
  snowBumpMap.anisotropy = anisotropy;

  // 4. Warm cedar wood plank map
  const woodCanvas = document.createElement('canvas');
  woodCanvas.width = 256;
  woodCanvas.height = 256;
  const wCtx = woodCanvas.getContext('2d')!;
  wCtx.fillStyle = '#8c5a38';
  wCtx.fillRect(0, 0, 256, 256);
  for (let row = 0; row < 6; row++) {
    const y = row * (256 / 6);
    const tint = (row % 3) * 8;
    wCtx.fillStyle = `rgb(${142 + tint}, ${92 + tint}, ${58 + tint})`;
    wCtx.fillRect(0, y + 2, 256, 256 / 6 - 4);
    wCtx.fillStyle = 'rgba(60, 32, 16, 0.25)';
    wCtx.fillRect(0, y, 256, 2);
  }
  const woodPlankMap = new THREE.CanvasTexture(woodCanvas);
  woodPlankMap.colorSpace = THREE.SRGBColorSpace;
  woodPlankMap.wrapS = THREE.RepeatWrapping;
  woodPlankMap.wrapT = THREE.RepeatWrapping;
  woodPlankMap.anisotropy = anisotropy;

  // 5. Architectural city masonry / facade panel texture
  const brickCanvas = document.createElement('canvas');
  brickCanvas.width = 256;
  brickCanvas.height = 256;
  const bCtx = brickCanvas.getContext('2d')!;
  bCtx.fillStyle = '#d8dee6';
  bCtx.fillRect(0, 0, 256, 256);
  for (let r = 0; r < 12; r++) {
    const y = r * (256 / 12);
    const offset = (r % 2) * 16;
    for (let c = -1; c < 8; c++) {
      const v = 205 + ((c * 13 + r * 29) % 24);
      bCtx.fillStyle = `rgb(${v}, ${v + 2}, ${v + 4})`;
      bCtx.fillRect(c * 32 + offset + 2, y + 2, 28, 256 / 12 - 4);
    }
  }
  const masonryMap = new THREE.CanvasTexture(brickCanvas);
  masonryMap.colorSpace = THREE.SRGBColorSpace;
  masonryMap.wrapS = THREE.RepeatWrapping;
  masonryMap.wrapT = THREE.RepeatWrapping;
  masonryMap.repeat.set(2, 3);
  masonryMap.anisotropy = anisotropy;

  // 6. Plow hazard chevron stripe texture
  const hazCanvas = document.createElement('canvas');
  hazCanvas.width = 256;
  hazCanvas.height = 64;
  const hCtx = hazCanvas.getContext('2d')!;
  hCtx.fillStyle = '#f59e0b';
  hCtx.fillRect(0, 0, 256, 64);
  hCtx.fillStyle = '#1e293b';
  for (let x = -64; x < 320; x += 36) {
    hCtx.beginPath();
    hCtx.moveTo(x, 64);
    hCtx.lineTo(x + 18, 64);
    hCtx.lineTo(x + 42, 0);
    hCtx.lineTo(x + 24, 0);
    hCtx.closePath();
    hCtx.fill();
  }
  const hazardStripeMap = new THREE.CanvasTexture(hazCanvas);
  hazardStripeMap.colorSpace = THREE.SRGBColorSpace;
  hazardStripeMap.wrapS = THREE.RepeatWrapping;
  hazardStripeMap.wrapT = THREE.RepeatWrapping;
  hazardStripeMap.anisotropy = anisotropy;

  // 7. Soft radial contact shadow disc
  const shadowCanvas = document.createElement('canvas');
  shadowCanvas.width = 128;
  shadowCanvas.height = 128;
  const shCtx = shadowCanvas.getContext('2d')!;
  const grad = shCtx.createRadialGradient(64, 64, 10, 64, 64, 62);
  grad.addColorStop(0, 'rgba(18, 28, 46, 0.65)');
  grad.addColorStop(0.55, 'rgba(24, 38, 60, 0.28)');
  grad.addColorStop(1, 'rgba(24, 38, 60, 0.0)');
  shCtx.fillStyle = grad;
  shCtx.fillRect(0, 0, 128, 128);
  const contactShadowMap = new THREE.CanvasTexture(shadowCanvas);
  contactShadowMap.colorSpace = THREE.SRGBColorSpace;

  return {
    roadCobbleMap,
    plazaStoneMap,
    snowBumpMap,
    woodPlankMap,
    masonryMap,
    hazardStripeMap,
    contactShadowMap,
    dispose: () => {
      roadCobbleMap.dispose();
      plazaStoneMap.dispose();
      snowBumpMap.dispose();
      woodPlankMap.dispose();
      masonryMap.dispose();
      hazardStripeMap.dispose();
      contactShadowMap.dispose();
    },
  };
}

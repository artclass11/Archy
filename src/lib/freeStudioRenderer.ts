import { parseArchitecturalGeometry } from "../../shared/opensourceArch";
import type { PlanRequest } from "../types/architecture";

export interface FreeStudioPlates {
  heroImage: string;
  interiorImage: string;
  detailImage: string;
  wideShotImage: string;
}

function makeCanvas(w = 960, h = 1200): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;
  return [canvas, ctx];
}

function drawFilmGrainAndVignette(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const vig = ctx.createRadialGradient(w * 0.5, h * 0.45, w * 0.25, w * 0.5, h * 0.5, h * 0.72);
  vig.addColorStop(0, "rgba(0,0,0,0)");
  vig.addColorStop(1, "rgba(0,0,0,0.42)");
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, w, h);
}

function drawTreeSilhouette(
  ctx: CanvasRenderingContext2D,
  x: number,
  baseY: number,
  height: number,
  color: string
) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.fillRect(x - 3, baseY - height * 0.45, 6, height * 0.45);
  ctx.beginPath();
  ctx.ellipse(x, baseY - height * 0.62, height * 0.26, height * 0.34, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(x - height * 0.14, baseY - height * 0.5, height * 0.18, height * 0.22, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function renderExteriorHero(request: PlanRequest): string {
  const geo = parseArchitecturalGeometry(request);
  const [canvas, ctx] = makeCanvas(960, 1200);
  const W = canvas.width;
  const H = canvas.height;

  // Golden-hour architectural sky gradient
  const sky = ctx.createLinearGradient(0, 0, 0, H * 0.68);
  sky.addColorStop(0, "#101624");
  sky.addColorStop(0.55, "#2c3448");
  sky.addColorStop(0.85, "#876349");
  sky.addColorStop(1, "#cfa275");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H * 0.68);

  // Horizon atmospheric glow
  const sunGlow = ctx.createRadialGradient(W * 0.76, H * 0.58, 12, W * 0.76, H * 0.58, 380);
  sunGlow.addColorStop(0, "rgba(255, 224, 170, 0.55)");
  sunGlow.addColorStop(1, "rgba(255, 224, 170, 0)");
  ctx.fillStyle = sunGlow;
  ctx.fillRect(0, 0, W, H * 0.7);

  // Background tree silhouettes
  drawTreeSilhouette(ctx, 110, H * 0.64, 240, "#151920");
  drawTreeSilhouette(ctx, 175, H * 0.65, 190, "#191e26");
  drawTreeSilhouette(ctx, 845, H * 0.64, 220, "#151920");

  // Ground plane
  const groundGrad = ctx.createLinearGradient(0, H * 0.63, 0, H);
  groundGrad.addColorStop(0, "#1d1f1c");
  groundGrad.addColorStop(1, "#090a0b");
  ctx.fillStyle = groundGrad;
  ctx.fillRect(0, H * 0.63, W, H * 0.37);

  // Reflection Pool (foreground)
  if (geo.hasPool || geo.hasCourtyard) {
    const poolGrad = ctx.createLinearGradient(0, H * 0.69, 0, H * 0.91);
    poolGrad.addColorStop(0, "#1d3847");
    poolGrad.addColorStop(1, "#0b171f");
    ctx.fillStyle = poolGrad;
    ctx.beginPath();
    ctx.moveTo(110, H * 0.72);
    ctx.lineTo(840, H * 0.72);
    ctx.lineTo(910, H * 0.92);
    ctx.lineTo(40, H * 0.92);
    ctx.closePath();
    ctx.fill();

    // Subtle warm window reflection in water
    const refGrad = ctx.createLinearGradient(0, H * 0.72, 0, H * 0.89);
    refGrad.addColorStop(0, "rgba(255, 198, 122, 0.32)");
    refGrad.addColorStop(1, "rgba(255, 198, 122, 0)");
    ctx.fillStyle = refGrad;
    ctx.fillRect(280, H * 0.72, 340, H * 0.17);
  }

  // Stone plinth
  ctx.fillStyle = "#b7afa2";
  ctx.fillRect(110, H * 0.625, 740, 26);
  ctx.fillStyle = "#7a7369";
  ctx.fillRect(110, H * 0.645, 740, 8);

  // Ground floor monolithic volume
  const gfTop = geo.floors > 1 ? H * 0.45 : H * 0.41;
  const gfBottom = H * 0.625;
  ctx.fillStyle = geo.concreteHex;
  ctx.fillRect(145, gfTop, 250, gfBottom - gfTop);

  // Warm illuminated glass living pavilion
  const glassX = 395;
  const glassW = 340;
  const interiorGlow = ctx.createLinearGradient(glassX, gfTop, glassX, gfBottom);
  interiorGlow.addColorStop(0, "#4c3b2c");
  interiorGlow.addColorStop(0.45, "#f0b975");
  interiorGlow.addColorStop(1, "#9a6c3c");
  ctx.fillStyle = interiorGlow;
  ctx.fillRect(glassX, gfTop + 10, glassW, gfBottom - gfTop - 10);

  // Blackened steel mullions
  ctx.fillStyle = "#141416";
  for (let i = 0; i <= 4; i++) {
    ctx.fillRect(glassX + (glassW / 4) * i - 3, gfTop + 8, 6, gfBottom - gfTop - 8);
  }

  // Timber Brise-Soleil louvers on left wing
  ctx.fillStyle = geo.timberHex;
  for (let i = 0; i < 8; i++) {
    ctx.fillRect(160 + i * 24, gfTop + 8, 9, gfBottom - gfTop - 12);
  }

  // Upper cantilevered floor
  if (geo.floors > 1) {
    const ufTop = H * 0.305;
    const ufBottom = H * 0.445;
    ctx.fillStyle = "#d8d1c4";
    ctx.fillRect(240, ufTop, 565, ufBottom - ufTop);

    // Underside shadow of cantilever
    ctx.fillStyle = "rgba(0,0,0,0.45)";
    ctx.fillRect(240, ufBottom - 10, 565, 10);

    // Upper ribbon glazing
    const upGlass = ctx.createLinearGradient(440, ufTop, 440, ufBottom);
    upGlass.addColorStop(0, "#3b4754");
    upGlass.addColorStop(0.6, "#e3ad68");
    upGlass.addColorStop(1, "#7c5c39");
    ctx.fillStyle = upGlass;
    ctx.fillRect(450, ufTop + 20, 315, ufBottom - ufTop - 36);

    ctx.fillStyle = "#141416";
    for (let i = 0; i <= 3; i++) {
      ctx.fillRect(450 + (315 / 3) * i - 2, ufTop + 20, 4, ufBottom - ufTop - 36);
    }
  }

  // Deep overhanging roof canopy slab
  const roofY = geo.floors > 1 ? H * 0.285 : H * 0.388;
  ctx.fillStyle = "#1c1d21";
  ctx.fillRect(105, roofY, 745, 22);
  ctx.fillStyle = geo.timberHex;
  ctx.fillRect(112, roofY + 20, 731, 6);

  drawFilmGrainAndVignette(ctx, W, H);
  return canvas.toDataURL("image/jpeg", 0.92);
}

function renderLivingInterior(request: PlanRequest): string {
  const geo = parseArchitecturalGeometry(request);
  const [canvas, ctx] = makeCanvas(960, 1200);
  const W = canvas.width;
  const H = canvas.height;

  // Distant twilight exterior visible through glazing
  const extSky = ctx.createLinearGradient(0, 120, 0, H * 0.68);
  extSky.addColorStop(0, "#1b283b");
  extSky.addColorStop(0.65, "#60738a");
  extSky.addColorStop(1, "#d9ad82");
  ctx.fillStyle = extSky;
  ctx.fillRect(120, 140, 720, H * 0.56);

  // Exterior pool & horizon beyond glass
  ctx.fillStyle = "#18333f";
  ctx.fillRect(120, H * 0.6, 720, 110);
  drawTreeSilhouette(ctx, 240, H * 0.61, 170, "#121820");
  drawTreeSilhouette(ctx, 730, H * 0.61, 190, "#121820");

  // Warm natural stone floor perspective
  const floorGrad = ctx.createLinearGradient(0, H * 0.68, 0, H);
  floorGrad.addColorStop(0, "#9b9387");
  floorGrad.addColorStop(1, "#35312c");
  ctx.fillStyle = floorGrad;
  ctx.beginPath();
  ctx.moveTo(120, H * 0.68);
  ctx.lineTo(840, H * 0.68);
  ctx.lineTo(W, H);
  ctx.lineTo(0, H);
  ctx.closePath();
  ctx.fill();

  // Floor joint lines (perspective)
  ctx.strokeStyle = "rgba(30,28,25,0.28)";
  ctx.lineWidth = 2;
  for (let i = -3; i <= 3; i++) {
    ctx.beginPath();
    ctx.moveTo(W / 2 + i * 110, H * 0.68);
    ctx.lineTo(W / 2 + i * 240, H);
    ctx.stroke();
  }

  // Timber slatted ceiling perspective
  ctx.fillStyle = "#2b2119";
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(W, 0);
  ctx.lineTo(840, 165);
  ctx.lineTo(120, 165);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = geo.timberHex;
  for (let i = 0; i < 12; i++) {
    const xTop = i * (W / 11);
    const xBot = 120 + i * (720 / 11);
    ctx.beginPath();
    ctx.moveTo(xTop - 6, 0);
    ctx.lineTo(xTop + 6, 0);
    ctx.lineTo(xBot + 4, 165);
    ctx.lineTo(xBot - 4, 165);
    ctx.closePath();
    ctx.fill();
  }

  // Left concrete shear wall
  const leftWall = ctx.createLinearGradient(0, 0, 140, 0);
  leftWall.addColorStop(0, "#3d3c39");
  leftWall.addColorStop(1, geo.concreteHex);
  ctx.fillStyle = leftWall;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(125, 165);
  ctx.lineTo(125, H * 0.68);
  ctx.lineTo(0, H);
  ctx.closePath();
  ctx.fill();

  // Right concrete wall
  ctx.fillStyle = "#484642";
  ctx.beginPath();
  ctx.moveTo(W, 0);
  ctx.lineTo(835, 165);
  ctx.lineTo(835, H * 0.68);
  ctx.lineTo(W, H);
  ctx.closePath();
  ctx.fill();

  // Curtain wall mullions
  ctx.fillStyle = "#121316";
  ctx.fillRect(120, 160, 720, 14);
  ctx.fillRect(120, H * 0.675, 720, 12);
  for (let i = 1; i <= 3; i++) {
    ctx.fillRect(120 + i * 180 - 5, 165, 10, H * 0.68 - 165);
  }

  // Sunbeam cast across floor
  const beam = ctx.createLinearGradient(250, H * 0.68, 600, H);
  beam.addColorStop(0, "rgba(255, 223, 176, 0.34)");
  beam.addColorStop(1, "rgba(255, 223, 176, 0)");
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(300, H * 0.68);
  ctx.lineTo(660, H * 0.68);
  ctx.lineTo(820, H);
  ctx.lineTo(140, H);
  ctx.closePath();
  ctx.fill();

  // Minimalist low architectural sofa + coffee table silhouette
  ctx.fillStyle = "#d8d2c7";
  ctx.fillRect(260, H * 0.72, 420, 56);
  ctx.fillStyle = "#c2bab0";
  ctx.fillRect(260, H * 0.695, 420, 30);
  ctx.fillStyle = "#1c1917";
  ctx.fillRect(350, H * 0.805, 240, 26);

  // Warm sculptural pendant light
  ctx.strokeStyle = "#18181b";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(W / 2, 0);
  ctx.lineTo(W / 2, 270);
  ctx.stroke();
  ctx.fillStyle = "#e2c082";
  ctx.fillRect(W / 2 - 90, 270, 180, 10);

  drawFilmGrainAndVignette(ctx, W, H);
  return canvas.toDataURL("image/jpeg", 0.92);
}

function renderMaterialDetail(request: PlanRequest): string {
  const geo = parseArchitecturalGeometry(request);
  const [canvas, ctx] = makeCanvas(960, 1200);
  const W = canvas.width;
  const H = canvas.height;

  // Background board-formed concrete panel
  const concGrad = ctx.createLinearGradient(0, 0, W, H);
  concGrad.addColorStop(0, "#7f7e79");
  concGrad.addColorStop(1, "#4e4d49");
  ctx.fillStyle = concGrad;
  ctx.fillRect(0, 0, W, H);

  // Horizontal board-form formwork seams & subtle tie-holes
  ctx.strokeStyle = "rgba(25,25,25,0.28)";
  ctx.lineWidth = 2;
  for (let y = 80; y < H; y += 140) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();

    ctx.fillStyle = "rgba(20,20,20,0.45)";
    ctx.beginPath();
    ctx.arc(160, y + 70, 8, 0, Math.PI * 2);
    ctx.arc(460, y + 70, 8, 0, Math.PI * 2);
    ctx.fill();
  }

  // Deep shadow-gap anodized bronze reveal
  ctx.fillStyle = "#161618";
  ctx.fillRect(540, 0, 24, H);

  // Vertical oiled timber brise-soleil slats on right half
  ctx.fillStyle = "#2b1d12";
  ctx.fillRect(564, 0, W - 564, H);
  for (let i = 0; i < 6; i++) {
    const x = 585 + i * 64;
    const slatGrad = ctx.createLinearGradient(x, 0, x + 38, 0);
    slatGrad.addColorStop(0, geo.timberHex);
    slatGrad.addColorStop(1, "#3b2413");
    ctx.fillStyle = slatGrad;
    ctx.fillRect(x, 0, 38, H);
  }

  // Diagonal raking afternoon sunlight & louver shadow cast onto concrete
  ctx.save();
  ctx.fillStyle = "rgba(255, 222, 173, 0.22)";
  for (let i = 0; i < 6; i++) {
    const y0 = 120 + i * 170;
    ctx.beginPath();
    ctx.moveTo(0, y0);
    ctx.lineTo(540, y0 + 130);
    ctx.lineTo(540, y0 + 210);
    ctx.lineTo(0, y0 + 80);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // Limestone coping ledge at bottom
  ctx.fillStyle = "#cfc7b9";
  ctx.fillRect(0, H - 180, W, 180);
  ctx.fillStyle = "rgba(0,0,0,0.35)";
  ctx.fillRect(0, H - 180, W, 12);

  drawFilmGrainAndVignette(ctx, W, H);
  return canvas.toDataURL("image/jpeg", 0.92);
}

function renderWideEnvironmental(request: PlanRequest): string {
  const geo = parseArchitecturalGeometry(request);
  const [canvas, ctx] = makeCanvas(960, 1200);
  const W = canvas.width;
  const H = canvas.height;

  // Deep blue-hour dusk sky
  const sky = ctx.createLinearGradient(0, 0, 0, H * 0.62);
  sky.addColorStop(0, "#070b14");
  sky.addColorStop(0.55, "#17243b");
  sky.addColorStop(0.88, "#4c5268");
  sky.addColorStop(1, "#9b7a62");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H * 0.62);

  // Distant mountain / ridge contours
  ctx.fillStyle = "#161d29";
  ctx.beginPath();
  ctx.moveTo(0, H * 0.56);
  ctx.lineTo(220, H * 0.48);
  ctx.lineTo(480, H * 0.54);
  ctx.lineTo(760, H * 0.45);
  ctx.lineTo(W, H * 0.52);
  ctx.lineTo(W, H * 0.65);
  ctx.lineTo(0, H * 0.65);
  ctx.closePath();
  ctx.fill();

  // Foreground site terrain
  const land = ctx.createLinearGradient(0, H * 0.6, 0, H);
  land.addColorStop(0, "#141816");
  land.addColorStop(1, "#060708");
  ctx.fillStyle = land;
  ctx.fillRect(0, H * 0.6, W, H * 0.4);

  // Full pavilion silhouette centered in landscape
  const cx = W * 0.5;
  const base = H * 0.63;
  // Plinth
  ctx.fillStyle = "#9e9689";
  ctx.fillRect(cx - 290, base - 16, 580, 16);
  // Lower pavilion
  ctx.fillStyle = geo.concreteHex;
  ctx.fillRect(cx - 245, base - 92, 165, 76);
  // Glowing glass heart
  ctx.fillStyle = "#f2b86d";
  ctx.fillRect(cx - 80, base - 88, 250, 72);
  // Upper level
  if (geo.floors > 1) {
    ctx.fillStyle = "#cec6b9";
    ctx.fillRect(cx - 170, base - 164, 380, 68);
    ctx.fillStyle = "#e0a55e";
    ctx.fillRect(cx - 20, base - 150, 190, 44);
  }
  // Long horizontal cantilever roof
  const rY = geo.floors > 1 ? base - 178 : base - 106;
  ctx.fillStyle = "#1a1b1f";
  ctx.fillRect(cx - 285, rY, 570, 14);

  // Landscape trees framing residence
  drawTreeSilhouette(ctx, 110, H * 0.66, 260, "#0b0e11");
  drawTreeSilhouette(ctx, 195, H * 0.67, 190, "#0f1316");
  drawTreeSilhouette(ctx, 845, H * 0.66, 250, "#0b0e11");
  drawTreeSilhouette(ctx, 770, H * 0.67, 175, "#0f1316");

  // Foreground reflective pool / gravel courtyard path
  ctx.fillStyle = "#132934";
  ctx.fillRect(cx - 150, base + 22, 340, 130);
  const waterRef = ctx.createLinearGradient(0, base + 22, 0, base + 145);
  waterRef.addColorStop(0, "rgba(242, 184, 109, 0.42)");
  waterRef.addColorStop(1, "rgba(242, 184, 109, 0)");
  ctx.fillStyle = waterRef;
  ctx.fillRect(cx - 80, base + 22, 230, 120);

  drawFilmGrainAndVignette(ctx, W, H);
  return canvas.toDataURL("image/jpeg", 0.92);
}

export function renderFreeStudioPlates(request: PlanRequest): FreeStudioPlates {
  return {
    heroImage: renderExteriorHero(request),
    interiorImage: renderLivingInterior(request),
    detailImage: renderMaterialDetail(request),
    wideShotImage: renderWideEnvironmental(request),
  };
}

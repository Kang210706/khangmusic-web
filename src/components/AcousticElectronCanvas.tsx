import { useEffect, useRef } from 'react';
import { siteConfig } from '../config/siteConfig';

interface Electron {
  x: number;
  y: number;
  vx: number;
  vy: number;
  baseVx: number;
  baseVy: number;
  depth: 0.35 | 0.7 | 1.0;
  size: number;
  spriteIdx: 0 | 1;
  energy: number;
}

interface ShockwaveSlot {
  active: boolean;
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  speed: number;
  alpha: number;
  isBurst: boolean;
}

interface PhotonSlot {
  u: number;
  speed: number;
  dir: 1 | -1;
  ribbonIdx: number;
  size: number;
}

interface SpeakerState {
  x: number;
  y: number;
  radius: number;
  barCount: number;
  phaseOffset: number;
  bars: Float32Array;
  peaks: Float32Array;
  peakVels: Float32Array;
  cosCache: Float32Array;
  sinCache: Float32Array;
}

interface RibbonSpec {
  freq: number;
  speed: number;
  baseAmp: number;
  bassAmp: number;
  alpha: number;
  lw: number;
  pluckMul: number;
}

const RIBBONS: readonly RibbonSpec[] = [
  { freq: 3.0, speed: 4.8, baseAmp: 15, bassAmp: 30, alpha: 0.28, lw: 1.2, pluckMul: 1.0 },
  { freq: 4.6, speed: -3.8, baseAmp: 10, bassAmp: 20, alpha: 0.14, lw: 0.8, pluckMul: 0.75 },
];

/**
 * Tạo sẵn offscreen radial-glow sprite 1 lần duy nhất khi mount.
 * Trong vòng lặp requestAnimationFrame tuyệt đối KHÔNG gọi createRadialGradient hay shadowBlur.
 */
function bakeRadialSprite(
  size: number,
  stops: ReadonlyArray<readonly [number, string]>
): HTMLCanvasElement {
  const half = size * 0.5;
  const off = document.createElement('canvas');
  off.width = size;
  off.height = size;
  const octx = off.getContext('2d');
  if (octx) {
    const grad = octx.createRadialGradient(half, half, 0, half, half, half);
    for (let i = 0; i < stops.length; i++) {
      grad.addColorStop(stops[i][0], stops[i][1]);
    }
    octx.fillStyle = grad;
    octx.fillRect(0, 0, size, size);
  }
  return off;
}

/**
 * Acoustic Energy Engine — Clean Studio Edition (Zero-Lag 200FPS):
 * - Bỏ cháy sáng ('lighter') ở dây sóng, vòng sóng và dây nối hạt -> chuyển sang 'source-over' dịu mắt
 * - Chỉ giữ 'lighter' cho lõi sáng của loa & hạt Electron
 * - Mật độ hạt tinh gọn (Desktop: 36, Mobile: 16), giới hạn tối đa 2 kết nối/hạt trong bán kính 105px (0.7px, alpha <= 0.14)
 * - Cầu sóng 2 dây mảnh trên Desktop (1 dây ngang nhẹ sau nút tải trên Mobile — không cắt chéo chữ)
 * - Lớp Center Reading Vignette tối mềm ở trung tâm tạo vùng thở sắc nét cho chữ
 */
export function AcousticElectronCanvas({
  liteMode = false,
  paused = false,
}: {
  liteMode?: boolean;
  paused?: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pausedRef = useRef(paused);

  useEffect(() => {
    pausedRef.current = paused;
    window.dispatchEvent(
      new CustomEvent(paused ? 'khangmusic:pause-canvas' : 'khangmusic:resume-canvas')
    );
  }, [paused]);

  useEffect(() => {
    if (liteMode) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    const cfg = siteConfig.canvasEffects;
    const MAX_ELECTRONS = cfg.desktopElectrons; // 36
    const SHOCKWAVE_POOL_SIZE = cfg.shockwavePoolSize; // 20
    const PHOTON_COUNT = cfg.photonCount; // 6
    const BAR_COUNT = 48;

    // ------------------------------------------------------------------------
    // 1. PRE-BAKED OFFSCREEN SPRITES (Tạo 1 lần duy nhất lúc mount)
    // ------------------------------------------------------------------------
    const electronSprites = [
      bakeRadialSprite(32, [
        [0, 'rgba(240, 249, 255, 1)'],
        [0.24, 'rgba(56, 189, 248, 0.9)'],
        [0.56, 'rgba(14, 165, 233, 0.22)'],
        [1, 'rgba(14, 165, 233, 0)'],
      ]),
      bakeRadialSprite(32, [
        [0, 'rgba(255, 255, 255, 1)'],
        [0.26, 'rgba(125, 211, 252, 0.88)'],
        [0.58, 'rgba(56, 189, 248, 0.2)'],
        [1, 'rgba(56, 189, 248, 0)'],
      ]),
    ];

    const speakerAuraSprite = bakeRadialSprite(256, [
      [0, 'rgba(56, 189, 248, 0.42)'],
      [0.36, 'rgba(14, 165, 233, 0.18)'],
      [0.72, 'rgba(14, 165, 233, 0.04)'],
      [1, 'rgba(5, 7, 11, 0)'],
    ]);

    const dustCapSprite = bakeRadialSprite(64, [
      [0, 'rgba(240, 249, 255, 0.92)'],
      [0.42, 'rgba(56, 189, 248, 0.58)'],
      [0.82, 'rgba(14, 165, 233, 0.12)'],
      [1, 'rgba(14, 165, 233, 0)'],
    ]);

    const photonSprite = bakeRadialSprite(24, [
      [0, 'rgba(255, 255, 255, 0.95)'],
      [0.36, 'rgba(103, 232, 249, 0.82)'],
      [0.72, 'rgba(14, 165, 233, 0.18)'],
      [1, 'rgba(14, 165, 233, 0)'],
    ]);

    // Center Reading Vignette (tạo vùng thở tối mềm phía sau chữ)
    const vignetteSprite = bakeRadialSprite(256, [
      [0, 'rgba(6, 9, 15, 0.72)'],
      [0.45, 'rgba(6, 9, 15, 0.52)'],
      [0.78, 'rgba(6, 9, 15, 0.16)'],
      [1, 'rgba(6, 9, 15, 0)'],
    ]);

    // ------------------------------------------------------------------------
    // 2. ZERO-GC OBJECT POOLS & TYPED ARRAYS
    // ------------------------------------------------------------------------
    const shockwavePool: ShockwaveSlot[] = Array.from(
      { length: SHOCKWAVE_POOL_SIZE },
      () => ({
        active: false,
        x: 0,
        y: 0,
        radius: 0,
        maxRadius: 1,
        speed: 0,
        alpha: 0,
        isBurst: false,
      })
    );
    let nextShockwaveCursor = 0;

    const depths: readonly (0.35 | 0.7 | 1.0)[] = [0.35, 0.7, 1.0];
    const electrons: Electron[] = Array.from({ length: MAX_ELECTRONS }, (_, i) => {
      const depth = depths[i % 3];
      const angle = Math.random() * Math.PI * 2;
      const speed = (9 + Math.random() * 18) * depth;
      const bvx = Math.cos(angle) * speed;
      const bvy = Math.sin(angle) * speed;
      return {
        x: 0,
        y: 0,
        vx: bvx,
        vy: bvy,
        baseVx: bvx,
        baseVy: bvy,
        depth,
        size: (5.5 + Math.random() * 5) * (0.65 + depth * 0.6),
        spriteIdx: depth === 1.0 ? 1 : 0,
        energy: Math.random() * 0.25,
      };
    });

    const renderX = new Float32Array(MAX_ELECTRONS);
    const renderY = new Float32Array(MAX_ELECTRONS);
    const connCount = new Uint8Array(MAX_ELECTRONS);

    // Batched connection segments (max 2 per electron -> max 36 segments)
    const MAX_SEGMENTS = MAX_ELECTRONS * 2;
    const segCoords = new Float32Array(MAX_SEGMENTS * 4);

    // 2 nearest electrons to pointer
    const nearX = new Float32Array(2);
    const nearY = new Float32Array(2);
    const nearDistSq = new Float32Array(2);

    const photons: PhotonSlot[] = Array.from({ length: PHOTON_COUNT }, (_, i) => ({
      u: Math.random(),
      speed: 0.22 + Math.random() * 0.28,
      dir: i % 2 === 0 ? 1 : -1,
      ribbonIdx: i % RIBBONS.length,
      size: 8 + Math.random() * 5,
    }));

    const createSpeakerSlot = (phaseOffset: number): SpeakerState => ({
      x: 0,
      y: 0,
      radius: 100,
      barCount: BAR_COUNT,
      phaseOffset,
      bars: new Float32Array(BAR_COUNT),
      peaks: new Float32Array(BAR_COUNT),
      peakVels: new Float32Array(BAR_COUNT),
      cosCache: new Float32Array(BAR_COUNT),
      sinCache: new Float32Array(BAR_COUNT),
    });
    const speakers: [SpeakerState, SpeakerState] = [
      createSpeakerSlot(0),
      createSpeakerSlot(0.35),
    ];

    // ------------------------------------------------------------------------
    // 3. VIEWPORT, PHYSICS & POINTER STATE
    // ------------------------------------------------------------------------
    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let isMobile = width < 768;
    let activeElectrons = isMobile ? cfg.mobileElectrons : cfg.desktopElectrons;
    const maxDist = cfg.connectionDistance; // 105px
    const maxDistSq = maxDist * maxDist;
    let ribbonGradient: CanvasGradient | null = null;

    let bassDisp = 0;
    let bassVel = 0;
    let bassAttackTimer = 0;

    let pluckU = 0.5;
    let pluckOffset = 0;
    let pluckVel = 0;

    const pointer = {
      x: width * 0.5,
      y: height * 0.5,
      prevY: height * 0.5,
      normX: 0,
      normY: 0,
      smoothX: 0,
      smoothY: 0,
      active: false,
      lastMoveAt: 0,
    };

    const activateShockwave = (
      x: number,
      y: number,
      startR: number,
      maxR: number,
      speed: number,
      alpha: number,
      isBurst: boolean
    ) => {
      const slot = shockwavePool[nextShockwaveCursor];
      nextShockwaveCursor = (nextShockwaveCursor + 1) % SHOCKWAVE_POOL_SIZE;
      slot.active = true;
      slot.x = x;
      slot.y = y;
      slot.radius = startR;
      slot.maxRadius = maxR;
      slot.speed = speed;
      slot.alpha = alpha;
      slot.isBurst = isBurst;
    };

    const triggerPulseBurst = (cx: number, cy: number) => {
      const maxR = Math.max(width, height) * 0.65;
      bassAttackTimer = 0.075;
      bassVel = Math.max(bassVel, 14);

      activateShockwave(cx, cy, 14, maxR, 410, 0.35, true);

      for (let i = 0; i < activeElectrons; i++) {
        const e = electrons[i];
        const dx = e.x - cx;
        const dy = e.y - cy;
        const dSq = dx * dx + dy * dy;
        const dist = dSq > 1 ? Math.sqrt(dSq) : 1;
        const boost = Math.max(0.25, 1 - dist / maxR);
        e.vx += (dx / dist) * 120 * boost * e.depth;
        e.vy += (dy / dist) * 120 * boost * e.depth;
        e.energy = Math.min(1, e.energy + 0.65 * boost);
      }
    };

    const setupCanvas = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      isMobile = width < 768;
      activeElectrons = isMobile ? cfg.mobileElectrons : cfg.desktopElectrons;

      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (!isMobile) {
        const r = Math.min(width * 0.082, height * 0.16, 114);
        speakers[0].x = width * 0.11;
        speakers[0].y = height * 0.5;
        speakers[0].radius = r;

        speakers[1].x = width * 0.89;
        speakers[1].y = height * 0.5;
        speakers[1].radius = r;
      } else {
        const r = Math.min(width, height) * 0.12;
        speakers[0].x = width * 0.12;
        speakers[0].y = height * 0.14;
        speakers[0].radius = r;

        speakers[1].x = width * 0.88;
        speakers[1].y = height * 0.86;
        speakers[1].radius = r;
      }

      const xStart = isMobile ? 0 : speakers[0].x;
      const xEnd = isMobile ? width : speakers[1].x;
      const g = ctx.createLinearGradient(xStart, 0, xEnd, 0);
      g.addColorStop(0, '#0EA5E9');
      g.addColorStop(0.5, '#38BDF8');
      g.addColorStop(1, '#0EA5E9');
      ribbonGradient = g;

      for (let i = 0; i < MAX_ELECTRONS; i++) {
        electrons[i].x = Math.random() * width;
        electrons[i].y = Math.random() * height;
      }

      for (let i = 0; i < SHOCKWAVE_POOL_SIZE; i++) {
        shockwavePool[i].active = false;
      }
      const maxR = Math.max(width, height) * (isMobile ? 0.42 : 0.5);
      for (let s = 0; s < 2; s++) {
        const sp = speakers[s];
        activateShockwave(
          sp.x,
          sp.y,
          sp.radius * 1.2,
          maxR,
          230,
          isMobile ? 0.18 : 0.28,
          false
        );
      }
    };

    setupCanvas();

    const onPointerMove = (e: PointerEvent) => {
      const dyMove = e.clientY - pointer.prevY;
      pointer.prevY = e.clientY;
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.normX = (e.clientX / width - 0.5) * 2;
      pointer.normY = (e.clientY / height - 0.5) * 2;
      pointer.active = true;
      pointer.lastMoveAt = performance.now();

      if (!isMobile) {
        const s1 = speakers[0];
        const s2 = speakers[1];
        const spanX = s2.x - s1.x;
        if (Math.abs(spanX) > 40) {
          const u = (e.clientX - s1.x) / spanX;
          if (u > 0.04 && u < 0.96) {
            const distToBridge = Math.abs(e.clientY - height * 0.5);
            if (distToBridge < 90) {
              pluckU = u;
              const impulse = Math.max(-55, Math.min(55, dyMove * 3.4));
              pluckVel += impulse * (1 - distToBridge / 90);
            }
          }
        }
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
      pointer.lastMoveAt = performance.now();
      activateShockwave(e.clientX, e.clientY, 10, 220, 320, 0.32, true);
    };

    const onPointerLeave = () => {
      pointer.active = false;
    };

    const onCustomPulse = () => {
      triggerPulseBurst(width * 0.5, height * 0.46);
    };

    let resizeTimer = 0;
    const onResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(setupCanvas, 100);
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointerup', onPointerLeave, { passive: true });
    window.addEventListener('pointercancel', onPointerLeave, { passive: true });
    window.addEventListener('blur', onPointerLeave);
    window.addEventListener('khangmusic:pulse', onCustomPulse);
    window.addEventListener('resize', onResize, { passive: true });

    let rafId = 0;
    let lastTime = performance.now();
    let elapsed = 0;
    let beatTimer = 0;

    // ------------------------------------------------------------------------
    // 4. DRAW HELPERS
    // ------------------------------------------------------------------------
    const drawSpeaker = (sp: SpeakerState, bass: number, dt: number, t: number) => {
      const r = sp.radius;
      const bounce = 1 + bass * 0.13;
      const visMul = isMobile ? 0.32 : 1.0;

      // A. Speaker Aura & Dust Cap Core -> Additive 'lighter'
      ctx.globalCompositeOperation = 'lighter';

      const auraSize = r * (4.1 + bass * 0.85);
      ctx.globalAlpha = (0.45 + bass * 0.38) * visMul;
      ctx.drawImage(
        speakerAuraSprite,
        sp.x - auraSize * 0.5,
        sp.y - auraSize * 0.5,
        auraSize,
        auraSize
      );

      const capR = r * 0.24 * (1 + bass * 0.22);
      const capDrawSize = capR * 2.3;
      ctx.globalAlpha = visMul;
      ctx.drawImage(
        dustCapSprite,
        sp.x - capDrawSize * 0.5,
        sp.y - capDrawSize * 0.5,
        capDrawSize,
        capDrawSize
      );

      // B. Rings, 48-Bar Spectrum & Peak-Hold Dots -> Clean 'source-over'
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;

      // Two counter-rotating dashed orbital rings
      ctx.save();
      ctx.translate(sp.x, sp.y);
      ctx.rotate(t * 0.32 + sp.phaseOffset);
      ctx.setLineDash([12, 18]);
      ctx.strokeStyle = `rgba(56, 189, 248, ${(0.16 + bass * 0.16) * visMul})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(0, 0, r * 1.42, 0, Math.PI * 2);
      ctx.stroke();

      ctx.rotate(-t * 0.6);
      ctx.setLineDash([5, 22]);
      ctx.strokeStyle = `rgba(125, 211, 252, ${(0.12 + bass * 0.14) * visMul})`;
      ctx.beginPath();
      ctx.arc(0, 0, r * 1.54, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Outer Rim
      const rimR = r * (1.05 + bass * 0.05);
      ctx.strokeStyle = `rgba(56, 189, 248, ${(0.28 + bass * 0.26) * visMul})`;
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, rimR, 0, Math.PI * 2);
      ctx.stroke();

      // 48-Bar Radial Spectrum + Peak-Hold Dots (toned-down alpha: 0.35 -> 0.55)
      const barBaseR = rimR + 5;
      const rotOffset = t * 0.1;
      const smoothLerp = Math.min(1, dt * 18);

      for (let i = 0; i < sp.barCount; i++) {
        const angle = (i / sp.barCount) * Math.PI * 2 + rotOffset;
        sp.cosCache[i] = Math.cos(angle);
        sp.sinCache[i] = Math.sin(angle);

        const harmonic =
          0.4 +
          0.32 * Math.sin(t * 8.0 + i * 0.65 + sp.phaseOffset * 6) +
          0.28 * Math.cos(t * 14.0 - i * 1.05);
        const targetLen = (4 + harmonic * 18) * (0.52 + bass * 1.05);

        sp.bars[i] += (targetLen - sp.bars[i]) * smoothLerp;
        const barLen = sp.bars[i];

        if (barLen >= sp.peaks[i]) {
          sp.peaks[i] = barLen + 2.2;
          sp.peakVels[i] = 0;
        } else {
          sp.peakVels[i] += 26 * dt;
          sp.peaks[i] = Math.max(barLen, sp.peaks[i] - sp.peakVels[i] * dt);
        }
      }

      ctx.lineCap = 'round';
      ctx.lineWidth = 1.65;

      ctx.strokeStyle = `rgba(56, 189, 248, ${(0.35 + bass * 0.12) * visMul})`;
      ctx.beginPath();
      for (let i = 0; i < sp.barCount; i++) {
        if (sp.bars[i] <= 17) {
          const c = sp.cosCache[i];
          const s = sp.sinCache[i];
          const tip = barBaseR + sp.bars[i];
          ctx.moveTo(sp.x + c * barBaseR, sp.y + s * barBaseR);
          ctx.lineTo(sp.x + c * tip, sp.y + s * tip);
        }
      }
      ctx.stroke();

      ctx.strokeStyle = `rgba(125, 211, 252, ${(0.45 + bass * 0.1) * visMul})`;
      ctx.beginPath();
      for (let i = 0; i < sp.barCount; i++) {
        if (sp.bars[i] > 17) {
          const c = sp.cosCache[i];
          const s = sp.sinCache[i];
          const tip = barBaseR + sp.bars[i];
          ctx.moveTo(sp.x + c * barBaseR, sp.y + s * barBaseR);
          ctx.lineTo(sp.x + c * tip, sp.y + s * tip);
        }
      }
      ctx.stroke();

      ctx.fillStyle = `rgba(224, 242, 254, ${(0.52 + bass * 0.18) * visMul})`;
      ctx.beginPath();
      for (let i = 0; i < sp.barCount; i++) {
        const pd = barBaseR + sp.peaks[i] + 3;
        const px = sp.x + sp.cosCache[i] * pd;
        const py = sp.y + sp.sinCache[i] * pd;
        ctx.moveTo(px + 1.2, py);
        ctx.arc(px, py, 1.2, 0, Math.PI * 2);
      }
      ctx.fill();

      // Mechanical Woofer Cone Rings
      ctx.strokeStyle = `rgba(56, 189, 248, ${(0.22 + bass * 0.22) * visMul})`;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      const r1 = r * 0.88 * bounce;
      const r2 = r * 0.66 * bounce;
      const r3 = r * 0.45 * bounce;
      ctx.moveTo(sp.x + r1, sp.y);
      ctx.arc(sp.x, sp.y, r1, 0, Math.PI * 2);
      ctx.moveTo(sp.x + r2, sp.y);
      ctx.arc(sp.x, sp.y, r2, 0, Math.PI * 2);
      ctx.moveTo(sp.x + r3, sp.y);
      ctx.arc(sp.x, sp.y, r3, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = `rgba(125, 211, 252, ${(0.48 + bass * 0.25) * visMul})`;
      ctx.lineWidth = 1.35;
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, capR, 0, Math.PI * 2);
      ctx.stroke();
    };

    const evaluateRibbonY = (
      rb: RibbonSpec,
      rIdx: number,
      u: number,
      baseY: number,
      bass: number,
      t: number
    ) => {
      const env = Math.sin(u * Math.PI);
      const amp = rb.baseAmp + bass * rb.bassAmp;
      const wave =
        Math.sin(u * Math.PI * rb.freq + t * rb.speed) * 0.65 +
        Math.sin(u * Math.PI * rb.freq * 1.8 - t * rb.speed * 1.2 + rIdx * 1.1) * 0.35;
      const distU = u - pluckU;
      const pluckBell = Math.exp(-(distU * distU) / 0.025);
      return baseY + (wave * amp + pluckOffset * rb.pluckMul * pluckBell) * env;
    };

    const drawWaveBridge = (bass: number, dt: number, t: number) => {
      if (!ribbonGradient) return;

      ctx.globalCompositeOperation = 'source-over';

      if (isMobile) {
        // Mobile: 1 ultra-subtle horizontal wave behind the Windows (.exe) button (no diagonal crossing text!)
        const baseY = height * 0.46;
        const segments = 56;
        ctx.strokeStyle = ribbonGradient;
        ctx.globalAlpha = 0.16;
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        for (let i = 0; i <= segments; i++) {
          const u = i / segments;
          const y = evaluateRibbonY(RIBBONS[0], 0, u, baseY, bass * 0.5, t);
          const x = u * width;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
        ctx.globalAlpha = 1;
        return;
      }

      // Desktop: 2 refined thin harmonic ribbons connecting Left & Right speakers horizontally
      const x1 = speakers[0].x;
      const x2 = speakers[1].x;
      const spanX = x2 - x1;
      const baseY = height * 0.5;
      const segments = 96;

      ctx.strokeStyle = ribbonGradient;
      for (let rIdx = 0; rIdx < RIBBONS.length; rIdx++) {
        const rb = RIBBONS[rIdx];
        ctx.globalAlpha = rb.alpha;
        ctx.lineWidth = rb.lw;
        ctx.beginPath();

        for (let i = 0; i <= segments; i++) {
          const u = i / segments;
          const px = x1 + spanX * u;
          const py = evaluateRibbonY(rb, rIdx, u, baseY, bass, t);
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();
      }

      // Subtle photons gliding along the 2 ribbons (source-over for clean restraint)
      for (let pIdx = 0; pIdx < PHOTON_COUNT; pIdx++) {
        const ph = photons[pIdx];
        ph.u += ph.speed * ph.dir * (1 + bass * 0.35) * dt;
        if (ph.u > 1) {
          ph.u = 0;
          ph.ribbonIdx = (ph.ribbonIdx + 1) % RIBBONS.length;
        } else if (ph.u < 0) {
          ph.u = 1;
          ph.ribbonIdx = (ph.ribbonIdx + 1) % RIBBONS.length;
        }

        const rb = RIBBONS[ph.ribbonIdx];
        const px = x1 + spanX * ph.u;
        const py = evaluateRibbonY(rb, ph.ribbonIdx, ph.u, baseY, bass, t);
        const half = ph.size * 0.5;
        ctx.globalAlpha = Math.sin(ph.u * Math.PI) * 0.55;
        ctx.drawImage(photonSprite, px - half, py - half, ph.size, ph.size);
      }

      ctx.globalAlpha = 1;
    };

    // ------------------------------------------------------------------------
    // 5. MAIN 200FPS RENDER LOOP
    // ------------------------------------------------------------------------
    const render = (now: number) => {
      if (pausedRef.current || document.hidden) return;
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      elapsed += dt;
      beatTimer += dt;

      if (beatTimer >= cfg.beatIntervalSec) {
        beatTimer -= cfg.beatIntervalSec;
        bassAttackTimer = 0.07;
        const maxR = Math.max(width, height) * (isMobile ? 0.42 : 0.5);
        const waveAlpha = isMobile ? 0.16 : 0.28;
        activateShockwave(
          speakers[0].x,
          speakers[0].y,
          Math.max(46, speakers[0].radius * 0.92),
          maxR,
          235,
          waveAlpha,
          false
        );
        activateShockwave(
          speakers[1].x,
          speakers[1].y,
          Math.max(46, speakers[1].radius * 0.92),
          maxR,
          235,
          waveAlpha,
          false
        );
      }

      if (bassAttackTimer > 0) {
        bassAttackTimer -= dt;
        bassVel += (1.0 - bassDisp) * 195 * dt;
      } else {
        bassVel += -bassDisp * 50 * dt;
      }
      bassVel *= Math.pow(0.75, dt * 60);
      bassDisp = Math.max(0, Math.min(1.2, bassDisp + bassVel * dt));

      pluckVel += -pluckOffset * 68 * dt;
      pluckVel *= Math.pow(0.88, dt * 60);
      pluckOffset += pluckVel * dt;

      const targetPX = pointer.active ? pointer.normX : Math.sin(elapsed * 0.35) * 0.12;
      const targetPY = pointer.active ? pointer.normY : Math.cos(elapsed * 0.28) * 0.1;
      const pLerp = Math.min(1, dt * 5);
      pointer.smoothX += (targetPX - pointer.smoothX) * pLerp;
      pointer.smoothY += (targetPY - pointer.smoothY) * pLerp;

      // Clear deep Obsidian background
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = '#05070B';
      ctx.fillRect(0, 0, width, height);

      // 1. Draw subtle Wave Bridge ('source-over')
      drawWaveBridge(bassDisp, dt, elapsed);

      // 2. Draw 2 Studio Speakers (cores 'lighter', rings/bars 'source-over')
      drawSpeaker(speakers[0], bassDisp, dt, elapsed);
      drawSpeaker(speakers[1], bassDisp, dt, elapsed);

      // 3. Draw Concentric Shockwaves ('source-over', alpha 0.12 -> 0.35)
      ctx.globalCompositeOperation = 'source-over';
      for (let i = 0; i < SHOCKWAVE_POOL_SIZE; i++) {
        const sw = shockwavePool[i];
        if (!sw.active) continue;

        sw.radius += sw.speed * dt;
        const progress = sw.radius / sw.maxRadius;
        if (progress >= 1) {
          sw.active = false;
          continue;
        }

        const fade = (1 - progress) * (1 - progress);
        const alpha = sw.alpha * fade;
        ctx.strokeStyle = sw.isBurst
          ? `rgba(125, 211, 252, ${alpha})`
          : `rgba(56, 189, 248, ${alpha})`;
        ctx.lineWidth = Math.max(0.6, (1 - progress) * (sw.isBurst ? 1.8 : 1.35));
        ctx.beginPath();
        ctx.arc(sw.x, sw.y, sw.radius, 0, Math.PI * 2);
        ctx.stroke();
      }

      if (pointer.active && now - pointer.lastMoveAt > 2500) {
        pointer.active = false;
      }

      // 4. Update Electrons & Find 2 Nearest to Pointer
      const damping = Math.pow(0.92, dt * 60);
      let nearCount = 0;
      nearDistSq[0] = 1e9;
      nearDistSq[1] = 1e9;
      const pointerRadiusSq = 165 * 165;

      for (let i = 0; i < activeElectrons; i++) {
        const e = electrons[i];
        e.energy = Math.max(0, e.energy - dt * 1.15);
        connCount[i] = 0;

        for (let sIdx = 0; sIdx < SHOCKWAVE_POOL_SIZE; sIdx++) {
          const sw = shockwavePool[sIdx];
          if (!sw.active) continue;
          const dx = e.x - sw.x;
          const dy = e.y - sw.y;
          const minR = sw.radius - 22;
          const maxR = sw.radius + 22;
          const dSq = dx * dx + dy * dy;
          if (dSq > minR * minR && dSq < maxR * maxR && dSq > 1) {
            const dist = Math.sqrt(dSq);
            const band = Math.abs(dist - sw.radius);
            const impact = (1 - band / 22) * (1 - sw.radius / sw.maxRadius);
            const push = (sw.isBurst ? 150 : 95) * impact * dt * e.depth;
            e.vx += (dx / dist) * push;
            e.vy += (dy / dist) * push;
            e.energy = Math.min(1, e.energy + impact * 0.8);
          }
        }

        const px = e.x - pointer.smoothX * 22 * e.depth;
        const py = e.y - pointer.smoothY * 18 * e.depth;
        renderX[i] = px;
        renderY[i] = py;

        if (pointer.active) {
          const dx = px - pointer.x;
          const dy = py - pointer.y;
          const dSq = dx * dx + dy * dy;
          if (dSq < pointerRadiusSq && dSq > 1) {
            const dist = Math.sqrt(dSq);
            const force = 1 - dist / 165;
            const radial = dist < 56 ? 180 * force : -48 * force;
            e.vx += ((dx / dist) * radial - (dy / dist) * 55 * force) * dt * e.depth;
            e.vy += ((dy / dist) * radial + (dx / dist) * 55 * force) * dt * e.depth;
            e.energy = Math.min(1, e.energy + force * 0.55);

            if (nearCount < 2) {
              nearX[nearCount] = px;
              nearY[nearCount] = py;
              nearDistSq[nearCount] = dSq;
              nearCount++;
            } else {
              const worstIdx = nearDistSq[1] > nearDistSq[0] ? 1 : 0;
              if (dSq < nearDistSq[worstIdx]) {
                nearX[worstIdx] = px;
                nearY[worstIdx] = py;
                nearDistSq[worstIdx] = dSq;
              }
            }
          }
        }

        e.vx = e.baseVx + (e.vx - e.baseVx) * damping;
        e.vy = e.baseVy + (e.vy - e.baseVy) * damping;
        e.x += e.vx * dt;
        e.y += e.vy * dt;

        if (e.x < -30) e.x = width + 30;
        else if (e.x > width + 30) e.x = -30;
        if (e.y < -30) e.y = height + 30;
        else if (e.y > height + 30) e.y = -30;
      }

      // 5. Batched Electron Connections (MAX 2 per electron, <= 105px, 0.7px, alpha 0.14, 'source-over')
      let segLen = 0;
      for (let i = 0; i < activeElectrons; i++) {
        if (connCount[i] >= cfg.maxConnectionsPerElectron) continue;
        const ax = renderX[i];
        const ay = renderY[i];

        // Pick closest eligible neighbors
        let best1 = -1;
        let best1Sq = maxDistSq;
        let best2 = -1;
        let best2Sq = maxDistSq;

        for (let j = i + 1; j < activeElectrons; j++) {
          if (connCount[j] >= cfg.maxConnectionsPerElectron) continue;
          const dx = ax - renderX[j];
          const dy = ay - renderY[j];
          const dSq = dx * dx + dy * dy;
          if (dSq < best1Sq) {
            best2 = best1;
            best2Sq = best1Sq;
            best1 = j;
            best1Sq = dSq;
          } else if (dSq < best2Sq) {
            best2 = j;
            best2Sq = dSq;
          }
        }

        if (best1 !== -1 && connCount[i] < cfg.maxConnectionsPerElectron) {
          connCount[i]++;
          connCount[best1]++;
          segCoords[segLen++] = ax;
          segCoords[segLen++] = ay;
          segCoords[segLen++] = renderX[best1];
          segCoords[segLen++] = renderY[best1];
        }
        if (best2 !== -1 && connCount[i] < cfg.maxConnectionsPerElectron) {
          connCount[i]++;
          connCount[best2]++;
          segCoords[segLen++] = ax;
          segCoords[segLen++] = ay;
          segCoords[segLen++] = renderX[best2];
          segCoords[segLen++] = renderY[best2];
        }
      }

      if (segLen > 0) {
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.14)';
        ctx.lineWidth = 0.7;
        ctx.beginPath();
        for (let k = 0; k < segLen; k += 4) {
          ctx.moveTo(segCoords[k], segCoords[k + 1]);
          ctx.lineTo(segCoords[k + 2], segCoords[k + 3]);
        }
        ctx.stroke();
      }

      // Subtle pointer arcs (source-over, 0.7px)
      if (pointer.active && nearCount > 0) {
        ctx.strokeStyle = 'rgba(125, 211, 252, 0.22)';
        ctx.lineWidth = 0.7;
        ctx.beginPath();
        for (let k = 0; k < nearCount; k++) {
          ctx.moveTo(pointer.x, pointer.y);
          ctx.lineTo(nearX[k], nearY[k]);
        }
        ctx.stroke();
      }

      // 6. Draw Electron Particles ('lighter' for crisp luminous dots)
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < activeElectrons; i++) {
        const e = electrons[i];
        const drawSize = e.size * (1 + e.energy * 0.8);
        const half = drawSize * 0.5;
        ctx.globalAlpha = (0.4 + e.depth * 0.42) * (0.65 + e.energy * 0.35);
        ctx.drawImage(
          electronSprites[e.spriteIdx],
          renderX[i] - half,
          renderY[i] - half,
          drawSize,
          drawSize
        );
      }
      ctx.globalAlpha = 1;

      // 7. Center Reading Vignette ('source-over' — creates calm breathing space behind text)
      ctx.globalCompositeOperation = 'source-over';
      const vW = isMobile ? width * 1.15 : Math.min(width * 0.78, 1120);
      const vH = isMobile ? height * 0.78 : height * 0.88;
      ctx.drawImage(
        vignetteSprite,
        width * 0.5 - vW * 0.5,
        height * 0.48 - vH * 0.5,
        vW,
        vH
      );

      if (!document.hidden && !pausedRef.current) {
        rafId = requestAnimationFrame(render);
      }
    };

    const syncRunState = () => {
      if (!document.hidden && !pausedRef.current) {
        lastTime = performance.now();
        cancelAnimationFrame(rafId);
        rafId = requestAnimationFrame(render);
      } else {
        cancelAnimationFrame(rafId);
      }
    };

    const onPauseEvent = () => {
      pausedRef.current = true;
      cancelAnimationFrame(rafId);
    };

    const onResumeEvent = () => {
      pausedRef.current = paused;
      syncRunState();
    };

    document.addEventListener('visibilitychange', syncRunState);
    window.addEventListener('khangmusic:pause-canvas', onPauseEvent);
    window.addEventListener('khangmusic:resume-canvas', onResumeEvent);
    if (!pausedRef.current) {
      rafId = requestAnimationFrame(render);
    }

    return () => {
      cancelAnimationFrame(rafId);
      window.clearTimeout(resizeTimer);
      document.removeEventListener('visibilitychange', syncRunState);
      window.removeEventListener('khangmusic:pause-canvas', onPauseEvent);
      window.removeEventListener('khangmusic:resume-canvas', onResumeEvent);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerLeave);
      window.removeEventListener('pointercancel', onPointerLeave);
      window.removeEventListener('blur', onPointerLeave);
      window.removeEventListener('khangmusic:pulse', onCustomPulse);
      window.removeEventListener('resize', onResize);
    };
  }, [liteMode]);

  if (liteMode) {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          backgroundColor: '#05070B',
          backgroundImage: [
            'radial-gradient(ellipse 75% 45% at 50% -5%, rgba(56, 189, 248, 0.16), transparent 68%)',
            'radial-gradient(ellipse 55% 40% at 50% 105%, rgba(14, 165, 233, 0.10), transparent 65%)',
            'radial-gradient(rgba(148, 163, 184, 0.08) 1px, transparent 1px)',
          ].join(', '),
          backgroundSize: '100% 100%, 100% 100%, 28px 28px',
        }}
      />
    );
  }

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full"
      style={{ transform: 'translateZ(0)' }}
    />
  );
}

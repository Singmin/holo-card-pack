interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  w: number;
  h: number;
  rotation: number;
  vRot: number;
  color: string;
  alpha: number;
  decay: number;
  shape: 'rect' | 'star' | 'ribbon';
  tilt: number;
  vTilt: number;
  flutterPhase: number;
}

export class ConfettiCanvas {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D | null;
  private particles: Particle[] = [];
  private rafId: number | null = null;
  private dpr = 1;
  private onResizeBound: () => void;

  constructor(host: HTMLElement = document.body) {
    this.canvas = document.createElement('canvas');
    this.canvas.className = 'fx';
    this.canvas.setAttribute('aria-hidden', 'true');
    Object.assign(this.canvas.style, {
      position: 'fixed',
      inset: '0',
      width: '100%',
      height: '100%',
      pointerEvents: 'none',
      zIndex: '60',
    });

    host.appendChild(this.canvas);
    this.ctx = this.canvas.getContext('2d');
    this.resize();

    this.onResizeBound = () => this.resize();
    window.addEventListener('resize', this.onResizeBound);
  }

  private resize(): void {
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = window.innerWidth;
    const height = window.innerHeight;
    this.canvas.width = Math.floor(width * this.dpr);
    this.canvas.height = Math.floor(height * this.dpr);
  }

  public burst(originX: number, originY: number, colors: string[]): void {
    const palette =
      colors.length > 0
        ? colors
        : ['#ff7aa8', '#ffcf6b', '#a8ff8a', '#6be2ff', '#9b8cff', '#ffffff'];
    const count = 180;

    for (let i = 0; i < count; i++) {
      const spread = (Math.random() - 0.5) * 2.25;
      const angle = -Math.PI / 2 + spread;
      const speed = 4.5 + Math.random() * 13.5;
      const kindRoll = i % 7;
      const shape: Particle['shape'] =
        kindRoll === 0 ? 'star' : kindRoll === 1 ? 'ribbon' : 'rect';
      const baseSize = 5 + Math.random() * 7;

      this.particles.push({
        x: originX + (Math.random() - 0.5) * 110,
        y: originY + (Math.random() - 0.5) * 16,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - Math.random() * 3.5,
        w: shape === 'ribbon' ? baseSize * 1.65 : baseSize,
        h: shape === 'ribbon' ? baseSize * 0.36 : baseSize * (0.55 + Math.random() * 0.35),
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.24,
        color: palette[i % palette.length],
        alpha: 1,
        decay: 0.0055 + Math.random() * 0.007,
        shape,
        tilt: Math.random() * Math.PI,
        vTilt: 0.09 + Math.random() * 0.16,
        flutterPhase: Math.random() * Math.PI * 2,
      });
    }

    if (this.rafId === null) {
      this.loop();
    }
  }

  private drawStar(ctx: CanvasRenderingContext2D, radius: number): void {
    ctx.beginPath();
    for (let i = 0; i < 4; i++) {
      const angle = (i * Math.PI) / 2;
      const midAngle = angle + Math.PI / 4;
      const ox = Math.cos(angle) * radius;
      const oy = Math.sin(angle) * radius;
      const ix = Math.cos(midAngle) * (radius * 0.32);
      const iy = Math.sin(midAngle) * (radius * 0.32);
      if (i === 0) ctx.moveTo(ox, oy);
      else ctx.lineTo(ox, oy);
      ctx.lineTo(ix, iy);
    }
    ctx.closePath();
    ctx.fill();
  }

  private loop = (): void => {
    const ctx = this.ctx;
    if (!ctx) {
      this.rafId = null;
      return;
    }

    const width = window.innerWidth;
    const height = window.innerHeight;

    ctx.save();
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.flutterPhase += 0.11;
      p.x += p.vx + Math.sin(p.flutterPhase) * 0.35;
      p.y += p.vy;
      p.vx *= 0.976;
      p.vy = p.vy * 0.978 + 0.22;
      p.rotation += p.vRot;
      p.tilt += p.vTilt;
      p.alpha -= p.decay;

      if (p.alpha <= 0 || p.y > height + 40) {
        this.particles.splice(i, 1);
        continue;
      }

      ctx.save();
      ctx.globalAlpha = Math.max(0, p.alpha);
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);
      ctx.scale(1, Math.cos(p.tilt));
      ctx.fillStyle = p.color;

      if (p.shape === 'star') {
        this.drawStar(ctx, p.w * 0.8);
      } else {
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      }
      ctx.restore();
    }

    ctx.restore();

    if (this.particles.length > 0) {
      this.rafId = requestAnimationFrame(this.loop);
    } else {
      this.rafId = null;
    }
  };

  public destroy(): void {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    window.removeEventListener('resize', this.onResizeBound);
    this.canvas.remove();
  }
}

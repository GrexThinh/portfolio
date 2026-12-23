// The hero picture's "read the source" canvas, ported from ShHero: the portrait is covered by a grid of
// code glyphs whose brightness follows the picture. A row sweep compiles / decompiles it, the pointer
// opens a lens onto the code, and a diagonal glint runs after a few idle seconds.

const CODE = `app.MapPost("/api/projects", async (CreateProject command, ISender sender, CancellationToken ct) => { var id = await sender.Send(command, ct); return Results.Created($"/api/projects/{id}", id); }); public sealed record CreateProject(string Name, string[] Stack) : IRequest<int>; public sealed class CreateProjectHandler(AppDbContext db) : IRequestHandler<CreateProject, int> { public async Task<int> Handle(CreateProject request, CancellationToken ct) { var project = new Project(request.Name, request.Stack); db.Projects.Add(project); await db.SaveChangesAsync(ct); return project.Id; } } export const projects = resource({ loader: () => fetch("/api/projects").then((r) => r.json()) });`.replace(/\s+/g, "");

const BONE = "11,12,14";
const INK = "241,242,236";
const BLUE = "77,141,255";

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const inOut = (v: number) => {
  const t = clamp01(v);
  return t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
};

export type HeroSourceHandle = { mode: (showSource: boolean) => void; destroy: () => void };

export function startHeroSource(
  section: HTMLElement,
  pic: HTMLElement,
  canvas: HTMLCanvasElement,
  opts: { src: string; focusX: number; focusY: number },
): HeroSourceHandle | null {
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  let cols = 0;
  let rows = 0;
  let cw = 9;
  let ch = 14;
  let w = 0;
  let h = 0;
  let dpr = 1;
  let lum = new Float32Array();
  let heat = new Float32Array();
  let cur = new Float32Array();
  let goal = new Uint8Array();
  let sweep = -1;
  let sweepTo = 0;
  let progress = 0;
  let duration = 1900;
  let raf = 0;
  let last = 0;
  let px = -9999;
  let py = -9999;
  let movedAt = 0;
  let visible = true;
  let dead = false;
  let idle = 0;
  let glint = -1;
  let ready = false;

  const probe = document.createElement("i");
  probe.style.cssText = "display:none;font-family:var(--sh-fm,monospace)";
  section.appendChild(probe);
  const font = getComputedStyle(probe).fontFamily || "monospace";
  probe.remove();

  const image = new Image();
  image.decoding = "async";

  const sample = () => {
    const off = document.createElement("canvas");
    off.width = cols;
    off.height = rows;
    const o = off.getContext("2d", { willReadFrequently: true });
    lum = new Float32Array(cols * rows).fill(0.5);
    if (!o || !image.naturalWidth) return;
    const scale = Math.max(w / image.naturalWidth, h / image.naturalHeight);
    const iw = image.naturalWidth * scale;
    const ih = image.naturalHeight * scale;
    const x = (w - iw) * (opts.focusX / 100);
    const y = (h - ih) * (opts.focusY / 100);
    try {
      o.drawImage(image, x / cw, y / ch, iw / cw, ih / ch);
      const data = o.getImageData(0, 0, cols, rows).data;
      let min = 1;
      let max = 0;
      for (let i = 0; i < cols * rows; i++) {
        const v = (data[i * 4] * 0.299 + data[i * 4 + 1] * 0.587 + data[i * 4 + 2] * 0.114) / 255;
        lum[i] = v;
        if (v < min) min = v;
        if (v > max) max = v;
      }
      const k = max - min > 0.05 ? 1 / (max - min) : 1;
      for (let i = 0; i < lum.length; i++) lum[i] = ((lum[i] - min) * k) ** 0.62;
    } catch {
      for (let i = 0; i < lum.length; i++) lum[i] = 0.35 + 0.4 * Math.abs((Math.sin(i * 12.9898) * 43758.5453) % 1);
    }
  };

  const frame = (t: number) => {
    raf = 0;
    if (dead) return;
    const dt = Math.min(0.05, (t - (last || t)) / 1000);
    last = t;
    let busy = false;
    if (sweep > -3 && progress < 1 && ready) {
      progress = Math.min(1, progress + (dt * 1000) / duration);
      sweep = inOut(progress) * (rows + 3) - 2;
      for (let r = 0; r < rows; r++) if (r <= sweep) goal[r] = sweepTo;
      if (progress >= 1) sweep = -3;
      busy = true;
    }
    if (glint >= 0) {
      glint += (dt * (cols + rows)) / 1.5;
      if (glint > cols + rows + 8) glint = -1;
      busy = true;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    ctx.font = `700 ${Math.round(cw * 1.55)}px ${font}`;
    ctx.textBaseline = "top";
    const radius = w < 520 ? 80 : 136;
    const r2 = radius * radius;
    const lens = t - movedAt < 2400 && px > -999;
    for (let r = 0; r < rows; r++) {
      const v = cur[r] + (goal[r] - cur[r]) * Math.min(1, dt * 9);
      cur[r] = Math.abs(goal[r] - v) < 0.004 ? goal[r] : v;
      if (cur[r] !== goal[r]) busy = true;
    }
    // pass 0: the dark cell behind, pass 1: the glyph
    for (let pass = 0; pass < 2; pass++) {
      for (let r = 0; r < rows; r++) {
        const y = r * ch;
        const edge = sweep > -2 && Math.abs(r - sweep) < 1.6;
        for (let c = 0; c < cols; c++) {
          const i = r * cols + c;
          let q = heat[i];
          if (pass === 0) {
            if (lens) {
              const dx = c * cw + cw / 2 - px;
              const dy = y + ch / 2 - py;
              const d2 = dx * dx + dy * dy;
              if (d2 < r2) q = Math.max(q, Math.min(1, (1 - d2 / r2) * 1.6));
            }
            if (glint >= 0) {
              const d = Math.abs(c + r - glint);
              if (d < 5) q = Math.max(q, (1 - d / 5) * 0.85);
            }
            q = Math.max(0, q - dt * 1.05);
            heat[i] = q;
          }
          const a = Math.max(q, cur[r]);
          if (a < 0.02) continue;
          if (q > 0.02) busy = true;
          if (pass === 0) {
            ctx.globalAlpha = Math.min(0.84, a * 0.84);
            ctx.fillStyle = `rgb(${BONE})`;
            ctx.fillRect(c * cw, y, cw, ch);
          } else {
            const l = clamp01(((lum[i] || 0) - 0.1) * 1.5);
            ctx.globalAlpha = Math.min(1, a * (edge ? 1 : 0.1 + 0.9 * l));
            ctx.fillStyle = edge || l > 0.66 ? `rgb(${INK})` : `rgb(${BLUE})`;
            ctx.fillText(CODE[i % CODE.length], c * cw, y + 2);
          }
        }
      }
    }
    if (sweep > -2 && sweep < rows + 1) {
      ctx.globalAlpha = 0.9;
      ctx.fillStyle = `rgb(${BLUE})`;
      ctx.fillRect(0, (sweep + 1) * ch, w, 1.5);
    }
    ctx.globalAlpha = 1;
    if (!busy && !lens && visible && idle === 0) {
      idle = window.setTimeout(() => {
        idle = 0;
        if (!dead && visible && goal[0] === 0) {
          glint = -6;
          wake();
        }
      }, 5200);
    }
    if ((busy || lens) && visible) raf = requestAnimationFrame(frame);
  };

  function wake() {
    if (!raf && !dead && visible) {
      last = 0;
      raf = requestAnimationFrame(frame);
    }
  }

  const size = () => {
    const box = pic.getBoundingClientRect();
    if (box.width < 10 || box.height < 10) return;
    w = box.width;
    h = box.height;
    dpr = (window.devicePixelRatio || 1) >= 1.5 ? 1.5 : 1;
    cw = w < 520 ? 6 : 10;
    ch = cw * 2;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    cols = Math.ceil(w / cw);
    rows = Math.ceil(h / ch);
    const fill = cur.length ? cur[0] : 1;
    heat = new Float32Array(cols * rows);
    cur = new Float32Array(rows).fill(fill);
    goal = new Uint8Array(rows).fill(fill > 0.5 ? 1 : 0);
    sample();
    wake();
  };

  const startSweep = (to: number, ms: number) => {
    sweep = -2;
    sweepTo = to;
    progress = 0;
    duration = ms;
    wake();
  };

  const track = (e: PointerEvent) => {
    const box = pic.getBoundingClientRect();
    px = e.clientX - box.left;
    py = e.clientY - box.top;
    movedAt = performance.now();
  };
  const onMove = (e: PointerEvent) => {
    if (e.pointerType === "touch") return;
    track(e);
    if (idle) {
      clearTimeout(idle);
      idle = 0;
    }
    wake();
  };
  const onLeave = () => {
    px = py = -9999;
  };
  const onDown = (e: PointerEvent) => {
    if (e.pointerType !== "touch") return;
    track(e);
    wake();
    window.setTimeout(onLeave, 500);
  };

  const ro = new ResizeObserver(size);
  ro.observe(pic);
  const io = new IntersectionObserver(
    (entries) => {
      visible = entries[0].isIntersecting;
      if (visible) wake();
    },
    { threshold: 0.05 },
  );
  io.observe(pic);
  section.addEventListener("pointermove", onMove);
  section.addEventListener("pointerleave", onLeave);
  pic.addEventListener("pointerdown", onDown);
  image.onload = () => {
    if (dead) return;
    size();
    const go = () => {
      if (dead) return;
      ready = true;
      pic.classList.add("is-ready");
      startSweep(0, 2400);
    };
    document.fonts.load(`700 12px ${font}`).then(go, go);
  };
  image.onerror = () => pic.classList.add("is-ready");
  image.src = opts.src;

  return {
    mode: (showSource) => startSweep(showSource ? 1 : 0, 900),
    destroy: () => {
      dead = true;
      cancelAnimationFrame(raf);
      clearTimeout(idle);
      ro.disconnect();
      io.disconnect();
      section.removeEventListener("pointermove", onMove);
      section.removeEventListener("pointerleave", onLeave);
      pic.removeEventListener("pointerdown", onDown);
      pic.classList.remove("is-ready");
    },
  };
}

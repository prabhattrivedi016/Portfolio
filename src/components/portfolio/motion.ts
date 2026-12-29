/**
 * Movement that CSS can't do alone: pointer position, active menu item and the dots
 * of the Network design. Returns a function that stops everything.
 */
export function startMotion(root: HTMLElement) {
  const stop = new AbortController();
  const { signal } = stop;
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Highlights the section on screen in the menu.
  const observer = new IntersectionObserver(
    (entries) => {
      for (const { isIntersecting, target } of entries) {
        root.querySelector(`.nav a[href="#${target.id}"]`)?.toggleAttribute("data-on", isIntersecting);
      }
    },
    { rootMargin: "-45% 0px -54% 0px" },
  );
  root.querySelectorAll(".sec").forEach((section) => observer.observe(section));
  signal.addEventListener("abort", () => observer.disconnect());
  if (still) return () => stop.abort();

  // --mx and --my run from -1 to 1 across the window; --gx and --gy are the place inside a card.
  root.addEventListener(
    "pointermove",
    (event) => {
      root.style.setProperty("--mx", ((event.clientX / innerWidth) * 2 - 1).toFixed(3));
      root.style.setProperty("--my", ((event.clientY / innerHeight) * 2 - 1).toFixed(3));
      const card = (event.target as Element).closest<HTMLElement>(".item, .hero");
      if (!card) return;
      const box = card.getBoundingClientRect();
      card.style.setProperty("--gx", `${(event.clientX - box.left).toFixed(0)}px`);
      card.style.setProperty("--gy", `${(event.clientY - box.top).toFixed(0)}px`);
    },
    { signal, passive: true },
  );

  const canvas = root.querySelector("canvas");
  const pen = canvas?.getContext("2d");
  if (canvas && pen) drawNetwork(root, canvas, pen, signal);
  return () => stop.abort();
}

function drawNetwork(root: HTMLElement, canvas: HTMLCanvasElement, pen: CanvasRenderingContext2D, signal: AbortSignal) {
  const color = getComputedStyle(canvas).color;
  const pointer = { x: -999, y: -999 };
  let dots: { x: number; y: number; dx: number; dy: number }[] = [];

  const resize = () => {
    const scale = Math.min(devicePixelRatio, 2);
    canvas.width = canvas.clientWidth * scale;
    canvas.height = canvas.clientHeight * scale;
    pen.setTransform(scale, 0, 0, scale, 0, 0);
    dots = Array.from({ length: Math.min(110, Math.round(canvas.clientWidth / 11)) }, () => ({
      x: Math.random() * canvas.clientWidth,
      y: Math.random() * canvas.clientHeight,
      dx: Math.random() * 0.6 - 0.3,
      dy: Math.random() * 0.6 - 0.3,
    }));
  };
  resize();
  addEventListener("resize", resize, { signal });
  root.addEventListener(
    "pointermove",
    (event) => {
      const box = canvas.getBoundingClientRect();
      pointer.x = event.clientX - box.left;
      pointer.y = event.clientY - box.top;
    },
    { signal, passive: true },
  );

  const draw = () => {
    if (signal.aborted) return;
    requestAnimationFrame(draw);
    if (scrollY > canvas.clientHeight + 200) return;
    pen.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight);
    pen.fillStyle = pen.strokeStyle = color;
    const line = (a: { x: number; y: number }, b: { x: number; y: number }, reach: number) => {
      const distance = Math.hypot(a.x - b.x, a.y - b.y);
      if (distance > reach) return;
      pen.globalAlpha = (1 - distance / reach) * 0.7;
      pen.beginPath();
      pen.moveTo(a.x, a.y);
      pen.lineTo(b.x, b.y);
      pen.stroke();
    };
    dots.forEach((dot, index) => {
      dot.x += dot.dx;
      dot.y += dot.dy;
      if (dot.x < 0 || dot.x > canvas.clientWidth) dot.dx *= -1;
      if (dot.y < 0 || dot.y > canvas.clientHeight) dot.dy *= -1;
      for (let next = index + 1; next < dots.length; next++) line(dot, dots[next], 130);
      line(dot, pointer, 200);
      pen.globalAlpha = 1;
      pen.beginPath();
      pen.arc(dot.x, dot.y, index % 7 ? 2.5 : 5, 0, 7);
      pen.fill();
    });
  };
  draw();
}

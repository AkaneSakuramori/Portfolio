const wave = document.querySelector(".wave");
for (let index = 0; index < 34; index++) {
  const bar = document.createElement("i");
  const envelope = Math.sin(Math.PI * index / 33);
  const height = 8 + envelope * (28 + 55 * Math.abs(Math.sin(index * 1.76)));
  bar.style.setProperty("--height", height + "%");
  wave.append(bar);
}

const canvas = document.querySelector("#field");
const context = canvas.getContext("2d");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
let frame = 0;

function draw(time) {
  const size = canvas.clientWidth;
  if (!context || !size) return;
  const density = Math.min(devicePixelRatio, 2);
  const pixels = Math.round(size * density);
  if (canvas.width !== pixels || canvas.height !== pixels) {
    canvas.width = pixels;
    canvas.height = pixels;
  }
  context.setTransform(pixels, 0, 0, pixels, 0, 0);
  context.clearRect(0, 0, 1, 1);
  const phase = reducedMotion.matches ? 0.6 : time / 1900;
  context.strokeStyle = "#d6d1c7";
  context.lineWidth = 1 / size;
  context.beginPath();
  context.arc(.5, .5, .405, 0, 2 * Math.PI);
  context.moveTo(.5, .045);
  context.lineTo(.5, .955);
  context.moveTo(.045, .5);
  context.lineTo(.955, .5);
  context.stroke();

  for (let row = -11; row <= 11; row++) {
    for (let column = -11; column <= 11; column++) {
      const x = column / 28;
      const y = row / 28;
      const distance = Math.hypot(x, y);
      if (distance > .39) continue;
      const ripple = Math.sin(29 * distance + 2 * Math.atan2(y, x) - phase);
      const radius = .002 + .011 * (ripple + 1) / 2;
      context.fillStyle = "#191916";
      context.beginPath();
      context.arc(.5 + x, .5 + y, radius, 0, 2 * Math.PI);
      context.fill();
    }
  }
  const angle = phase * .7 - .85;
  context.fillStyle = "#ee3a20";
  context.beginPath();
  context.arc(.5 + Math.cos(angle) * .405, .5 + Math.sin(angle) * .405, .019, 0, 2 * Math.PI);
  context.fill();
}

function update(time) {
  draw(time);
  frame = requestAnimationFrame(update);
}
const observer = new IntersectionObserver(([entry]) => {
  cancelAnimationFrame(frame);
  draw(performance.now());
  if (entry.isIntersecting && !reducedMotion.matches) frame = requestAnimationFrame(update);
});
observer.observe(canvas);
new ResizeObserver(() => draw(performance.now())).observe(canvas);
reducedMotion.addEventListener("change", () => {
  observer.unobserve(canvas);
  observer.observe(canvas);
});

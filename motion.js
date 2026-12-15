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


const film = document.querySelector(".film");
const video = film.querySelector("video");
let desiredTime = 0;
function seekFilm() {
  if (video.readyState < 1 || video.seeking) return;
  if (Math.abs(video.currentTime - desiredTime) > .016) video.currentTime = desiredTime;
}
video.addEventListener("loadedmetadata", renderScroll);
video.addEventListener("seeked", seekFilm);
const portrait = document.querySelector(".portrait");
const avatar = portrait.querySelector("img");
function showAvatar() {
  avatar.hidden = false;
  portrait.querySelector("span").hidden = true;
}
if (avatar.complete && avatar.naturalWidth) showAvatar();
avatar.addEventListener("load", showAvatar);

const projects = [...document.querySelectorAll(".project")];
function clamp(value) { return Math.max(0, Math.min(1, value)); }
function renderScroll() {
  const screen = film.firstElementChild;
  const progress = clamp(-film.getBoundingClientRect().top / Math.max(1, film.offsetHeight - screen.offsetHeight));
  desiredTime = progress * (Number.isFinite(video.duration) ? Math.max(0, video.duration - .04) : 0);
  screen.style.setProperty("--film-bg", desiredTime >= 11.5 ? "#0a0a0a" : "#e8e8e8");
  seekFilm();
  draw(scrollY * 3);
  for (const project of projects) {
    const reveal = clamp((innerHeight - project.getBoundingClientRect().top) / (innerHeight * .35));
    project.style.setProperty("--reveal", reducedMotion.matches ? 1 : reveal);
  }
  const reveal = clamp((innerHeight - portrait.getBoundingClientRect().top) / Math.min(280, innerHeight * .4));
  portrait.style.setProperty("--radius", (reducedMotion.matches ? 10 : 1 + reveal * 9) + "px");
}
window.addEventListener("scroll", renderScroll, {passive:true});
window.addEventListener("resize", renderScroll);
reducedMotion.addEventListener("change", renderScroll);
renderScroll();


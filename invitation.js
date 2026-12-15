"use strict";
const $ = selector => document.querySelector(selector);
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const wedding = new Date(INVITE.when);
const names = `${INVITE.groom} & ${INVITE.bride}`;

function fillInvitation() {
  const format = options => wedding.toLocaleString("en-IN", { timeZone: "Asia/Kolkata", ...options });
  const day = format({ day: "numeric" });
  const weekday = format({ weekday: "long" });
  const monthYear = format({ month: "long", year: "numeric" });
  const suffixes = { one: "st", two: "nd", few: "rd", other: "th" };
  const fields = {
    ...INVITE, names, weekday, day, monthYear,
    suffix: suffixes[new Intl.PluralRules("en", { type: "ordinal" }).select(day)],
    shortMonth: format({ month: "short" }),
    time: format({ hour: "numeric", minute: "2-digit", hour12: true }).toLowerCase(),
    monthDotYear: monthYear.replace(" ", " · "),
    fullDate: `${weekday}, ${day} ${monthYear} · ${INVITE.city}`
  };
  document.querySelectorAll("[data-key]").forEach(node => {
    node.textContent = fields[node.dataset.key];
  });
  document.title = `${names} · Wedding Invitation`;
  document.querySelector('meta[name="description"]').content =
    `You’re invited to celebrate ${names}, ${fields.fullDate}.`;
  $("#directions").href = INVITE.maps;
  const timestamp = date => date.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const end = new Date(wedding.getTime() + 3 * 3600000);
  $("#calendar").href = "https://calendar.google.com/calendar/render?" + new URLSearchParams({
    action: "TEMPLATE", text: `Wedding · ${names}`,
    dates: `${timestamp(wedding)}/${timestamp(end)}`,
    location: `${INVITE.venue}, ${INVITE.city}`
  });
  document.documentElement.style.setProperty("--hero", `url("${INVITE.hero || INVITE.photos[0]}")`);
  for (const ornament of document.querySelectorAll(".ornament")) {
    ornament.innerHTML = '<svg viewBox="0 0 20 20"><path d="M10 1Q12 8 19 10Q12 12 10 19Q8 12 1 10Q8 8 10 1"/></svg>';
  }
}

function tick() {
  const remaining = Math.ceil((wedding.getTime() - Date.now()) / 1000);
  if (remaining <= 0) {
    $("#clock").hidden = true;
    $("#married").hidden = false;
    return;
  }
  const values = [
    Math.floor(remaining / 86400), Math.floor(remaining / 3600) % 24,
    Math.floor(remaining / 60) % 60, remaining % 60
  ];
  document.querySelectorAll("#clock span").forEach((node, i) => {
    node.textContent = String(values[i]).padStart(2, "0");
  });
  setTimeout(tick, 1000);
}

const scrollArea = $("#scroll");
const hero = $("#hero");
const frame = $("#frame");
const more = $("#more");
const song = $("#song");
const music = $("#music");
function syncMusic() {
  music.classList.toggle("playing", !song.paused);
  music.setAttribute("aria-label", song.paused ? "Play music" : "Pause music");
}
song.addEventListener("play", syncMusic);
song.addEventListener("pause", syncMusic);
music.onclick = () => song.paused ? song.play().catch(syncMusic) : song.pause();

function openInvitation() {
  const cover = $("#cover");
  if (cover.inert) return;
  cover.inert = true;
  cover.classList.add("opening");
  song.play().catch(syncMusic);
  setTimeout(() => {
    scrollArea.inert = false;
    scrollArea.classList.add("opened");
    $("#controls").hidden = false;
  }, reducedMotion.matches ? 0 : 1030);
  setTimeout(() => cover.remove(), reducedMotion.matches ? 20 : 1800);
}
$("#open").onclick = $("#seal").onclick = openInvitation;
more.onclick = () => scrollArea.scrollTo({
  top: hero.offsetHeight - scrollArea.clientHeight * .14,
  behavior: reducedMotion.matches ? "instant" : "smooth"
});

function fitNames() {
  const heading = $("h1");
  const available = heading.parentElement.clientWidth;
  const fixed = $(".amp").getBoundingClientRect().width + hero.clientWidth * .04;
  heading.style.fontSize = "";
  const natural = heading.getBoundingClientRect().width;
  if (natural > available) {
    const current = parseFloat(getComputedStyle(heading).fontSize);
    heading.style.fontSize = `${current * (available - fixed) / (natural - fixed)}px`;
  }
}
function updateScroll() {
  const progress = Math.min(1, Math.max(0, scrollArea.scrollTop / hero.offsetHeight));
  frame.style.opacity = Math.min(.35, Math.max(0, (progress - .5) / .5));
  if (scrollArea.scrollTop > 12) more.hidden = true;
  if (!reducedMotion.matches) {
    $(".landscape").style.transform = `translateY(${progress * 8}%) scale(${1 + progress * .04})`;
    $(".hero-copy").style.transform = `translateY(${-progress * 24}%)`;
  }
}
scrollArea.addEventListener("scroll", updateScroll, { passive: true });
const onView = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (entry.isIntersecting) {
      entry.target.classList.add("visible");
      onView.unobserve(entry.target);
    }
  }
}, { root: scrollArea, threshold: .08 });
document.querySelectorAll(".rise").forEach(el => onView.observe(el));

function initScratchCard() {
  const foil = $("#foil");
  const ctx = foil.getContext("2d", { willReadFrequently: true });
  const revealButton = $("#reveal");
  let lastPoint;
  let started = false;

  function paint() {
    if (started) return;
    const w = foil.width = Math.round(foil.clientWidth * devicePixelRatio);
    const h = foil.height = Math.round(foil.clientHeight * devicePixelRatio);
    const gold = ctx.createLinearGradient(0, 0, w, h);
    ["#ba862e", "#f4da89", "#cb9b3e", "#f6e4a7", "#ac792d"].forEach((color, i) => gold.addColorStop(i / 4, color));
    ctx.fillStyle = gold;
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 280; i++) {
      ctx.fillStyle = `rgba(255,255,255,${Math.random() * .5})`;
      ctx.fillRect(Math.random() * w, Math.random() * h, w / 240, w / 240);
    }
    ctx.strokeStyle = "#69421280";
    ctx.setLineDash([w / 90, w / 90]);
    ctx.strokeRect(.022 * w, .022 * w, .956 * w, h - .044 * w);
    ctx.fillStyle = "#684112";
    ctx.font = `bold ${w * .036}px Georgia,serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("✦  SCRATCH TO REVEAL  ✦", w / 2, h / 2, w * .86);
  }
  const observer = new ResizeObserver(paint);
  observer.observe(foil);
  function reveal() {
    observer.disconnect();
    foil.classList.add("revealed");
    revealButton.hidden = true;
    lastPoint = null;
  }
  function scratch(event) {
    const box = foil.getBoundingClientRect();
    const x = (event.clientX - box.left) * foil.width / box.width;
    const y = (event.clientY - box.top) * foil.height / box.height;
    ctx.globalCompositeOperation = "destination-out";
    ctx.setLineDash([]);
    ctx.lineCap = "round";
    ctx.lineWidth = foil.width * .15;
    ctx.beginPath();
    ctx.moveTo(lastPoint?.x ?? x, lastPoint?.y ?? y);
    ctx.lineTo(x, y);
    ctx.stroke();
    lastPoint = { x, y };
  }
  foil.onpointerdown = event => {
    if (!event.isPrimary) return;
    started = true;
    foil.setPointerCapture(event.pointerId);
    scratch(event);
  };
  foil.onpointermove = event => {
    if (lastPoint && foil.hasPointerCapture(event.pointerId)) scratch(event);
  };
  foil.onlostpointercapture = () => {
    lastPoint = null;
    const { data } = ctx.getImageData(0, 0, foil.width, foil.height);
    let cleared = 0;
    for (let i = 3; i < data.length; i += 64) if (data[i] < 128) cleared++;
    if (cleared > .4 * data.length / 64) reveal();
  };
  revealButton.onclick = reveal;
}

function initPhotos(photos) {
  const strip = $("#photos");
  const viewer = $("#viewer");
  const image = $("#viewer img");
  const tilts = [-2.5, 2, -1.5, 2.5];
  let active = 0;
  function select(index) {
    active = (index + photos.length) % photos.length;
    image.src = photos[active];
    $("#viewer p").textContent = `${active + 1} / ${photos.length} · tap outside to close`;
    document.querySelectorAll("#dots span").forEach((dot, i) => dot.classList.toggle("selected", i === active));
  }
  photos.forEach((src, i) => {
    const card = document.createElement("button");
    card.setAttribute("aria-label", `Open photo ${i + 1} of ${photos.length}`);
    card.style.setProperty("--tilt", `${tilts[i % tilts.length]}deg`);
    const photo = new Image();
    photo.alt = "";
    photo.loading = "lazy";
    photo.src = src;
    card.append(photo);
    card.onclick = () => {
      select(i);
      viewer.showModal();
    };
    strip.append(card);
    $("#dots").append(document.createElement("span"));
  });
  if (!photos.length) {
    $(".moments").hidden = true;
    return;
  }
  select(0);
  strip.onscroll = () => {
    if (viewer.open) return;
    const index = Math.round(strip.scrollLeft / (strip.firstElementChild.offsetWidth + 16));
    if (index !== active) select(index);
  };
  viewer.onclick = event => { if (event.target === viewer) viewer.close(); };
  viewer.onclose = () => strip.children[active].scrollIntoView({ block: "nearest", inline: "center" });
  $("#viewer button:first-of-type").onclick = () => select(active - 1);
  $("#viewer button:last-of-type").onclick = () => select(active + 1);
  viewer.onkeydown = event => {
    if (event.key === "ArrowLeft") select(active - 1);
    if (event.key === "ArrowRight") select(active + 1);
  };
  let startX = 0;
  image.onpointerdown = event => {
    startX = event.clientX;
    image.setPointerCapture(event.pointerId);
  };
  image.onpointerup = event => {
    const dx = event.clientX - startX;
    if (Math.abs(dx) > 35) select(active - Math.sign(dx));
  };
}

fillInvitation();
tick();
initScratchCard();
initPhotos(INVITE.photos);
document.fonts.ready.then(fitNames);
new ResizeObserver(() => { fitNames(); updateScroll(); }).observe(hero);

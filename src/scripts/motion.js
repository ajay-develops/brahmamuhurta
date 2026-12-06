// Gentle motion for the page. Loaded after the page has finished loading and only when the visitor has
// not asked for reduced motion (see index.astro). Everything here is an enhancement: the page is complete
// and readable without it, and nothing is hidden by default in CSS.
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const BREATH = 4; // seconds in, seconds out, like slow pranayama

// The sky follows the day as the page tells it: first light at Brahma Muhurta, a rust sunrise beside
// "When is it", plum dusk at the evening habits, night at the FAQ. Stops are pinned to where those
// sections sit in the page, and the rail marks are placed at the same points, so sky, sun, moon and content agree.
// Colours stay deep enough that light text keeps at least 4.5:1 over the horizon glow.
const STOPS = {
  start: { "--sky-top": "#1e1b2e", "--sky-low": "#3d2b50", "--sky-glow": 0.35 }, // same as the CSS defaults
  "#when": { "--sky-top": "#3a2a4a", "--sky-low": "#6a3328", "--sky-glow": 0.45 },
  "#tip-dinner": { "--sky-top": "#2e2140", "--sky-low": "#4a2a3a", "--sky-glow": 0.12 },
  "#faq": { "--sky-top": "#16141f", "--sky-low": "#1e1b2e", "--sky-glow": 0 },
};

// Scroll progress (0 to 1) at which an element reaches the upper third of the screen.
function progressAt(selector) {
  const el = document.querySelector(selector);
  const max = document.documentElement.scrollHeight - innerHeight;
  if (!el || max <= 0) return 0;
  const y = el.getBoundingClientRect().top + scrollY - innerHeight * 0.35;
  return gsap.utils.clamp(0, 1, y / max);
}

let skyTimeline;
function sky() {
  const root = document.documentElement;
  const rail = document.querySelector(".day-rail");
  const isPhone = matchMedia("(max-width: 767px)").matches;
  root.classList.add("has-sky");

  for (const mark of document.querySelectorAll(".rail-mark[data-anchor]")) {
    mark.style.setProperty("--at", progressAt(mark.dataset.anchor).toFixed(4));
  }

  if (skyTimeline) {
    skyTimeline.scrollTrigger?.kill();
    skyTimeline.kill();
  }
  gsap.set(root, STOPS.start);
  skyTimeline = gsap.timeline({
    defaults: { ease: "none" },
    scrollTrigger: {
      trigger: root,
      start: "top top",
      end: "bottom bottom",
      scrub: isPhone ? 0.6 : 1.2,
      onUpdate: (self) => rail && rail.style.setProperty("--p", self.progress.toFixed(4)),
    },
  });
  // Times on the timeline are scroll progress (0 to 1), so each change lands where its section sits.
  const at = {
    sunrise: progressAt("#when"),
    dinner: progressAt("#tip-dinner"),
    bed: progressAt("#tip-bed"),
    night: progressAt("#faq"),
  };
  // Keep the points in order with a sliver between them, whatever the layout does.
  at.sunrise = Math.max(at.sunrise, 0.02);
  at.dinner = Math.max(at.dinner, at.sunrise + 0.02);
  at.bed = Math.max(at.bed, at.dinner + 0.01);
  at.night = Math.max(at.night, at.bed + 0.01);
  const noon = (at.sunrise + at.dinner) / 2;
  const span = (from, to, target, vars) => skyTimeline.to(target, { ...vars, duration: to - from }, from);

  span(0, at.sunrise, root, STOPS["#when"]);
  span(at.sunrise, at.dinner, root, STOPS["#tip-dinner"]);
  span(at.dinner, at.night, root, STOPS["#faq"]);

  // The marker: moon before dawn, sun rising to sunrise, high at noon, red and low at dinner, moon by bedtime.
  const sun = rail?.querySelector(".orb-sun");
  const moon = rail?.querySelector(".orb-moon");
  if (sun && moon) {
    gsap.set(sun, { opacity: 0, scale: 0.5, backgroundColor: "#c5532f", boxShadow: "0 0 6px 2px rgba(197,83,47,0.5)" });
    gsap.set(moon, { opacity: 1 });
    span(0, at.sunrise * 0.8, moon, { opacity: 0 });
    span(at.sunrise * 0.4, at.sunrise, sun, {
      opacity: 1, scale: 0.9, backgroundColor: "#f08a3c", boxShadow: "0 0 10px 3px rgba(240,138,60,0.55)",
    });
    span(at.sunrise, noon, sun, {
      scale: 1.1, backgroundColor: "#f6cf63", boxShadow: "0 0 14px 5px rgba(246,207,99,0.6)",
    });
    span(noon, at.dinner, sun, {
      scale: 0.85, backgroundColor: "#d9542f", boxShadow: "0 0 10px 3px rgba(217,84,47,0.5)",
    });
    span(at.dinner, at.bed, sun, { opacity: 0, scale: 0.5 });
    span(at.dinner, at.night, moon, { opacity: 1 });
  }
  skyTimeline.set({}, {}, 1); // the timeline always spans the whole page, holding night to the end
}

// The figure breathes, and on first load the chakra points light from base to crown.
function hero(isPhone) {
  const aura = document.querySelector(".aura");
  const chakras = gsap.utils.toArray(".chakra").reverse(); // markup runs crown to base
  if (aura) {
    gsap.fromTo(
      aura,
      { scale: 0.94, opacity: 0.65 },
      { scale: 1.04, opacity: 1, duration: BREATH, ease: "sine.inOut", repeat: -1, yoyo: true },
    );
  }
  if (chakras.length) {
    gsap
      .timeline()
      .fromTo(
        chakras,
        { opacity: 0, scale: 0.4 },
        { opacity: 0.85, scale: 1, duration: isPhone ? 0.9 : 1.1, ease: "sine.out", stagger: isPhone ? 0.28 : 0.35 },
      )
      .to(chakras, {
        opacity: 0.4,
        duration: BREATH,
        ease: "sine.inOut",
        repeat: -1,
        yoyo: true,
        stagger: { each: 0.12, from: "start" },
      });
  }
}

// When the calculator finishes, the time settles in rather than swapping.
function result(isPhone) {
  const targets = ["#muhurat-display", "#muhurat-date"];
  document.addEventListener("muhurta:rendered", () => {
    gsap.fromTo(
      targets,
      { opacity: 0, y: 10, filter: isPhone ? "none" : "blur(6px)" },
      { opacity: 1, y: 0, filter: "blur(0px)", duration: 1.4, ease: "sine.out", stagger: 0.2, clearProps: "filter,transform" },
    );
  });
}

// FAQ answers slide open and closed. The native <details> element still does the work, so keyboard and
// screen-reader behaviour is unchanged; this only animates the height around it.
function faq() {
  for (const details of document.querySelectorAll(".faq-list details")) {
    const summary = details.querySelector("summary");
    const answer = details.querySelector(".answer");
    if (!summary || !answer) continue;
    summary.addEventListener("click", (event) => {
      event.preventDefault();
      gsap.killTweensOf(answer);
      if (details.open && !details.classList.contains("is-closing")) {
        details.classList.add("is-closing");
        gsap.to(answer, {
          height: 0,
          opacity: 0,
          duration: 0.45,
          ease: "sine.inOut",
          onComplete: () => {
            details.open = false;
            details.classList.remove("is-closing");
            gsap.set(answer, { clearProps: "height,opacity" });
          },
        });
      } else {
        details.classList.remove("is-closing");
        details.open = true;
        gsap.fromTo(
          answer,
          { height: 0, opacity: 0 },
          { height: "auto", opacity: 1, duration: 0.55, ease: "sine.out", clearProps: "height,opacity" },
        );
      }
    });
  }
}

export function init() {
  const mm = gsap.matchMedia();
  mm.add({ isPhone: "(max-width: 767px)", isLarger: "(min-width: 768px)" }, (ctx) => {
    hero(ctx.conditions.isPhone);
  });
  sky();
  // Section positions move when the layout does: on resize, and when the calculated time replaces the rule.
  let resizeTimer;
  addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(sky, 250);
  });
  document.addEventListener("muhurta:rendered", () => requestAnimationFrame(sky));
  result(window.matchMedia("(max-width: 767px)").matches);
  faq();
}

// Gentle motion for the page. Loaded after the page has finished loading and only when the visitor has
// not asked for reduced motion (see index.astro). Everything here is an enhancement: the page is complete
// and readable without it, and nothing is hidden by default in CSS.
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const BREATH = 4; // seconds in, seconds out, like slow pranayama

// Night to sunrise: the sky colours follow scroll position.
function sky(isPhone) {
  const root = document.documentElement;
  root.classList.add("has-sky");
  const rail = document.querySelector(".night-rail");

  const tl = gsap.timeline({
    defaults: { ease: "none" },
    scrollTrigger: {
      trigger: root,
      start: "top top",
      end: "bottom bottom",
      scrub: isPhone ? 0.6 : 1.2,
      onUpdate: (self) => rail && rail.style.setProperty("--p", self.progress.toFixed(4)),
    },
  });
  // Stops: night, plum, rust, first light. Kept deep so light text stays readable.
  tl.to(root, { "--sky-top": "#251f38", "--sky-low": "#3d2b50", "--sky-glow": 0.1, duration: 1 })
    .to(root, { "--sky-top": "#2e2140", "--sky-low": "#5a3038", "--sky-glow": 0.45, duration: 1 })
    .to(root, { "--sky-top": "#3a2440", "--sky-low": "#7a3a2a", "--sky-glow": 1, duration: 1 });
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
    const { isPhone } = ctx.conditions;
    sky(isPhone);
    hero(isPhone);
  });
  result(window.matchMedia("(max-width: 767px)").matches);
  faq();
}

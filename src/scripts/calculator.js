// Brahma Muhurta: begins 96 minutes before sunrise and ends 48 minutes before it.
const START_BEFORE_SUNRISE_MIN = 96;
const END_BEFORE_SUNRISE_MIN = 48;
const API = "https://api.sunrise-sunset.org/v2";
const CACHE_KEY = "brahmamuhurta:v2";

const timeEl = document.querySelector("#muhurat-display");
const dateEl = document.querySelector("#muhurat-date");
const statusEl = document.querySelector("#muhurat-status");
const retryBtn = document.querySelector("#muhurat-retry");
const calendarBtn = document.querySelector("#muhurat-calendar");
const windowEl = document.querySelector(".window");

const FALLBACK = "96 to 48 minutes before sunrise";
const HINT = dateEl.textContent;
let current = null; // the window on screen, for the countdown and the calendar file
let tick;

function showStatus(message, isError = false) {
  statusEl.textContent = message;
  statusEl.hidden = !message;
  statusEl.classList.toggle("is-error", isError);
  // An error message replaces the "share your location" hint, which would only repeat it.
  if (isError) dateEl.hidden = true;
}

// The fallback rule is a sentence; a calculated time is set large. The class switches between the two styles.
function showRule(message = FALLBACK) {
  timeEl.textContent = message;
  timeEl.classList.add("is-rule");
  current = null;
  clearInterval(tick);
  calendarBtn.hidden = true;
  dateEl.textContent = HINT;
  dateEl.hidden = false;
  for (const [name, text] of [["start", "96 min before"], ["end", "48 min before"], ["sunrise", "Sunrise"]]) {
    windowEl.querySelector(`[data-window="${name}"]`).textContent = text;
  }
  windowEl.setAttribute("aria-label", "Brahma Muhurta lasts 48 minutes and ends 48 minutes before sunrise.");
}

function minutesBefore(date, minutes) {
  return new Date(date.getTime() - minutes * 60 * 1000);
}

function formatTime(date, timeZone) {
  return new Intl.DateTimeFormat(undefined, {
    hour: "numeric",
    minute: "2-digit",
    timeZone,
  }).format(date);
}

// The start without AM/PM when the end shares it, so "4:53" sits large and "to 5:41 AM" beside it.
function formatStart(start, end, timeZone) {
  const fmt = new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit", timeZone });
  const period = (d) => fmt.formatToParts(d).find((p) => p.type === "dayPeriod")?.value;
  if (!period(start) || period(start) !== period(end)) return fmt.format(start);
  return fmt
    .formatToParts(start)
    .filter((p) => p.type !== "dayPeriod")
    .map((p) => p.value)
    .join("")
    .trim();
}

function duration(ms) {
  const total = Math.ceil(ms / 60000);
  if (total < 1) return "less than a minute";
  const h = Math.floor(total / 60);
  const m = total % 60;
  const part = (n, unit) => `${n} ${unit}${n === 1 ? "" : "s"}`;
  return [h && part(h, "hour"), m && part(m, "minute")].filter(Boolean).join(" ");
}

function formatDate(date, timeZone) {
  return new Intl.DateTimeFormat(undefined, {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone,
  }).format(date);
}

function nextDay(isoDate) {
  const d = new Date(`${isoDate}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + 1);
  return d.toISOString().slice(0, 10);
}

async function fetchSun(lat, lng, date) {
  const params = new URLSearchParams({ lat: lat.toFixed(4), lng: lng.toFixed(4) });
  if (date) params.set("date", date);
  const res = await fetch(`${API}?${params}`);
  if (!res.ok) throw new Error(`Sunrise lookup failed (${res.status})`);
  return res.json();
}

function windowFor(data) {
  if (!data.sunrise) return null; // polar day or night: no sunrise on this date
  const sunrise = new Date(data.sunrise);
  return {
    start: minutesBefore(sunrise, START_BEFORE_SUNRISE_MIN),
    end: minutesBefore(sunrise, END_BEFORE_SUNRISE_MIN),
    sunrise,
    tzid: data.tzid,
  };
}

async function nextBrahmaMuhurta(lat, lng) {
  const today = await fetchSun(lat, lng);
  const first = windowFor(today);
  if (first && first.end > new Date()) return first;
  // Today's window has passed (or there is no sunrise today): use the next day.
  return windowFor(await fetchSun(lat, lng, nextDay(today.date)));
}

function render(win) {
  current = win;
  const part = (className, text) => Object.assign(document.createElement("span"), { className, textContent: text });
  timeEl.replaceChildren(
    part("clock-start", formatStart(win.start, win.end, win.tzid)),
    " ",
    part("clock-end", `to ${formatTime(win.end, win.tzid)}`),
  );
  timeEl.classList.remove("is-rule");
  showStatus("");
  calendarBtn.hidden = false;

  const start = formatTime(win.start, win.tzid);
  const end = formatTime(win.end, win.tzid);
  const sunrise = formatTime(win.sunrise, win.tzid);
  windowEl.querySelector('[data-window="start"]').textContent = start;
  windowEl.querySelector('[data-window="end"]').textContent = end;
  windowEl.querySelector('[data-window="sunrise"]').textContent = `Sunrise ${sunrise}`;
  windowEl.setAttribute("aria-label", `Brahma Muhurta from ${start} to ${end}, then 48 minutes to sunrise at ${sunrise}.`);

  // Label the day rail with this location's times.
  const rail = (name, date) => {
    const el = document.querySelector(`[data-rail="${name}"]`);
    if (el) el.textContent = formatTime(date, win.tzid);
  };
  rail("start", win.start);
  rail("end", win.end);
  rail("sunrise", win.sunrise);

  updateCountdown();
  clearInterval(tick);
  tick = setInterval(updateCountdown, 30 * 1000);
  document.dispatchEvent(new CustomEvent("muhurta:rendered"));
}

// The line under the time says when it is and how long until it starts (or how long is left).
function updateCountdown() {
  if (!current) return;
  const now = new Date();
  if (now >= current.end) {
    clearInterval(tick);
    locate(); // this window has ended: look up the next one
    return;
  }
  const day = formatDate(current.start, current.tzid);
  dateEl.textContent =
    now < current.start
      ? `${day}. It begins in ${duration(current.start - now)}.`
      : `${day}. It is happening now, for another ${duration(current.end - now)}.`;
  dateEl.hidden = false;
}

// A calendar file for this one window. Sunrise moves each day, so it is a single event, not a repeating one.
function downloadCalendar() {
  if (!current) return;
  const stamp = (d) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//brahmamuhurta.ajaydevelops.in//Brahma Muhurta//EN",
    "BEGIN:VEVENT",
    `UID:${stamp(current.start)}@brahmamuhurta.ajaydevelops.in`,
    `DTSTAMP:${stamp(new Date())}`,
    `DTSTART:${stamp(current.start)}`,
    `DTEND:${stamp(current.end)}`,
    "SUMMARY:Brahma Muhurta",
    `DESCRIPTION:Begins 96 minutes before sunrise (${formatTime(current.sunrise, current.tzid)}) and ends 48 minutes before it.`,
    "URL:https://brahmamuhurta.ajaydevelops.in/",
    "BEGIN:VALARM",
    "ACTION:DISPLAY",
    "DESCRIPTION:Brahma Muhurta begins in 10 minutes",
    "TRIGGER:-PT10M",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ]
    // Calendar files fold lines longer than 75 bytes; a leading space marks a continuation.
    .map((line) => line.match(/.{1,72}/g)?.join("\r\n ") ?? "")
    .join("\r\n");
  const url = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
  const link = Object.assign(document.createElement("a"), {
    href: url,
    download: `brahma-muhurta-${new Intl.DateTimeFormat("en-CA", { timeZone: current.tzid }).format(current.start)}.ics`,
  });
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// Cache the result on this device until the window ends, keyed by rounded coordinates.
function readCache(key) {
  try {
    const cached = JSON.parse(localStorage.getItem(CACHE_KEY) || "null");
    if (!cached || cached.key !== key || new Date(cached.end) <= new Date()) return null;
    return { start: new Date(cached.start), end: new Date(cached.end), sunrise: new Date(cached.sunrise), tzid: cached.tzid };
  } catch {
    return null;
  }
}

function writeCache(key, win) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify({ key, ...win }));
  } catch {
    /* storage unavailable: skip caching */
  }
}

function locate() {
  if (!("geolocation" in navigator)) {
    showRule();
    showStatus("Your browser can't share its location, so here is the rule instead.", true);
    return;
  }
  showRule("Calculating the time…");
  showStatus("");
  retryBtn.hidden = true;

  navigator.geolocation.getCurrentPosition(
    async ({ coords }) => {
      const key = `${coords.latitude.toFixed(2)},${coords.longitude.toFixed(2)}`;
      const cached = readCache(key);
      if (cached) return render(cached);
      try {
        const win = await nextBrahmaMuhurta(coords.latitude, coords.longitude);
        if (!win) {
          showRule();
          showStatus("The sun doesn't rise at your location in the coming days (polar night or midnight sun).", true);
          return;
        }
        render(win);
        writeCache(key, win);
      } catch {
        showRule();
        showStatus("Couldn't look up today's sunrise. Check your connection and try again.", true);
        retryBtn.hidden = false;
      }
    },
    (error) => {
      showRule();
      // A refusal (code 1) may be permanent: the browser then refuses again without asking, so point to
      // the setting that changes it. A timeout (code 3) usually means the permission prompt is still
      // unanswered, so the visitor's location may well be on. Other failures (no signal) are worth retrying.
      const messages = {
        1: "To see the exact time for where you are, allow location for this site in your browser's settings, then choose Use my location.",
        3: "Still waiting for your location. If your browser is asking, allow it, or choose Use my location to try again.",
      };
      showStatus(
        messages[error && error.code] || "Couldn't find your location. Check that location is turned on, then try again.",
        true,
      );
      retryBtn.hidden = false;
    },
    { maximumAge: 60 * 60 * 1000, timeout: 15000 },
  );
}

retryBtn.addEventListener("click", locate);
calendarBtn.addEventListener("click", downloadCalendar);
locate();

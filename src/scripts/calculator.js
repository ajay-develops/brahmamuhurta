// Brahma Muhurta: begins 96 minutes before sunrise and ends 48 minutes before it.
const START_BEFORE_SUNRISE_MIN = 96;
const END_BEFORE_SUNRISE_MIN = 48;
const API = "https://api.sunrise-sunset.org/v2";
const CACHE_KEY = "brahmamuhurta:v2";

const timeEl = document.querySelector("#muhurat-display");
const dateEl = document.querySelector("#muhurat-date");
const statusEl = document.querySelector("#muhurat-status");
const retryBtn = document.querySelector("#muhurat-retry");

const FALLBACK =
  "Brahma Muhurta begins 1 hour 36 minutes before sunrise and ends 48 minutes before sunrise.";

function showStatus(message, isError = false) {
  statusEl.textContent = message;
  statusEl.hidden = !message;
  statusEl.classList.toggle("is-error", isError);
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
  timeEl.textContent = `${formatTime(win.start, win.tzid)} – ${formatTime(win.end, win.tzid)}`;
  dateEl.textContent = `${formatDate(win.start, win.tzid)} · sunrise at ${formatTime(win.sunrise, win.tzid)}`;
  dateEl.hidden = false;
  showStatus("");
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
    timeEl.textContent = FALLBACK;
    showStatus("Your browser can't share its location, so here is the rule instead.", true);
    return;
  }
  timeEl.textContent = "Calculating the time…";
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
          timeEl.textContent = FALLBACK;
          showStatus("The sun doesn't rise at your location in the coming days (polar night or midnight sun).", true);
          return;
        }
        render(win);
        writeCache(key, win);
      } catch {
        timeEl.textContent = FALLBACK;
        showStatus("Couldn't look up today's sunrise. Check your connection and try again.", true);
        retryBtn.hidden = false;
      }
    },
    () => {
      timeEl.textContent = FALLBACK;
      showStatus(
        "Brahma Muhurta depends on your sunrise. Allow location access to see the exact time for where you are.",
        true,
      );
      retryBtn.hidden = false;
    },
    { maximumAge: 60 * 60 * 1000, timeout: 15000 },
  );
}

retryBtn.addEventListener("click", locate);
locate();

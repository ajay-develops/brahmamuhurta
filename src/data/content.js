// Page copy shared by the visible page and its structured data (JSON-LD),
// so search engines and AI answer engines read exactly what visitors see.
// The teachings are Sadhguru's; the wording here is our own.

export const site = {
  name: "Brahma Muhurta Calculator",
  title: "Brahma Muhurta Time Today – Calculator, Meaning and How to Wake Up",
  description:
    "Find your exact Brahma Muhurta time today from your local sunrise, and learn what it means, what happens at this hour and how to wake up for it naturally.",
  // Bump when the page content changes meaningfully.
  updated: "2026-12-06",
  repo: "https://github.com/ajay-develops/brahmamuhurta",
  links: {
    isha: "https://isha.sadhguru.org/",
    saveSoil: "https://consciousplanet.org/",
    developer: "https://ajaydevelops.in",
    moreFromDeveloper: "https://navior.tech",
  },
};

export const examples = [
  { sunrise: "5:30 AM", start: "3:54 AM", end: "4:42 AM" },
  { sunrise: "6:00 AM", start: "4:24 AM", end: "5:12 AM" },
  { sunrise: "6:30 AM", start: "4:54 AM", end: "5:42 AM" },
  { sunrise: "7:00 AM", start: "5:24 AM", end: "6:12 AM" },
];

export const tips = [
  {
    id: "tip-yoga",
    when: "Every day",
    title: "Practise yoga every day",
    text: "Keep a daily yogic practice, such as Hatha Yoga and kriyas. Sadhguru describes this as bringing your system into alignment with the larger order of nature, which is what lets your body wake on its own.",
  },
  {
    id: "tip-dinner",
    when: "By 7 PM",
    title: "Eat an early, light dinner",
    text: "Finish dinner by about 7 PM. Make at least half of the meal raw food, and chew each mouthful thoroughly, around 24 times, so the body isn't still digesting when you sleep.",
  },
  {
    id: "tip-bed",
    when: "By 9:30 PM",
    title: "Go to bed early",
    text: "Wind down with a shower and a few minutes of meditation, and be in bed by about 9:30 PM, so you have had enough rest by the time Brahma Muhurta arrives.",
  },
];

export const faqs = [
  {
    question: "What time is Brahma Muhurta?",
    answer:
      "Brahma Muhurta starts 1 hour 36 minutes (96 minutes) before sunrise and ends 48 minutes before sunrise. If sunrise is at 6:00 AM, Brahma Muhurta runs from 4:24 AM to 5:12 AM.",
  },
  {
    question: "How long does Brahma Muhurta last?",
    answer:
      "It lasts 48 minutes, which is one muhurta. A muhurta is a traditional Indian unit of time equal to one thirtieth of a day.",
  },
  {
    question: "What does Brahma Muhurta mean?",
    answer:
      "It means the time of the creator, Brahma. Sadhguru explains it as the time of day when you can create yourself: make yourself the way you want to be.",
  },
  {
    question: "Why does the Brahma Muhurta time change every day?",
    answer:
      "Because it is counted back from sunrise, and sunrise changes with the season and with where you are. Two cities on the same day can have Brahma Muhurta more than an hour apart.",
  },
  {
    question: "Is Brahma Muhurta always between 3:30 and 6 AM?",
    answer:
      "Roughly, but not everywhere. Sadhguru notes that this clock-time range holds only up to about 33 degrees latitude. Further from the equator, sunrise moves a lot through the year, so it is better to count back from your actual sunrise, as this calculator does.",
  },
  {
    question: "Can I work out Brahma Muhurta without sharing my location?",
    answer:
      "Yes. Look up today's sunrise for your city, then subtract 96 minutes for the start and 48 minutes for the end.",
  },
  {
    question: "Does this calculator store my location?",
    answer:
      "No account is needed and the site keeps no record of your location. Your coordinates go only to Sunrise-Sunset.org to look up sunrise. Your approximate location (to about 1 km) and the result are kept on your own device until that Brahma Muhurta ends.",
  },
  {
    question: "What if the sun doesn't rise where I am?",
    answer:
      "Near the poles there are days with no sunrise (polar night) or no sunset (midnight sun). On those days there is no Brahma Muhurta to count back from, and the calculator says so.",
  },
];

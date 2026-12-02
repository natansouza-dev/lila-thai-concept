// Lila Thai concept: dependency-free interactions.
(() => {
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Mobile menu: toggle, close on link tap, outside tap or Escape
  const toggle = document.querySelector(".nav-toggle");
  const links = document.getElementById("nav-links");
  const setMenu = (open) => { toggle.setAttribute("aria-expanded", String(open)); links.classList.toggle("open", open); };
  toggle.addEventListener("click", () => setMenu(toggle.getAttribute("aria-expanded") !== "true"));
  links.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });
  document.addEventListener("click", (e) => {
    if (!links.classList.contains("open") || links.contains(e.target) || toggle.contains(e.target)) return;
    e.preventDefault(); e.stopPropagation(); setMenu(false);
  }, true);
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && links.classList.contains("open")) { setMenu(false); toggle.focus(); } });

  // Reveal on scroll
  const io = new IntersectionObserver((entries) => entries.forEach((en) => {
    if (en.isIntersecting) { en.target.classList.add("visible"); io.unobserve(en.target); }
  }), { threshold: 0.12 });
  document.querySelectorAll(".reveal").forEach((el) => io.observe(el));

  // Falling leaves and petals in the hero
  if (!reduceMotion) {
    const box = document.querySelector(".leaves");
    for (let i = 0; i < 14; i++) {
      const s = document.createElement("span");
      if (i % 3 === 0) s.className = "p";
      s.style.left = `${Math.random() * 100}%`;
      s.style.setProperty("--dx", `${(Math.random() - .5) * 200}px`);
      s.style.setProperty("--rot", `${Math.random() * 720 - 360}deg`);
      s.style.animationDuration = `${10 + Math.random() * 10}s`;
      s.style.animationDelay = `${-Math.random() * 20}s`;
      box.appendChild(s);
    }
  }

  // Opening hours in minutes from midnight. Index 0 = Sunday. Empty = closed.
  const HOURS = [
    [[720, 900], [1020, 1260]], // Sunday 12-3, 5-9
    [],                         // Monday closed
    [[720, 900], [1020, 1320]], // Tuesday 12-3, 5-10
    [[720, 900], [1020, 1320]],
    [[720, 900], [1020, 1320]],
    [[720, 900], [1020, 1320]],
    [[720, 900], [1020, 1320]], // Saturday
  ];
  const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const fmt = (m) => { const h = Math.floor(m / 60), mm = m % 60; const h12 = ((h + 11) % 12) + 1; return `${h12}${mm ? ":" + String(mm).padStart(2, "0") : ""}${h < 12 ? "am" : "pm"}`; };
  const parts = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/London", weekday: "short", hour: "numeric", minute: "numeric", hour12: false }).formatToParts(new Date());
  const get = (t) => parts.find((p) => p.type === t).value;
  const today = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(get("weekday"));
  const now = (+get("hour") % 24) * 60 + +get("minute");

  // The bar shows 11:00 to 23:00
  const START = 660, END = 1380, pct = (m) => ((m - START) / (END - START)) * 100;
  const week = document.getElementById("week");
  [2, 3, 4, 5, 6, 0, 1].forEach((d) => {
    const row = document.createElement("div");
    row.className = `day${d === today ? " today" : ""}${HOURS[d].length ? "" : " closed"}`;
    row.setAttribute("role", "row");
    const text = HOURS[d].length ? HOURS[d].map(([a, b]) => `${fmt(a)}–${fmt(b)}`).join(", ") : "Closed";
    row.innerHTML = `<span class="day-name" role="rowheader">${DAYS[d]}${d === today ? " · today" : ""}</span><div class="track" aria-hidden="true"></div><span class="day-time" role="cell">${text}</span>`;
    const track = row.querySelector(".track");
    HOURS[d].forEach(([a, b], i) => {
      const seg = document.createElement("span");
      seg.className = `seg ${i === 0 ? "lunch" : "dinner"}`;
      seg.style.left = `${pct(a)}%`; seg.style.width = `${pct(b) - pct(a)}%`;
      seg.style.transitionDelay = `${i * .2}s`;
      track.appendChild(seg);
    });
    if (d === today && now >= START && now <= END) {
      const n = document.createElement("span"); n.className = "now"; n.style.left = `${pct(now)}%`; track.appendChild(n);
    }
    week.appendChild(row);
  });

  // Live status in the hero
  const status = document.getElementById("status");
  const slots = HOURS[today];
  const openSlot = slots.find(([a, b]) => now >= a && now < b);
  const nextSlot = slots.find(([a]) => now < a);
  let msg;
  if (openSlot) { msg = `Open now · until ${fmt(openSlot[1])}`; status.classList.add("open"); }
  else if (nextSlot) msg = `Opens today at ${fmt(nextSlot[0])}`;
  else {
    let d = (today + 1) % 7; while (!HOURS[d].length) d = (d + 1) % 7;
    msg = `Closed now · opens ${d === (today + 1) % 7 ? "tomorrow" : DAYS[d]} at ${fmt(HOURS[d][0][0])}`;
  }
  status.lastElementChild.textContent = msg;
})();

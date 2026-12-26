/* Vaultline landing page — progressive enhancement only; the page works without JS. */
document.documentElement.classList.add("js");

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* Header background once the page scrolls */
const header = document.querySelector("[data-header]");
const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 8);
onScroll();
window.addEventListener("scroll", onScroll, { passive: true });

/* Mobile menu */
const menuBtn = document.querySelector("[data-menu-btn]");
const nav = document.querySelector("[data-nav]");
const setMenu = (open) => {
  menuBtn.setAttribute("aria-expanded", String(open));
  menuBtn.querySelector(".sr-only").textContent = open ? "Close menu" : "Open menu";
  nav.classList.toggle("is-open", open);
};
menuBtn.addEventListener("click", () => setMenu(menuBtn.getAttribute("aria-expanded") !== "true"));
nav.addEventListener("click", (e) => {
  if (e.target.closest("a")) setMenu(false);
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && nav.classList.contains("is-open")) {
    setMenu(false);
    menuBtn.focus();
  }
});

/* Billing toggle */
const billingBtns = document.querySelectorAll("[data-billing]");
const prices = document.querySelectorAll("[data-price-monthly]");
billingBtns.forEach((btn) =>
  btn.addEventListener("click", () => {
    const period = btn.dataset.billing;
    billingBtns.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
    prices.forEach((el) => {
      el.textContent = `$${el.dataset[period === "yearly" ? "priceYearly" : "priceMonthly"]}`;
    });
  })
);

/* Reveal on scroll */
const revealEls = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window && !reduceMotion) {
  const io = new IntersectionObserver(
    (entries) =>
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      }),
    { rootMargin: "0px 0px -8% 0px" }
  );
  revealEls.forEach((el) => io.observe(el));
} else {
  revealEls.forEach((el) => el.classList.add("is-visible"));
}

/* Newsletter form (demo — nothing is sent) */
const form = document.querySelector("[data-signup]");
const msg = document.querySelector("[data-signup-msg]");
form.addEventListener("submit", (e) => {
  e.preventDefault();
  const input = form.elements.email;
  const valid = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(input.value.trim());
  input.setAttribute("aria-invalid", String(!valid));
  msg.className = "signup__msg " + (valid ? "is-ok" : "is-err");
  msg.textContent = valid
    ? "You're on the list! Check your inbox to confirm. (Demo — nothing was sent.)"
    : "Please enter a valid email address.";
  if (valid) form.reset();
  else input.focus();
});

/* Footer year */
document.querySelectorAll("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));

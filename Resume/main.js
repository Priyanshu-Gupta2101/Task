/* Priyanshu Gupta — portfolio scripts (no dependencies) */
(function () {
  "use strict";

  var doc = document.documentElement;
  doc.classList.add("js");

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Footer year ---------- */
  document.querySelectorAll("[data-year]").forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });

  /* ---------- Reveal on scroll ---------- */
  var revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !reduceMotion) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
    );
    revealEls.forEach(function (el) {
      io.observe(el);
    });
  } else {
    revealEls.forEach(function (el) {
      el.classList.add("is-visible");
    });
  }

  /* ---------- Particle orb (home hero) ---------- */
  var orb = document.getElementById("particleContainer");
  if (orb) {
    var count = window.innerWidth < 640 ? 110 : 180;
    var p = 100;
    var frag = document.createDocumentFragment();

    var coords = function () {
      var theta = 2 * Math.PI * ((Math.floor(Math.random() * p) + 1) / p);
      var u = (Math.floor(Math.random() * p) + 1) / p + (Math.floor(Math.random() * p) + 1) / p;
      var r = u > 1 ? 2 - u : u;
      var x = r * Math.cos(theta);
      var y = r * Math.sin(theta);
      return [x, y, Math.sqrt(x * x + y * y)];
    };

    for (var i = 0; i < count; i++) {
      var c = coords();
      var d = Math.sin((c[2] * Math.PI) / 2);
      var el = document.createElement("span");
      el.className = "particle";
      el.style.background = "hsla(" + (60 + d * -160) + ", 100%, " + (80 - 30 * d) + "%, 1)";
      // Percent of the particle's own size: 300% ≈ the orb radius
      el.style.transform =
        "translate(" + (c[0] * 300).toFixed(2) + "%, " + (c[1] * 300).toFixed(2) + "%) scale(" + (1 - d).toFixed(3) + ")";
      el.style.animationDelay = "-" + Math.round(Math.random() * 2500) + "ms";
      frag.appendChild(el);
    }
    orb.appendChild(frag);
  }

  /* ---------- Project filters ---------- */
  var filterBtns = document.querySelectorAll("[data-filter]");
  if (filterBtns.length) {
    var projects = document.querySelectorAll("[data-category]");
    filterBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var value = btn.getAttribute("data-filter");
        filterBtns.forEach(function (b) {
          b.setAttribute("aria-pressed", String(b === btn));
        });
        projects.forEach(function (card) {
          var cats = card.getAttribute("data-category").split(" ");
          card.hidden = value !== "all" && cats.indexOf(value) === -1;
        });
      });
    });
  }

  /* ---------- Copy email ---------- */
  document.querySelectorAll("[data-copy]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var text = btn.getAttribute("data-copy");
      var label = btn.querySelector("[data-copy-label]");
      var done = function () {
        if (!label) return;
        var original = label.textContent;
        label.textContent = "Copied!";
        setTimeout(function () {
          label.textContent = original;
        }, 1800);
      };
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(done);
      } else {
        window.location.href = "mailto:" + text;
      }
    });
  });

  /* ---------- Contact form → pre-filled email ---------- */
  var form = document.getElementById("contact-form");
  if (form) {
    var msg = form.querySelector("#message");
    var msgLabel = form.querySelector('label[for="message"]');

    // Show only the fields relevant to who is writing (client / recruiter / developer)
    var applyType = function (type) {
      form.querySelectorAll("[data-for]").forEach(function (el) {
        el.hidden = el.getAttribute("data-for") !== type;
      });
      msgLabel.textContent = msgLabel.getAttribute("data-label-" + type);
      msg.placeholder = msg.getAttribute("data-ph-" + type);
    };

    // Pre-select from ?type=project|job|collab (used by links across the site)
    var initial = new URLSearchParams(window.location.search).get("type");
    var initialRadio = initial && form.querySelector('input[name="type"][value="' + initial + '"]');
    if (initialRadio) initialRadio.checked = true;
    applyType(form.querySelector('input[name="type"]:checked').value);

    form.querySelectorAll('input[name="type"]').forEach(function (r) {
      r.addEventListener("change", function () {
        applyType(r.value);
      });
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!form.reportValidity()) return;
      var data = new FormData(form);
      var get = function (k) {
        return (data.get(k) || "").toString().trim();
      };
      var type = get("type");
      var subject, details;
      if (type === "job") {
        subject = "Job opportunity: " + (get("role") || "Developer role") + (get("company") ? " at " + get("company") : "");
        details = ["Company: " + (get("company") || "-"), "Role: " + (get("role") || "-")];
      } else if (type === "collab") {
        subject = "Let's collaborate — " + get("name");
        details = [];
      } else {
        subject = "Project inquiry: " + (get("service") || "New project") + " — " + get("name");
        details = [
          "Service: " + (get("service") || "-"),
          "Budget: " + (get("budget") || "-"),
          "Timeline: " + (get("timeline") || "-"),
        ];
      }
      var body = [
        "Hi Priyanshu,",
        "",
        get("message"),
        "",
        "—",
        "Name: " + get("name"),
        "Email: " + get("email"),
      ].concat(details).join("\n");
      window.location.href =
        "mailto:" + form.getAttribute("data-to") +
        "?subject=" + encodeURIComponent(subject) +
        "&body=" + encodeURIComponent(body);
    });
  }
})();

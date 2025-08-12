/*
  JavaScript for Harsh Dev V Portfolio
  - Smooth scroll
  - Sticky nav active highlighting
  - IntersectionObserver reveal animations
  - Motion One micro-interactions
  - Skills bars animation
  - Contact form validation and simulated submit
  - Mobile nav toggle
*/

// Wait for DOM
document.addEventListener("DOMContentLoaded", () => {
  // Initialize Lucide icons
  if (window.lucide) {
    window.lucide.createIcons();
  }

  // Dynamic year
  const yearSpan = document.getElementById("year");
  if (yearSpan) yearSpan.textContent = new Date().getFullYear();

  // Mobile nav toggle
  const navToggle = document.querySelector(".nav-toggle");
  const nav = document.querySelector(".nav");
  if (navToggle && nav) {
    navToggle.addEventListener("click", () => {
      const isOpen = nav.classList.toggle("open");
      navToggle.setAttribute("aria-expanded", String(isOpen));
    });
    // Close nav on link click (mobile)
    nav.addEventListener("click", (e) => {
      if (e.target.closest("a")) {
        nav.classList.remove("open");
        navToggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  // Smooth scroll for nav and CTA links
  const smoothLinks = document.querySelectorAll('a[href^="#"]');
  smoothLinks.forEach((link) => {
    link.addEventListener("click", (e) => {
      const href = link.getAttribute("href");
      if (!href || href === "#") return;
      const target = document.querySelector(href);
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: "smooth", block: "start" });
      history.pushState(null, "", href);
    });
  });

  // Active link highlighting on scroll
  const sections = document.querySelectorAll("[data-section]");
  const navLinks = document.querySelectorAll(".nav-link");
  const sectionById = new Map();
  sections.forEach((section) => sectionById.set(section.id, section));

  const makeActive = (id) => {
    navLinks.forEach((a) =>
      a.classList.toggle("active", a.getAttribute("href") === `#${id}`)
    );
  };

  const observerForActive = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          makeActive(entry.target.id);
        }
      });
    },
    { root: null, rootMargin: "0px 0px -60% 0px", threshold: 0.2 }
  );

  sections.forEach((section) => observerForActive.observe(section));

  // Reveal animations using IntersectionObserver
  const revealables = document.querySelectorAll(".reveal");
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );
  revealables.forEach((el) => revealObserver.observe(el));

  // Motion One micro-interactions
  const { animate, timeline } = window.motion || {};
  if (animate) {
    // Subtle float for hero shapes
    const float = (selector, x = 0, y = 8, duration = 4) => {
      const el = document.querySelector(selector);
      if (!el) return;
      animate(
        el,
        {
          transform: [
            `translate(0, 0)`,
            `translate(${x}px, ${y}px)`,
            `translate(0, 0)`,
          ],
        },
        { duration, easing: "ease-in-out", repeat: Infinity }
      );
    };
    float(".hero-art .big", 6, 12, 8);
    float(".hero-art .ring", -6, -10, 10);
    float(".hero-art .glow", 4, 8, 6);

    // Button hover micro-interaction
    document.querySelectorAll(".btn").forEach((btn) => {
      btn.addEventListener("mouseenter", () => {
        animate(btn, { scale: [1, 1.03] }, { duration: 0.25 });
      });
      btn.addEventListener("mouseleave", () => {
        animate(btn, { scale: [1.03, 1] }, { duration: 0.25 });
      });
    });
  }

  // Skill bars animation when visible
  const bars = document.querySelectorAll(".skills-list .bar");
  const barObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const bar = entry.target;
          const level = bar.getAttribute("data-level") || "0";
          bar.style.setProperty("--target", `${level}%`);
          bar.querySelector("::after"); // force reflow fallback
          bar.style.position = "relative";
          // Using style because we don't have a CSS var calc for ::after width here
          bar.style.setProperty("--w", `${level}%`);
          bar.classList.add("animate");
          // Animate via direct style on pseudo using inline animation fallback
          bar.style.setProperty("overflow", "hidden");
          const afterEl = document.createElement("span");
          afterEl.style.position = "absolute";
          afterEl.style.left = "0";
          afterEl.style.top = "0";
          afterEl.style.bottom = "0";
          afterEl.style.width = "0%";
          afterEl.style.background =
            "linear-gradient(135deg, #d4af37, #ecd78e)";
          afterEl.style.borderRadius = "999px";
          bar.appendChild(afterEl);
          // Animate width
          const target = Number(level);
          let current = 0;
          const step = () => {
            current += Math.max(1, Math.round(target / 50));
            afterEl.style.width = `${Math.min(current, target)}%`;
            if (current < target) requestAnimationFrame(step);
          };
          requestAnimationFrame(step);
          barObserver.unobserve(bar);
        }
      });
    },
    { threshold: 0.2 }
  );
  bars.forEach((b) => barObserver.observe(b));

  // Contact form validation and simulated submit
  const form = document.getElementById("contact-form");
  const nameInput = document.getElementById("name");
  const emailInput = document.getElementById("email");
  const messageInput = document.getElementById("message");
  const statusEl = document.getElementById("form-status");

  const showError = (input, message) => {
    const small = input.parentElement.querySelector(".error");
    if (small) small.textContent = message || "";
    input.setAttribute("aria-invalid", message ? "true" : "false");
  };

  const validateName = () => {
    const value = nameInput.value.trim();
    if (value.length < 3) {
      showError(nameInput, "Name must be at least 3 characters");
      return false;
    }
    showError(nameInput, "");
    return true;
  };

  const validateEmail = () => {
    const value = emailInput.value.trim();
    const ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
    if (!ok) {
      showError(emailInput, "Enter a valid email address");
      return false;
    }
    showError(emailInput, "");
    return true;
  };

  const validateMessage = () => {
    const value = messageInput.value.trim();
    if (value.length < 11) {
      showError(messageInput, "Message must be at least 11 characters");
      return false;
    }
    showError(messageInput, "");
    return true;
  };

  if (form) {
    nameInput.addEventListener("input", validateName);
    emailInput.addEventListener("input", validateEmail);
    messageInput.addEventListener("input", validateMessage);

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const ok = [validateName(), validateEmail(), validateMessage()].every(
        Boolean
      );
      if (!ok) {
        statusEl.textContent = "Please correct the highlighted fields.";
        statusEl.style.color = "#f6b0b0";
        return;
      }

      statusEl.textContent = "Sending…";
      statusEl.style.color = "";

      // EmailJS client-only email sending when configured
      const serviceId = form.dataset.emailjsService;
      const templateId = form.dataset.emailjsTemplate;
      const publicKey = form.dataset.emailjsPublic;

      const hasKeys = Boolean(serviceId && templateId && publicKey);

      const onSuccess = () => {
        statusEl.textContent = "Form submitted successfully";
        form.reset();
      };
      const onError = () => {
        statusEl.textContent =
          "Could not send right now. Please try again later.";
        statusEl.style.color = "#f6b0b0";
      };

      if (window.emailjs && hasKeys) {
        try {
          if (!window.__emailjs_inited) {
            window.emailjs.init({ publicKey });
            window.__emailjs_inited = true;
          }

          // First try explicit params commonly used by templates
          window.emailjs
            .send(serviceId, templateId, {
              from_name: nameInput.value.trim(),
              from_email: emailInput.value.trim(),
              reply_to: emailInput.value.trim(),
              message: messageInput.value.trim(),
              to_name: "Harsh Dev V",
            })
            .then(onSuccess)
            .catch((err) => {
              // Ensure common template variables are present for sendForm
              const ensureHidden = (n, v) => {
                let input = form.querySelector(`input[name="${n}"]`);
                if (!input) {
                  input = document.createElement("input");
                  input.type = "hidden";
                  input.name = n;
                  form.appendChild(input);
                }
                input.value = v;
              };
              ensureHidden("from_name", nameInput.value.trim());
              ensureHidden("from_email", emailInput.value.trim());
              ensureHidden("reply_to", emailInput.value.trim());
              ensureHidden("to_name", "Harsh Dev V");

              // Fallback to sendForm to respect form field names if template expects different vars
              console.error("EmailJS send error (trying sendForm):", err);
              window.emailjs
                .sendForm(serviceId, templateId, form)
                .then(onSuccess)
                .catch((err2) => {
                  console.error("EmailJS sendForm error:", err2);
                  onError();
                });
            });
        } catch (err) {
          console.error("EmailJS runtime error:", err);
          onError();
        }
        return;
      }

      // Fallback: simulate sending if EmailJS isn't available or keys missing
      setTimeout(onSuccess, 800);
    });
  }
});

const hgSplash = document.getElementById("hgSplash");
if (hgSplash) {
  window.setTimeout(() => {
    hgSplash.classList.add("hide");
    document.body.classList.remove("splash-active");
  }, 1400);
}

const form = document.querySelector(".Contact");
const toast = document.getElementById("toast");
const skillExampleToggle = document.querySelector(".skill-example-toggle");
const skills3dExample = document.querySelector(".skills-3d-example");
const themeToggles = document.querySelectorAll(".theme-toggle");
const menuToggle = document.querySelector(".icon-nav");
const mobileMenu = document.querySelector(".nav-phone");

let toastTimeout;

themeToggles.forEach((toggle) => {
  toggle.addEventListener("click", () => {
    themeToggles.forEach((otherToggle) => {
      otherToggle.classList.remove("is-tooltip-visible");
    });
    toggle.classList.add("is-tooltip-visible");

    window.setTimeout(() => {
      toggle.classList.remove("is-tooltip-visible");
    }, 2200);
  });
});

// function updateThemeControls(isLightMode) {
//   themeToggles.forEach((toggle) => {
//     toggle.setAttribute(
//       "aria-label",
//       isLightMode ? "Switch to dark mode" : "Switch to light mode",
//     );

//     const mobileLabel = toggle.querySelector(".sun-phone span");
//     if (mobileLabel) {
//       mobileLabel.textContent = isLightMode ? "Dark Mode" : "Light Mode";
//     }
//   });
// }

// const savedTheme = localStorage.getItem("portfolio-theme");
// const isLightMode = savedTheme === "light";
// document.body.classList.toggle("light-mode", isLightMode);
// updateThemeControls(isLightMode);

// themeToggles.forEach((toggle) => {
//   const toggleTheme = () => {
//     const lightMode = document.body.classList.toggle("light-mode");
//     localStorage.setItem("portfolio-theme", lightMode ? "light" : "dark");
//     updateThemeControls(lightMode);
//   };

//   toggle.addEventListener("click", toggleTheme);
//   toggle.addEventListener("keydown", (event) => {
//     if (event.key === "Enter" || event.key === " ") {
//       event.preventDefault();
//       toggleTheme();
//     }
//   });
// });

function toggleMobileMenu() {
  const isOpen = mobileMenu.classList.toggle("is-open");
  menuToggle.setAttribute("aria-expanded", String(isOpen));
  menuToggle.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
}

menuToggle?.addEventListener("click", toggleMobileMenu);
menuToggle?.addEventListener("keydown", (event) => {
  if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    toggleMobileMenu();
  }
});

mobileMenu?.querySelectorAll(".nav-links-phone a").forEach((link) => {
  link.addEventListener("click", () => mobileMenu.classList.remove("is-open"));
});

skillExampleToggle?.addEventListener("click", () => {
  const isVisible = skills3dExample.classList.toggle("is-visible");

  skillExampleToggle.setAttribute("aria-expanded", String(isVisible));
  skills3dExample.setAttribute("aria-hidden", String(!isVisible));
  skillExampleToggle.textContent = isVisible ? "Hide Example" : "Example";
});

function showToast(message, type = "success") {
  clearTimeout(toastTimeout);

  toast.textContent = message;
  toast.className = "";
  toast.classList.add(type, "show");

  toastTimeout = setTimeout(() => {
    toast.classList.remove("show");
  }, 3000);
}

function isValidEmail(email) {
  const emailRegex = /^[^\s@.][^\s@]*@[^\s@.]+(\.[^\s@.]+)+$/;
  return emailRegex.test(email);
}

form?.addEventListener("submit", async (e) => {
  e.preventDefault();

  const emailInput = form.querySelector('input[name="email"]');
  const email = emailInput.value.trim();

  if (!isValidEmail(email)) {
    showToast("Please enter a valid email address.", "error");
    emailInput.focus();
    return;
  }

  const button = form.querySelector('button[type="submit"]');
  const originalHTML = button.innerHTML;

  button.disabled = true;
  button.textContent = "Sending...";

  const formData = new FormData(form);
  const data = Object.fromEntries(formData);

  try {
    const response = await fetch("https://api.web3forms.com/submit", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(data),
    });

    const result = await response.json();

    if (result.success) {
      showToast("Thank you for your message! I'll get back to you soon.");
      form.reset();
    } else {
      showToast(result.message || "Failed to send message!", "error");
    }
  } catch (error) {
    showToast("Network error!", "error");
  } finally {
    button.disabled = false;
    button.innerHTML = originalHTML;
  }
});

// Auto-manage NEW badges (expire after 1 month / 30 days) and float active NEW projects to the top
(function organizeProjectsByNewStatus() {
  const container = document.querySelector(".Projects");
  if (!container) return;

  const cards = Array.from(container.querySelectorAll(".Project"));
  const DAY_MS = 24 * 60 * 60 * 1000;
  const DEFAULT_NEW_DAYS = 30;
  const now = Date.now();

  const meta = cards.map((card, index) => {
    const addedStr = card.dataset.added || "";
    const parsedTime = addedStr ? Date.parse(addedStr + "T00:00:00Z") : NaN;
    const maxDays = Number(card.dataset.newDays) > 0 ? Number(card.dataset.newDays) : DEFAULT_NEW_DAYS;
    const ageDays = Number.isFinite(parsedTime) ? (now - parsedTime) / DAY_MS : Infinity;
    const isNew = Number.isFinite(parsedTime) && ageDays >= -1 && ageDays <= maxDays;

    const tagsWrap = card.querySelector(".ProgrammingLanguagesPr");
    const existingNew = tagsWrap?.querySelector(".Pr.New");
    if (isNew) {
      if (!existingNew && tagsWrap) {
        const badge = document.createElement("div");
        badge.className = "PrJS Pr New";
        badge.textContent = "New";
        tagsWrap.appendChild(badge);
      }
    } else if (existingNew) {
      existingNew.remove();
    }

    return { card, index, isNew, parsedTime: Number.isFinite(parsedTime) ? parsedTime : 0 };
  });

  meta.sort((a, b) => {
    if (a.isNew !== b.isNew) return a.isNew ? -1 : 1;
    if (a.isNew && b.isNew && b.parsedTime !== a.parsedTime) return b.parsedTime - a.parsedTime;
    return a.index - b.index;
  });

  meta.forEach((item) => container.appendChild(item.card));
})();

console.log(`Hamza Gamal | Portfolio`);

// Register Service Worker for Offline / PWA Support (always activate latest deploy automatically)
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    const hadController = Boolean(navigator.serviceWorker.controller);
    navigator.serviceWorker
      .register("./sw.js", { updateViaCache: "none" })
      .then((reg) => {
        if (reg.waiting) reg.waiting.postMessage({ type: "SKIP_WAITING" });
        reg.addEventListener("updatefound", () => {
          const nw = reg.installing;
          if (!nw) return;
          nw.addEventListener("statechange", () => {
            if (nw.state === "installed" && navigator.serviceWorker.controller) {
              nw.postMessage({ type: "SKIP_WAITING" });
            }
          });
        });
        reg.update().catch(() => {});
      })
      .catch((err) => {
        console.error("Service Worker registration failed:", err);
      });

    navigator.serviceWorker.addEventListener("controllerchange", () => {
      if (hadController && !sessionStorage.getItem("hg_sw_reloaded")) {
        sessionStorage.setItem("hg_sw_reloaded", "1");
        window.location.reload();
      }
    });
  });
}

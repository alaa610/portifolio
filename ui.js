(() => {
  const header = document.getElementById("site-header");
  const menuToggle = document.getElementById("menu-toggle");
  const mobileNav = document.getElementById("mobile-nav");
  const navLinks = Array.from(document.querySelectorAll(".nav-link"));
  const sections = Array.from(document.querySelectorAll("main section[id]"));
  const skillsList = document.querySelector(".skills-list");
  const filterButtons = Array.from(document.querySelectorAll(".filter-btn"));
  const caseCards = Array.from(document.querySelectorAll(".case-card"));
  const copyButtons = Array.from(document.querySelectorAll(".copy-btn"));
  const tempLinks = Array.from(document.querySelectorAll("[data-temp-link]"));
  const toast = document.getElementById("toast");

  let toastTimer = 0;

  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.hidden = false;
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toast.hidden = true;
    }, 3200);
  }

  function updateHeaderState() {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 24);
  }

  function setMobileMenu(open) {
    if (!menuToggle || !mobileNav) return;
    menuToggle.setAttribute("aria-expanded", String(open));
    mobileNav.hidden = !open;
  }

  if (menuToggle && mobileNav) {
    menuToggle.addEventListener("click", () => {
      const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
      setMobileMenu(!isOpen);
    });

    mobileNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setMobileMenu(false));
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        setMobileMenu(false);
      }
    });
  }

  if ("IntersectionObserver" in window) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.getAttribute("id");
          navLinks.forEach((link) => {
            const matches = link.getAttribute("href") === `#${id}`;
            link.classList.toggle("is-active", matches);
          });
        });
      },
      {
        rootMargin: "-42% 0px -48% 0px",
        threshold: 0,
      }
    );

    sections.forEach((section) => navObserver.observe(section));

    if (skillsList) {
      const skillsObserver = new IntersectionObserver(
        (entries, observer) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              skillsList.classList.add("is-visible");
              observer.disconnect();
            }
          });
        },
        { threshold: 0.2 }
      );
      skillsObserver.observe(skillsList);
    }
  } else if (skillsList) {
    skillsList.classList.add("is-visible");
  }

  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const filter = button.dataset.filter || "all";

      filterButtons.forEach((btn) => {
        const active = btn === button;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-selected", String(active));
      });

      caseCards.forEach((card) => {
        const matches = filter === "all" || card.dataset.category === filter;
        card.hidden = !matches;
      });

      window.dispatchEvent(new Event("scroll"));
    });
  });

  copyButtons.forEach((button) => {
    button.addEventListener("click", async () => {
      const value = button.dataset.copy;
      if (!value) return;

      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(value);
        } else {
          const input = document.createElement("input");
          input.value = value;
          document.body.appendChild(input);
          input.select();
          document.execCommand("copy");
          document.body.removeChild(input);
        }
        const original = button.textContent;
        button.textContent = "Copied";
        showToast(`Copied ${value} to clipboard.`);
        window.setTimeout(() => {
          button.textContent = original;
        }, 1800);
      } catch {
        showToast(`Contact: ${value}`);
      }
    });
  });

  tempLinks.forEach((link) => {
    link.addEventListener("click", (event) => {
      event.preventDefault();
      const kind = link.dataset.tempLink;
      if (kind === "cv") {
        showToast("CV download is a temporary link — add your CV file to enable direct download.");
      } else if (kind === "linkedin") {
        showToast("LinkedIn profile is a temporary link — add your LinkedIn URL to connect.");
      }
    });
  });

  updateHeaderState();
  window.addEventListener("scroll", updateHeaderState, { passive: true });
})();

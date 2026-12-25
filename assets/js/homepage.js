(() => {
  const root = document.documentElement;
  const themeBtn = document.getElementById("theme-toggle");

  if (themeBtn) {
    themeBtn.addEventListener("click", () => {
      const next = root.dataset.theme === "dark" ? "light" : "dark";
      root.dataset.theme = next;
      root.style.colorScheme = next;
      try {
        localStorage.setItem("lz-theme", next);
      } catch {}
    });
  }

  // Copy email button
  const copyBtn = document.getElementById("copy-email");
  if (copyBtn) {
    copyBtn.addEventListener("click", async (e) => {
      e.preventDefault();
      e.stopPropagation();
      const email = copyBtn.dataset.email || "zhongzero@zju.edu.cn";
      try {
        await navigator.clipboard.writeText(email);
        copyBtn.textContent = "Copied";
        copyBtn.classList.add("is-copied");
        setTimeout(() => {
          copyBtn.textContent = "Copy";
          copyBtn.classList.remove("is-copied");
        }, 1800);
      } catch {}
    });
  }

  // Publication category filter
  const filterBtns = document.querySelectorAll(".filter-btn[data-filter]");
  const pubCards = document.querySelectorAll(".pub-card[data-kind]");
  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.dataset.filter;
      filterBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-pressed", String(active));
      });
      pubCards.forEach((card) => {
        card.hidden = filter !== "all" && card.dataset.kind !== filter;
      });
    });
  });

  // Figure Lightbox Viewer
  const dialog = document.getElementById("figure-lightbox");
  const dialogImg = document.getElementById("lightbox-img");
  const dialogTitle = document.getElementById("lightbox-title");
  const dialogClose = document.getElementById("lightbox-close");

  if (dialog && dialogImg && dialogTitle) {
    document.querySelectorAll(".pub-thumb").forEach((thumb) => {
      const openViewer = () => {
        const img = thumb.querySelector("img");
        if (!img) return;
        dialogImg.src = img.currentSrc || img.src;
        dialogImg.alt = img.alt;
        dialogTitle.textContent = thumb.dataset.title || img.alt;
        dialog.showModal();
      };
      thumb.addEventListener("click", openViewer);
      thumb.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openViewer();
        }
      });
    });

    if (dialogClose) {
      dialogClose.addEventListener("click", () => dialog.close());
    }
    dialog.addEventListener("click", (e) => {
      if (e.target === dialog) dialog.close();
    });
  }

  // Bi-directional sticky tracking for left profile card on shorter viewports
  const profileCard = document.querySelector(".profile-card");
  let lastCardScrollY = Math.max(0, window.scrollY);
  let stickyTop = window.innerHeight <= 850 ? 16 : 24;

  const syncProfileSticky = (resetToBounds = false) => {
    if (!profileCard) return;
    if (window.innerWidth <= 960) {
      profileCard.style.top = "";
      lastCardScrollY = Math.max(0, window.scrollY);
      return;
    }

    const vh = window.innerHeight;
    const margin = vh <= 850 ? 16 : 24;
    const cardH = profileCard.offsetHeight;
    const y = Math.max(0, window.scrollY);
    const delta = y - lastCardScrollY;
    lastCardScrollY = y;

    if (cardH + margin * 2 <= vh) {
      stickyTop = margin;
      profileCard.style.top = `${margin}px`;
      return;
    }

    const minTop = vh - cardH - margin;
    const maxTop = margin;

    if (y <= 4) {
      stickyTop = maxTop;
    } else if (resetToBounds) {
      stickyTop = Math.min(maxTop, Math.max(minTop, stickyTop));
    } else {
      stickyTop = Math.min(maxTop, Math.max(minTop, stickyTop - delta));
    }

    profileCard.style.top = `${stickyTop}px`;
  };

  if (profileCard) {
    window.addEventListener("resize", () => syncProfileSticky(true), { passive: true });
    if ("ResizeObserver" in window) {
      new ResizeObserver(() => syncProfileSticky(true)).observe(profileCard);
    }
  }

  // Scroll-spy for top nav pills & Back-to-top visibility
  const navLinks = Array.from(document.querySelectorAll(".nav-pill[href^='#']"));
  const sections = navLinks
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);
  const backTop = document.getElementById("back-top");

  let clickedTargetId = null;
  let clickLockTimer = null;

  navLinks.forEach((link) => {
    link.addEventListener("click", () => {
      clickedTargetId = link.getAttribute("href")?.slice(1) || null;
      navLinks.forEach((l) => l.classList.toggle("is-active", l === link));
      clearTimeout(clickLockTimer);
      clickLockTimer = setTimeout(() => {
        clickedTargetId = null;
      }, 900);
    });
  });

  const onScroll = () => {
    syncProfileSticky(false);
    const y = window.scrollY;
    if (backTop) {
      backTop.classList.toggle("is-visible", y > 320);
    }
    if (clickedTargetId) return;
    let activeId = sections[0]?.id;
    const threshold = Math.min(240, window.innerHeight * 0.28);
    for (const sec of sections) {
      if (sec.getBoundingClientRect().top <= threshold) {
        activeId = sec.id;
      }
    }
    if (window.innerHeight + y >= document.documentElement.scrollHeight - 8 && sections.length) {
      activeId = sections[sections.length - 1].id;
    }
    navLinks.forEach((link) => {
      link.classList.toggle("is-active", link.getAttribute("href") === `#${activeId}`);
    });
  };

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  if (backTop) {
    backTop.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }
})();

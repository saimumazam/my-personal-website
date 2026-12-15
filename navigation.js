/* Shared navigation: active-page state, keyboard support and menu dismissal. */
(function () {
  function initNavigation() {
    const menu = document.getElementById("siteMenu");
    const toggle = document.querySelector(".menu-toggle");
    if (!menu || !toggle) return;

    const currentPage = window.location.pathname.split("/").pop() || "index.html";
    document.querySelectorAll(".desktop-navigation a, .premium-reference-nav a, #siteMenu a").forEach(function (link) {
      const href = link.getAttribute("href") || "";
      const destination = href.split("#")[0].split("?")[0] || "index.html";
      if (destination === currentPage && !href.includes("#")) {
        link.setAttribute("aria-current", "page");
      }
    });

    function closeMenu(restoreFocus) {
      menu.classList.remove("show");
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "Open navigation menu");
      if (restoreFocus) toggle.focus();
    }

    document.addEventListener("click", function (event) {
      if (event.target.closest("#siteMenu a")) {
        closeMenu(false);
      } else if (!event.target.closest(".menu-wrap")) {
        closeMenu(false);
      }
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && menu.classList.contains("show")) {
        closeMenu(true);
      }
    });

    // Keep menu accessibility state in sync when opened by the inline toggle.
    toggle.addEventListener("click", function () {
      const open = menu.classList.contains("show");
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Close navigation menu" : "Open navigation menu");
    });

    // Dismiss the dropdown when keyboard focus moves outside the menu.
    document.addEventListener("focusin", function (event) {
      if (menu.classList.contains("show") &&
          !menu.contains(event.target) &&
          !toggle.contains(event.target)) {
        closeMenu(false);
      }
    });

    toggle.addEventListener("keydown", function (event) {
      if (event.key === "ArrowDown" && menu.classList.contains("show")) {
        event.preventDefault();
        menu.querySelector("a[href]")?.focus();
      }
    });

    menu.addEventListener("keydown", function (event) {
      if (event.key !== "Tab" || !menu.classList.contains("show")) return;
      const links = Array.from(menu.querySelectorAll("a[href]"));
      if (!links.length) return;
      const first = links[0], last = links[links.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        toggle.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        closeMenu(false);
      }
    });

    window.addEventListener("pageshow", function () {
      closeMenu(false);
    });
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initNavigation);
  } else {
    initNavigation();
  }
})();

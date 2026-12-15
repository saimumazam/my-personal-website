/* Shared navigation: active-page state, keyboard support and menu dismissal. */
(function () {
  function initNavigation() {
    document.querySelectorAll("#year").forEach(function (node) { node.textContent = String(new Date().getFullYear()); });
    const menu = document.getElementById("siteMenu");
    const toggle = document.querySelector(".menu-toggle");
    if (!menu || !toggle) return;
    if (toggle.dataset.navigationReady === "true") return;
    toggle.dataset.navigationReady = "true";

    const currentPage = window.location.pathname.split("/").pop() || "index.html";
    // Mark the current destination consistently across desktop, mobile and section menus.
    document.querySelectorAll(".desktop-navigation a, .premium-reference-nav a, .site-page-nav a, #siteMenu a").forEach(function (link) {
      const href = link.getAttribute("href") || "";
      const destination = href.split("#")[0].split("?")[0] || "index.html";
      const isPageLink = !href.includes("#");
      const isCurrent = destination === currentPage && isPageLink;
      if (isCurrent) {
        link.setAttribute("aria-current", "page");
      } else if (link.getAttribute("aria-current") === "page") {
        link.removeAttribute("aria-current");
      }
    });

    // On phones, reveal the active page without moving the main document.
    const pageNav = document.querySelector(".site-page-nav");
    const activePageLink = pageNav?.querySelector('a[aria-current="page"]');
    if (pageNav && activePageLink) {
      const linkLeft = activePageLink.offsetLeft - pageNav.offsetLeft;
      const target = Math.max(0, linkLeft - (pageNav.clientWidth - activePageLink.offsetWidth) / 2);
      pageNav.scrollLeft = target;
    }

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

    // One shared toggle handler on every page, without inline JavaScript.
    toggle.addEventListener("click", function () {
      const open = menu.classList.toggle("show");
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

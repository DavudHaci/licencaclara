const toggle = document.querySelector(".nav-toggle");
const menu = document.querySelector("#site-nav");

toggle?.addEventListener("click", () => {
  const open = menu.classList.toggle("is-open");
  toggle.setAttribute("aria-expanded", String(open));
});

function readGclid() {
  const fromUrl = new URLSearchParams(window.location.search).get("gclid");
  try {
    if (fromUrl) sessionStorage.setItem("lc-gclid", fromUrl);
    return fromUrl || sessionStorage.getItem("lc-gclid") || "";
  } catch {
    return fromUrl || "";
  }
}

const gclid = readGclid();
if (gclid) {
  document.querySelectorAll("a[data-outbound]").forEach((link) => {
    link.href = link.getAttribute("href") + encodeURIComponent(gclid);
  });
}

const dialog = document.getElementById("age-dialog");
const pending = { href: "" };

document.addEventListener("click", (event) => {
  const link = event.target.closest("a[data-outbound]");
  if (!link || !dialog) return;
  if (localStorage.getItem("lc-age") === "18") return;
  event.preventDefault();
  pending.href = link.href;
  dialog.showModal();
});

document.getElementById("age-accept")?.addEventListener("click", () => {
  localStorage.setItem("lc-age", "18");
  if (pending.href) window.open(pending.href, "_blank", "noopener,noreferrer");
  pending.href = "";
});

document.getElementById("age-decline")?.addEventListener("click", () => {
  pending.href = "";
});

const mobileQuery = window.matchMedia("(max-width: 800px)");

function syncMobileBrands() {
  const mobile = mobileQuery.matches;
  document.querySelectorAll("[data-brand-group]").forEach((group) => {
    const items = [...group.querySelectorAll("[data-mobile]")];
    const hasMobileBrand = items.some((item) => item.dataset.mobile === "true");
    items.forEach((item) => {
      const allowed = item.dataset.mobile === "true" || !hasMobileBrand;
      item.hidden = mobile ? !allowed : false;
    });
  });
  const sheet = document.getElementById("mobile-sheet");
  if (!sheet) return;
  const dismissed = sessionStorage.getItem("lc-mobile-sheet") === "1";
  if (mobile && !dismissed) sheet.hidden = false;
  else sheet.hidden = true;
}

mobileQuery.addEventListener("change", syncMobileBrands);
document.getElementById("mobile-sheet-close")?.addEventListener("click", () => {
  sessionStorage.setItem("lc-mobile-sheet", "1");
  const sheet = document.getElementById("mobile-sheet");
  if (sheet) sheet.hidden = true;
});
syncMobileBrands();

document.querySelectorAll("[data-filter-group]").forEach((group) => {
  const buttons = [...group.querySelectorAll("[data-filter]")];
  const table = document.querySelector(group.dataset.filterGroup);
  if (!table) return;
  const rows = [...table.querySelectorAll("tbody tr")];
  const empty = table.parentElement.querySelector(".filter-empty");

  buttons.forEach((button) => {
    button.addEventListener("click", () => {
      buttons.forEach((item) => item.setAttribute("aria-pressed", "false"));
      button.setAttribute("aria-pressed", "true");
      const value = button.dataset.filter;
      const mobile = mobileQuery.matches;
      const hasMobileBrand = rows.some((row) => row.dataset.mobile === "true");
      let visible = 0;
      rows.forEach((row) => {
        const tags = (row.dataset.tags || "").split(" ");
        const matchesFilter = value === "todos" || tags.includes(value);
        const allowedOnScreen = !mobile || row.dataset.mobile === "true" || !hasMobileBrand;
        const show = matchesFilter && allowedOnScreen;
        row.hidden = !show;
        if (show) visible += 1;
      });
      if (empty) empty.hidden = visible !== 0;
    });
  });
});

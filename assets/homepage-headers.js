const header = document.querySelector(".site-header");
const site = "https://aanzpa.org/";
const link = (label, path, cls = "") =>
  `<a class="${cls}" href="${site}${path}">${label}</a>`;

function submenu(title, entries, membersOnly = false) {
  return `<details class="subnav"${membersOnly ? ' data-members hidden' : ''}><summary>${title}</summary><div class="nav-panel">
    ${entries.map(([label, path]) => link(label, path)).join("\n")}
  </div></details>`;
}

const about = submenu("About", [
  ["About AANZPA", "about/"], ["Objects", "about/objects/"], ["Events", "events/"],
  ["Ethics", "about/ethics/"], ["Board of Examiners", "about/board-of-examiners/"],
  ["Executive", "about/executive/"], ["Membership", "about/membership/"],
  ["Community Network", "about/communbity-network/"], ["Ohomairaki", "about/ohomairaki/"],
  ["Regions", "about/regions/"], ["Research", "about/research/"]
]);
const methods = submenu("Psychodrama", [
  ["About Psychodrama", "about-psychodrama/"],
  ...[["Psychodrama","psychodrama"],["Sociodrama","sociodrama"],["Sociometry","sociometry"],["Role Training","role-training"]]
    .map(([label, slug]) => [label, "about-psychodrama/" + slug + "/"])
]);
const membersMenu = submenu("Members", [
  ["AGM Minutes and Reports", "members/agm-reports/"],
  ["About Membership", "about/membership/"],
  ["Board of Examiners", "members/board-of-examiners/"],
  ["Currency", "members/currency/"],
  ["Members List", "members/member-list/"],
  ["Community Network List", "community-network-list/"],
  ["Socio", "members/socio/"],
  ["Sponsor a Member", "members/sponsor/"],
  ["Submit your Event", "submit-your-event/"],
  ["Theses", "members/theses/"],
  ["Video", "members/video/"],
  ["Logout", "logout/"]
], true);
const localHome = location.pathname.split("/").pop();
const publications = document.body.classList.contains("wordmark")
  ? submenu("Publications", [
      ["All publications", "publications/"],
      ["Journal", "journals/"],
      ["Monthly Letter", "publications/monthly-letter-by-max-clayton/"]
    ])
  : link("Publications", "publications/");
const searchToggle = document.body.classList.contains("wordmark")
  ? `<summary aria-label="Search" title="Search">
       <svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
         <circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 5 5"/>
       </svg>
     </summary>`
  : "<summary>Search</summary>";
header.innerHTML = `
  <div class="head-inner">
    <a class="mast-logo" href="${localHome}" aria-label="AANZPA home">
      <img src="assets/encounter-blue.svg" alt=""><span>AANZPA</span>
    </a>
    <span class="mast-name">Australian and Aotearoa New Zealand<br>Psychodrama Association</span>
    <button class="nav-toggle" aria-expanded="false" aria-controls="header-navigation">Menu <span aria-hidden="true">☰</span></button>
    <div class="nav-shell" id="header-navigation">
      <nav class="utility" aria-label="Member and contact links">
        ${link("Contact","contact/")} ${link("Member login","wp-login.php")}
        <details class="search-nav">${searchToggle}
          <form class="nav-search" action="${site}" role="search">
            <input type="search" name="s" aria-label="Search AANZPA" placeholder="Search AANZPA" required>
            <button type="submit">Search</button>
          </form>
        </details>
      </nav>
      <nav class="primary" aria-label="Main navigation">
        <a href="${localHome}" aria-current="page">Home</a>
        ${about} ${methods} ${link("Training","training/")}
        ${link("Conferences","aanzpa-conferences/")} ${publications}
        ${link("Join us","membership-join/","nav-join")}
        ${membersMenu}
      </nav>
    </div>
  </div>`;

const toggle = header.querySelector(".nav-toggle");
function closePanels(except) {
  header.querySelectorAll("details[open]").forEach(panel => {
    if (panel !== except) panel.open = false;
  });
}
function closeMenu() {
  closePanels();
  toggle.setAttribute("aria-expanded", "false");
}
toggle.addEventListener("click", () => {
  closePanels();
  toggle.setAttribute("aria-expanded", String(toggle.getAttribute("aria-expanded") !== "true"));
});
header.addEventListener("toggle", event => {
  if (event.target.open) closePanels(event.target);
}, true);
document.addEventListener("click", event => {
  if (!header.contains(event.target)) closeMenu();
});
header.addEventListener("focusout", event => {
  if (!header.contains(event.relatedTarget)) closeMenu();
  else closePanels(event.relatedTarget.closest("details"));
});
header.addEventListener("keydown", event => {
  if (event.key !== "Escape") return;
  const panel = header.querySelector("details[open]");
  if (panel) {
    panel.open = false;
    panel.querySelector("summary").focus();
  } else if (toggle.getAttribute("aria-expanded") === "true") {
    closeMenu();
    toggle.focus();
  }
});

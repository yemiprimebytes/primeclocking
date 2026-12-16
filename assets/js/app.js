/* ===== Clockify — Shared Client App (mock API + UI) ===== */

// ---- Mock data store ----
const STORE = {
  user: {
    name: "Alex Rivera",
    email: "alex.rivera@example.com",
    avatar: "AR",
    role: "Admin",
  },
  workspace: {
    name: "Acme Corp",
    avatar: "AC",
  },
  projects: [
    { id: 1, name: "Website Redesign", client: "Acme Corp", color: "#03a9f4", rate: 85, billable: true, archived: false },
    { id: 2, name: "Mobile App", client: "Startup Labs", color: "#ff80ab", rate: 95, billable: true, archived: false },
    { id: 3, name: "Brand Identity", client: "Creative Co", color: "#ffab01", rate: 75, billable: true, archived: false },
    { id: 4, name: "Internal Tools", client: "Acme Corp", color: "#bb6bd9", rate: 60, billable: false, archived: false },
  ],
  entries: [
    { id: 101, projectId: 1, project: "Website Redesign", description: "Homepage wireframes", date: "2026-12-14", start: "09:00", end: "11:30", duration: "2h 30m", billable: true },
    { id: 102, projectId: 2, project: "Mobile App", description: "API integration", date: "2026-12-14", start: "13:00", end: "15:45", duration: "2h 45m", billable: true },
    { id: 103, projectId: 3, project: "Brand Identity", description: "Logo concepts", date: "2026-12-13", start: "10:00", end: "12:15", duration: "2h 15m", billable: true },
    { id: 104, projectId: 1, project: "Website Redesign", description: "Client feedback call", date: "2026-12-13", start: "14:00", end: "14:45", duration: "45m", billable: true },
  ],
  team: [
    { id: 1, name: "Alex Rivera", role: "Admin", email: "alex@example.com", avatar: "AR", status: "Active", hourRate: 85 },
    { id: 2, name: "Sam Chen", role: "Member", email: "sam@example.com", avatar: "SC", status: "Active", hourRate: 70 },
    { id: 3, name: "Jordan Lee", role: "Member", email: "jordan@example.com", avatar: "JL", status: "Away", hourRate: 65 },
    { id: 4, name: "Taylor Kim", role: "Member", email: "taylor@example.com", avatar: "TK", status: "Active", hourRate: 75 },
  ],
};

// ---- Toast ----
function toast(message, type = "info") {
  const container = document.getElementById("toast-container") || createToastContainer();
  const el = document.createElement("div");
  el.className = "toast";
  el.textContent = message;
  container.appendChild(el);
  setTimeout(() => el.remove(), 3000);
}
function createToastContainer() {
  const c = document.createElement("div");
  c.id = "toast-container";
  c.className = "toast-container";
  document.body.appendChild(c);
  return c;
}

// ---- HTMX helpers: wire inline-edit toggles ----
function initInlineEdit() {
  document.body.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-edit-toggle]");
    if (!btn) return;
    e.preventDefault();
    const targetId = btn.dataset.editTarget;
    const viewEl = document.getElementById(targetId + "-view");
    const editEl = document.getElementById(targetId + "-edit");
    const isViewing = !viewEl.classList.contains("d-none");
    if (isViewing) {
      viewEl.classList.add("d-none");
      editEl.classList.remove("d-none");
      const input = editEl.querySelector("input, textarea, select");
      if (input) input.focus();
    } else {
      viewEl.classList.remove("d-none");
      editEl.classList.add("d-none");
    }
  });

  document.body.addEventListener("click", (e) => {
    const cancel = e.target.closest("[data-edit-cancel]");
    if (!cancel) return;
    e.preventDefault();
    const targetId = cancel.dataset.editTarget;
    document.getElementById(targetId + "-view").classList.remove("d-none");
    document.getElementById(targetId + "-edit").classList.add("d-none");
  });
}

// ---- HTMX response handling: refresh list after swap ----
document.body.addEventListener("htmx:afterSwap", (e) => {
  if (e.detail.target.id && e.detail.target.id.endsWith("-list")) {
    initRowActions(e.detail.target);
  }
  if (e.detail.elt && e.detail.elt.classList.contains("btn--primary")) {
    toast("Saved");
  }
});

function initRowActions(container) {
  container.querySelectorAll("[data-delete-row]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      if (!confirm("Delete this item?")) return;
      const row = btn.closest("tr, .timeline-item");
      row.style.opacity = "0.5";
      setTimeout(() => row.remove(), 300);
      toast("Deleted");
    });
  });
}

// ---- Boot ----
document.addEventListener("DOMContentLoaded", () => {
  initInlineEdit();
  document.querySelectorAll("[data-init-list]").forEach((el) => initRowActions(el));
});

// ---- Avatar initials helper ----
window.avatarInitials = (name) => name.split(" ").map((n) => n[0]).join("").toUpperCase();

// ---- Sidebar mobile toggle ----
function toggleSidebar() {
  const sidebar = document.querySelector(".sidebar");
  if (sidebar) sidebar.classList.toggle("sidebar--open");
}
window.toggleSidebar = toggleSidebar;

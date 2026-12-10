const $ = (selector) => document.querySelector(selector);
const STORAGE_KEY = "surco-demo-v1";
const DISPLAY_STATUSES = ["Por revisar", "Presupuesto enviado", "Cerrada"];
let selectedId = null;

const esc = (value = "") => String(value).replace(/[&<>"']/g, (char) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
}[char]));
const displayStatus = (status) => status === "Por revisar" ? "Por revisar" : status === "Cerrada" ? "Cerrada" : "Presupuesto enviado";
const statusClass = (status) => status === "Presupuesto enviado" ? "sent" : status === "Cerrada" ? "closed" : "";
const formatDate = (value) => value
  ? new Intl.DateTimeFormat("es-ES", { day: "numeric", month: "short" }).format(new Date(value))
  : "Sin fecha apuntada";
const today = new Date();
const dateAgo = (days) => {
  const date = new Date(today);
  date.setDate(date.getDate() - days);
  return date.toISOString().slice(0, 10);
};
const seedRequests = () => [
  { id: "demo-1", name: "Alex Ejemplo", contact: "600 000 001", service: "Climatización", area: "Dos Hermanas", description: "Revisar equipo de climatización de ejemplo.", status: "Por revisar", createdAt: dateAgo(0), followUp: dateAgo(0), notes: [], history: [{ status: "Por revisar", at: dateAgo(0) }] },
  { id: "demo-2", name: "Sam Muestra", contact: "demo@example.invalid", service: "Reforma", area: "Montequinto", description: "Consulta ficticia sobre reforma de cocina.", status: "Por revisar", createdAt: dateAgo(1), followUp: dateAgo(1), notes: [], history: [{ status: "Por revisar", at: dateAgo(1) }] },
  { id: "demo-3", name: "Cris Prueba", contact: "600 000 003", service: "Electricidad", area: "Sevilla Este", description: "Valorar puntos de luz en vivienda de demostración.", status: "Presupuesto enviado", createdAt: dateAgo(3), followUp: "", notes: [], history: [{ status: "Presupuesto enviado", at: dateAgo(2) }] },
  { id: "demo-4", name: "Noa Demo", contact: "demo2@example.invalid", service: "Fontanería", area: "Dos Hermanas", description: "Consulta de prueba sobre una grifería.", status: "Cerrada", createdAt: dateAgo(5), followUp: "", notes: [{ text: "Ejemplo de nota interna.", at: dateAgo(4) }], history: [{ status: "Por revisar", at: dateAgo(5) }, { status: "Cerrada", at: dateAgo(4) }] }
];
const loadRequests = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (Array.isArray(saved)) return saved;
  } catch (_) {}
  return seedRequests();
};
let requests = loadRequests();
const saveRequests = () => {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(requests)); }
  catch (_) { $("#form-message").textContent = "El navegador no permite guardar cambios en esta sesión."; }
};

function render() {
  $("#metric-open").textContent = String(requests.filter(r => displayStatus(r.status) === "Por revisar").length).padStart(2, "0");
  $("#metric-review").textContent = String(requests.filter(r => displayStatus(r.status) === "Presupuesto enviado").length).padStart(2, "0");
  $("#metric-won").textContent = String(requests.filter(r => displayStatus(r.status) === "Cerrada").length).padStart(2, "0");
  const query = $("#search").value.trim().toLocaleLowerCase("es");
  const selectedStatus = $("#filter-status").value;
  const visible = requests.filter((request) => {
    const matchesStatus = !selectedStatus || displayStatus(request.status) === selectedStatus;
    const searchable = [request.name, request.service, request.area, request.description].join(" ").toLocaleLowerCase("es");
    return matchesStatus && (!query || searchable.includes(query));
  });
  $("#request-list").innerHTML = visible.map((request) => {
    const label = displayStatus(request.status);
    const followUp = request.followUp ? "Retomar " + esc(formatDate(request.followUp + "T12:00:00")) : "Sin fecha apuntada";
    return '<article class="request-card" role="button" tabindex="0" aria-label="Ver solicitud de ' + esc(request.name) + '" data-id="' + esc(request.id) + '">' +
      '<div><span class="request-name">' + esc(request.name) + '</span><span class="request-contact">' + esc(request.contact) + '</span></div>' +
      '<div class="request-service">' + esc(request.service) + '<small>' + esc(request.area) + '</small></div>' +
      '<div class="request-next">' + esc((request.description || "").slice(0, 76)) + (request.description && request.description.length > 76 ? "…" : "") + '<small>' + followUp + '</small></div>' +
      '<span class="status-pill ' + statusClass(label) + '">' + esc(label) + '</span></article>';
  }).join("");
  $("#empty-state").hidden = visible.length > 0;
  document.querySelectorAll(".request-card").forEach((card) => {
    card.addEventListener("click", () => openDetail(card.dataset.id));
    card.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") { event.preventDefault(); openDetail(card.dataset.id); }
    });
  });
  if (selectedId) renderDetail();
}
function openDetail(id) {
  selectedId = id;
  $("#detail-shell").hidden = false;
  renderDetail();
  $("#close-detail").focus();
}
function closeDetail() {
  $("#detail-shell").hidden = true;
  selectedId = null;
}
function renderDetail() {
  const request = requests.find(item => item.id === selectedId);
  if (!request) return;
  $("#detail-title").textContent = request.name;
  const notes = (request.notes || []).map(note => "<li>" + esc(note.text) + '<span class="request-sub">' + esc(formatDate(note.at)) + "</span></li>").join("") || "<li>Sin notas todavía.</li>";
  const history = (request.history || []).map(item => esc(displayStatus(item.status)) + " · " + esc(formatDate(item.at))).join(" → ");
  const options = DISPLAY_STATUSES.map(status => '<option value="' + status + '"' + (displayStatus(request.status) === status ? " selected" : "") + ">" + status + "</option>").join("");
  $("#detail-content").innerHTML = '<div class="detail-grid"><div><p><strong>' + esc(request.service) + " · " + esc(request.area) + "</strong><br>" + esc(request.contact) + "</p><p>" + esc(request.description) + '</p><p class="history">' + history + '</p><label>En qué punto está<select id="edit-status">' + options + '</select></label><label>Cuándo retomarlo<input id="edit-followup" type="date" value="' + esc(request.followUp || "") + '"></label><button id="save-detail" type="button">Guardar cambios</button></div><div><strong>Notas para ti</strong><ul class="note-list">' + notes + '</ul><label>Añadir una nota<textarea id="new-note" rows="3" maxlength="1000" placeholder="Ej. Llamar el jueves por la mañana."></textarea></label><button id="add-note" type="button">Guardar nota</button></div></div>';
  $("#save-detail").onclick = () => {
    const chosen = $("#edit-status").value;
    if (chosen !== displayStatus(request.status)) {
      request.status = chosen;
      request.history = [...(request.history || []), { status: chosen, at: new Date().toISOString() }];
    }
    request.followUp = $("#edit-followup").value;
    saveRequests();
    render();
  };
  $("#add-note").onclick = () => {
    const text = $("#new-note").value.trim();
    if (!text) { $("#new-note").focus(); return; }
    request.notes = [...(request.notes || []), { text, at: new Date().toISOString() }];
    saveRequests();
    render();
  };
}
function setFormOpen(open) {
  const panel = $("#capture-panel");
  panel.hidden = !open;
  $("#toggle-form").setAttribute("aria-expanded", String(open));
  if (open) { panel.scrollIntoView({ behavior: "smooth", block: "start" }); panel.querySelector("input").focus({ preventScroll: true }); }
}
$("#toggle-form").setAttribute("aria-expanded", "false");
$("#toggle-form").addEventListener("click", () => setFormOpen(true));
$("#close-form").addEventListener("click", () => { setFormOpen(false); $("#toggle-form").focus(); });
$("#search").addEventListener("input", render);
$("#filter-status").addEventListener("change", render);
$("#close-detail").addEventListener("click", closeDetail);
$("[data-close-detail]").addEventListener("click", closeDetail);
$("#reset-demo").addEventListener("click", () => {
  requests = seedRequests();
  saveRequests();
  closeDetail();
  render();
});
window.addEventListener("keydown", event => { if (event.key === "Escape" && !$("#detail-shell").hidden) closeDetail(); });
$("#request-form").addEventListener("submit", event => {
  event.preventDefault();
  const form = event.currentTarget;
  const message = $("#form-message");
  const data = Object.fromEntries(new FormData(form));
  message.textContent = "";
  message.className = "";
  const record = {
    ...data, id: "demo-" + Date.now(), status: "Por revisar",
    createdAt: new Date().toISOString(), followUp: "", notes: [],
    history: [{ status: "Por revisar", at: new Date().toISOString() }]
  };
  requests.unshift(record);
  saveRequests();
  form.reset();
  message.textContent = "Consulta añadida a esta demo en tu navegador.";
  render();
  window.setTimeout(() => setFormOpen(false), 350);
});
render();

const $ = (selector) => document.querySelector(selector);
const INTERNAL_STATUSES = ["Nueva", "En revisión", "Presupuesto enviado", "Ganada", "Cerrada"];
const DISPLAY_STATUSES = ["Por revisar", "Presupuesto enviado", "Cerrada"];
let requests = [];
let selectedId = null;

const esc = (value = "") => String(value).replace(/[&<>"']/g, (char) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
}[char]));
const displayStatus = (status) => {
  if (status === "Nueva" || status === "En revisión") return "Por revisar";
  if (status === "Ganada" || status === "Cerrada") return "Cerrada";
  return "Presupuesto enviado";
};
const storedStatus = (status) => ({
  "Por revisar": "En revisión",
  "Presupuesto enviado": "Presupuesto enviado",
  "Cerrada": "Cerrada"
}[status] || "Nueva");
const statusClass = (status) => ({
  "Presupuesto enviado": "sent",
  "Cerrada": "closed"
}[status] || "");
const formatDate = (value) => {
  if (!value) return "Sin fecha apuntada";
  return new Intl.DateTimeFormat("es-ES", { day: "numeric", month: "short" }).format(new Date(value));
};

async function api(url, options = {}) {
  const response = await fetch(url, {
    headers: { "Content-Type": "application/json", ...(options.headers || {}) },
    ...options
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(body.error || "No se pudo completar la operación.");
  return body;
}

function render() {
  const pending = requests.filter((request) => displayStatus(request.status) === "Por revisar").length;
  const sent = requests.filter((request) => displayStatus(request.status) === "Presupuesto enviado").length;
  const closed = requests.filter((request) => displayStatus(request.status) === "Cerrada").length;
  $("#metric-open").textContent = String(pending).padStart(2, "0");
  $("#metric-review").textContent = String(sent).padStart(2, "0");
  $("#metric-won").textContent = String(closed).padStart(2, "0");

  const query = $("#search").value.trim().toLocaleLowerCase("es");
  const selectedStatus = $("#filter-status").value;
  const visible = requests.filter((request) => {
    const matchesStatus = !selectedStatus || displayStatus(request.status) === selectedStatus;
    const searchable = [request.name, request.service, request.area, request.description].join(" ").toLocaleLowerCase("es");
    return matchesStatus && (!query || searchable.includes(query));
  });

  $("#request-list").innerHTML = visible.map((request) => {
    const label = displayStatus(request.status);
    const followUp = request.followUp
      ? "Retomar " + esc(formatDate(request.followUp + "T12:00:00"))
      : "Sin fecha apuntada";
    return '<article class="request-card" role="button" tabindex="0" aria-label="Ver solicitud de ' + esc(request.name) + '" data-id="' + esc(request.id) + '">' +
      '<div><span class="request-name">' + esc(request.name) + '</span><span class="request-contact">' + esc(request.contact) + '</span></div>' +
      '<div class="request-service">' + esc(request.service) + '<small>' + esc(request.area) + '</small></div>' +
      '<div class="request-next">' + esc((request.description || "").slice(0, 76)) + (request.description && request.description.length > 76 ? "…" : "") + '<small>' + followUp + '</small></div>' +
      '<span class="status-pill ' + statusClass(label) + '">' + esc(label) + '</span>' +
      '</article>';
  }).join("");

  $("#empty-state").hidden = visible.length > 0;
  document.querySelectorAll(".request-card").forEach((card) => {
    card.addEventListener("click", () => openDetail(card.dataset.id));
    card.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        openDetail(card.dataset.id);
      }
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

function renderDetail() {
  const request = requests.find((item) => item.id === selectedId);
  if (!request) return;
  $("#detail-title").textContent = request.name;
  const notes = (request.notes || []).map((note) =>
    "<li>" + esc(note.text) + '<span class="request-sub">' + esc(formatDate(note.at)) + "</span></li>"
  ).join("") || "<li>Sin notas todavía.</li>";
  const history = (request.history || []).map((item) =>
    esc(displayStatus(item.status)) + " · " + esc(formatDate(item.at))
  ).join(" → ");
  const options = DISPLAY_STATUSES.map((status) =>
    '<option value="' + status + '"' + (displayStatus(request.status) === status ? " selected" : "") + ">" + status + "</option>"
  ).join("");

  $("#detail-content").innerHTML =
    '<div class="detail-grid">' +
      '<div><p><strong>' + esc(request.service) + " · " + esc(request.area) + "</strong><br>" + esc(request.contact) + "</p>" +
      "<p>" + esc(request.description) + "</p><p class=\"history\">" + history + "</p>" +
      '<label>En qué punto está<select id="edit-status">' + options + "</select></label>" +
      '<label>Cuándo retomarlo<input id="edit-followup" type="date" value="' + esc(request.followUp || "") + '"></label>' +
      '<button id="save-detail" type="button">Guardar cambios</button></div>' +
      '<div><strong>Notas para ti</strong><ul class="note-list">' + notes + "</ul>" +
      '<label>Añadir una nota<textarea id="new-note" rows="3" maxlength="1000" placeholder="Ej. Llamar el jueves por la mañana."></textarea></label>' +
      '<button id="add-note" type="button">Guardar nota</button></div>' +
    "</div>";

  $("#save-detail").onclick = async () => {
    const chosen = $("#edit-status").value;
    const nextStatus = displayStatus(request.status) === chosen ? request.status : storedStatus(chosen);
    try {
      const updated = await api("/api/requests/" + request.id, {
        method: "PATCH",
        body: JSON.stringify({ status: nextStatus, followUp: $("#edit-followup").value })
      });
      Object.assign(request, updated);
      render();
    } catch (error) {
      window.alert(error.message);
    }
  };

  $("#add-note").onclick = async () => {
    const text = $("#new-note").value.trim();
    if (!text) {
      $("#new-note").focus();
      return;
    }
    try {
      const updated = await api("/api/requests/" + request.id, {
        method: "PATCH",
        body: JSON.stringify({ notes: [...(request.notes || []), { text, at: new Date().toISOString() }] })
      });
      Object.assign(request, updated);
      render();
    } catch (error) {
      window.alert(error.message);
    }
  };
}

async function refresh() {
  requests = await api("/api/requests");
  render();
}

function setFormOpen(open) {
  const panel = $("#capture-panel");
  panel.hidden = !open;
  $("#toggle-form").setAttribute("aria-expanded", String(open));
  if (open) {
    panel.scrollIntoView({ behavior: "smooth", block: "start" });
    panel.querySelector("input").focus({ preventScroll: true });
  }
}

$("#toggle-form").setAttribute("aria-expanded", "false");
$("#toggle-form").addEventListener("click", () => setFormOpen(true));
$("#close-form").addEventListener("click", () => {
  setFormOpen(false);
  $("#toggle-form").focus();
});
$("#search").addEventListener("input", render);
$("#filter-status").addEventListener("change", render);
$("#close-detail").addEventListener("click", () => {
  $("#detail-shell").hidden = true;
  selectedId = null;
});
$("[data-close-detail]").addEventListener("click", () => {
  $("#detail-shell").hidden = true;
  selectedId = null;
});
window.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !$("#detail-shell").hidden) {
    $("#detail-shell").hidden = true;
    selectedId = null;
  }
});

$("#request-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const message = $("#form-message");
  const data = Object.fromEntries(new FormData(form));
  data.consent = form.elements.consent.checked;
  message.textContent = "";
  message.className = "";
  try {
    await api("/api/requests", { method: "POST", body: JSON.stringify(data) });
    form.reset();
    message.textContent = "Consulta guardada. Ya aparece en la lista.";
    await refresh();
    window.setTimeout(() => setFormOpen(false), 350);
  } catch (error) {
    message.textContent = error.message;
    message.className = "error";
  }
});

refresh().catch((error) => {
  $("#request-list").innerHTML = '<p class="empty-state">No se pudo cargar la demo. Comprueba que la has abierto desde <code>http://127.0.0.1:8000</code>.</p>';
  console.error(error);
});

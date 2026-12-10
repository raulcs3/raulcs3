const $ = (selector, root = document) => root.querySelector(selector);
const STORAGE_KEY = "climacontrol-demo-v1";
const STATUS = ["Nuevo", "Pendiente de asignación", "Programado", "En ejecución", "Finalizado", "Presupuesto pendiente"];
const TYPES = ["Instalación", "Reparación", "Mantenimiento"];
const today = () => {
  const d = new Date();
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
};
const dateOffset = (offset) => {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
};
const esc = (value = "") => String(value).replace(/[&<>"']/g, c => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
}[c]));
const statusSlug = (value) => ({
  "Nuevo": "nuevo",
  "Pendiente de asignación": "pendiente",
  "Programado": "programado",
  "En ejecución": "ejecucion",
  "Finalizado": "finalizado",
  "Presupuesto pendiente": "presupuesto"
}[value] || "nuevo");
const dateLabel = (value, opts = { day: "numeric", month: "short" }) =>
  value ? new Intl.DateTimeFormat("es-ES", opts).format(new Date(value + "T12:00:00")) : "Sin fecha";
const money = (value) => new Intl.NumberFormat("es-ES", { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(value);

const seed = () => {
  const clients = [
    { id: "c1", name: "Lucía Gómez (ejemplo)", phone: "600 000 101", email: "lucia@example.invalid", area: "Dos Hermanas", since: dateOffset(-150) },
    { id: "c2", name: "Taller Muestra", phone: "600 000 202", email: "taller@example.invalid", area: "Montequinto", since: dateOffset(-120) },
    { id: "c3", name: "Pablo Prueba", phone: "600 000 303", email: "pablo@example.invalid", area: "Sevilla Este", since: dateOffset(-90) },
    { id: "c4", name: "Comunidad Ficticia", phone: "600 000 404", email: "comunidad@example.invalid", area: "Bellavista", since: dateOffset(-75) },
    { id: "c5", name: "Nuria Demo", phone: "600 000 505", email: "nuria@example.invalid", area: "Dos Hermanas", since: dateOffset(-45) }
  ];
  const installations = [
    { id: "i1", clientId: "c1", place: "Vivienda · ejemplo", brand: "Mitsubishi Electric", model: "MSZ-AP25", installed: dateOffset(-240), nextMaintenance: dateOffset(8), kind: "Split mural" },
    { id: "i2", clientId: "c2", place: "Taller · ejemplo", brand: "Daikin", model: "Sensira 35", installed: dateOffset(-310), nextMaintenance: dateOffset(18), kind: "Split comercial" },
    { id: "i3", clientId: "c3", place: "Vivienda · ejemplo", brand: "Fujitsu", model: "ASY 25", installed: dateOffset(-180), nextMaintenance: dateOffset(2), kind: "Split mural" },
    { id: "i4", clientId: "c4", place: "Portal · ejemplo", brand: "Mitsubishi Electric", model: "PEAD 50", installed: dateOffset(-400), nextMaintenance: dateOffset(27), kind: "Conductos" },
    { id: "i5", clientId: "c5", place: "Vivienda · ejemplo", brand: "Panasonic", model: "TZ 25", installed: dateOffset(-35), nextMaintenance: dateOffset(150), kind: "Split mural" }
  ];
  const alerts = [
    { id: "a1", clientId: "c1", type: "Reparación", area: "Dos Hermanas", brand: "Mitsubishi Electric", model: "MSZ-AP25", issue: "El equipo muestra un código de error de ejemplo.", status: "Nuevo", created: dateOffset(0), scheduled: dateOffset(0), time: "09:30", urgency: "Hoy", budget: 0, notes: [], history: [{ status: "Nuevo", at: dateOffset(0), note: "Aviso de demostración recibido." }] },
    { id: "a2", clientId: "c2", type: "Mantenimiento", area: "Montequinto", brand: "Daikin", model: "Sensira 35", issue: "Revisión preventiva de filtros y desagüe.", status: "Pendiente de asignación", created: dateOffset(0), scheduled: dateOffset(0), time: "11:00", urgency: "Esta semana", budget: 0, notes: [], history: [{ status: "Pendiente de asignación", at: dateOffset(0), note: "Pendiente asignar técnico." }] },
    { id: "a3", clientId: "c3", type: "Reparación", area: "Sevilla Este", brand: "Fujitsu", model: "ASY 25", issue: "La unidad interior no enfría en el ejemplo.", status: "Programado", created: dateOffset(-1), scheduled: dateOffset(0), time: "13:00", urgency: "Hoy", budget: 0, notes: [], history: [{ status: "Nuevo", at: dateOffset(-1), note: "Aviso ficticio recibido." }, { status: "Programado", at: dateOffset(0), note: "Cita de ejemplo programada." }] },
    { id: "a4", clientId: "c4", type: "Instalación", area: "Bellavista", brand: "Por definir", model: "Por definir", issue: "Valorar instalación de climatización en zona común.", status: "En ejecución", created: dateOffset(-2), scheduled: dateOffset(0), time: "15:30", urgency: "Esta semana", budget: 0, notes: [], history: [{ status: "Programado", at: dateOffset(-1), note: "Visita de ejemplo." }, { status: "En ejecución", at: dateOffset(0), note: "Trabajo ficticio en curso." }] },
    { id: "a5", clientId: "c5", type: "Mantenimiento", area: "Dos Hermanas", brand: "Panasonic", model: "TZ 25", issue: "Limpieza anual de filtros completada.", status: "Finalizado", created: dateOffset(-2), scheduled: dateOffset(-1), time: "10:00", urgency: "Sin prisa", budget: 0, notes: [], history: [{ status: "Programado", at: dateOffset(-2), note: "Mantenimiento de ejemplo." }, { status: "Finalizado", at: dateOffset(-1), note: "Trabajo de demostración finalizado." }] },
    { id: "a6", clientId: "c1", type: "Instalación", area: "Dos Hermanas", brand: "Daikin", model: "Por definir", issue: "Preparar propuesta para una estancia adicional.", status: "Presupuesto pendiente", created: dateOffset(-1), scheduled: dateOffset(1), time: "Pendiente", urgency: "Esta semana", budget: 680, notes: [], history: [{ status: "Nuevo", at: dateOffset(-1), note: "Petición de ejemplo." }, { status: "Presupuesto pendiente", at: dateOffset(0), note: "Preparar propuesta ficticia." }] },
    { id: "a7", clientId: "c3", type: "Mantenimiento", area: "Sevilla Este", brand: "Fujitsu", model: "ASY 25", issue: "Revisión anual de instalación.", status: "Programado", created: dateOffset(-4), scheduled: dateOffset(2), time: "09:00", urgency: "Esta semana", budget: 0, notes: [], history: [{ status: "Programado", at: dateOffset(-4), note: "Visita preventiva ficticia." }] }
  ];
  return { clients, installations, alerts };
};
const loadData = () => {
  try {
    const value = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (value && Array.isArray(value.clients) && Array.isArray(value.installations) && Array.isArray(value.alerts)) return value;
  } catch (_) {}
  return seed();
};
let data = loadData();
let currentView = "dashboard";
let searchTerm = "";
let assistantDraft = {};

const clientFor = (id) => data.clients.find(c => c.id === id);
const save = () => {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); }
  catch (_) { notify("El navegador no permite guardar esta sesión."); }
};
const notify = (message) => {
  const toast = document.createElement("div");
  toast.className = "toast";
  toast.setAttribute("role", "status");
  toast.textContent = message;
  document.body.append(toast);
  window.setTimeout(() => toast.remove(), 2800);
};
const statusBadge = (status) => '<span class="status-pill ' + statusSlug(status) + '">' + esc(status) + "</span>";
const matchesSearch = (...values) => !searchTerm || values.join(" ").toLocaleLowerCase("es").includes(searchTerm);

const renderAlertRows = (items) => items.map(alert => {
  const client = clientFor(alert.clientId);
  return '<div class="alert-row" role="button" tabindex="0" data-open-alert="' + esc(alert.id) + '">' +
    '<div class="alert-name"><b>' + esc(client?.name || "Cliente de ejemplo") + '</b><small>' + esc(alert.type) + ' · ' + esc(alert.brand || "Equipo por confirmar") + '</small></div>' +
    '<div class="alert-location">' + esc(alert.area) + '<small>' + esc(alert.issue) + '</small></div>' +
    '<div class="alert-time">' + esc(alert.time || "Pendiente") + '<small>' + esc(dateLabel(alert.scheduled)) + '</small></div>' +
    statusBadge(alert.status) + '</div>';
}).join("");

const metricCard = (label, value, note, icon) => '<article class="metric-card"><div class="metric-top"><span>' + esc(label) + '</span><span class="metric-icon">' + icon + '</span></div><strong>' + esc(value) + '</strong><span class="metric-foot">' + esc(note) + '</span></article>';

function dashboardView() {
  const openCount = data.alerts.filter(a => a.status !== "Finalizado").length;
  const todayCount = data.alerts.filter(a => a.scheduled === today() && ["Programado", "En ejecución", "Nuevo"].includes(a.status)).length;
  const budgetCount = data.alerts.filter(a => a.status === "Presupuesto pendiente").length;
  const dueCount = data.installations.filter(i => i.nextMaintenance <= dateOffset(30)).length;
  const todayItems = data.alerts.filter(a => a.scheduled === today() && a.status !== "Finalizado").sort((a,b) => a.time.localeCompare(b.time));
  return '<div class="demo-banner"><strong>DEMO FICTICIA</strong><span>Clientes, equipos, avisos e importes inventados. Los cambios se guardan en este navegador; no se envía nada.</span></div>' +
    '<div class="page-intro"><div><h2>Una visión rápida del trabajo.</h2><p>Avisos abiertos, visitas próximas y presupuestos que necesitan un siguiente paso.</p></div><span class="eyebrow">' + esc(dateLabel(today(), { weekday: "long", day: "numeric", month: "long" }).toLocaleUpperCase("es")) + '</span></div>' +
    '<div class="metrics-grid">' +
      metricCard("Avisos abiertos", String(openCount).padStart(2,"0"), "Pendientes de cerrar", "◉") +
      metricCard("Trabajos para hoy", String(todayCount).padStart(2,"0"), "Visitas y avisos programados", "▣") +
      metricCard("Presupuestos pendientes", String(budgetCount).padStart(2,"0"), "Requieren preparar o revisar", "€") +
      metricCard("Revisiones próximas", String(dueCount).padStart(2,"0"), "En los próximos 30 días", "◷") +
    '</div><div class="dashboard-grid"><section class="panel"><div class="panel-heading"><div><h3>Avisos recientes</h3><p>Un vistazo a lo que necesita atención.</p></div><button class="panel-link" data-view="alerts">Ver todos →</button></div><div class="alert-list">' + renderAlertRows(data.alerts.slice(0,5)) + '</div></section>' +
    '<section class="panel"><div class="panel-heading"><div><h3>Agenda de hoy</h3><p>Horario de ejemplo, no disponibilidad real.</p></div></div><div class="schedule-list">' +
    (todayItems.length ? todayItems.map(a => '<div class="schedule-card"><span class="schedule-time">' + esc(a.time) + '</span><span><b>' + esc(clientFor(a.clientId)?.name || "Cliente de ejemplo") + '</b><small>' + esc(a.type + " · " + a.area) + '</small></span></div>').join("") : '<p class="empty-message">No hay trabajos para hoy.</p>') +
    '</div><button class="panel-link" data-view="calendar">Abrir calendario →</button></section></div>';
}
function alertsView() {
  const filter = $("#status-filter")?.value || "";
  const items = data.alerts.filter(a => (!filter || a.status === filter) && matchesSearch(clientFor(a.clientId)?.name, a.type, a.area, a.brand, a.model, a.issue, a.status));
  return '<div class="page-intro"><div><h2>De la primera llamada al trabajo cerrado.</h2><p>Abre un aviso para consultar la ficha, actualizar su estado o dejar una nota.</p></div><button class="new-alert-button" data-new-alert>＋ Nuevo aviso</button></div>' +
    '<div class="data-toolbar"><p>' + items.length + ' avisos de ejemplo</p><select id="status-filter" aria-label="Filtrar por estado"><option value="">Todos los estados</option>' + STATUS.map(s=>'<option' + (s===filter?' selected':'') + '>' + esc(s) + '</option>').join("") + '</select></div>' +
    '<div class="data-table-wrap"><table class="data-table"><thead><tr><th>CLIENTE / TIPO</th><th>ZONA</th><th>RESUMEN</th><th>FECHA</th><th>ESTADO</th></tr></thead><tbody>' +
    (items.length ? items.map(a => {
      const cl=clientFor(a.clientId);
      return '<tr><td><button class="row-button" data-open-alert="' + esc(a.id) + '">' + esc(cl?.name || "Cliente de ejemplo") + '</button><br>' + esc(a.type) + '</td><td>' + esc(a.area) + '</td><td>' + esc(a.issue) + '</td><td>' + esc(dateLabel(a.scheduled)) + ' · ' + esc(a.time || "Pendiente") + '</td><td><select class="table-select" data-status-for="' + esc(a.id) + '" aria-label="Cambiar estado de ' + esc(cl?.name || "aviso") + '">' + STATUS.map(s=>'<option' + (s===a.status?' selected':'') + '>' + esc(s) + '</option>').join("") + '</select></td></tr>';
    }).join("") : '<tr><td colspan="5"><div class="empty-message">No hay avisos que coincidan. Cambia el filtro o la búsqueda.</div></td></tr>') +
    '</tbody></table></div>';
}
function installationsView() {
  const items = data.installations.filter(i => {
    const c=clientFor(i.clientId);
    return matchesSearch(c?.name, c?.area, i.brand, i.model, i.place, i.kind);
  });
  return '<div class="page-intro"><div><h2>Equipos asociados a clientes.</h2><p>Modelo, fecha de instalación y siguiente revisión de ejemplo.</p></div><span class="eyebrow">' + items.length + ' EQUIPOS</span></div><div class="view-grid">' +
    items.map(i => {
      const c=clientFor(i.clientId);
      return '<article class="asset-card"><div class="asset-icon" aria-hidden="true">⌂</div>' + statusBadge("Instalación") + '<h3>' + esc(i.kind) + '</h3><p>' + esc(i.brand + " · " + i.model) + '</p><p><button class="row-button" data-open-client="' + esc(c?.id || "") + '">' + esc(c?.name || "Cliente de ejemplo") + '</button> · ' + esc(c?.area || "") + '</p><div class="asset-meta">Instalado ' + esc(dateLabel(i.installed)) + ' · Revisión ' + esc(dateLabel(i.nextMaintenance)) + '</div></article>';
    }).join("") + '</div>';
}
function maintenanceView() {
  const items = data.installations.filter(i => matchesSearch(clientFor(i.clientId)?.name, clientFor(i.clientId)?.area, i.brand, i.model, i.nextMaintenance));
  return '<div class="page-intro"><div><h2>Revisiones por llegar.</h2><p>Calendario preventivo orientativo; no envía recordatorios al cliente.</p></div><span class="eyebrow">' + items.filter(i=>i.nextMaintenance<=dateOffset(30)).length + ' EN 30 DÍAS</span></div><div class="view-grid">' +
    items.sort((a,b)=>a.nextMaintenance.localeCompare(b.nextMaintenance)).map(i => {
      const c=clientFor(i.clientId);
      const due=i.nextMaintenance<=dateOffset(7)?"PRÓXIMA":i.nextMaintenance<=dateOffset(30)?"ESTE MES":"PROGRAMADA";
      return '<article class="maintenance-card"><div class="demo-meta"><span>' + due + '</span><span>' + esc(dateLabel(i.nextMaintenance)) + '</span></div><h3>' + esc(i.kind) + '</h3><p>' + esc(i.brand + " · " + i.model) + '</p><p><button class="row-button" data-open-client="' + esc(c?.id || "") + '">' + esc(c?.name || "Cliente de ejemplo") + '</button></p><p>' + esc(c?.area || "") + '</p></article>';
    }).join("") + '</div>';
}
function budgetsView() {
  const items=data.alerts.filter(a=>a.status==="Presupuesto pendiente"&&matchesSearch(clientFor(a.clientId)?.name,a.area,a.issue,a.brand));
  return '<div class="page-intro"><div><h2>Propuestas que aún tienen tarea pendiente.</h2><p>Importes ficticios. El estado no implica aceptación ni un presupuesto enviado.</p></div><span class="eyebrow">' + items.length + ' PENDIENTES</span></div><div class="data-table-wrap"><table class="data-table"><thead><tr><th>CLIENTE</th><th>TRABAJO</th><th>ZONA</th><th>IMPORTE DE EJEMPLO</th><th>ESTADO</th><th></th></tr></thead><tbody>' +
    (items.length?items.map(a=>'<tr><td>' + esc(clientFor(a.clientId)?.name||"Cliente de ejemplo") + '</td><td>' + esc(a.type + " · " + a.issue) + '</td><td>' + esc(a.area) + '</td><td>' + money(a.budget||0) + '</td><td>' + statusBadge(a.status) + '</td><td><button class="row-button" data-open-alert="' + esc(a.id) + '">Abrir ficha →</button></td></tr>').join(""):'<tr><td colspan="6"><div class="empty-message">No hay presupuestos en este filtro.</div></td></tr>')+
    '</tbody></table></div>';
}
function clientsView() {
  const items=data.clients.filter(c=>matchesSearch(c.name,c.area,c.email,c.phone));
  return '<div class="page-intro"><div><h2>Fichas con contexto.</h2><p>Consulta equipos, avisos e historial de cada cliente ficticio.</p></div><span class="eyebrow">' + items.length + ' CLIENTES</span></div><div class="view-grid">' +
    items.map(c=>'<article class="client-card" role="button" tabindex="0" data-open-client="' + esc(c.id) + '"><div class="client-head"><span class="client-avatar">' + esc(c.name.split(/\s+/).slice(0,2).map(p=>p[0]).join("").toUpperCase()) + '</span><div><h3>' + esc(c.name) + '</h3><p>' + esc(c.area) + '</p></div></div><p>' + esc(c.phone) + '</p><p>' + esc(c.email) + '</p><div class="asset-meta">Cliente de ejemplo · Desde ' + esc(dateLabel(c.since)) + '</div></article>').join("") + '</div>';
}
function calendarView() {
  const days=[];
  for(let offset=0;offset<7;offset++){
    const date=dateOffset(offset);
    const items=data.alerts.filter(a=>a.scheduled===date&&a.status!=="Finalizado").sort((a,b)=>(a.time||"").localeCompare(b.time||""));
    const dayLabel=offset===0?"Hoy":offset===1?"Mañana":dateLabel(date,{weekday:"long"});
    days.push('<section class="calendar-day"><div class="calendar-date">' + esc(dayLabel) + '<small>' + esc(dateLabel(date,{day:"numeric",month:"short"})) + '</small></div><div class="calendar-events">' +
      (items.length?items.map(a=>'<div class="calendar-event"><b>' + esc(a.time||"Pendiente") + '</b><button class="row-button" data-open-alert="' + esc(a.id) + '">' + esc(clientFor(a.clientId)?.name||"Cliente") + '</button> · ' + esc(a.type + " / " + a.area) + '</div>').join(""):'<span class="empty-message">Sin trabajos de ejemplo.</span>') + '</div></section>');
  }
  return '<div class="page-intro"><div><h2>Visitas y mantenimientos.</h2><p>Vista orientativa de los próximos siete días. No sincroniza calendarios externos.</p></div></div><div class="calendar-list">' + days.join("") + '</div>';
}
function assistantView() {
  assistantDraft={stage:"service"};
  return '<div class="page-intro"><div><h2>Recepción guiada de una solicitud.</h2><p>El asistente pregunta lo básico, resume y propone crear un aviso ficticio.</p></div></div><div class="demo-banner"><strong>SIMULACIÓN</strong><span>No usa IA ni envía datos. Usa exclusivamente información inventada.</span></div><div class="assistant-layout"><section class="assistant-chat-panel"><h3 class="assistant-title">Asistente de Frío del Sur</h3><p class="assistant-copy">Responde con datos ficticios; puedes revisar el resumen antes de añadirlo.</p><div id="chat-log" class="chat-log" role="log" aria-live="polite"><div class="chat-message">Hola. ¿Qué necesitas para el equipo de climatización?</div></div><div id="chat-controls" class="chat-controls"><button type="button" data-chat-choice="Instalación">Instalar un equipo</button><button type="button" data-chat-choice="Reparación">Reparar una avería</button><button type="button" data-chat-choice="Mantenimiento">Hacer mantenimiento</button></div><form id="chat-form" class="chat-input" hidden><input id="chat-answer" required minlength="2" autocomplete="off"><button type="submit">Continuar</button></form><section id="chat-summary" class="chat-summary" hidden></section></section><aside class="assistant-info"><h3>Qué enseña esta prueba</h3><ol><li>Distinguir instalación, reparación o mantenimiento.</li><li>Recoger equipo, zona y descripción.</li><li>Preparar un resumen revisable.</li><li>Crear un aviso solo si confirmas.</li></ol><p>Si no se conoce marca/modelo, se puede indicar “No lo sé”.</p></aside></div>';
}

const VIEW_TITLES={dashboard:"Resumen",alerts:"Avisos",installations:"Instalaciones",maintenance:"Mantenimientos",budgets:"Presupuestos",clients:"Clientes",calendar:"Calendario",assistant:"Asistente de recepción"};
function render() {
  $("#page-title").textContent=VIEW_TITLES[currentView];
  document.querySelectorAll("[data-view]").forEach(b=>b.classList.toggle("active",b.dataset.view===currentView));
  $("#nav-alert-count").textContent=String(data.alerts.filter(a=>a.status!=="Finalizado").length);
  const views={dashboard:dashboardView,alerts:alertsView,installations:installationsView,maintenance:maintenanceView,budgets:budgetsView,clients:clientsView,calendar:calendarView,assistant:assistantView};
  $("#app-main").innerHTML=views[currentView]();
}
function updateStatus(id,status) {
  const a=data.alerts.find(x=>x.id===id);
  if(!a||!STATUS.includes(status))return;
  if(a.status!==status){a.status=status;a.history.push({status,at:today(),note:"Estado actualizado en la demo."});save();render();notify("Estado actualizado en los datos de ejemplo.");}
}
function openNewAlert() {
  const modal=$("#modal");
  modal.innerHTML='<form id="new-alert-form"><header class="modal-head"><div><h2>Registrar aviso</h2><p>Usa datos ficticios. No se envía nada.</p></div><button class="close-modal" type="button" data-close-modal aria-label="Cerrar">×</button></header><div class="modal-body"><div class="form-grid"><label>Nombre ficticio<input name="name" required minlength="2" placeholder="Ej. Cliente de prueba"></label><label>Teléfono o email ficticio<input name="contact" required placeholder="600 000 000 o demo@example.invalid"></label><label>Tipo de trabajo<select name="type" required>' + TYPES.map(t=>'<option>' + t + '</option>').join("") + '</select></label><label>Localidad<select name="area"><option>Dos Hermanas</option><option>Montequinto</option><option>Sevilla</option><option>Bellavista</option><option>Otro</option></select></label><label>Marca<input name="brand" placeholder="Ej. Mitsubishi Electric"></label><label>Modelo<input name="model" placeholder="Ej. modelo de muestra"></label><label class="full">Qué ocurre o qué necesita<textarea name="issue" required minlength="8" placeholder="Describe el trabajo de ejemplo."></textarea></label><label>Estado inicial<select name="status">' + STATUS.map(s=>'<option>' + esc(s) + '</option>').join("") + '</select></label><label>Prioridad<select name="urgency"><option>Hoy</option><option>Esta semana</option><option>Sin prisa</option></select></label></div><div class="modal-actions"><button type="button" data-close-modal>Cancelar</button><button class="primary" type="submit">Guardar aviso de prueba</button></div></div></form>';
  modal.showModal();
}
function createAlert(record) {
  const email=record.contact.includes("@")?record.contact:"";
  let client=data.clients.find(c=>c.name.toLocaleLowerCase("es")===record.name.toLocaleLowerCase("es"));
  if(!client){
    client={id:"c-"+Date.now(),name:record.name,phone:email?"":record.contact,email:email||"demo@example.invalid",area:record.area,since:today()};
    data.clients.unshift(client);
  } else { client.area=record.area; if(email)client.email=email; else client.phone=record.contact; }
  const status=record.status||"Nuevo", now=today();
  const due=record.urgency==="Hoy"?now:record.urgency==="Esta semana"?dateOffset(3):"";
  const alert={id:"a-"+Date.now(),clientId:client.id,type:record.type,area:record.area,brand:record.brand||"Por confirmar",model:record.model||"Por confirmar",issue:record.issue,status,created:now,scheduled:due,time:due?"Pendiente":"",urgency:record.urgency||"Esta semana",budget:status==="Presupuesto pendiente"?520:0,notes:[],history:[{status,at:now,note:"Aviso creado en la demostración."}]};
  data.alerts.unshift(alert);
  save();
  return alert;
}
function openAlert(id) {
  const a=data.alerts.find(x=>x.id===id);
  if(!a)return;
  const c=clientFor(a.clientId);
  const modal=$("#modal");
  const history=(a.history||[]).slice().reverse().map(h=>'<li>' + esc(h.status) + '<small>' + esc(dateLabel(h.at)) + ' · ' + esc(h.note||"Cambio de estado") + '</small></li>').join("");
  const notes=(a.notes||[]).map(n=>'<li>' + esc(n.text) + '<small>' + esc(dateLabel(n.at)) + '</small></li>').join("")||"<li>Sin notas registradas.</li>";
  modal.innerHTML='<form id="alert-detail-form" data-id="' + esc(a.id) + '"><header class="modal-head"><div><h2>' + esc(c?.name||"Cliente de ejemplo") + '</h2><p>' + esc(a.type + " · " + a.area + " · " + (a.brand||"Equipo por confirmar") + " " + (a.model||"")) + '</p></div><button class="close-modal" type="button" data-close-modal aria-label="Cerrar">×</button></header><div class="modal-body"><div class="detail-grid"><section class="detail-box"><h3>AVISO</h3><p>' + esc(a.issue) + '</p><p>Contacto: ' + esc(c?.phone||c?.email||"Ficticio") + '</p><label>Estado<select name="status">' + STATUS.map(s=>'<option' + (s===a.status?' selected':'') + '>' + esc(s) + '</option>').join("") + '</select></label><label>Dejar una nota<textarea name="note" placeholder="Ej. confirmar disponibilidad (ficticia)"></textarea></label><div class="modal-actions"><button class="primary" type="submit">Guardar cambios</button></div></section><section class="detail-box"><h3>HISTORIAL DEL AVISO</h3><ul class="timeline-list">' + history + '</ul><h3 style="margin-top:14px">NOTAS</h3><ul class="timeline-list">' + notes + '</ul><p>Próximo paso: ' + esc(a.scheduled?dateLabel(a.scheduled):"por definir") + '</p></section></div></div></form>';
  modal.showModal();
}
function openClient(id) {
  const c=clientFor(id); if(!c)return;
  const installations=data.installations.filter(i=>i.clientId===id);
  const alerts=data.alerts.filter(a=>a.clientId===id);
  const modal=$("#modal");
  modal.innerHTML='<header class="modal-head"><div><h2>' + esc(c.name) + '</h2><p>' + esc(c.area) + ' · ficha ficticia</p></div><button class="close-modal" type="button" data-close-modal aria-label="Cerrar">×</button></header><div class="modal-body"><div class="detail-grid"><section class="detail-box"><h3>CONTACTO DE EJEMPLO</h3><p>' + esc(c.phone) + '</p><p>' + esc(c.email) + '</p><h3 style="margin-top:16px">EQUIPOS</h3>' + (installations.map(i=>'<p>' + esc(i.kind + " · " + i.brand + " " + i.model) + '<br>Revisión ' + esc(dateLabel(i.nextMaintenance)) + '</p>').join("")||"<p>Sin equipos asociados.</p>") + '</section><section class="detail-box"><h3>AVISOS E HISTORIAL</h3><ul class="timeline-list">' + (alerts.map(a=>'<li>' + esc(a.type + " · " + a.status) + '<small>' + esc(dateLabel(a.created)) + ' · ' + esc(a.issue) + '</small><button class="row-button" type="button" data-open-alert="' + esc(a.id) + '">Abrir aviso →</button></li>').join("")||"<li>No hay avisos de ejemplo.</li>") + '</ul></section></div></div>';
  modal.showModal();
}
function appendChat(text,who="bot") {
  const line=document.createElement("div");
  line.className="chat-message"+(who==="user"?" user":"");
  line.textContent=text;
  $("#chat-log").append(line);
  $("#chat-log").scrollTop=$("#chat-log").scrollHeight;
}
function setChatPrompt(prompt,stage,placeholder) {
  assistantDraft.stage=stage;
  appendChat(prompt);
  const form=$("#chat-form"), controls=$("#chat-controls");
  form.hidden=false; controls.hidden=true;
  $("#chat-answer").value="";$("#chat-answer").placeholder=placeholder;$("#chat-answer").focus();
}
function setChatChoices(prompt,stage,options) {
  assistantDraft.stage=stage;
  appendChat(prompt);
  const controls=$("#chat-controls");
  controls.replaceChildren();controls.hidden=false;$("#chat-form").hidden=true;
  options.forEach(value=>{
    const button=document.createElement("button");button.type="button";button.dataset.chatChoice=value;button.textContent=value;controls.append(button);
  });
}
function chatChoice(value) {
  appendChat(value,"user");
  $("#chat-controls").hidden=true;
  if(assistantDraft.stage==="service"){
    assistantDraft.type=value;
    if(value==="Reparación"||value==="Mantenimiento") setChatPrompt("¿Conoces la marca y el modelo? Puedes poner “No lo sé”.","equipment","Ej. Mitsubishi Electric MSZ-AP25");
    else setChatPrompt("¿En qué localidad sería la instalación?","area","Dos Hermanas o localidad de ejemplo");
  } else if(assistantDraft.stage==="urgency"){
    assistantDraft.urgency=value;
    setChatPrompt("¿Qué nombre inventado ponemos en la solicitud?","name","Ej. Cliente de prueba");
  }
}
function nextChatStep(value) {
  appendChat(value,"user");
  const stage=assistantDraft.stage;
  if(stage==="equipment"){assistantDraft.equipment=value;setChatPrompt("¿En qué localidad sería el trabajo?","area","Dos Hermanas o localidad de ejemplo");}
  else if(stage==="area"){assistantDraft.area=value;setChatPrompt("Describe brevemente qué necesita el cliente ficticio.","issue","Ej. El equipo no enfría en la estancia.");}
  else if(stage==="issue"){assistantDraft.issue=value;setChatChoices("¿Cuándo convendría atenderlo?","urgency",["Lo antes posible","Esta semana","Sin prisa"]);}
  else if(stage==="name"){assistantDraft.name=value;setChatPrompt("Añade un teléfono o email inventado para completar el ejemplo.","contact","600 000 000 o demo@example.invalid");}
  else if(stage==="contact"){assistantDraft.contact=value;showChatSummary();}
}
function showChatSummary() {
  $("#chat-form").hidden=true;
  const box=$("#chat-summary");
  box.hidden=false;
  box.innerHTML='<h3>Resumen para revisar</h3><p><b>Trabajo:</b> ' + esc(assistantDraft.type) + '</p><p><b>Equipo:</b> ' + esc(assistantDraft.equipment||"Nuevo equipo / por definir") + '</p><p><b>Zona:</b> ' + esc(assistantDraft.area) + '</p><p><b>Necesidad:</b> ' + esc(assistantDraft.issue) + '</p><p><b>Contacto ficticio:</b> ' + esc(assistantDraft.name) + ' · ' + esc(assistantDraft.contact) + '</p><p>El borrador y la clasificación necesitan revisión humana; nada se envía.</p><button class="new-alert-button" type="button" data-confirm-assistant>Crear aviso ficticio</button>';
}
function confirmAssistant() {
  const equipment=(assistantDraft.equipment||"").trim();
  const knownBrands=["Mitsubishi Electric","Fujitsu General","Fujitsu","Daikin","Panasonic","Samsung","LG","Toshiba","Haier","Hisense","Bosch","Carrier"];
  const matchedBrand=knownBrands.find(name=>equipment.toLocaleLowerCase("es").startsWith(name.toLocaleLowerCase("es")+" "));
  const brand=equipment==="No lo sé"?"Por confirmar":matchedBrand||equipment.split(/\s+/)[0];
  const model=equipment==="No lo sé"?"Por confirmar":equipment.slice(brand.length).trim()||"Por confirmar";
  const alert=createAlert({name:assistantDraft.name,contact:assistantDraft.contact,type:assistantDraft.type,area:assistantDraft.area,brand,model,issue:assistantDraft.issue,urgency:assistantDraft.urgency==="Lo antes posible"?"Hoy":assistantDraft.urgency});
  $("#chat-summary").innerHTML+='<p><b>Aviso creado:</b> ' + esc(clientFor(alert.clientId)?.name||"Cliente de ejemplo") + ' · ' + esc(alert.status) + '</p><button type="button" class="panel-link" data-view="alerts">Abrir en avisos →</button>';
  notify("Solicitud de ejemplo añadida al panel.");
}
function closeModal() { const modal=$("#modal");if(modal.open)modal.close(); }

document.querySelectorAll("[data-view]").forEach(button=>button.addEventListener("click",()=>{
  currentView=button.dataset.view;searchTerm="";$("#global-search").value="";render();
  $("#sidebar").classList.remove("open");$("#mobile-scrim").classList.remove("open");$("#menu-toggle").setAttribute("aria-expanded","false");
}));
$("#new-alert").addEventListener("click",openNewAlert);
$("#assistant-shortcut").addEventListener("click",()=>{currentView="assistant";render();});
$("#menu-toggle").addEventListener("click",()=>{
  const open=!$("#sidebar").classList.contains("open");
  $("#sidebar").classList.toggle("open",open);$("#mobile-scrim").classList.toggle("open",open);$("#menu-toggle").setAttribute("aria-expanded",String(open));$("#menu-toggle").setAttribute("aria-label",open?"Cerrar menú":"Abrir menú");
});
$("#mobile-scrim").addEventListener("click",()=>{$("#sidebar").classList.remove("open");$("#mobile-scrim").classList.remove("open");$("#menu-toggle").setAttribute("aria-expanded","false");});
$("#reset-demo").addEventListener("click",()=>{
  if(!window.confirm("¿Restablecer todas las solicitudes y fichas de ejemplo de este navegador?"))return;
  data=seed();save();searchTerm="";$("#global-search").value="";render();notify("Datos ficticios restablecidos.");
});
$("#global-search").addEventListener("input",event=>{searchTerm=event.target.value.trim().toLocaleLowerCase("es");render();});
$("#app-main").addEventListener("click",event=>{
  const view=event.target.closest("[data-view]");
  if(view){currentView=view.dataset.view;render();return;}
  const create=event.target.closest("[data-new-alert]");
  if(create){openNewAlert();return;}
  const alert=event.target.closest("[data-open-alert]");
  if(alert){openAlert(alert.dataset.openAlert);return;}
  const client=event.target.closest("[data-open-client]");
  if(client){openClient(client.dataset.openClient);return;}
  const choice=event.target.closest("[data-chat-choice]");
  if(choice){chatChoice(choice.dataset.chatChoice);return;}
  if(event.target.closest("[data-confirm-assistant]")){confirmAssistant();return;}
});
$("#app-main").addEventListener("keydown",event=>{
  const target=event.target.closest("[data-open-alert],[data-open-client]");
  if(target&&(event.key==="Enter"||event.key===" ")){event.preventDefault();target.hasAttribute("data-open-alert")?openAlert(target.dataset.openAlert):openClient(target.dataset.openClient);}
});
$("#app-main").addEventListener("change",event=>{
  const select=event.target.closest("[data-status-for]");
  if(select)updateStatus(select.dataset.statusFor,select.value);
  if(event.target.id==="status-filter")render();
});
$("#app-main").addEventListener("submit",event=>{
  if(event.target.id!=="chat-form")return;
  event.preventDefault();
  const value=$("#chat-answer").value.trim();
  if(value.length<2){$("#chat-answer").focus();return;}
  nextChatStep(value);
});
$("#modal").addEventListener("click",event=>{
  const alertLink=event.target.closest("[data-open-alert]");
  if(alertLink&&$("#modal").open){const id=alertLink.dataset.openAlert;closeModal();openAlert(id);return;}
  if(event.target===event.currentTarget||event.target.closest("[data-close-modal]"))closeModal();
});
$("#modal").addEventListener("submit",event=>{
  event.preventDefault();
  if(event.target.id==="new-alert-form"){
    const form=event.target,record=Object.fromEntries(new FormData(form));
    const a=createAlert(record);closeModal();currentView="alerts";render();notify("Aviso ficticio guardado: "+a.area+".");return;
  }
  if(event.target.id==="alert-detail-form"){
    const form=event.target,a=data.alerts.find(x=>x.id===form.dataset.id);if(!a)return;
    const values=Object.fromEntries(new FormData(form));
    if(values.status!==a.status){a.status=values.status;a.history.push({status:a.status,at:today(),note:"Actualizado desde su ficha."});}
    if(values.note.trim())a.notes.push({text:values.note.trim(),at:today()});
    save();closeModal();render();notify("Ficha de aviso actualizada.");return;
  }
});
window.addEventListener("keydown",event=>{if(event.key==="Escape"){$("#sidebar").classList.remove("open");$("#mobile-scrim").classList.remove("open");}});
render();

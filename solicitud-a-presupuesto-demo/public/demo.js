const $ = (s) => document.querySelector(s);
const STATUS = ["Nueva", "En revisión", "Presupuesto enviado", "Ganada", "Cerrada"];
let requests = [];
let selectedId = null;
const esc = (s = "") => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const date = value => new Intl.DateTimeFormat("es-ES", {day:"2-digit", month:"short"}).format(new Date(value));
const statusClass = s => ({"En revisión":"review","Presupuesto enviado":"sent","Ganada":"won","Cerrada":"closed"}[s] || "");
async function api(url, options = {}) {
  const res = await fetch(url, {headers:{"Content-Type":"application/json",...(options.headers||{})}, ...options});
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(body.error || "No se pudo completar la operación.");
  return body;
}
function render() {
  const open = requests.filter(r => !["Ganada","Cerrada"].includes(r.status)).length;
  $("#metric-open").textContent = String(open).padStart(2,"0");
  $("#metric-review").textContent = String(requests.filter(r=>r.status==="En revisión").length).padStart(2,"0");
  $("#metric-won").textContent = String(requests.filter(r=>["Ganada","Cerrada"].includes(r.status)).length).padStart(2,"0");
  const q = $("#search").value.trim().toLocaleLowerCase("es");
  const status = $("#filter-status").value;
  const rows = requests.filter(r => (!status || r.status===status) && (!q || [r.name,r.service,r.area,r.description].join(" ").toLocaleLowerCase("es").includes(q)));
  $("#request-list").innerHTML = rows.map(r => `<tr data-id="${esc(r.id)}"><td>${esc(r.name)}<span class="request-sub">${esc(r.contact)}</span></td><td class="service-cell">${esc(r.service)} <span>·</span> ${esc(r.area)}</td><td>${date(r.createdAt)}</td><td>${r.followUp ? date(`${r.followUp}T12:00:00`) : "<span class='request-sub'>Sin fecha</span>"}</td><td><span class="status-pill ${statusClass(r.status)}">${esc(r.status)}</span></td></tr>`).join("");
  $("#empty-state").hidden = rows.length > 0;
  document.querySelectorAll("#request-list tr").forEach(tr => tr.addEventListener("click", () => openDetail(tr.dataset.id)));
  if (selectedId) renderDetail();
}
function openDetail(id) { selectedId=id; $("#detail-shell").hidden=false; renderDetail(); $("#detail-shell").scrollIntoView({behavior:"smooth",block:"center"}); }
function renderDetail() {
  const r=requests.find(x=>x.id===selectedId); if(!r)return;
  $("#detail-title").textContent=r.name;
  const notes=(r.notes||[]).map(n=>`<li>${esc(n.text)} <span class="request-sub">${date(n.at)}</span></li>`).join("") || "<li>Sin notas todavía.</li>";
  const history=(r.history||[]).map(h=>`${esc(h.status)} · ${date(h.at)}`).join(" → ");
  $("#detail-content").innerHTML=`<div class="detail-grid"><div><p><b>${esc(r.service)} · ${esc(r.area)}</b><br>${esc(r.contact)}</p><p>${esc(r.description)}</p><p class="history">${history}</p><label>Estado<select id="edit-status">${STATUS.map(s=>`<option ${s===r.status?"selected":""}>${s}</option>`).join("")}</select></label><label>Fecha de seguimiento<input id="edit-followup" type="date" value="${esc(r.followUp||"")}"></label><button id="save-detail">Guardar cambios</button></div><div><b>Notas internas</b><ul class="note-list">${notes}</ul><label>Añadir nota<textarea id="new-note" rows="3" maxlength="1000" placeholder="Solo visible en esta demo"></textarea></label><button id="add-note">Añadir nota</button></div></div>`;
  $("#save-detail").onclick=async()=>{try{const updated=await api(`/api/requests/${r.id}`,{method:"PATCH",body:JSON.stringify({status:$("#edit-status").value,followUp:$("#edit-followup").value})});Object.assign(r,updated);render();}catch(e){alert(e.message)}};
  $("#add-note").onclick=async()=>{const text=$("#new-note").value.trim();if(!text)return;try{const updated=await api(`/api/requests/${r.id}`,{method:"PATCH",body:JSON.stringify({notes:[...(r.notes||[]),{text,at:new Date().toISOString()}]})});Object.assign(r,updated);render();}catch(e){alert(e.message)}};
}
async function refresh(){requests=await api("/api/requests");render();}
$("#search").addEventListener("input",render); $("#filter-status").addEventListener("change",render);
$("#close-detail").addEventListener("click",()=>{$("#detail-shell").hidden=true;selectedId=null;});
const description=$("[name=description]");description.addEventListener("input",()=>$("#char-count").textContent=`${description.value.length} / 2.000`);
$("#request-form").addEventListener("submit",async e=>{e.preventDefault();const form=e.currentTarget,msg=$("#form-message"),data=Object.fromEntries(new FormData(form));data.consent=form.elements.consent.checked;msg.textContent="";msg.className="";try{await api("/api/requests",{method:"POST",body:JSON.stringify(data)});form.reset();$("#char-count").textContent="0 / 2.000";msg.textContent="Solicitud recibida. Gracias por probar la demo.";await refresh();$("#panel").scrollIntoView({behavior:"smooth"});}catch(err){msg.textContent=err.message;msg.className="error";}});
refresh().catch(e=>{document.querySelector("#request-list").innerHTML=`<tr><td colspan="5">No se pudo cargar el panel: ${esc(e.message)}</td></tr>`;});


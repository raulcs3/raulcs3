import assert from "node:assert/strict";

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE);
const base = process.env.BASE_URL || "http://127.0.0.1:8765";
const browser = await chromium.launch({ headless: true });
const errors = [];

async function noHorizontalOverflow(page, label) {
  const size = await page.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    content: document.documentElement.scrollWidth
  }));
  assert.ok(size.content <= size.viewport + 1, label + " se desborda horizontalmente: " + JSON.stringify(size));
}

try {
  const desktop = await browser.newPage({ viewport: { width: 1365, height: 900 } });
  desktop.on("pageerror", error => errors.push("desktop: " + error.message));
  await desktop.goto(base + "/", { waitUntil: "networkidle" });
  assert.match(await desktop.locator("h1").first().innerText(), /Menos tareas repetidas/);
  const mockupWidth = await desktop.locator(".hero-product img").evaluate(img => img.naturalWidth);
  assert.ok(mockupWidth > 0, "El mockup de producto debe cargar");
  await noHorizontalOverflow(desktop, "Portfolio escritorio");

  await desktop.goto(base + "/climacontrol/index.html", { waitUntil: "networkidle" });
  assert.equal(await desktop.locator(".metric-card").count(), 4);
  await desktop.locator('.nav-item[data-view="alerts"]').click();
  assert.equal(await desktop.locator(".data-table tbody tr").count() >= 6, true, "ClimaControl debe mostrar los avisos de ejemplo");

  await desktop.locator("#new-alert").click();
  await desktop.locator('#new-alert-form input[name="name"]').fill("Cliente QA ficticio");
  await desktop.locator('#new-alert-form input[name="contact"]').fill("qa@example.invalid");
  await desktop.locator('#new-alert-form select[name="type"]').selectOption({ label: "Reparación" });
  await desktop.locator('#new-alert-form select[name="area"]').selectOption({ label: "Montequinto" });
  await desktop.locator('#new-alert-form input[name="brand"]').fill("Marca inventada");
  await desktop.locator('#new-alert-form input[name="model"]').fill("Modelo de prueba");
  await desktop.locator('#new-alert-form textarea[name="issue"]').fill("El equipo de ejemplo no enfría.");
  await desktop.locator('#new-alert-form select[name="status"]').selectOption({ label: "Nuevo" });
  await desktop.locator('#new-alert-form button[type="submit"]').click();
  const createdId = await desktop.evaluate(() => JSON.parse(localStorage.getItem("climacontrol-demo-v1")).alerts[0].id);
  await desktop.locator('select[data-status-for="' + createdId + '"]').selectOption({ label: "Programado" });
  const changedStatus = await desktop.evaluate(id => JSON.parse(localStorage.getItem("climacontrol-demo-v1")).alerts.find(a => a.id === id).status, createdId);
  assert.equal(changedStatus, "Programado", "El cambio de estado debe persistir");

  await desktop.locator('.nav-item[data-view="clients"]').click();
  await desktop.locator('[data-open-client="c1"]').click();
  await desktop.locator('#modal [data-open-alert]').first().click();
  assert.equal(await desktop.locator("#modal h2").innerText(), "Lucía Gómez (ejemplo)", "La ficha de cliente debe abrir sus avisos");
  await desktop.locator("#modal .close-modal").click();

  await desktop.locator('.nav-item[data-view="assistant"]').click();
  await desktop.locator('#chat-controls [data-chat-choice="Reparación"]').click();
  const send = async text => {
    await desktop.locator("#chat-answer").fill(text);
    await desktop.locator('#chat-form button[type="submit"]').click();
  };
  await send("Daikin Sensira 35");
  await send("Montequinto");
  await send("El equipo ficticio no enfría.");
  await desktop.locator('#chat-controls [data-chat-choice="Esta semana"]').click();
  await send("Alicia de Prueba");
  await send("alicia@example.invalid");
  assert.equal(await desktop.locator("#chat-summary").isVisible(), true, "El asistente debe resumir antes de crear");
  await desktop.locator("[data-confirm-assistant]").click();
  const assistantRecord = await desktop.evaluate(() => JSON.parse(localStorage.getItem("climacontrol-demo-v1")).alerts[0]);
  assert.equal(assistantRecord.type, "Reparación");
  assert.equal(assistantRecord.area, "Montequinto");
  assert.equal(assistantRecord.brand, "Daikin");
  assert.equal(assistantRecord.model, "Sensira 35");

  const mobile = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, deviceScaleFactor: 1 });
  mobile.on("pageerror", error => errors.push("mobile: " + error.message));
  await mobile.goto(base + "/", { waitUntil: "networkidle" });
  await noHorizontalOverflow(mobile, "Portfolio móvil");
  await mobile.locator(".menu-toggle").click();
  assert.equal(await mobile.locator("#mobile-menu").isVisible(), true, "El menú móvil del portfolio debe abrir");
  await mobile.locator('#mobile-menu a[href="#soluciones"]').click();
  assert.equal(await mobile.locator("#mobile-menu").isHidden(), true, "El menú móvil debe cerrarse al navegar");

  await mobile.goto(base + "/climacontrol/index.html", { waitUntil: "networkidle" });
  await noHorizontalOverflow(mobile, "ClimaControl móvil");
  await mobile.locator("#menu-toggle").click();
  assert.equal(await mobile.locator("#sidebar").evaluate(el => el.classList.contains("open")), true, "El menú lateral móvil debe abrir");
  await mobile.locator('.nav-item[data-view="alerts"]').click();
  assert.equal(await mobile.locator("#page-title").innerText(), "Avisos");
  await noHorizontalOverflow(mobile, "Avisos en móvil");
  assert.deepEqual(errors, [], "No debe haber errores JavaScript en las páginas probadas");
  console.log("OK: portfolio en escritorio/móvil; ClimaControl, alta, cambio de estado, ficha de cliente y asistente.");
} finally {
  await browser.close();
}

const $ = (selector, root = document) => root.querySelector(selector);
const toast = (message) => {
  const box = $("#site-toast");
  box.textContent = message;
  box.classList.add("show");
  window.clearTimeout(toast.timer);
  toast.timer = window.setTimeout(() => box.classList.remove("show"), 3000);
};

const menuButton = $(".menu-toggle");
const mobileMenu = $("#mobile-menu");
menuButton.addEventListener("click", () => {
  const open = menuButton.getAttribute("aria-expanded") !== "true";
  menuButton.setAttribute("aria-expanded", String(open));
  menuButton.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
  mobileMenu.hidden = !open;
});
mobileMenu.addEventListener("click", (event) => {
  if (event.target.closest("a")) {
    mobileMenu.hidden = true;
    menuButton.setAttribute("aria-expanded", "false");
    menuButton.setAttribute("aria-label", "Abrir menú");
  }
});

const chatForm = $("#chat-form");
const chatInput = $("#chat-question");
const chatLog = $(".chat-content");
chatLog.setAttribute("role", "log");
chatLog.setAttribute("aria-live", "polite");
chatLog.setAttribute("aria-label", "Conversación de ejemplo");
chatForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const question = chatInput.value.trim();
  if (!question) {
    chatInput.focus();
    return;
  }
  const userBubble = document.createElement("div");
  userBubble.className = "bubble user-bubble";
  userBubble.textContent = question;
  const answer = document.createElement("div");
  answer.className = "bubble bot-bubble";
  answer.textContent = /precio|cu[aá]nto|presupuesto/i.test(question)
    ? "El equipo puede valorar tu caso. Cuéntanos qué necesitas y en qué zona; una persona revisará la solicitud."
    : /horario|cu[aá]ndo|disponib/i.test(question)
      ? "Puedo recoger tu consulta. Una persona del equipo confirmará horarios y disponibilidad."
      : "Gracias por contarlo. ¿En qué municipio estás y qué te gustaría resolver? Una persona revisará cada detalle.";
  chatLog.append(userBubble, answer);
  chatInput.value = "";
  chatLog.scrollTop = chatLog.scrollHeight;
});

const feedback = $(".ai-feedback");
$(".approve-demo").addEventListener("click", (event) => {
  event.currentTarget.textContent = "✓ Ejemplo revisado";
  event.currentTarget.disabled = true;
  feedback.textContent = "Ejemplo marcado como revisado. No se ha enviado ninguna respuesta.";
});
$(".edit-demo").addEventListener("click", () => {
  feedback.textContent = "En un flujo real, el equipo editaría el borrador antes de responder.";
  toast("Borrador de ejemplo listo para revisión humana.");
});

const revealItems = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const observer = new IntersectionObserver((entries, currentObserver) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        currentObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08 });
  revealItems.forEach((item) => observer.observe(item));
} else {
  revealItems.forEach((item) => item.classList.add("visible"));
}


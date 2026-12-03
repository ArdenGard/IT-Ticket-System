const translations = {
  pt: {
    dashboard: "Painel", tickets: "Chamados", workspace: "Central de suporte",
    pageTitle: "Chamados de TI", newTicket: "Novo chamado", total: "Total",
    open: "Abertos", resolved: "Resolvidos", recentTickets: "Chamados recentes",
    recentSubtitle: "Acompanhe as solicitacoes da equipe", search: "Buscar chamados",
    ticket: "Chamado", requester: "Solicitante", priority: "Prioridade", status: "Status",
    actions: "Acoes", noTickets: "Nenhum chamado encontrado",
    noTicketsHint: "Crie um novo chamado para comecar.", newRequest: "Nova solicitacao",
    createTicket: "Criar chamado", low: "Baixa", medium: "Media", high: "Alta",
    urgent: "Urgente", title: "Titulo", description: "Descricao",
    requesterPlaceholder: "Nome do solicitante", titlePlaceholder: "Resumo do problema",
    descriptionPlaceholder: "Descreva o problema em detalhes", cancel: "Cancelar", create: "Criar chamado",
    inProgress: "Em andamento", opened: "Aberto", closed: "Resolvido",
    created: "Chamado criado", deleted: "Chamado excluido", updated: "Status atualizado",
    loadError: "Nao foi possivel carregar os chamados", confirmDelete: "Excluir este chamado?"
  },
  en: {
    dashboard: "Dashboard", tickets: "Tickets", workspace: "Support center",
    pageTitle: "IT Tickets", newTicket: "New ticket", total: "Total",
    open: "Open", resolved: "Resolved", recentTickets: "Recent tickets",
    recentSubtitle: "Track your team's requests", search: "Search tickets",
    ticket: "Ticket", requester: "Requester", priority: "Priority", status: "Status",
    actions: "Actions", noTickets: "No tickets found",
    noTicketsHint: "Create a new ticket to get started.", newRequest: "New request",
    createTicket: "Create ticket", low: "Low", medium: "Medium", high: "High",
    urgent: "Urgent", title: "Title", description: "Description",
    requesterPlaceholder: "Requester name", titlePlaceholder: "Problem summary",
    descriptionPlaceholder: "Describe the problem in detail", cancel: "Cancel", create: "Create ticket",
    inProgress: "In progress", opened: "Open", closed: "Resolved",
    created: "Ticket created", deleted: "Ticket deleted", updated: "Status updated",
    loadError: "Could not load tickets", confirmDelete: "Delete this ticket?"
  }
};

let currentLanguage = localStorage.getItem("helpdesk-language") || "en";
let tickets = [];

const modal = document.querySelector("#ticketModal");
const form = document.querySelector("#ticketForm");
const searchInput = document.querySelector("#ticketSearch");
const ticketRows = document.querySelector("#ticketRows");
const emptyState = document.querySelector("#emptyState");
const toast = document.querySelector("#toast");

function t(key) {
  return translations[currentLanguage][key] || key;
}

function applyLanguage() {
  document.documentElement.lang = currentLanguage === "pt" ? "pt-BR" : "en";
  document.querySelectorAll("[data-i18n]").forEach((element) => {
    element.textContent = t(element.dataset.i18n);
  });
  document.querySelectorAll("[data-i18n-placeholder]").forEach((element) => {
    element.placeholder = t(element.dataset.i18nPlaceholder);
  });
  document.querySelectorAll(".language-button").forEach((button) => {
    button.classList.toggle("active", button.dataset.lang === currentLanguage);
  });
  renderTickets();
}

function normalizeStatus(status) {
  const value = (status || "aberto").toLowerCase();
  if (["resolvido", "resolved", "fechado", "closed"].includes(value)) return "resolved";
  if (["em andamento", "in progress", "andamento"].includes(value)) return "progress";
  return "open";
}

function statusLabel(status) {
  const normalized = normalizeStatus(status);
  if (normalized === "resolved") return t("closed");
  if (normalized === "progress") return t("inProgress");
  return t("opened");
}

function priorityClass(priority) {
  const value = (priority || "").toLowerCase();
  if (value === "urgente" || value === "urgent") return "priority-urgente";
  if (["alta", "high"].includes(value)) return "priority-alta";
  if (["media", "medium"].includes(value)) return "priority-media";
  return "priority-baixa";
}

function priorityLabel(priority) {
  const value = (priority || "").toLowerCase();
  if (value === "urgente" || value === "urgent") return t("urgent");
  if (["alta", "high"].includes(value)) return t("high");
  if (["media", "medium"].includes(value)) return t("medium");
  return t("low");
}

function renderTickets() {
  const term = searchInput.value.trim().toLowerCase();
  const filtered = tickets.filter((ticket) =>
    [ticket.id, ticket.titulo, ticket.solicitante, ticket.descricao, ticket.prioridade, ticket.status]
      .join(" ")
      .toLowerCase()
      .includes(term)
  );

  ticketRows.innerHTML = filtered.map((ticket) => {
    const normalized = normalizeStatus(ticket.status);
    return `
      <tr>
        <td>
          <span class="ticket-title">${escapeHtml(ticket.titulo)}</span>
          <span class="ticket-id">#${ticket.id}</span>
        </td>
        <td>${escapeHtml(ticket.solicitante)}</td>
        <td><span class="badge ${priorityClass(ticket.prioridade)}">${priorityLabel(ticket.prioridade)}</span></td>
        <td>
          <select class="status-select status-${normalized}" data-status-id="${ticket.id}" aria-label="${t("status")}">
            <option value="aberto" ${normalized === "open" ? "selected" : ""}>${t("opened")}</option>
            <option value="em andamento" ${normalized === "progress" ? "selected" : ""}>${t("inProgress")}</option>
            <option value="resolvido" ${normalized === "resolved" ? "selected" : ""}>${t("closed")}</option>
          </select>
        </td>
        <td>
          <div class="row-actions">
            <button class="delete-button" type="button" data-delete-id="${ticket.id}" title="${t("actions")}">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 21a2 2 0 0 1-2-2V7h12v12a2 2 0 0 1-2 2H8Zm2-12v9h2V9h-2Zm4 0v9h2V9h-2ZM7 4V2h10v2h5v2H2V4h5Z"/></svg>
            </button>
          </div>
        </td>
      </tr>
    `;
  }).join("");

  emptyState.hidden = filtered.length > 0;
  document.querySelector("table").hidden = filtered.length === 0;

  document.querySelector("#totalCount").textContent = tickets.length;
  document.querySelector("#openCount").textContent = tickets.filter((ticket) => normalizeStatus(ticket.status) !== "resolved").length;
  document.querySelector("#resolvedCount").textContent = tickets.filter((ticket) => normalizeStatus(ticket.status) === "resolved").length;
}

function escapeHtml(value) {
  const element = document.createElement("div");
  element.textContent = value ?? "";
  return element.innerHTML;
}

async function loadTickets() {
  try {
    const response = await fetch("/chamados");
    if (!response.ok) throw new Error();
    tickets = await response.json();
    renderTickets();
  } catch {
    showToast(t("loadError"));
  }
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(showToast.timeout);
  showToast.timeout = setTimeout(() => toast.classList.remove("show"), 2600);
}

document.querySelector("#openTicketModal").addEventListener("click", () => modal.showModal());
document.querySelector("#closeTicketModal").addEventListener("click", () => modal.close());
document.querySelector("#cancelTicket").addEventListener("click", () => modal.close());

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const formData = new FormData(form);
  const payload = Object.fromEntries(formData.entries());

  try {
    const response = await fetch("/chamados", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    if (!response.ok) throw new Error();

    const ticket = await response.json();
    tickets.unshift(ticket);
    form.reset();
    modal.close();
    renderTickets();
    showToast(t("created"));
  } catch {
    showToast(t("loadError"));
  }
});

ticketRows.addEventListener("change", async (event) => {
  const select = event.target.closest("[data-status-id]");
  if (!select) return;

  try {
    const response = await fetch(`/chamados/${select.dataset.statusId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: select.value })
    });
    if (!response.ok) throw new Error();

    const updatedTicket = await response.json();
    tickets = tickets.map((ticket) => ticket.id === updatedTicket.id ? updatedTicket : ticket);
    renderTickets();
    showToast(t("updated"));
  } catch {
    showToast(t("loadError"));
  }
});

ticketRows.addEventListener("click", async (event) => {
  const button = event.target.closest("[data-delete-id]");
  if (!button || !window.confirm(t("confirmDelete"))) return;

  try {
    const response = await fetch(`/chamados/${button.dataset.deleteId}`, { method: "DELETE" });
    if (!response.ok) throw new Error();

    tickets = tickets.filter((ticket) => ticket.id !== Number(button.dataset.deleteId));
    renderTickets();
    showToast(t("deleted"));
  } catch {
    showToast(t("loadError"));
  }
});

searchInput.addEventListener("input", renderTickets);

document.querySelectorAll(".language-button").forEach((button) => {
  button.addEventListener("click", () => {
    currentLanguage = button.dataset.lang;
    localStorage.setItem("helpdesk-language", currentLanguage);
    applyLanguage();
  });
});

modal.addEventListener("click", (event) => {
  if (event.target === modal) modal.close();
});

applyLanguage();
loadTickets();

(() => {
  const STORAGE_KEY = "crud_users_v1";

  const state = {
    records: loadRecords(),
    editingId: null,
  };

  const form = document.querySelector("#crud-form");
  const nameInput = document.querySelector("#name-input");
  const emailInput = document.querySelector("#email-input");
  const submitBtn = document.querySelector("#submit-btn");
  const tbody = document.querySelector("#crud-tbody");
  const emptyState = document.querySelector("#empty-state");

  function loadRecords() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function saveRecords() {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state.records));
  }

  function createId() {
    return typeof crypto !== "undefined" && crypto.randomUUID
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(16).slice(2)}`;
  }

  function resetForm() {
    form.reset();
    state.editingId = null;
    submitBtn.textContent = "Add +";
  }

  function buildRow(record) {
    const tr = document.createElement("tr");
    tr.dataset.id = record.id;

    const nameTd = document.createElement("td");
    nameTd.textContent = record.name;

    const emailTd = document.createElement("td");
    emailTd.textContent = record.email;

    const actionTd = document.createElement("td");
    const actionWrap = document.createElement("div");
    actionWrap.className = "action-cell";

    const editBtn = document.createElement("button");
    editBtn.type = "button";
    editBtn.className = "btn btn-blue";
    editBtn.dataset.action = "edit";
    editBtn.textContent = "Edit";

    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.className = "btn btn-red";
    deleteBtn.dataset.action = "delete";
    deleteBtn.textContent = "Delete";

    actionWrap.append(editBtn, deleteBtn);
    actionTd.appendChild(actionWrap);
    tr.append(nameTd, emailTd, actionTd);
    return tr;
  }

  function render() {
    tbody.replaceChildren(...state.records.map(buildRow));
    emptyState.hidden = state.records.length > 0;
    submitBtn.textContent = state.editingId ? "Update" : "Add +";
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;

    const name = nameInput.value.trim();
    const email = emailInput.value.trim();
    if (!name || !email) return;

    if (state.editingId) {
      state.records = state.records.map((record) =>
        record.id === state.editingId ? { ...record, name, email } : record
      );
    } else {
      state.records.push({
        id: createId(),
        name,
        email,
      });
    }

    saveRecords();
    resetForm();
    render();
    nameInput.focus();
  });

  tbody.addEventListener("click", (event) => {
    const btn = event.target.closest("[data-action]");
    if (!btn) return;

    const row = btn.closest("tr");
    if (!row) return;

    const { id } = row.dataset;
    const { action } = btn.dataset;

    if (action === "edit") {
      const target = state.records.find((record) => record.id === id);
      if (!target) return;
      state.editingId = id;
      nameInput.value = target.name;
      emailInput.value = target.email;
      render();
      nameInput.focus();
    } else if (action === "delete") {
      state.records = state.records.filter((record) => record.id !== id);
      if (state.editingId === id) {
        resetForm();
      }
      saveRecords();
      render();
    }
  });

  render();
})();

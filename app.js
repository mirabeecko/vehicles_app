const SUPABASE_URL = "https://mljqltwcdqknezuqpisb.supabase.co";
const SUPABASE_ANON_KEY =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1sanFsdHdjZHFrbmV6dXFwaXNiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDUzMTMzNTgsImV4cCI6MjA2MDg4OTM1OH0.rG9nXbN7uY8GaVVB3xh6sKwIIe4-HoVAFY_HOzaLZSs";

const supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

const state = {
  vehicles: [],
  filtered: [],
  formColumns: [],
  currentRecord: null,
  viewMode: "cards",
};

const elements = {
  totalCount: document.getElementById("totalCount"),
  filterCount: document.getElementById("filterCount"),
  lastSync: document.getElementById("lastSync"),
  searchInput: document.getElementById("searchInput"),
  statusFilter: document.getElementById("statusFilter"),
  statusFilterWrap: document.getElementById("statusFilterWrap"),
  fieldList: document.getElementById("fieldList"),
  saveFieldList: document.getElementById("saveFieldList"),
  tableContainer: document.getElementById("tableContainer"),
  emptyState: document.getElementById("emptyState"),
  emptyMessage: document.getElementById("emptyMessage"),
  columnChooser: document.getElementById("columnChooser"),
  addVehicle: document.getElementById("addVehicle"),
  emptyAdd: document.getElementById("emptyAdd"),
  refresh: document.getElementById("refresh"),
  viewToggle: document.getElementById("viewToggle"),
  modal: document.getElementById("vehicleModal"),
  modalTitle: document.getElementById("modalTitle"),
  closeModal: document.getElementById("closeModal"),
  cancelModal: document.getElementById("cancelModal"),
  deleteVehicle: document.getElementById("deleteVehicle"),
  saveVehicle: document.getElementById("saveVehicle"),
  vehicleForm: document.getElementById("vehicleForm"),
  toast: document.getElementById("toast"),
};

const hiddenColumns = ["id", "created_at", "updated_at"];
const iconSvgs = {
  plate:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="6" width="18" height="12" rx="2"></rect><path d="M7 10h10M7 14h6"></path></svg>',
  vin:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 6h16v12H4z"></path><path d="M7 9h4M7 13h10"></path></svg>',
  make:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8"></circle><path d="M12 8v4l3 3"></path></svg>',
  model:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3 13l2-5h14l2 5"></path><path d="M5 13h14v6H5z"></path><circle cx="8" cy="19" r="1"></circle><circle cx="16" cy="19" r="1"></circle></svg>',
  status:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v18"></path><path d="M7 8l5-5 5 5"></path><path d="M7 16l5 5 5-5"></path></svg>',
  mileage:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"></circle><path d="M12 7v5l3 3"></path></svg>',
  year:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"></rect><path d="M16 2v4M8 2v4M3 10h18"></path></svg>',
  oil:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M6 7h9l3 3v8a2 2 0 0 1-2 2H6z"></path><path d="M15 7V4"></path><path d="M9 16h6"></path><path d="M12 13v3"></path></svg>',
  cooling:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v18"></path><path d="M5 7l7 5 7-5"></path><path d="M5 17l7-5 7 5"></path></svg>',
  inspection:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="3" width="16" height="18" rx="2"></rect><path d="M8 3v4M16 3v4M4 9h16"></path><path d="M8 13h8"></path></svg>',
};

const getIconForColumn = (col) => {
  const key = col.toLowerCase();
  if (key.includes("plate") || key.includes("spz")) return iconSvgs.plate;
  if (key.includes("vin")) return iconSvgs.vin;
  if (key.includes("make") || key.includes("brand") || key.includes("znacka"))
    return iconSvgs.make;
  if (key.includes("model")) return iconSvgs.model;
  if (key.includes("status") || key.includes("state")) return iconSvgs.status;
  if (key.includes("mileage") || key.includes("km")) return iconSvgs.mileage;
  if (key.includes("year") || key.includes("rok")) return iconSvgs.year;
  if (key.includes("oil")) return iconSvgs.oil;
  if (key.includes("cooling")) return iconSvgs.cooling;
  if (key.includes("stk") || key.includes("inspection")) return iconSvgs.inspection;
  return iconSvgs.model;
};

const findImageColumn = (columns) => {
  return columns.find((col) => {
    const key = col.toLowerCase();
    return (
      key.includes("photo") ||
      key.includes("image") ||
      key.includes("img") ||
      key.includes("thumbnail") ||
      key.includes("picture") ||
      key.includes("url")
    );
  });
};

const findTypeColumn = (columns) => {
  return columns.find((col) => col.toLowerCase() === "category") || "category";
};

const isMotorcycle = (vehicle, typeColumn) => {
  if (!typeColumn) return false;
  const value = vehicle[typeColumn];
  if (!value) return false;
  const text = String(value).toLowerCase();
  return text === "motorcycle";
};

const showToast = (message, tone = "") => {
  elements.toast.textContent = message;
  elements.toast.style.borderLeft = tone === "error" ? "4px solid #b32b21" : "4px solid #2f7a48";
  elements.toast.classList.add("is-visible");
  window.setTimeout(() => elements.toast.classList.remove("is-visible"), 2500);
};

const formatDate = (value) => {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("cs-CZ", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
};

const getStoredColumns = () => {
  const raw = window.localStorage.getItem("vehicleFormColumns");
  if (!raw) return [];
  return raw
    .split(",")
    .map((col) => col.trim())
    .filter(Boolean);
};

const setStoredColumns = (columns) => {
  window.localStorage.setItem("vehicleFormColumns", columns.join(", "));
};

const getVisibleColumns = () => {
  const raw = window.localStorage.getItem("vehicleVisibleColumns");
  if (!raw) return [];
  return raw
    .split(",")
    .map((col) => col.trim())
    .filter(Boolean);
};

const setVisibleColumns = (columns) => {
  window.localStorage.setItem("vehicleVisibleColumns", columns.join(", "));
};

const inferColumns = (data) => {
  if (!data || data.length === 0) return [];
  const keys = new Set();
  data.forEach((row) => Object.keys(row).forEach((key) => keys.add(key)));
  return Array.from(keys).filter((key) => !hiddenColumns.includes(key));
};

const refreshStatusFilter = () => {
  const statusColumn = state.formColumns.find((col) => col.toLowerCase().includes("status"));
  if (!statusColumn) {
    elements.statusFilterWrap.style.display = "none";
    return;
  }

  const values = new Set();
  state.vehicles.forEach((vehicle) => {
    const value = vehicle[statusColumn];
    if (value) values.add(String(value));
  });

  elements.statusFilterWrap.style.display = "flex";
  elements.statusFilter.innerHTML = `<option value="">Vše</option>`;
  Array.from(values)
    .sort()
    .forEach((value) => {
      const option = document.createElement("option");
      option.value = value;
      option.textContent = value;
      elements.statusFilter.append(option);
    });
};

const applyFilters = () => {
  const query = elements.searchInput.value.toLowerCase();
  const statusValue = elements.statusFilter.value;

  state.filtered = state.vehicles.filter((vehicle) => {
    const matchesQuery = !query
      ? true
      : Object.values(vehicle).some((value) => String(value).toLowerCase().includes(query));
    const matchesStatus = !statusValue
      ? true
      : Object.values(vehicle).some((value) => String(value) === statusValue);
    return matchesQuery && matchesStatus;
  });

  elements.filterCount.textContent = String(state.filtered.length);
  renderTable();
};

const renderColumnChooser = () => {
  const columns = state.formColumns.length ? state.formColumns : inferColumns(state.vehicles);
  if (!columns.length) {
    elements.columnChooser.innerHTML = "";
    return;
  }

  const storedVisible = getVisibleColumns();
  const visible =
    storedVisible.length > 0 ? storedVisible : columns.slice();

  elements.columnChooser.innerHTML = columns
    .map((col) => {
      const checked = visible.includes(col) ? "checked" : "";
      return `
        <label class="checkbox-field">
          <input type="checkbox" data-col="${col}" ${checked} />
          <span>${col}</span>
        </label>
      `;
    })
    .join("");

  elements.columnChooser.querySelectorAll("input[type='checkbox']").forEach((box) => {
    box.addEventListener("change", () => {
      const selected = Array.from(
        elements.columnChooser.querySelectorAll("input[type='checkbox']")
      )
        .filter((input) => input.checked)
        .map((input) => input.dataset.col);

      state.visibleColumns = selected;
      setVisibleColumns(selected);
      renderTable();
    });
  });
};

const renderTable = () => {
  if (!state.filtered.length) {
    elements.tableContainer.innerHTML = "";
    elements.emptyState.style.display = "block";
    return;
  }

  elements.emptyState.style.display = "none";

  if (state.viewMode === "cards") {
    renderCards();
    return;
  }

  const baseColumns = state.formColumns.length
    ? state.formColumns
    : inferColumns(state.filtered);
  const visibleColumns =
    state.viewMode === "table" && state.visibleColumns?.length
      ? state.visibleColumns
      : baseColumns;
  const columns = baseColumns.filter((col) => visibleColumns.includes(col));
  const typeColumn = findTypeColumn(baseColumns);

  const header = columns
    .map((col) => `<th>${col}</th>`)
    .join("");

  const buildRows = (vehicles) =>
    vehicles
      .map((vehicle) => {
        const cells = columns
          .map((col) => {
            const value = vehicle[col];
            if (col.toLowerCase().includes("status")) {
              return `<td><span class="pill">${value ?? "-"}</span></td>`;
            }
            if (col.toLowerCase().includes("date")) {
              return `<td>${formatDate(value)}</td>`;
            }
            return `<td>${value ?? "-"}</td>`;
          })
          .join("");
        return `
          <tr>
            ${cells}
            <td>
              <div class="row-actions">
                <button class="btn btn--ghost" data-id="${vehicle.id}" data-action="edit">Upravit</button>
              </div>
            </td>
          </tr>
        `;
      })
      .join("");

  const motorcycles = state.filtered.filter((vehicle) => isMotorcycle(vehicle, typeColumn));
  const cars = state.filtered.filter((vehicle) => !isMotorcycle(vehicle, typeColumn));

  const tableTemplate = (title, items) => `
    <div class="group-block">
      <div class="group-title">
        <h3>${title}</h3>
        <span>${items.length} vozidel</span>
      </div>
      <table class="table">
        <thead>
          <tr>
            ${header}
            <th>Akce</th>
          </tr>
        </thead>
        <tbody>${buildRows(items)}</tbody>
      </table>
    </div>
  `;

  elements.tableContainer.innerHTML = `
    ${tableTemplate("Motorky", motorcycles)}
    ${tableTemplate("Auta", cars)}
  `;

  elements.tableContainer.querySelectorAll("button[data-action='edit']").forEach((btn) => {
    btn.addEventListener("click", () => openModal(btn.dataset.id));
  });
};

const renderCards = () => {
  const columns = state.formColumns.length ? state.formColumns : inferColumns(state.filtered);
  const imageColumn = findImageColumn(columns);
  const typeColumn = findTypeColumn(columns);
  const plateColumn =
    columns.find((col) => col.toLowerCase().includes("spz")) ||
    columns.find((col) => col.toLowerCase().includes("plate"));
  const stkColumn = columns.find((col) => col.toLowerCase().includes("stk"));
  const oilColumn = columns.find((col) => col.toLowerCase() === "oil_type");
  const coolingColumn = columns.find((col) => col.toLowerCase() === "cooling_type");
  const insuranceCompanyColumn = columns.find(
    (col) => col.toLowerCase() === "insurance_company"
  );
  const povUntilColumn = columns.find((col) => col.toLowerCase() === "pov_until");

  const buildCards = (items) =>
    items
      .map((vehicle) => {
        const primary = columns
          .slice(0, 2)
          .map((col) => vehicle[col])
          .filter((value) => value != null && value !== "")
          .join(" · ");
        const meta = columns
          .slice(2, 6)
          .map((col) => ({ label: col, value: vehicle[col] }))
          .filter((item) => item.value != null && item.value !== "")
          .map((item) => `${item.label}: ${item.value}`)
          .join(" | ");
        const tags = columns
          .slice(0, 6)
          .map((col) => ({ label: col, value: vehicle[col] }))
          .filter((item) => item.value != null && item.value !== "")
          .map(
            (item) =>
              `<span class="tag">${getIconForColumn(item.label)}${item.value}</span>`
          )
          .join("");
        const imageValue = imageColumn ? vehicle[imageColumn] : null;
        const plateValue = plateColumn ? vehicle[plateColumn] : null;
        const stkValue = stkColumn ? vehicle[stkColumn] : null;
        const oilValue = oilColumn ? vehicle[oilColumn] : null;
        const coolingValue = coolingColumn ? vehicle[coolingColumn] : null;
        const insuranceCompanyValue = insuranceCompanyColumn
          ? vehicle[insuranceCompanyColumn]
          : null;
        const povUntilValue = povUntilColumn ? vehicle[povUntilColumn] : null;
        return `
          <article class="vehicle-card">
            <div class="vehicle-card__media">
              ${
                imageValue
                  ? `<img src="${imageValue}" alt="${primary || "Vozidlo"}" />`
                  : `<div class="placeholder">${iconSvgs.model}</div>`
              }
            </div>
            <div class="vehicle-card__body">
              <h4>${primary || "Vozidlo"}</h4>
              <div class="vehicle-card__meta-row">
                ${
                  plateValue
                    ? `<span class="tag tag--spz">${iconSvgs.plate}SPZ: ${plateValue}</span>`
                    : ""
                }
                ${
                  stkValue
                    ? `<span class="tag">${iconSvgs.inspection}STK until: ${formatDate(
                        stkValue
                      )}</span>`
                    : ""
                }
              </div>
              <p class="vehicle-card__meta">${meta || "Bez detailu"}</p>
              <div class="vehicle-card__meta-row">
                ${
                  oilValue
                    ? `<span class="tag">${iconSvgs.oil}Oil: ${oilValue}</span>`
                    : ""
                }
                ${
                  coolingValue
                    ? `<span class="tag">${iconSvgs.cooling}Cooling: ${coolingValue}</span>`
                    : ""
                }
              </div>
              <div class="vehicle-card__meta-row">
                ${
                  insuranceCompanyValue
                    ? `<span class="tag">${iconSvgs.make}Insurance: ${insuranceCompanyValue}</span>`
                    : ""
                }
                ${
                  povUntilValue
                    ? `<span class="tag">${iconSvgs.inspection}POV until: ${formatDate(
                        povUntilValue
                      )}</span>`
                    : ""
                }
              </div>
              <div class="vehicle-card__tags">${tags}</div>
              <button class="btn btn--ghost" data-id="${vehicle.id}" data-action="edit">Upravit</button>
            </div>
          </article>
        `;
      })
      .join("");

  const motorcycles = state.filtered.filter((vehicle) => isMotorcycle(vehicle, typeColumn));
  const cars = state.filtered.filter((vehicle) => !isMotorcycle(vehicle, typeColumn));

  elements.tableContainer.innerHTML = `
    <div class="group-block">
      <div class="group-title">
        <h3>Motorky</h3>
        <span>${motorcycles.length} vozidel</span>
      </div>
      <div class="card-grid">${buildCards(motorcycles)}</div>
    </div>
    <div class="group-block">
      <div class="group-title">
        <h3>Auta</h3>
        <span>${cars.length} vozidel</span>
      </div>
      <div class="card-grid">${buildCards(cars)}</div>
    </div>
  `;
  elements.tableContainer.querySelectorAll("button[data-action='edit']").forEach((btn) => {
    btn.addEventListener("click", () => openModal(btn.dataset.id));
  });
};

const buildForm = (record = {}) => {
  elements.vehicleForm.innerHTML = "";
  const columns = state.formColumns.length
    ? state.formColumns
    : inferColumns(state.vehicles);

  if (!columns.length) {
    const info = document.createElement("p");
    info.textContent = "Nejprve zadejte sloupce formuláře nahoře.";
    elements.vehicleForm.append(info);
    return;
  }

  columns.forEach((col) => {
    const label = document.createElement("label");
    label.innerHTML = `<span>${col}</span>`;
    const input = document.createElement(col.toLowerCase().includes("note") ? "textarea" : "input");
    const value = record[col];
    const lower = col.toLowerCase();

    if (lower.includes("date")) {
      input.type = "datetime-local";
      if (value) {
        const date = new Date(value);
        if (!Number.isNaN(date.getTime())) {
          input.value = date.toISOString().slice(0, 16);
        }
      }
    } else if (typeof value === "number" || lower.includes("mileage") || lower.includes("year")) {
      input.type = "number";
      if (value != null) input.value = value;
    } else {
      input.type = "text";
      if (value != null) input.value = value;
    }

    input.name = col;
    label.append(input);
    elements.vehicleForm.append(label);
  });
};

const openModal = (id) => {
  const record = state.vehicles.find((vehicle) => String(vehicle.id) === String(id)) || null;
  state.currentRecord = record;
  elements.modalTitle.textContent = record ? "Upravit vozidlo" : "Nové vozidlo";
  elements.deleteVehicle.style.display = record ? "inline-flex" : "none";
  buildForm(record || {});
  elements.modal.classList.add("is-open");
  elements.modal.setAttribute("aria-hidden", "false");
};

const closeModal = () => {
  elements.modal.classList.remove("is-open");
  elements.modal.setAttribute("aria-hidden", "true");
};

const getFormData = () => {
  const data = {};
  const inputs = elements.vehicleForm.querySelectorAll("input, textarea");
  inputs.forEach((input) => {
    if (input.type === "number") {
      data[input.name] = input.value ? Number(input.value) : null;
      return;
    }
    if (input.type === "datetime-local") {
      data[input.name] = input.value ? new Date(input.value).toISOString() : null;
      return;
    }
    data[input.name] = input.value || null;
  });
  return data;
};

const loadVehicles = async () => {
  const { data, error } = await supabaseClient.from("vehicles").select("*");
  if (error) {
    showToast(`Načtení se nezdařilo: ${error.message}`, "error");
    console.error(error);
    elements.emptyMessage.textContent =
      "Načtení selhalo. Nejčastěji je problém v RLS/policy nebo chybějících právech pro anon. " +
      `Chyba: ${error.message}`;
    elements.emptyState.style.display = "block";
    return;
  }

  state.vehicles = data || [];
  elements.totalCount.textContent = String(state.vehicles.length);
  elements.lastSync.textContent = formatDate(new Date());

  const stored = getStoredColumns();
  const inferred = inferColumns(state.vehicles);
  state.formColumns = stored.length ? stored : inferred;
  const storedVisible = getVisibleColumns();
  state.visibleColumns = storedVisible.length ? storedVisible : state.formColumns.slice();

  elements.fieldList.value = state.formColumns.join(", ");
  refreshStatusFilter();
  renderColumnChooser();
  applyFilters();
};

const saveVehicle = async () => {
  const payload = getFormData();
  let response;

  if (state.currentRecord) {
    response = await supabaseClient
      .from("vehicles")
      .update(payload)
      .eq("id", state.currentRecord.id)
      .select();
  } else {
    response = await supabaseClient.from("vehicles").insert(payload).select();
  }

  if (response.error) {
    showToast("Uložení se nezdařilo", "error");
    console.error(response.error);
    return;
  }

  showToast("Uloženo");
  closeModal();
  await loadVehicles();
};

const deleteVehicle = async () => {
  if (!state.currentRecord) return;
  const confirmed = window.confirm("Opravdu chcete vozidlo smazat?");
  if (!confirmed) return;

  const { error } = await supabaseClient
    .from("vehicles")
    .delete()
    .eq("id", state.currentRecord.id);
  if (error) {
    showToast("Smazání se nezdařilo", "error");
    console.error(error);
    return;
  }

  showToast("Smazáno");
  closeModal();
  await loadVehicles();
};

const init = () => {
  elements.addVehicle.addEventListener("click", () => openModal());
  elements.emptyAdd.addEventListener("click", () => openModal());
  elements.refresh.addEventListener("click", loadVehicles);
  elements.searchInput.addEventListener("input", applyFilters);
  elements.statusFilter.addEventListener("change", applyFilters);
  elements.viewToggle.addEventListener("click", () => {
    state.viewMode = state.viewMode === "table" ? "cards" : "table";
    renderTable();
  });

  elements.saveFieldList.addEventListener("click", () => {
    const columns = elements.fieldList.value
      .split(",")
      .map((col) => col.trim())
      .filter(Boolean);
    if (!columns.length) {
      showToast("Zadejte alespoň jeden sloupec", "error");
      return;
    }
    state.formColumns = columns;
    setStoredColumns(columns);
    if (!state.visibleColumns || !state.visibleColumns.length) {
      state.visibleColumns = columns.slice();
      setVisibleColumns(state.visibleColumns);
    }
    renderColumnChooser();
    renderTable();
    showToast("Sloupce uloženy");
  });

  elements.closeModal.addEventListener("click", closeModal);
  elements.cancelModal.addEventListener("click", closeModal);
  elements.saveVehicle.addEventListener("click", (event) => {
    event.preventDefault();
    saveVehicle();
  });
  elements.deleteVehicle.addEventListener("click", (event) => {
    event.preventDefault();
    deleteVehicle();
  });

  window.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeModal();
  });

  loadVehicles();
};

init();

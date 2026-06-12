import { getItems, getMeta } from "./api.js";
import { debounce, createToast, highlightActiveNav, toggleMobileNav } from "./utils.js";
import { populateSelect, renderItemGrid, renderPagination, renderSkeletonCards } from "./ui.js";

const state = {
  page: 1,
  limit: 9,
  q: "",
  category: "",
  department: "",
  status: "",
  date: "",
};

const itemGrid = document.getElementById("itemGrid");
const pagination = document.getElementById("pagination");
const searchInput = document.getElementById("searchInput");
const categoryFilter = document.getElementById("categoryFilter");
const departmentFilter = document.getElementById("departmentFilter");
const statusFilter = document.getElementById("statusFilter");
const dateFilter = document.getElementById("dateFilter");
const clearFiltersBtn = document.getElementById("clearFiltersBtn");

const loadMeta = async () => {
  try {
    const meta = await getMeta();
    populateSelect(categoryFilter, meta.categories, "All Categories");
    populateSelect(departmentFilter, meta.departments, "All Departments");
  } catch (error) {
    createToast(error.message, "error");
  }
};

const loadItems = async () => {
  try {
    renderSkeletonCards(itemGrid, 6);
    const result = await getItems({
      page: state.page,
      limit: state.limit,
      q: state.q,
      category: state.category,
      department: state.department,
      status: state.status,
      date: state.date,
      approvalStatus: "approved",
    });
    renderItemGrid(itemGrid, result.data, false);
    renderPagination(pagination, result.pagination.page, result.pagination.totalPages, (nextPage) => {
      state.page = nextPage;
      loadItems();
    });
  } catch (error) {
    itemGrid.innerHTML = `<div class="card empty-state">Unable to load items.</div>`;
    createToast(error.message, "error");
  }
};

const applyFilters = () => {
  state.page = 1;
  state.q = searchInput.value.trim();
  state.category = categoryFilter.value;
  state.department = departmentFilter.value;
  state.status = statusFilter.value;
  state.date = dateFilter.value;
  loadItems();
};

const bindEvents = () => {
  const debounced = debounce(applyFilters, 300);
  searchInput.addEventListener("input", debounced);
  categoryFilter.addEventListener("change", applyFilters);
  departmentFilter.addEventListener("change", applyFilters);
  statusFilter.addEventListener("change", applyFilters);
  dateFilter.addEventListener("change", applyFilters);
  clearFiltersBtn.addEventListener("click", () => {
    searchInput.value = "";
    categoryFilter.value = "";
    departmentFilter.value = "";
    statusFilter.value = "";
    dateFilter.value = "";
    applyFilters();
  });
};

const init = async () => {
  toggleMobileNav();
  highlightActiveNav();
  bindEvents();
  await loadMeta();
  await loadItems();
};

init();

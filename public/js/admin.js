import { deleteItem, getItems, updateItem } from "./api.js";
import {
  approvalBadgeClass,
  createToast,
  debounce,
  formatDate,
  highlightActiveNav,
  statusBadgeClass,
  toggleMobileNav,
} from "./utils.js";
import { renderPagination } from "./ui.js";

const adminGrid = document.getElementById("adminGrid");
const paginationRoot = document.getElementById("adminPagination");
const approvalFilter = document.getElementById("approvalFilter");
const statusFilter = document.getElementById("adminStatusFilter");
const searchInput = document.getElementById("adminSearch");

const state = {
  page: 1,
  limit: 8,
  q: "",
  status: "",
  approvalStatus: "",
};

const escapeHtml = (value = "") =>
  String(value)
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");

const escapeAttr = (value = "") => escapeHtml(value);

const cardTemplate = (item) => `
  <article class="card admin-card fade-in">
    <h3 class="item-title">${escapeHtml(item.title)}</h3>
    <div class="meta">
      <span>${escapeHtml(item.category)} | ${escapeHtml(item.department)}</span>
      <span>${formatDate(item.createdAt)}</span>
      <span>${escapeHtml(item.location || "N/A")}</span>
    </div>
    <div class="badges">
      <span class="${statusBadgeClass(item.status)}">${escapeHtml(item.status)}</span>
      <span class="${approvalBadgeClass(item.approvalStatus)}">${escapeHtml(item.approvalStatus)}</span>
    </div>
    <div class="admin-actions">
      <button class="btn btn-small btn-success" data-action="approve" data-id="${item._id}">Approve</button>
      <button class="btn btn-small btn-warning" data-action="reject" data-id="${item._id}">Reject</button>
      <button class="btn btn-small" data-action="edit" data-id="${item._id}" data-title="${escapeAttr(item.title)}" data-location="${escapeAttr(item.location || "")}" data-contact="${escapeAttr(item.contactInfo)}">Edit</button>
      <button class="btn btn-small" data-action="claim" data-id="${item._id}">Mark Claimed</button>
      <button class="btn btn-small btn-danger" data-action="delete" data-id="${item._id}">Delete</button>
    </div>
  </article>
`;

const renderAdminList = (items) => {
  if (!items.length) {
    adminGrid.innerHTML = '<div class="card empty-state">No records found.</div>';
    return;
  }
  adminGrid.innerHTML = items.map((item) => cardTemplate(item)).join("");
};

const loadItems = async () => {
  try {
    adminGrid.innerHTML = Array.from({ length: 6 }, () => '<div class="skeleton skeleton-card"></div>').join("");
    const result = await getItems({
      page: state.page,
      limit: state.limit,
      q: state.q,
      status: state.status,
      approvalStatus: state.approvalStatus,
    });
    renderAdminList(result.data);
    renderPagination(paginationRoot, result.pagination.page, result.pagination.totalPages, (page) => {
      state.page = page;
      loadItems();
    });
  } catch (error) {
    adminGrid.innerHTML = '<div class="card empty-state">Unable to load admin data.</div>';
    createToast(error.message, "error");
  }
};

const handleAction = async (action, id) => {
  try {
    if (action === "delete") {
      await deleteItem(id);
      createToast("Entry deleted", "success");
    }
    if (action === "approve") {
      await updateItem(id, { approvalStatus: "approved" });
      createToast("Entry approved", "success");
    }
    if (action === "reject") {
      await updateItem(id, { approvalStatus: "rejected" });
      createToast("Entry rejected", "success");
    }
    if (action === "claim") {
      await updateItem(id, { status: "claimed", approvalStatus: "approved" });
      createToast("Entry marked as claimed", "success");
    }
    await loadItems();
  } catch (error) {
    createToast(error.message, "error");
  }
};

const handleEdit = async (button) => {
  const id = button.dataset.id;
  const currentTitle = button.dataset.title || "";
  const currentLocation = button.dataset.location || "";
  const currentContact = button.dataset.contact || "";

  const title = window.prompt("Edit item title", currentTitle);
  if (!title) return;
  const location = window.prompt("Edit location", currentLocation);
  if (location === null) return;
  const contactInfo = window.prompt("Edit contact info", currentContact);
  if (!contactInfo) return;

  try {
    await updateItem(id, {
      title: title.trim(),
      location: location.trim(),
      contactInfo: contactInfo.trim(),
    });
    createToast("Entry updated", "success");
    await loadItems();
  } catch (error) {
    createToast(error.message, "error");
  }
};

const bindEvents = () => {
  adminGrid.addEventListener("click", (event) => {
    const target = event.target.closest("button[data-action]");
    if (!target) return;
    if (target.dataset.action === "edit") {
      handleEdit(target);
      return;
    }
    handleAction(target.dataset.action, target.dataset.id);
  });

  approvalFilter.addEventListener("change", () => {
    state.approvalStatus = approvalFilter.value;
    state.page = 1;
    loadItems();
  });

  statusFilter.addEventListener("change", () => {
    state.status = statusFilter.value;
    state.page = 1;
    loadItems();
  });

  searchInput.addEventListener(
    "input",
    debounce(() => {
      state.q = searchInput.value.trim();
      state.page = 1;
      loadItems();
    }, 300)
  );
};

const init = async () => {
  // Check authentication and admin role
  if (!window.authManager) {
    createToast("Authentication system not loaded", "error");
    return;
  }

  await window.authManager.checkAuthStatus();

  if (!window.authManager.getUser()) {
    createToast("Please login to access admin panel", "error");
    setTimeout(() => {
      window.location.href = "/login.html";
    }, 2000);
    return;
  }

  if (!window.authManager.isAdmin()) {
    createToast("Admin access required", "error");
    setTimeout(() => {
      window.location.href = "/";
    }, 2000);
    return;
  }

  toggleMobileNav();
  highlightActiveNav();
  bindEvents();
  await loadItems();
};

init();

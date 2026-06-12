import { approvalBadgeClass, formatDate, statusBadgeClass } from "./utils.js";

const sanitizeText = (value = "") => {
  const div = document.createElement("div");
  div.textContent = value;
  return div.innerHTML;
};

export const itemCardTemplate = (item, showApproval = true) => `
  <article class="card item-card fade-in">
    <a href="/item-details.html?id=${item._id}" aria-label="Open ${sanitizeText(item.title)} details">
      <img src="${item.imageUrl}" alt="${sanitizeText(item.title)} image" loading="lazy" />
      <div class="item-body">
        <h3 class="item-title">${sanitizeText(item.title)}</h3>
        <div class="meta">
          <span>Category: ${sanitizeText(item.category)}</span>
          <span>Department: ${sanitizeText(item.department)}</span>
          <span>Date: ${formatDate(item.createdAt)}</span>
        </div>
        <div class="badges">
          <span class="${statusBadgeClass(item.status)}">${sanitizeText(item.status)}</span>
          ${
            showApproval
              ? `<span class="${approvalBadgeClass(item.approvalStatus)}">${sanitizeText(item.approvalStatus)}</span>`
              : ""
          }
        </div>
      </div>
    </a>
  </article>
`;

export const renderItemGrid = (root, items, showApproval = false) => {
  if (!root) return;
  if (!items.length) {
    root.innerHTML = `<div class="card empty-state">No matching items found.</div>`;
    return;
  }

  root.innerHTML = items.map((item) => itemCardTemplate(item, showApproval)).join("");
};

export const renderSkeletonCards = (root, count = 6) => {
  if (!root) return;
  root.innerHTML = Array.from(
    { length: count },
    () => '<div class="skeleton skeleton-card"></div>'
  ).join("");
};

export const renderPagination = (root, page, totalPages, onChange) => {
  if (!root) return;
  if (totalPages <= 1) {
    root.innerHTML = "";
    return;
  }

  const start = Math.max(1, page - 2);
  const end = Math.min(totalPages, page + 2);
  const buttons = [];

  if (page > 1) {
    buttons.push(`<button data-page="${page - 1}">Prev</button>`);
  }
  for (let i = start; i <= end; i += 1) {
    buttons.push(
      `<button data-page="${i}" class="${i === page ? "active" : ""}">${i}</button>`
    );
  }
  if (page < totalPages) {
    buttons.push(`<button data-page="${page + 1}">Next</button>`);
  }
  root.innerHTML = buttons.join("");

  root.querySelectorAll("button[data-page]").forEach((btn) => {
    btn.addEventListener("click", () => onChange(Number(btn.dataset.page)));
  });
};

export const populateSelect = (select, values, firstOption) => {
  if (!select) return;
  const base = firstOption ? `<option value="">${firstOption}</option>` : "";
  select.innerHTML =
    base +
    values
      .map((value) => `<option value="${sanitizeText(value)}">${sanitizeText(value)}</option>`)
      .join("");
};

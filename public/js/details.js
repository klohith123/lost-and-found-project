import { getItemById, getItems, updateItem } from "./api.js";
import {
  createToast,
  formatDate,
  highlightActiveNav,
  statusBadgeClass,
  toggleMobileNav,
} from "./utils.js";
import { renderItemGrid } from "./ui.js";

const detailsRoot = document.getElementById("detailsRoot");
const similarGrid = document.getElementById("similarGrid");
const params = new URLSearchParams(window.location.search);
const id = params.get("id");

const escapeHtml = (value = "") =>
  String(value)
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");

const renderDetails = (item) => {
  detailsRoot.innerHTML = `
    <div class="details-image fade-in">
      <img src="${escapeHtml(item.imageUrl)}" alt="${escapeHtml(item.title)}" loading="lazy" />
    </div>
    <article class="card details-card fade-in">
      <h2>${escapeHtml(item.title)}</h2>
      <p>${escapeHtml(item.description)}</p>
      <p><strong>Category:</strong> ${escapeHtml(item.category)}</p>
      <p><strong>Department:</strong> ${escapeHtml(item.department)}</p>
      <p><strong>Location:</strong> ${escapeHtml(item.location || "N/A")}</p>
      <p><strong>Date Reported:</strong> ${formatDate(item.createdAt)}</p>
      <p><strong>Contact:</strong> ${escapeHtml(item.contactInfo)}</p>
      <p><strong>Status:</strong> <span class="${statusBadgeClass(item.status)}">${escapeHtml(item.status)}</span></p>
      <div class="hero-actions">
        ${
          item.status !== "claimed"
            ? '<button class="btn btn-success" id="claimBtn">Claim This Item</button>'
            : '<button class="btn btn-warning" disabled>Already Claimed</button>'
        }
        <a class="btn btn-outline" href="/">Back to Home</a>
      </div>
    </article>
  `;

  const claimBtn = document.getElementById("claimBtn");
  if (claimBtn) {
    claimBtn.addEventListener("click", async () => {
      try {
        claimBtn.disabled = true;
        claimBtn.textContent = "Updating...";
        await updateItem(item._id, { status: "claimed" });
        createToast("Item marked as claimed", "success");
        const updated = await getItemById(item._id);
        renderDetails(updated);
      } catch (error) {
        createToast(error.message, "error");
      }
    });
  }
};

const loadSimilarItems = async (item) => {
  try {
    const result = await getItems({
      category: item.category,
      approvalStatus: "approved",
      limit: 4,
    });
    const similar = result.data.filter((entry) => entry._id !== item._id);
    renderItemGrid(similarGrid, similar.slice(0, 3), false);
  } catch (error) {
    similarGrid.innerHTML = `<div class="card empty-state">Unable to fetch similar items.</div>`;
  }
};

const init = async () => {
  toggleMobileNav();
  highlightActiveNav();

  if (!id) {
    detailsRoot.innerHTML = '<div class="card empty-state">Invalid item ID.</div>';
    return;
  }

  try {
    const item = await getItemById(id);
    renderDetails(item);
    await loadSimilarItems(item);
  } catch (error) {
    detailsRoot.innerHTML = '<div class="card empty-state">Item not found.</div>';
    createToast(error.message, "error");
  }
};

init();

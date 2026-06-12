export const debounce = (fn, delay = 350) => {
  let timeout;
  return (...args) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => fn(...args), delay);
  };
};

export const formatDate = (value) => {
  if (!value) return "N/A";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "N/A" : date.toLocaleDateString();
};

export const statusBadgeClass = (status) => {
  if (status === "lost") return "badge badge-lost";
  if (status === "found") return "badge badge-found";
  return "badge badge-claimed";
};

export const approvalBadgeClass = (status) => {
  if (status === "approved") return "badge badge-approved";
  if (status === "rejected") return "badge badge-rejected";
  return "badge badge-pending";
};

export const toggleMobileNav = () => {
  const toggle = document.getElementById("navToggle");
  const links = document.getElementById("navLinks");
  if (!toggle || !links) return;
  toggle.addEventListener("click", () => links.classList.toggle("open"));
};

export const highlightActiveNav = () => {
  const page = document.body.dataset.page;
  if (!page) return;
  const active = document.querySelector(`[data-nav="${page}"]`);
  if (active) active.classList.add("active");
};

export const createToast = (message, type = "info") => {
  const wrap = document.getElementById("toastWrap");
  if (!wrap) return;
  const toast = document.createElement("div");
  toast.className = `toast ${type}`;
  toast.textContent = message;
  wrap.appendChild(toast);
  setTimeout(() => toast.remove(), 2600);
};

export const fileToDataURL = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

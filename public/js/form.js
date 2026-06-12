import { createFoundItem, createLostItem, getMeta } from "./api.js";
import {
  createToast,
  fileToDataURL,
  highlightActiveNav,
  toggleMobileNav,
} from "./utils.js";
import { populateSelect } from "./ui.js";

const form = document.getElementById("itemForm");
const categorySelect = document.getElementById("category");
const departmentSelect = document.getElementById("department");
const imageFileInput = document.getElementById("imageFile");
const previewContainer = document.getElementById("imagePreview");
const previewImg = document.getElementById("previewImg");
const submitBtn = document.getElementById("submitBtn");

const mode = form?.dataset.mode || "lost";

const loadMeta = async () => {
  try {
    const meta = await getMeta();
    populateSelect(categorySelect, meta.categories);
    populateSelect(departmentSelect, meta.departments);
  } catch (error) {
    createToast(error.message, "error");
  }
};

const validate = () => {
  const requiredFields = ["title", "description", "category", "location", "department", "contactInfo"];
  if (mode === "lost") requiredFields.push("eventDate");

  for (const name of requiredFields) {
    const input = form.elements[name];
    const value = input?.value?.trim();
    if (!value) {
      createToast(`Please fill ${name}`, "error");
      input?.focus();
      return false;
    }
  }
  return true;
};

const handlePreview = async () => {
  const file = imageFileInput.files?.[0];
  if (!file) {
    previewContainer.style.display = "none";
    previewImg.src = "";
    return;
  }
  if (file.size > 3 * 1024 * 1024) {
    createToast("Image should be smaller than 3MB", "error");
    imageFileInput.value = "";
    return;
  }
  const dataUrl = await fileToDataURL(file);
  previewImg.src = dataUrl;
  previewContainer.style.display = "block";
};

const submitForm = async (event) => {
  event.preventDefault();
  if (!validate()) return;

  submitBtn.disabled = true;
  submitBtn.textContent = "Submitting...";

  try {
    const file = imageFileInput.files?.[0];
    const imageUrl = file ? await fileToDataURL(file) : undefined;
    const payload = {
      title: form.elements.title.value.trim(),
      description: form.elements.description.value.trim(),
      category: form.elements.category.value,
      location: form.elements.location.value.trim(),
      department: form.elements.department.value,
      contactInfo: form.elements.contactInfo.value.trim(),
      eventDate: form.elements.eventDate.value || undefined,
      imageUrl,
    };

    if (mode === "found") {
      await createFoundItem(payload);
    } else {
      await createLostItem(payload);
    }

    createToast("Submission received and pending admin approval", "success");
    form.reset();
    previewContainer.style.display = "none";
    setTimeout(() => {
      window.location.href = "/";
    }, 1300);
  } catch (error) {
    createToast(error.message, "error");
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = mode === "found" ? "Submit Found Report" : "Submit Lost Report";
  }
};

const init = async () => {
  toggleMobileNav();
  highlightActiveNav();
  imageFileInput.addEventListener("change", handlePreview);
  form.addEventListener("submit", submitForm);
  await loadMeta();
};

init();

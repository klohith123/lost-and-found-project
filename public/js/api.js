const API_BASE = "/api/items";

const request = async (url, options = {}) => {
  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {}),
  };

  // Add authorization header if token exists
  if (window.authManager && window.authManager.getToken()) {
    headers.Authorization = `Bearer ${window.authManager.getToken()}`;
  }

  const response = await fetch(url, {
    headers,
    ...options,
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.message || "Request failed");
  }
  return data;
};

const toQueryString = (params) => {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      query.append(key, value);
    }
  });
  return query.toString();
};

export const getMeta = () => request(`${API_BASE}/meta`);

export const getItems = (params = {}) => {
  const qs = toQueryString(params);
  const url = qs ? `${API_BASE}?${qs}` : API_BASE;
  return request(url);
};

export const getItemById = (id) => request(`${API_BASE}/${id}`);

export const createLostItem = (payload) =>
  request(`${API_BASE}/lost`, {
    method: "POST",
    body: JSON.stringify(payload),
  });

export const createFoundItem = (payload) =>
  request(`${API_BASE}/found`, {
    method: "POST",
    body: JSON.stringify(payload),
  });

export const updateItem = (id, payload) =>
  request(`${API_BASE}/${id}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });

export const deleteItem = (id) =>
  request(`${API_BASE}/${id}`, {
    method: "DELETE",
  });

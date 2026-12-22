const API_URL =
  (typeof import.meta !== "undefined" && import.meta.env && import.meta.env.VITE_API_URL) ||
  "http://localhost:5002/api";

async function request(path, options = {}, token = null) {
  const headers = {
    ...(options.body ? { "Content-Type": "application/json" } : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  let response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      ...options,
      headers,
    });
  } catch {
    return {
      success: false,
      networkError: true,
      message: "Unable to reach the server. Please make sure the backend API is running on port 5002.",
    };
  }

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = { success: response.ok, message: response.statusText || "Unexpected server response." };
  }

  if (response.status === 401 && token) {
    return {
      ...data,
      success: false,
      unauthorized: true,
      status: 401,
    };
  }

  if (!response.ok && data.success === undefined) {
    return { ...data, success: false, status: response.status };
  }

  return { ...data, status: response.status };
}

// AUTH
export function registerUser(data) {
  return request("/auth/register", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export function loginUser(data) {
  return request("/auth/login", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export function getCurrentUser(token) {
  return request("/auth/me", { method: "GET" }, token);
}

export function changePassword(token, data) {
  return request(
    "/auth/change-password",
    { method: "PUT", body: JSON.stringify(data) },
    token
  );
}

// PROFILE & SETTINGS
export function getProfile(token) {
  return request("/profile", { method: "GET" }, token);
}

export function updateProfile(token, data) {
  return request(
    "/profile",
    { method: "PUT", body: JSON.stringify(data) },
    token
  );
}

// NUTRITION & MEAL PLANS
export function getNutritionPlan(token) {
  return request("/diet/generate", { method: "POST" }, token);
}

export function getDietPlan(token) {
  return request("/meals/generate", { method: "GET" }, token);
}

export function getWeeklyMealPlan(token) {
  return request("/weekly-meals/generate", { method: "GET" }, token);
}

// TRACKER & ANALYTICS (MongoDB persisted)
export function getTodayTracker(token, date) {
  const query = date ? `?date=${encodeURIComponent(date)}` : "";
  return request(`/tracker/today${query}`, { method: "GET" }, token);
}

export function logWater(token, payload) {
  return request(
    "/tracker/water",
    { method: "POST", body: JSON.stringify(payload) },
    token
  );
}

export function toggleMealLog(token, payload) {
  return request(
    "/tracker/meals/toggle",
    { method: "POST", body: JSON.stringify(payload) },
    token
  );
}

export function logWeight(token, payload) {
  return request(
    "/tracker/weight",
    { method: "POST", body: JSON.stringify(payload) },
    token
  );
}

export function getTrackerHistory(token, days = 7) {
  return request(`/tracker/history?days=${days}`, { method: "GET" }, token);
}

// GROCERY LIST (MongoDB persisted)
export function getGroceryList(token) {
  return request("/grocery/generate", { method: "GET" }, token);
}

export function toggleGroceryItem(token, name) {
  return request(
    "/grocery/toggle",
    { method: "POST", body: JSON.stringify({ name }) },
    token
  );
}

export function addCustomGroceryItem(token, payload) {
  return request(
    "/grocery/custom",
    { method: "POST", body: JSON.stringify(payload) },
    token
  );
}

export function deleteCustomGroceryItem(token, itemId) {
  return request(`/grocery/custom/${encodeURIComponent(itemId)}`, { method: "DELETE" }, token);
}

export function resetGroceryChecked(token) {
  return request("/grocery/reset", { method: "POST" }, token);
}

export { API_URL };

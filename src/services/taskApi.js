const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000";
const TASKS_ENDPOINT = `${API_BASE_URL}/api/tasks`;

async function handleResponse(response) {
  let data;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    const message =
      data?.message || `Request failed with status ${response.status}`;
    throw new Error(message);
  }

  return data;
}

export async function fetchTasks() {
  const response = await fetch(TASKS_ENDPOINT);
  return handleResponse(response);
}

export async function fetchTaskById(id) {
  const response = await fetch(`${TASKS_ENDPOINT}/${id}`);
  return handleResponse(response);
}

export async function createTask(payload) {
  const response = await fetch(TASKS_ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return handleResponse(response);
}

export async function updateTask(id, payload) {
  const response = await fetch(`${TASKS_ENDPOINT}/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return handleResponse(response);
}

export async function deleteTask(id) {
  const response = await fetch(`${TASKS_ENDPOINT}/${id}`, {
    method: "DELETE",
  });
  return handleResponse(response);
}

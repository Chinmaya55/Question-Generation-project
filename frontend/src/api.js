const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';

async function requestWithRetry(url, options = {}, retries = 2, delay = 600) {
  try {
    const response = await fetch(url, options);
    const body = await response.json().catch(() => ({}));
    if (!response.ok) {
      const error = new Error(body.error || response.statusText || 'Request failed');
      error.status = response.status;
      throw error;
    }
    return body;
  } catch (error) {
    if (retries > 0) {
      await new Promise((resolve) => setTimeout(resolve, delay));
      return requestWithRetry(url, options, retries - 1, delay * 1.5);
    }
    throw error;
  }
}

export async function uploadSyllabus(formData) {
  return requestWithRetry(`${API_BASE_URL}/api/upload/syllabus`, {
    method: 'POST',
    body: formData,
  });
}

export async function fetchHistory(userId) {
  return requestWithRetry(`${API_BASE_URL}/api/upload/history?userId=${encodeURIComponent(userId)}`);
}

export async function fetchAnalytics(userId) {
  return requestWithRetry(`${API_BASE_URL}/api/upload/analytics?userId=${encodeURIComponent(userId)}`);
}

export async function updateExam(id, payload, userId) {
  return requestWithRetry(`${API_BASE_URL}/api/upload/exam/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ ...payload, userId }),
  });
}

const API_URL = "http://localhost:8000";

export const api = (path, options = {}) =>
  fetch(API_URL + path, {
    headers: { "Content-Type": "application/json" },
    ...options,
  }).then(res => res.json());

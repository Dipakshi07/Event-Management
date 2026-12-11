
const API_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5000"
).replace(/\/$/, "");

export const getDashboardStats = async () => {
  const response = await fetch(`${API_URL}/api/dashboard/stats`, {
    method: "GET",
    credentials: "include",
    headers: {
      "Content-Type": "application/json"
    }
  });

  let data;

  try {
    data = await response.json();
  } catch {
    throw new Error("Invalid response received from server.");
  }

  if (!response.ok || !data.success) {
    throw new Error(
      data.message || "Unable to load dashboard data."
    );
  }

  return data;
};

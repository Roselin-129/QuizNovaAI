const BASE_URL = "http://localhost:5200/api";

// Get token helper
function getAuthHeader() {
  const token = localStorage.getItem("token");

  return {
    Authorization: token ? `Bearer ${token}` : "",
    "Content-Type": "application/json",
  };
}

// GET quizzes
export async function getQuizzes() {
  const res = await fetch(`${BASE_URL}/quiz`, {
    headers: getAuthHeader(),
  });

  if (!res.ok) throw new Error("Failed to fetch quizzes");

  return res.json();
}
const API_BASE_URL = "http://localhost:5200/api";

const authService = {
  async login(emailOrObject, password) {
    let email = emailOrObject;
    let pwd = password;

    if (typeof emailOrObject === "object" && emailOrObject !== null) {
      email = emailOrObject.email;
      pwd = emailOrObject.password;
    }

    const response = await fetch(`${API_BASE_URL}/Auth/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email,
        password: pwd,
      }),
    });

    if (!response.ok) {
      throw new Error("Login failed");
    }

    return await response.json();
  },

  async register(userData) {
    const response = await fetch(`${API_BASE_URL}/Auth/register`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(userData),
    });

    if (!response.ok) {
      throw new Error("Registration failed");
    }

    return await response.json();
  },
};

export default authService;
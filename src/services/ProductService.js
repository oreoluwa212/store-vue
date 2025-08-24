export default class AuthService {
  constructor() {
    this.baseUrl = "https://jsonplaceholder.typicode.com"; // Mock API
  }

  async login(credentials) {
    try {
      // Mock login - replace with real API
      const response = await fetch(`${this.baseUrl}/users/1`);
      if (!response.ok) {
        throw new Error("Login failed");
      }

      const user = await response.json();

      // Mock successful login
      return {
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          username: user.username,
        },
        token: "mock_jwt_token_" + Date.now(),
      };
    } catch (error) {
      throw new Error("Invalid credentials");
    }
  }

  async register(userData) {
    try {
      // Mock registration - replace with real API
      const response = await fetch(`${this.baseUrl}/users`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(userData),
      });

      if (!response.ok) {
        throw new Error("Registration failed");
      }

      const user = await response.json();

      return {
        user: {
          id: user.id || Date.now(),
          name: `${userData.firstName} ${userData.lastName}`,
          email: userData.email,
          username: userData.email,
        },
        token: "mock_jwt_token_" + Date.now(),
      };
    } catch (error) {
      throw new Error("Registration failed. Please try again.");
    }
  }

  async logout() {
    // Implement logout logic if needed (API call to invalidate token)
    return Promise.resolve();
  }
}
const API_URL = "http://localhost:3000";

export async function login(credentials) {
    throw new Error("Not implemented");
}

export async function register(userData) {
    const response = await fetch(`${API_URL}/auth/register`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify(userData),
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || "Registration failed");
    }

    return data;
}

export async function logout() {
    throw new Error("Not implemented");
}

export async function getCurrentUser() {
    return null;
}

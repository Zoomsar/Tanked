export function validateLogin(data) {
    if (!data.identifier || !data.password) {
        return "Please fill all fields.";
    }

    return null;
}

export function validateRegister(data) {
    if (!data.username || !data.email || !data.password) {
        return "Please fill all fields.";
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
        return "Please enter a valid email address.";
    }

    if (data.username.length < 4 || data.username.length > 20) {
        return "Username must be between 4 and 20 characters long.";
    }

    const passwordError = validatePassword(data.password);

    if (passwordError) {
        return passwordError;
    }

    return null;
}

export function validatePassword(password) {
    if (password.length < 9) {
        return "Password must be at least 9 characters long.";
    }

    if (!/[A-Z]/.test(password)) {
        return "Password must contain an uppercase letter.";
    }

    if (!/[0-9]/.test(password)) {
        return "Password must contain a digit.";
    }

    return null;
}

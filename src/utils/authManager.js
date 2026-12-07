import { readData } from "./fileManager.js";

let currentUser = null;

// Login user
export function login(username, password) {

    if (
        typeof username !== "string" ||
        typeof password !== "string" ||
        username.trim() === "" ||
        password === ""
    ) {
        return {
            success: false,
            message: "Username and password are required."
        };
    }

    const users = readData("users.json");

    const user = users.find(account =>
        account.username === username.trim() &&
        account.password === password
    );

    if (!user) {
        return {
            success: false,
            message: "Invalid username or password."
        };
    }

    if (!["manager", "cashier"].includes(user.role)) {
        return {
            success: false,
            message: "Invalid user role."
        };
    }

    currentUser = {
        id: user.id,
        username: user.username,
        role: user.role
    };

    return {
        success: true,
        message: "Login successful.",
        user: { ...currentUser }
    };
}

// Logout user
export function logout() {

    if (!currentUser) {
        return {
            success: false,
            message: "No user is logged in."
        };
    }

    currentUser = null;

    return {
        success: true,
        message: "Logout successful."
    };
}

// Get current logged-in user
export function getCurrentUser() {
    return currentUser ? { ...currentUser } : null;
}

// Check if a user is logged in
export function isLoggedIn() {
    return currentUser !== null;
}

// Check user role
export function hasRole(role) {

    if (!currentUser) {
        return false;
    }

    return currentUser.role === role;
}

// Check if user is a manager
export function isManager() {
    return hasRole("manager");
}

// Check if user is a cashier
export function isCashier() {
    return hasRole("cashier");
}

// Check if user has access to a specific role
export function hasAccess(allowedRoles) {

    if (!currentUser) {
        return false;
    }

    if (!Array.isArray(allowedRoles)) {
        return false;
    }

    return allowedRoles.includes(currentUser.role);
}
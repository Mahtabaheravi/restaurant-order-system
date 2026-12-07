import { createInterface } from "readline/promises";
import { stdin, stdout } from "process";

import {login, logout, getCurrentUser, isLoggedIn, hasAccess
} from "./utils/authManager.js";

const rl = createInterface({input: stdin, output: stdout});

// Get user input
async function ask(question) {
    return await rl.question(question);
}

// Login menu
async function loginMenu() {
    console.log("\n===== RESTAURANT LOGIN =====");
    const username = await ask("Username: ");
    const password = await ask("Password: ");
    try {
        const result = login(username, password);
        console.log("\n" + result.message);
        if (result.success) {
            console.log("Welcome, " + result.user.username);
            console.log("Role: " + result.user.role);
        }
        return result.success;
    } catch (error) {
        console.log("Login Error:", error.message);
        return false;
    }
}

// Display main menu
function showMainMenu() {
    console.log("\n===== RESTAURANT MANAGEMENT SYSTEM =====");
    console.log("1. Menu Management");
    console.log("2. Table Management");
    console.log("3. Order Management");
    console.log("4. Kitchen Management");
    console.log("5. Billing & Payments");
    console.log("6. Reports & Analytics");
    console.log("7. Logout");
    console.log("8. Exit");
}

// Open selected module
async function openModule(modulePath) {
    try {
        const selectedModule = await import(modulePath);
        if (typeof selectedModule.run !== "function") {
            console.log("This module does not have a run() function");
            return;
        }
        await selectedModule.run();
    } catch (error) {
        console.log("Module Error:", error.message);
    }
}

// Check module access
function checkAccess(allowedRoles) {
    if (!hasAccess(allowedRoles)) {
        console.log("Access denied. You do not have permission");
        return false;
    }
    return true;
}

// Main application
async function startApp() {
    console.log("\nWelcome to Restaurant Order System!");
    while (true) {
        if (!isLoggedIn()) {
            const loggedIn = await loginMenu();
            if (!loggedIn) {
                console.log("Login failed. Please try again\n");
                continue;
            }
        }
        const user = getCurrentUser();
        console.log("\nLogged in as:", user.username);
        console.log("Role:", user.role);
        showMainMenu();
        const choice = await ask("\nEnter your choice: ");
        switch (choice) {
            case "1":
                if (checkAccess(["manager"])) {
                    await openModule("./modules/menu/menu.js");
                }
                break;
            case "2":
                if (checkAccess(["manager", "cashier"])) {
                    await openModule("./modules/tables/tables.js");
                }
                break;
            case "3":
                if (checkAccess(["manager", "cashier"])) {
                    await openModule("./modules/orders/orders.js");
                }
                break;
            case "4":
                if (checkAccess(["manager"])) {
                    await openModule("./modules/kitchen/kitchen.js");
                }
                break;
            case "5":
                if (checkAccess(["manager", "cashier"])) {
                    await openModule("./modules/billing/billing.js");
                }
                break;
            case "6":
                if (checkAccess(["manager"])) {
                    await openModule("./modules/reports/reports.js");
                }
                break;
            case "7": {
                const result = logout();
                console.log("\n" + result.message);
                break;
            }
            case "8":
                console.log("\nThank you for using our system!");
                if (isLoggedIn()) {
                    logout();
                }
                rl.close();
                return;
            default:
                console.log("Invalid choice. Please try again");
        }
    }
}

// Start application
startApp().catch(error => {
    console.error("Application Error:", error.message);
    rl.close();
});
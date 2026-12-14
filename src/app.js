import { createInterface } from "readline/promises";
import { stdin, stdout } from "process";
import {login, logout, getCurrentUser, isLoggedIn, hasAccess
} from "./utils/authManager.js";

const rl = createInterface({input: stdin, output: stdout});

// Ask user for input
async function ask(question) {
    return await rl.question(question);
}

// Login menu
async function loginMenu() {
    console.log("\n========== LOGIN ==========");
    try {
        const username = (await ask("Username: ")).trim();
        const password = await ask("Password: ");
        if (!username || !password) {
            console.log("Username and password are required.");
            return false;
        }
        const result = await login(username, password);
        if (result.success) {
            console.log(`\nWelcome, ${result.user.username}!`);
            return true;
        }
        console.log(`\nLogin failed: ${result.message}`);
        return false;
    } catch (error) {
        console.log("Login error:", error.message);
        return false;
    }
}

// Display main menu
function showMainMenu() {
    console.log("\n========== RESTAURANT MANAGEMENT SYSTEM ==========");
    console.log("1. Menu Management");
    console.log("2. Table Management");
    console.log("3. Order Management");
    console.log("4. Kitchen Management");
    console.log("5. Billing & Payments");
    console.log("6. Reports & Analytics");
    console.log("7. Logout");
    console.log("8. Exit");
    console.log("==================================================");
}

// Check user permissions
function checkAccess(allowedRoles) {
    if (!hasAccess(allowedRoles)) {
        console.log("\nAccess denied. You do not have permission to open this module.");
        return false;
    }
    return true;
}

// Load and run a module
async function openModule(modulePath) {
    try {
        const selectedModule = await import(modulePath);
        if (typeof selectedModule.run !== "function") {
            console.log("Error: This module does not export a run() function.");
            return;
        }
        // Pass the existing readline interface to the module
        await selectedModule.run(rl);
    } catch (error) {
        console.log("\nCould not open module:", error.message);
    }
}
// Main application
async function startApp() {
    console.log("\n========================================");
    console.log("   RESTAURANT MANAGEMENT SYSTEM");
    console.log("========================================");
    while (true) {
        // Require login
        if (!isLoggedIn()) {
            const loggedIn = await loginMenu();
            if (!loggedIn) {
                console.log("\nPlease try again.");
                continue;
            }
        }
        // Get logged-in user
        const currentUser = getCurrentUser();
        if (!currentUser) {
            console.log("Unable to retrieve user information.");
            logout();
            continue;
        }
        console.log(`\nLogged in as: ${currentUser.username}`);
        console.log(`Role: ${currentUser.role}`);
        showMainMenu();
        const choice = (await ask("\nSelect an option: ")).trim();
        switch (choice) {
            case "1":
                if (checkAccess(["manager", "admin", "staff"])) {
                    await openModule("./modules/menu/menuInterface.js");
                }
                break;

            case "2":
                if (checkAccess(["manager", "admin", "staff"])) {
                    await openModule("./modules/tables/tableService.js");
                }
                break;

            case "3":
               if (checkAccess(["manager", "admin", "cashier", "staff"])) {
                    await openModule("./modules/orders/orderInterface.js");
                }
                break;

            case "4":
                if (checkAccess(["manager", "admin", "kitchen"])) {
                    await openModule("./modules/kitchen/kitchenInterface.js");
                }
                break;

            case "5":
                if (checkAccess(["manager", "admin", "cashier"])) {
                    await openModule("./modules/billing/billService.js");
                }
                break;

            case "6":
                if (checkAccess(["manager", "admin"])) {
                    await openModule("./modules/reports/reportInterface.js");
                }
                break;

            case "7":
                logout();
                console.log("\nYou have been logged out successfully.");
                break;

            case "8":
                console.log("\nThank you for using the Restaurant Management System!");
                rl.close();
                return;

            default:
                console.log("\nInvalid option. Please select a number from 1 to 8.");
        }
    }
}
// Start application
startApp()
    .catch(error => {
        console.error("\nApplication error:", error);
    })
    .finally(() => {
        if (!rl.closed) {
            rl.close();
        }
    });

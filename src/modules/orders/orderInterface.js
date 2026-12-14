import {createOrder, addItemToOrder, updateItemQuantity,
    removeItemFromOrder, getOrderById, displayOrderReceipt,
    displayAllOrders, cancelOrder
} from "./orderService.js";
import { getAllMenuItems } from "../menu/menuService.js";
import { getAllTables } from "../tables/tableService.js";

//display menu item
async function showMenuItems() {
    const menu = await getAllMenuItems();
    console.log("\n========== AVAILABLE MENU ==========");
    const availableItems = menu.filter(item => item.isAvailable === true);
    if (availableItems.length === 0) {
        console.log("No available menu items.");
        return;
    }
    availableItems.forEach(item => {
        console.log(`${item.id} | ${item.name} | ${item.category} | ${item.price} AFN`);
    });
    console.log("====================================");
}

//display free table
function showFreeTables() {
    const tables = getAllTables();
    const freeTables = tables.filter(table => table.status === "free");
    console.log("\n========== FREE TABLES ==========");
    if (freeTables.length === 0) {
        console.log("No free tables available");
        return;
    }
    freeTables.forEach(table => {
        console.log(`${table.id} | Table ${table.number} | Capacity: ${table.capacity}`);
    });
    console.log("=================================");
}

//display order menu
function showOrderMenu() {
    console.log("\n========== ORDER MANAGEMENT ==========");
    console.log("1. Create a new order");
    console.log("2. Add item to an order");
    console.log("3. Update item quantity");
    console.log("4. Remove item from an order");
    console.log("5. View order receipt");
    console.log("6. Display all orders");
    console.log("7. Cancel an order");
    console.log("8. Back to main menu");
    console.log("======================================");
}
//main Order Management interface
export async function runOrderMenu(ask) {
    let running = true;
    while (running) {
        showOrderMenu();
        const choice = (await ask("Select an option: ")).trim();
        try {
            switch (choice) {
                // Create a new order
                case "1": {
                    showFreeTables();
                    const tableId = (await ask("Enter table ID: ")).trim().toUpperCase();
                    const order = createOrder(tableId);
                    console.log("\nOrder created successfully!");
                    console.log(`Order ID: ${order.id}`);
                    console.log(`Table: ${order.tableId}`);
                    console.log(`Status: ${order.status}`);
                    break;
                }
                //add an item to an order
                case "2": {
                    const orderId = (await ask("Enter order ID: ")).trim().toUpperCase();
                    const order = getOrderById(orderId);
                    if (!order) {
                        throw new Error("Order not found");
                    }
                    await showMenuItems();
                    const itemId = (await ask("Enter menu item ID: ")).trim().toUpperCase();
                    const quantity = Number( await ask("Enter quantity: "));
                    const notes = await ask("Special notes (press Enter to skip): ");
                    const updatedOrder = await addItemToOrder(orderId, itemId, quantity, notes);
                    console.log("\nItem added successfully!");
                    console.log(`Order total: ${updatedOrder.subtotal.toFixed(2)} AFN`);
                    break;
                }
                //update item quantity
                case "3": {
                    const orderId = (await ask("Enter order ID: ")).trim().toUpperCase();
                    const itemId = (await ask("Enter menu item ID: ")).trim().toUpperCase();
                    const quantity = Number(await ask("Enter new quantity: "));
                    const order = updateItemQuantity(orderId, itemId, quantity);
                    console.log("\nQuantity updated successfully!");
                    console.log(`New total: ${order.subtotal.toFixed(2)} AFN`);
                    break;
                }
                //remove an item
                case "4": {
                    const orderId = (await ask("Enter order ID: ")).trim().toUpperCase();
                    const itemId = (await ask("Enter menu item ID: ")).trim().toUpperCase();
                    const order = removeItemFromOrder(orderId, itemId);
                    console.log("\nItem removed successfully!");
                    console.log(`New total: ${order.subtotal.toFixed(2)} AFN`);
                    break;
                }
                //display receipt
                case "5": {
                    const orderId = (await ask("Enter order ID: ")).trim().toUpperCase();
                    displayOrderReceipt(orderId);
                    break;
                }
                //display all orders
                case "6": {
                    displayAllOrders();
                    break;
                }
                //cancel an order
                case "7": {
                    const orderId = (await ask("Enter order ID: ")).trim().toUpperCase();
                    const reason = await ask("Enter cancellation reason: ");
                    const order = cancelOrder(orderId, reason);
                    console.log("\nOrder cancelled successfully!");
                    console.log(`Order ID: ${order.id}`);
                    console.log(`Reason: ${order.cancellationReason}`);
                    break;
                }
                //return to main menu
                case "8": {
                    running = false;
                    console.log("\nReturning to main menu...");
                    break;
                }
                default:
                    console.log("\nInvalid choice. Please select 1-8");
            }
        } catch (error) {
            console.log(`\nError: ${error.message}`);
        }
    }
}

//entry point called by app.js
export async function run(rl) {
    const ask = question => rl.question(question);
    await runOrderMenu(ask);
}

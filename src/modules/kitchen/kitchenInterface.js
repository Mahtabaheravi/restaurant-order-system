import {getKitchenQueue, getPreparingOrders, getReadyOrders, startPreparing,
    markReady, markServed, getOrderWaitingTime, getPreparationTime, getLongWaitingOrders
} from "./kitchenService.js";

//display one group of orders
function displayOrders(orders, title) {
    console.log(`\n========== ${title} ==========`);
    if (orders.length === 0) {
        console.log("No orders found");
        return;
    }
    orders.forEach(order => {
        console.log(`\nOrder ID: ${order.id}`);
        console.log(`Table: ${order.tableId}`);
        console.log(`Status: ${order.status}`);
        console.log(`Items: ${order.items.length}`);
        console.log(`Total: ${order.subtotal.toFixed(2)} AFN`);
        order.items.forEach(item => {
            console.log(`  ${item.name} x ${item.quantity}`);
            if (item.notes) {
                console.log(`    Notes: ${item.notes}`);
            }
        });
    });
    console.log("================================");
}
//display kitchen queue
function showKitchenQueue() {
    const orders = getKitchenQueue();
    displayOrders(orders, "KITCHEN QUEUE - NEW ORDERS");
    if (orders.length > 0) {
        console.log("\nWaiting times:");
        orders.forEach(order => {
            const minutes = getOrderWaitingTime(order.id);
            const warning = minutes > 20 ? "  ** LONG WAITING ORDER **" : "";
            console.log(`${order.id}: ${minutes} minutes${warning}`);
        });
    }
}
//display long waiting orders
function showLongWaitingOrders() {
    const orders = getLongWaitingOrders(20);
    console.log("\n========== LONG WAITING ORDERS ==========");
    if (orders.length === 0) {
        console.log("No orders have waited more than 20 minutes");
        return;
    }
    orders.forEach(order => {
        console.log(`${order.id} | Table ${order.tableId} | ` + `${getOrderWaitingTime(order.id)} minutes`);
    });
    console.log("=========================================");
}
//display preparation times
function showPreparationTimes() {
    const orders = [ ...getPreparingOrders(), ...getReadyOrders()];
    console.log("\n========== PREPARATION TIMES ==========");
    if (orders.length === 0) {
        console.log("No orders are being prepared or ready");
        return;
    }
    orders.forEach(order => {
        console.log(`${order.id} | ${order.status} | ` + `${getPreparationTime(order.id)} minutes`);
    });
    console.log("=======================================");
}
// Display kitchen menu
function showKitchenMenu() {
    console.log("\n========== KITCHEN MANAGEMENT ==========");
    console.log("1. Display kitchen queue");
    console.log("2. Start preparing an order");
    console.log("3. Mark an order as ready");
    console.log("4. Mark an order as served");
    console.log("5. Display preparing orders");
    console.log("6. Display ready orders");
    console.log("7. Display preparation times");
    console.log("8. Display long waiting orders");
    console.log("9. Back to main menu");
    console.log("========================================");
}
//main kitchen interface
export async function runKitchenMenu(ask) {
    let running = true;
    while (running) {
        showKitchenMenu();
        const choice = (await ask("Select an option: ")).trim();
        try {
            switch (choice) {
                //show kitchen queue
                case "1": {
                    showKitchenQueue();
                    break;
                }
                //start preparing
                case "2": {
                    const orderId = (await ask("Enter order ID: ")).trim().toUpperCase();
                    const order = startPreparing(orderId);
                    console.log("\nOrder is now being prepared");
                    console.log(`Order ID: ${order.id}`);
                    console.log(`Status: ${order.status}`);
                    break;
                }
                //mark ready
                case "3": {
                    const orderId = (await ask("Enter order ID: ")).trim().toUpperCase();
                    const order = markReady(orderId);
                    console.log("\nOrder marked as ready");
                    console.log(`Order ID: ${order.id}`);
                    console.log(`Status: ${order.status}`);
                    console.log(`Preparation time: ${getPreparationTime(orderId)} minutes`);
                    break;
                }
                //mark served
                case "4": {
                    const orderId = (await ask("Enter order ID: ")).trim().toUpperCase();
                    const order = markServed(orderId);
                    console.log("\nOrder has been served.");
                    console.log(`Order ID: ${order.id}`);
                    console.log(`Status: ${order.status}`);
                    break;
                }
                //show preparing orders
                case "5": {
                    displayOrders(getPreparingOrders(),"ORDERS BEING PREPARED");
                    break;
                }
                //show ready orders
                case "6": {
                    displayOrders(getReadyOrders(), "ORDERS READY TO SERVE");
                    break;
                }
                //show preparation times
                case "7": {
                    showPreparationTimes();
                    break;
                }
                //show long waiting orders
                case "8": {
                    showLongWaitingOrders();
                    break;
                }
                //back to main menu
                case "9": {
                    running = false;
                    console.log("\nReturning to main menu...");
                    break;
                }
                default:
                    console.log("\nInvalid choice. Please select 1-0");
            }
        } catch (error) {
            console.log(`\nError: ${error.message}`);
        }
    }
}
//entry point called by app.js
export async function run(rl) {
    const ask = question => rl.question(question);
    await runKitchenMenu(ask);
}

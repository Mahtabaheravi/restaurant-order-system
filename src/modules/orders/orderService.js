import { readData, writeData } from "../../utils/fileManager.js";
import { generateId } from "../../utils/idGenerator.js";
import { getItemById, isItemAvailable} from "../menu/menuService.js";
import {validateRequired, validateQuantity, validateOrderStatus} from "../../utils/validator.js";
import {getTableById, assignTable, freeTable
} from "../tables/tableService.js";

//orders json file
const ORDERS_FILE = "orders.json";
//valid order statuses
const ORDER_STATUSES = ["placed", "preparing", "ready", "served", "cancelled"];
//read all orders
export function getAllOrders() {
    return readData(ORDERS_FILE);
}
//save all orders
function saveOrders(orders) {
    return writeData(ORDERS_FILE, orders);
}

//find an order by id
export function getOrderById(orderId) {
    const orders = getAllOrders();
    return orders.find(order => order.id === orderId) || null;
}

//find orders by status
export function getOrdersByStatus(status) {
    if (!ORDER_STATUSES.includes(status)) {
        throw new Error("Invalid order status");
    }
    return getAllOrders().filter(order => order.status === status);
}

//get orders waiting for the kitchen
export function getPendingOrders() {
    return getOrdersByStatus("placed");
}
//calculate order subtotal
export function calculateOrderTotal(order) {
    if (!order || !Array.isArray(order.items)) {
        throw new Error("Invalid order");
    }
    const total = order.items.reduce((sum, item) => {
        return sum + (item.price * item.quantity);
    }, 0);
    return Number(total.toFixed(2));
}

//create a new order
export function createOrder(tableId) {
    if (!validateRequired(tableId)) {
    throw new Error("Table ID is required");
    }
    const table = getTableById(tableId);
    if (!table) {
        throw new Error("Table not found");
    }
    if (table.status !== "free") {
        throw new Error("This table is not available");
    }
    const orders = getAllOrders();
    const orderId = generateId("ORD", orders);
    const newOrder = {id: orderId,
    tableId: tableId,
    items: [],
    status: "placed",
    subtotal: 0,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    preparingAt: null,
    readyAt: null,
    servedAt: null,
    cancelledAt: null,
    cancellationReason: null
};

    //save the order first
    orders.push(newOrder);
    saveOrders(orders);
    //assign the table to this order
    const result = assignTable(tableId, orderId);
    //roll back the order if table assignment fails
    if (!result.success) {
        const updatedOrders = orders.filter(order => order.id !== orderId);
        saveOrders(updatedOrders);
        throw new Error(result.message);
    }
    return newOrder;
}

//add an item to an order
export async function addItemToOrder(orderId, itemId, quantity, notes = "") {
    if (!validateRequired(orderId) || !validateRequired(itemId)) {
         throw new Error("Order ID and item ID are required");
    }
    if (!validateQuantity(quantity)) {
         throw new Error("Quantity must be a positive whole number");
    }
    quantity = Number(quantity);
    if (typeof notes !== "string") {
        throw new Error("Special notes must be text");
    }
    const orders = getAllOrders();
    const orderIndex = orders.findIndex(order => order.id === orderId);
    if (orderIndex === -1) {
        throw new Error("Order not found");
    }
    const order = orders[orderIndex];
    if (order.status !== "placed") {
        throw new Error("Items can only be added to orders with placed status");
    }
    //check whether the menu item exists
    const menuItem = await getItemById(itemId);
    if (!menuItem) {
        throw new Error("Menu item not found");
    }
    //check item availability
    const available = await isItemAvailable(itemId);
    if (!available) {
        throw new Error("This menu item is currently unavailable");
    }
    //check for an existing item in the order
    const existingItem = order.items.find(item => item.itemId === itemId);

    if (existingItem) {
        existingItem.quantity += quantity;
        if (notes.trim()) {
            existingItem.notes = existingItem.notes ? `${existingItem.notes}; ${notes.trim()}` : notes.trim();
        }
    } else {
        const orderItem = {itemId: menuItem.id, name: menuItem.name,
            price: menuItem.price, quantity: quantity, notes: notes.trim()};
        order.items.push(orderItem);
    }

    //update subtotal and timestamp
    order.subtotal = calculateOrderTotal(order);
    order.updatedAt = new Date().toISOString();
    saveOrders(orders);
    return order;
}

//update the quantity of an existing item
export function updateItemQuantity(orderId, itemId, newQuantity) {
    if (!validateQuantity(newQuantity)) {
        throw new Error("Quantity must be a positive whole number");
    }
    newQuantity = Number(newQuantity);
    const orders = getAllOrders();
    const order = orders.find(item => item.id === orderId);
    if (!order) {
        throw new Error("Order not found");
    }
    if (order.status !== "placed") {
        throw new Error("Items can only be modified while the order is placed");
    }
    const orderItem = order.items.find(item => item.itemId === itemId);
    if (!orderItem) {
        throw new Error("Item not found in this order");
    }
    orderItem.quantity = newQuantity;
    order.subtotal = calculateOrderTotal(order);
    order.updatedAt = new Date().toISOString();
    saveOrders(orders);
    return order;
}
//remove an item from an order
export function removeItemFromOrder(orderId, itemId) {
    const orders = getAllOrders();
    const order = orders.find(item => item.id === orderId);
    if (!order) {
        throw new Error("Order not found");
    }
    if (order.status !== "placed") {
        throw new Error("Items can only be removed while the order is placed");
    }
    const originalLength = order.items.length;
    order.items = order.items.filter(item => item.itemId !== itemId);
    if (order.items.length === originalLength) {
        throw new Error("Item not found in this order");
    }
    order.subtotal = calculateOrderTotal(order);
    order.updatedAt = new Date().toISOString();
    saveOrders(orders);
    return order;
}

//get order status
export function getOrderStatus(orderId) {
    const order = getOrderById(orderId);
    if (!order) {
        throw new Error("Order not found");
    }
    return order.status;
}

//update order status
export function updateOrderStatus(orderId, newStatus) {
    const orders = getAllOrders();
    const order = orders.find(item => item.id === orderId);
    if (!order) {
        throw new Error("Order not found");
    }
    if (!validateOrderStatus(newStatus)) {
        throw new Error("Invalid order status");
    }
    //allowed status transitions
    const allowedTransitions = {placed: ["preparing"], preparing: ["ready"],
        ready: ["served"], served: [], cancelled: []};
    if (!allowedTransitions[order.status].includes(newStatus)) {
        throw new Error(`Cannot change order status from ${order.status} to ${newStatus}`);
    }
    if (order.items.length === 0) {
        throw new Error("An empty order cannot move to the kitchen");
    }
    const now = new Date().toISOString();
    order.status = newStatus;
    order.updatedAt = now;
    if (newStatus === "preparing") {
       order.preparingAt = now;
    }

    if(newStatus === "ready") {
       order.readyAt = now;
    }

    if(newStatus === "served") {
       order.servedAt = now;
    }
    saveOrders(orders);
    return order;
}

//cancel an order with a reason
export function cancelOrder(orderId, reason) {
    if (!validateRequired(orderId)) {
        throw new Error("Order ID is required");
    }
    if (!validateRequired(reason)) {
        throw new Error("Cancellation reason is required");
    }
    const orders = getAllOrders();
    const order = orders.find(item => item.id === orderId);
    if (!order) {
        throw new Error("Order not found");
    }
    if (order.status === "served" || order.status === "cancelled") {
        throw new Error( "This order cannot be cancelled");
    }
    order.status = "cancelled";
    order.cancellationReason = reason.trim();
    order.cancelledAt = new Date().toISOString();
    order.updatedAt = new Date().toISOString();
    saveOrders(orders);

    //release the table if it is still assigned to this order
    const table = getTableById(order.tableId);
    if (table && table.currentOrderId === orderId) {
        const result = freeTable(order.tableId);
        if (!result.success) {
            throw new Error(result.message);
        }
    }
    return order;
}

//generate a complete order receipt
export function getOrderReceipt(orderId) {
    const order = getOrderById(orderId);
    if (!order) {
        throw new Error("Order not found");
    }
    return {orderId: order.id, tableId: order.tableId,
        status: order.status, createdAt: order.createdAt,
        items: order.items,
        subtotal: calculateOrderTotal(order)
    };
}

//display an order receipt in the terminal
export function displayOrderReceipt(orderId) {
    const receipt = getOrderReceipt(orderId);
    console.log("\n========== ORDER RECEIPT ==========");
    console.log(`Order ID: ${receipt.orderId}`);
    console.log(`Table: ${receipt.tableId}`);
    console.log(`Status: ${receipt.status}`);
    console.log(`Date: ${new Date(receipt.createdAt).toLocaleString()}`);
    console.log("\n---------- ORDER ITEMS ------------");
    if (receipt.items.length === 0) {
        console.log("No items added");
    }
    receipt.items.forEach((item, index) => {
        console.log(`\n${index + 1}. ${item.name}`);
        console.log(`   Price: ${item.price.toFixed(2)} AFN`);
        console.log(`   Quantity: ${item.quantity}`);
        console.log(`   Total: ${(item.price * item.quantity).toFixed(2)} AFN`);
        if (item.notes) {
            console.log(`   Notes: ${item.notes}`);
        }
    });
    console.log("\n-----------------------------------");
    console.log(`Subtotal: ${receipt.subtotal.toFixed(2)} AFN`);
    console.log("===================================\n");
    return receipt;
}

//display all orders
export function displayAllOrders() {
    const orders = getAllOrders();
    console.log("\n========== ALL ORDERS ==========");
    if (orders.length === 0) {
        console.log("No orders found");
        return;
    }
    orders.forEach(order => {
        console.log(`${order.id} | ${order.tableId} | ${order.status.toUpperCase()} | ${order.subtotal.toFixed(2)} AFN`);
    });
    console.log("================================\n");
}

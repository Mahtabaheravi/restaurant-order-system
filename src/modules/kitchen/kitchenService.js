import {getPendingOrders, getOrdersByStatus, getOrderById, updateOrderStatus
} from "../orders/orderService.js";
import {validateRequired } from "../../utils/validator.js";

//get all orders waiting for the kitchen
export function getKitchenQueue() {
    return getPendingOrders();
}
//get orders currently being prepared
export function getPreparingOrders() {
    return getOrdersByStatus("preparing");
}
//get orders ready to be served
export function getReadyOrders() {
    return getOrdersByStatus("ready");
}

//calculate elapsed minutes from a timestamp
function calculateMinutes(timestamp) {
    if (!timestamp) {
        return 0;
    }
    const date = new Date(timestamp);
    if (Number.isNaN(date.getTime())) {
        return 0;
    }
    const difference = Date.now() - date.getTime();
    return Math.max(0, Math.floor(difference / 60000));
}
//get waiting time for an order
export function getOrderWaitingTime(orderId) {
    const order = getOrderById(orderId);
    if (!order) {
        throw new Error("Order not found");
    }
    return calculateMinutes(order.createdAt);
}
//get preparation time for an order
export function getPreparationTime(orderId) {
    const order = getOrderById(orderId);
    if (!order) {
        throw new Error("Order not found");
    }
    if (!order.preparingAt) {
        return 0;
    }
    const endTime = order.readyAt || new Date().toISOString();
    const start = new Date(order.preparingAt);
    const end = new Date(endTime);
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
        return 0;
    }
    return Math.max( 0, Math.floor((end.getTime() - start.getTime()) / 60000));
}

//get kitchen orders with timing information
export function getKitchenOverview() {
    const placed = getKitchenQueue();
    const preparing = getPreparingOrders();
    const ready = getReadyOrders();
    return {placed, preparing, ready};
}
//start preparing an order
export function startPreparing(orderId) {
    if (!validateRequired(orderId)) {
        throw new Error("Order ID is required");
    }
    const order = getOrderById(orderId);
    if (!order) {
        throw new Error("Order not found");
    }
    if (order.status !== "placed") {
        throw new Error("Only placed orders can be started in the kitchen");
    }
    if (!order.items || order.items.length === 0) {
        throw new Error("This order has no items");
    }
    return updateOrderStatus(orderId, "preparing");
}
//mark an order as ready
export function markReady(orderId) {
    if (!validateRequired(orderId)) {
       throw new Error("Order ID is required.");
    }
    const order = getOrderById(orderId);
    if (!order) {
        throw new Error("Order not found");
    }
    if (order.status !== "preparing") {
        throw new Error("Only preparing orders can be marked as ready");
    }
    return updateOrderStatus(orderId, "ready");
}

//mark an order as served
export function markServed(orderId) {
    if (!validateRequired(orderId)) {
        throw new Error("Order ID is required.");
    }
    const order = getOrderById(orderId);
    if (!order) {
        throw new Error("Order not found");
    }
    if (order.status !== "ready") {
        throw new Error("Only ready orders can be marked as served");
    }
    return updateOrderStatus(orderId, "served");
}

//find orders waiting longer than the specified minutes
export function getLongWaitingOrders(minutes = 20) {
    if (!Number.isInteger(minutes) || minutes <= 0) {
        throw new Error("Waiting time must be a positive whole number");
    }
    return getKitchenQueue().filter(order => {
        return getOrderWaitingTime(order.id) > minutes;
    });
}
//display an order's preparation time
export function displayPreparationTime(orderId) {
    const order = getOrderById(orderId);
    if (!order) {
        throw new Error("Order not found");
    }
    if (!order.preparingAt) {
        console.log("Preparation has not started yet");
        return;
    }
    if (order.status === "preparing") {
        console.log(`Preparation time so far: ${getPreparationTime(orderId)} minutes`);
    } else if (order.readyAt) {
        console.log(`Total preparation time: ${getPreparationTime(orderId)} minutes`);
    } else {
        console.log("Preparation time is unavailable");
    }
}

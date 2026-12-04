// ******
// Order Management System
// Developer 3
// ******

// Store all orders
const fs = require("fs");
const path = require("path");
const ordersFile = path.join(__dirname, "orders.json");
function loadOrders() {
    try {
        if (fs.existsSync(ordersFile)) {
            const data = fs.readFileSync(ordersFile, "utf8");
            orders = JSON.parse(data);
        }
    } catch (error) {
        console.log("Error loading orders:", error.message);
        orders = [];
    }
}


function saveOrders() {
    try {
        fs.writeFileSync(
            ordersFile,
            JSON.stringify(orders, null, 2),
            "utf8"
        );
    } catch (error) {
        console.log("Error saving orders:", error.message);
    }
}
let orders = [];
let nextOrderId = 1;

// Order statuses
const ORDER_STATUS = {
    PLACED: "Placed",
    PREPARING: "Preparing",
    READY: "Ready",
    SERVED: "Served",
    PAID: "Paid"
};

loadOrders();

nextOrderId = orders.reduce(
    (max, order) => Math.max(max, order.id),
    0
) + 1;


// 1. Create a new order ***
function createOrder(customerName, tableNumber) {

    // Validate customer name
    if (
        typeof customerName !== "string" ||
        customerName.trim() === ""
    ) {
        console.log("Invalid customer name!");
        return false;
    }

    // Validate table number
    if (
        !Number.isInteger(tableNumber) ||
        tableNumber <= 0
    ) {
        console.log("Invalid table number!");
        return false;
    }

    const newOrder = {
        id: nextOrderId++,
        customerName: customerName.trim(),
        tableNumber: tableNumber,
        items: [],
        status: ORDER_STATUS.PLACED
    };

    orders.push(newOrder);
    saveOrders();

    console.log("Order created successfully!");
    console.log(newOrder);

    return newOrder;
}



// 2. Add item to an order ***
function addItem(orderId, menuItem, quantity = 1) {

    const order = orders.find(order => order.id === orderId);

    if (!order) {
        console.log("Order not found!");
        return false;
    }

    if (order.status !== ORDER_STATUS.PLACED) {
        console.log("Cannot modify this order!");
        return false;
    }
    if (
    !menuItem ||
    !menuItem.id ||
    typeof menuItem.name !== "string" ||
    menuItem.name.trim() === "" ||
    typeof menuItem.price !== "number" ||
    !Number.isFinite(menuItem.price) ||
    menuItem.price < 0 ||
    !Number.isInteger(quantity) ||
    quantity <=0
) {
    console.log("Invalid menu item or quantity!");
    return false;
}

    const existingItem = order.items.find(
        item => item.menuItemId === menuItem.id
    );

    if (existingItem) {
        existingItem.quantity += quantity;
    } else {
        order.items.push({
            menuItemId: menuItem.id,
            name: menuItem.name,
            price: menuItem.price,
            quantity: quantity
        });
    }

    saveOrders();
    console.log("Item added successfully!");
    return true;
}

// 3. Remove item from an order
function removeItem(orderId, menuItemId) {

    const order = orders.find(order => order.id === orderId);

    if (!order) {
        console.log("Order not found!");
        return false;
    }

    if (order.status !== ORDER_STATUS.PLACED) {
        console.log("Cannot modify this order!");
        return false;
    }

    const itemIndex = order.items.findIndex(
        item => item.menuItemId === menuItemId
    );

    if (itemIndex === -1) {
        console.log("Item not found!");
        return false;
    }

    order.items.splice(itemIndex, 1);

    saveOrders();
    console.log("Item removed successfully!");
    return true;
}

// 4. Calculate order total ***
function calculateTotal(orderId) {

    const order = orders.find(order => order.id === orderId);

    if (!order) {
        console.log("Order not found!");
        return 0;
    }

    const total = order.items.reduce((sum, item) => {
        return sum + (item.price * item.quantity);
    }, 0);

    return total;
}

// 5. Update order status ***
function updateOrderStatus(orderId, newStatus) {

    const order = orders.find(order => order.id === orderId);

    if (!order) {
        console.log("Order not found!");
        return false;
    }

    const statusFlow = [
        ORDER_STATUS.PLACED,
        ORDER_STATUS.PREPARING,
        ORDER_STATUS.READY,
        ORDER_STATUS.SERVED,
        ORDER_STATUS.PAID
    ];

    const currentIndex = statusFlow.indexOf(order.status);

    if (statusFlow[currentIndex + 1] !== newStatus) {
        console.log("Invalid status transition!");
        return false;
    }

    if (
        newStatus === ORDER_STATUS.PREPARING &&
        order.items.length === 0
    ) {
        console.log("Cannot prepare an empty order!");
        return false;
    }

    order.status = newStatus;
    saveOrders();
    console.log("Order status updated:", newStatus);
    return true;
}

// 6. Display order details  ***
function displayOrder(orderId) {

    const order = orders.find(order => order.id === orderId);

    if (!order) {
        console.log("Order not found!");
        return;
    }
    console.log("========== ORDER DETAILS ==========");
    console.log("Order ID:", order.id);
    console.log("Customer:", order.customerName);
    console.log("Table Number:", order.tableNumber);
    console.log("Status:", order.status);

    console.log("Items:");

    order.items.forEach(item => {
        console.log(
            `${item.name} x  ${item.quantity} 
            = AFN ${item.price * item.quantity}`
        );
    });

    console.log("Total: AFN" + calculateTotal(orderId));
    console.log("YOur  PAid");
}

// 7. Get all orders ***
function getAllOrders() {
    return orders;
}

// Export functions for team integration ***
    module.exports = {
    createOrder,
    addItem,
    removeItem,
    calculateTotal,
    updateOrderStatus,
    displayOrder,
    getAllOrders,
    ORDER_STATUS
};



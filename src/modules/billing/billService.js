import { readData, writeData } from "../../utils/fileManager.js";
import { generateId } from "../../utils/idGenerator.js";
const FILE_NAME = "bills.json";
const TAX_PERCENT = 5;
const PAYMENT_METHODS = ["Cash", "Card", "Online"];
// Read all bills
function readBills() {
    const bills = readData(FILE_NAME);
    if (!Array.isArray(bills)) {
        throw new Error("Bills data must be an array");
    }
    return bills;
}
// Save bills
function saveBills(bills) {
    writeData(FILE_NAME, bills);
}
// Round money to two decimal places
function roundMoney(amount) {
    return Number(amount.toFixed(2));
}
// Validate percentage
function isValidPercentage(value) {
    return (
        typeof value === "number" && Number.isFinite(value) &&
        value >= 0 && value <= 100
    );
}

// Calculate bill total
function calculateBillTotal(bill) {
    const amountAfterDiscount = bill.subtotal - bill.discountAmount;
    const total = amountAfterDiscount + bill.taxAmount + bill.tip;
    return roundMoney(total);
}

// Recalculate discount, tax and total
function updateBillAmounts(bill) {
    bill.discountAmount = roundMoney( bill.subtotal * bill.discountPercent / 100);
    const amountAfterDiscount = bill.subtotal - bill.discountAmount;
    bill.taxAmount = roundMoney(
        amountAfterDiscount * bill.taxPercent / 100
    );
    bill.total = calculateBillTotal(bill);
}

// Get all bills
export function getAllBills() {
    return readBills();
}

// Get bill by ID
export function getBillById(id) {
    const bills = readBills();
    return bills.find(bill => bill.id === id) || null;
}

// Get bill by order ID
export function getBillByOrderId(orderId) {
    const bills = readBills();
    return bills.find(bill => bill.orderId === orderId) || null;
}

// Create a new bill
// Supports createBill(orderId, subtotal)
// Also supports createBill({ orderId, subtotal })
export function createBill(orderData, subtotal) {
    const bills = readBills();
    let orderId;
    if (orderData !== null && typeof orderData === "object" && !Array.isArray(orderData)) {
        orderId = orderData.orderId;
        subtotal = orderData.subtotal;
    } else {
        orderId = orderData;
    }
    if ((typeof orderId !== "string" && typeof orderId !== "number") || String(orderId).trim() === "") {
        throw new Error("Valid order ID is required");
    }
    if (typeof subtotal !== "number" || !Number.isFinite(subtotal) || subtotal <= 0) {
        throw new Error("Subtotal must be a positive number");
    }
    const existingBill = bills.find(bill => bill.orderId === orderId);
    if (existingBill) {
        throw new Error("A bill already exists for this order");
    }
    const newBill = {id: generateId("BILL", bills), orderId,
        subtotal: roundMoney(subtotal), discountPercent: 0,
        discountAmount: 0, taxPercent: TAX_PERCENT,
        taxAmount: 0, tip: 0, total: 0,
        status: "unpaid", paymentMethod: null,
        createdAt: new Date().toISOString(),
        paidAt: null
    };
    updateBillAmounts(newBill);
    bills.push(newBill);
    saveBills(bills);
    return newBill;
}

// Apply discount
export function applyDiscount(billId, discountPercent) {
    const bills = readBills();
    const bill = bills.find(bill => bill.id === billId);
    if (!bill || bill.status !== "unpaid") {
        return null;
    }
    if (!isValidPercentage(discountPercent)) {
        throw new Error("Discount must be between 0 and 100");
    }
    bill.discountPercent = discountPercent;
    updateBillAmounts(bill);
    saveBills(bills);
    return bill;
}

// Apply tax
export function applyTax(billId, taxPercent) {
    const bills = readBills();
    const bill = bills.find(bill => bill.id === billId);
    if (!bill || bill.status !== "unpaid") {
        return null;
    }
    if (!isValidPercentage(taxPercent)) {
        throw new Error("Tax must be between 0 and 100");
    }
    bill.taxPercent = taxPercent;
    updateBillAmounts(bill);
    saveBills(bills);
    return bill;
}

// Add tip
export function addTip(billId, tipAmount) {
    const bills = readBills();
    const bill = bills.find(bill => bill.id === billId);
    if (!bill || bill.status !== "unpaid") {
        return null;
    }
    if (typeof tipAmount !== "number" || !Number.isFinite(tipAmount) || tipAmount < 0
    ) {
        throw new Error("Tip must be a valid non-negative number");
    }
    bill.tip = roundMoney(tipAmount);
    updateBillAmounts(bill);
    saveBills(bills);
    return bill;
}

// Get unpaid bills
export function getUnpaidBills() {
    const bills = readBills();
    return bills.filter( bill => bill.status === "unpaid");
}

// Pay bill
export function payBill(billId, paymentMethod) {
    const bills = readBills();
    const bill = bills.find(bill => bill.id === billId);

    if (!bill || bill.status !== "unpaid") {
        return null;
    }
    if (
        typeof paymentMethod !== "string" ||
        !PAYMENT_METHODS.includes(paymentMethod)
    ) {
        throw new Error(
            "Payment method must be Cash, Card or Online"
        );
    }
    bill.status = "paid";
    bill.paymentMethod = paymentMethod;
    bill.paidAt = new Date().toISOString();
    saveBills(bills);
    return bill;
}

// Print bill
export function printBill(billId) {
    const bill = getBillById(billId);
    if (!bill) {
        console.log("Bill not found");
        return null;
    }
    console.log("\n========== RESTAURANT BILL ==========");
    console.log("Bill ID:", bill.id);
    console.log("Order ID:", bill.orderId);
    console.log("-------------------------------------");
    console.log("Subtotal:", bill.subtotal, "AFN");
    console.log("Discount:", bill.discountAmount, "AFN");
    console.log("Tax:", bill.taxAmount, "AFN");
    console.log("Tip:", bill.tip, "AFN");
    console.log("-------------------------------------");
    console.log("Total:", bill.total, "AFN");
    console.log("Status:", bill.status);
    console.log("Payment Method:", bill.paymentMethod || "Not paid");
    console.log("Created At:", bill.createdAt);
    console.log("Paid At:", bill.paidAt || "Not paid");
    console.log("=====================================");
    return bill;
}
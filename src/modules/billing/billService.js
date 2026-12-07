import { readData, writeData } from "../../utils/fileManager.js";
import { generateId } from "../../utils/idGenerator.js";
import { printBill, printAllBills } from "./billPrinter.js";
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
    return Number(Number(amount).toFixed(2));
}

// Validate percentage
function isValidPercentage(value) {
    return (typeof value === "number" && Number.isFinite(value) && value >= 0 && value <= 100);
}

// Calculate bill total
function calculateBillTotal(bill) {
    const amountAfterDiscount = bill.subtotal - bill.discountAmount;
    const total = amountAfterDiscount + bill.taxAmount + bill.tip;
    return roundMoney(total);
}

// Recalculate discount, tax and total
function updateBillAmounts(bill) {
    bill.discountAmount = roundMoney(bill.subtotal * bill.discountPercent / 100);
    const amountAfterDiscount = bill.subtotal - bill.discountAmount;
    bill.taxAmount = roundMoney( amountAfterDiscount * bill.taxPercent / 100);
    bill.total = calculateBillTotal(bill);
}

// Get all bills
export function getAllBills() {
    const bills = readBills();
    return bills;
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
    if (orderData !== null && typeof orderData === "object" && !Array.isArray(orderData)
    ) {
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
    const existingBill = bills.find(bill => String(bill.orderId) === String(orderId));
    if (existingBill) {
        throw new Error("A bill already exists for this order");
    }
    const newBill = {id: generateId("BILL", bills),
        orderId, subtotal: roundMoney(subtotal),
        discountPercent: 0,
        discountAmount: 0,
        taxPercent: TAX_PERCENT,
        taxAmount: 0,
        tip: 0,
        total: 0,
        status: "unpaid",
        paymentMethod: null,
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
    if (typeof tipAmount !== "number" || !Number.isFinite(tipAmount) || tipAmount < 0) {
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

    return bills.filter(bill => bill.status === "unpaid");
}
// Pay bill
export function payBill(billId, paymentMethod) {
    const bills = readBills();
    const bill = bills.find(bill => bill.id === billId);
    if (!bill || bill.status !== "unpaid") {
        return null;
    }
    if (typeof paymentMethod !== "string" || !PAYMENT_METHODS.includes(paymentMethod)) {
        throw new Error("Payment method must be Cash, Card or Online");
    }
    bill.status = "paid";
    bill.paymentMethod = paymentMethod;
    bill.paidAt = new Date().toISOString();
    saveBills(bills);
    return bill;
}



// BILLING & PAYMENTS MENU
export async function run(rl) {
    const ask = async (question) => {
        return (await rl.question(question)).trim();
    };
    const showBill = (bill) => {
        console.log("\n========== BILL DETAILS ==========");
        console.log(`Bill ID: ${bill.id}`);
        console.log(`Order ID: ${bill.orderId}`);
        console.log(`Subtotal: $${bill.subtotal}`);
        console.log(`Discount: $${bill.discountAmount} (${bill.discountPercent}%)`);
        console.log(`Tax: $${bill.taxAmount} (${bill.taxPercent}%)`);
        console.log(`Tip: $${bill.tip}`);
        console.log(`Total: $${bill.total}`);
        console.log(`Status: ${bill.status}`);
        console.log(`Payment Method: ${bill.paymentMethod || "Not paid"}`);
        console.log("==================================");
    };
    while (true) {
        console.log("\n========== BILLING & PAYMENTS ==========");
        console.log("1. View All Bills");
        console.log("2. Create New Bill");
        console.log("3. Find Bill By ID");
        console.log("4. Apply Discount");
        console.log("5. Apply Tax");
        console.log("6. Add Tip");
        console.log("7. View Unpaid Bills");
        console.log("8. Pay Bill");
        console.log("9. Print Bill");
        console.log("10. Print All Bills");
        console.log("11. Back to Main Menu");
        console.log("========================================");
        const choice = await ask("Select an option: ");
        try {
            switch (choice) {
                case "1": {
                    const bills = getAllBills();

                    if (bills.length === 0) {
                        console.log("\nNo bills found.");
                    } else {
                        bills.forEach(showBill);
                    }
                    break;
                }
                case "2": {
                    const orderId = await ask("Enter Order ID: ");
                    const subtotal = Number(await ask("Enter Subtotal: "));

                    const bill = createBill(orderId, subtotal);

                    console.log("\nBill created successfully!");
                    showBill(bill);
                    break;
                }
                case "3": {
                    const id = await ask("Enter Bill ID: ");
                    const bill = getBillById(id);

                    if (bill) {
                        showBill(bill);
                    } else {
                        console.log("\nBill not found.");
                    }
                    break;
                }
                case "4": {
                    const id = await ask("Enter Bill ID: ");
                    const discount = Number(
                        await ask("Enter Discount Percentage: ")
                    );

                    const bill = applyDiscount(id, discount);

                    if (bill) {
                        console.log("\nDiscount applied successfully!");
                        showBill(bill);
                    } else {
                        console.log("\nBill not found or already paid.");
                    }
                    break;
                }
                case "5": {
                    const id = await ask("Enter Bill ID: ");
                    const tax = Number(
                        await ask("Enter Tax Percentage: ")
                    );
                    const bill = applyTax(id, tax);
                    if (bill) {
                        console.log("\nTax updated successfully!");
                        showBill(bill);
                    } else {
                        console.log("\nBill not found or already paid.");
                    }
                    break;
                }
                case "6": {
                    const id = await ask("Enter Bill ID: ");
                    const tip = Number(await ask("Enter Tip Amount: "));
                    const bill = addTip(id, tip);
                    if (bill) {
                        console.log("\nTip added successfully!");
                        showBill(bill);
                    } else {
                        console.log("\nBill not found or already paid.");
                    }
                    break;
                }
                case "7": {
                    const bills = getUnpaidBills();
                    if (bills.length === 0) {
                        console.log("\nNo unpaid bills.");
                    } else {
                        bills.forEach(showBill);
                    }
                    break;
                }
                case "8": {
                    const id = await ask("Enter Bill ID: ");
                    console.log("\nPayment Methods:");
                    console.log("1. Cash");
                    console.log("2. Card");
                    console.log("3. Online");
                    const methodChoice = await ask("Select payment method: ");
                    const methods = {"1": "Cash", "2": "Card", "3": "Online"};
                    const paymentMethod = methods[methodChoice];
                    if (!paymentMethod) {
                        console.log("\nInvalid payment method.");
                        break;
                    }
                    const bill = payBill(id, paymentMethod);
                    if (bill) {
                        console.log("\nPayment successful!");
                        showBill(bill);
                    } else {
                        console.log("\nBill not found or already paid.");
                    }
                    break;
                }
                case "9": {
                    const id = await ask("Enter Bill ID: ");
                    printBill(id);
                    break;
                }

                case "10": {
                    printAllBills();
                    break;
                }
                case "11":
                    console.log("\nReturning to Main Menu...");
                    return;
                default:
                    console.log("\nInvalid option. Select 1-9.");
            }
        } catch (error) {
            console.log("\nError:", error.message);
        }
    }
}

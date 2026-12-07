import {getBillById, getAllBills
} from "./billService.js";
// Format money
function formatMoney(amount) {
    return `${Number(amount).toFixed(2)} AFN`;
}

// Format date
function formatDate(date) {
    if (!date) {
        return "Not available";
    }
    return new Date(date).toLocaleString();
}

// Generate bill content
function generateBillContent(bill) {
    const line = "========================================";
    return `
${line}
             RESTAURANT BILL
${line}
Bill ID:          ${bill.id}
Order ID:         ${bill.orderId}
Created At:       ${formatDate(bill.createdAt)}
----------------------------------------
                 DETAILS
----------------------------------------
Subtotal:         ${formatMoney(bill.subtotal)}
Discount (${bill.discountPercent}%):  -${formatMoney(bill.discountAmount)}
Tax (${bill.taxPercent}%):       ${formatMoney(bill.taxAmount)}
Tip:              ${formatMoney(bill.tip)}
----------------------------------------
TOTAL:            ${formatMoney(bill.total)}
----------------------------------------
Status:           ${bill.status.toUpperCase()}
Payment Method:   ${bill.paymentMethod || "Not paid"}
Paid At:          ${formatDate(bill.paidAt)}
${line}
          THANK YOU FOR YOUR VISIT!
${line}
`;
}
// Print bill by ID
export function printBill(billId) {
    const bill = getBillById(billId);
    if (!bill) {
        console.log("Bill not found");
        return null;
    }
    const billContent = generateBillContent(bill);
    console.log(billContent);
    return billContent;
}
// Print all bills
export function printAllBills() {
    const bills = getAllBills();
    if (bills.length === 0) {
        console.log("No bills found");
        return [];
    }
    return bills.map(bill => {
        const billContent = generateBillContent(bill);
        console.log(billContent);
        return billContent;
    });
}

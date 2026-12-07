import assert from "node:assert/strict";

import {
    getAllBills,
    getBillById,
    getBillByOrderId,
    createBill,
    applyDiscount,
    applyTax,
    addTip,
    getUnpaidBills,
    payBill,
    printBill
} from "./billService.js";

import {
    readData,
    writeData
} from "../../utils/fileManager.js";

const FILE_NAME = "bills.json";

// Save original data before testing
const originalBills = readData(FILE_NAME);

try {

    // TEST 1: Create a bill
    console.log("\nTEST 1: Create Bill");

    const bill = createBill("TEST-ORDER-001", 1000);

    assert.equal(bill.subtotal, 1000);
    assert.equal(bill.taxAmount, 50);
    assert.equal(bill.total, 1050);
    assert.equal(bill.status, "unpaid");

    console.log("PASS: Bill created successfully");


    // TEST 2: Get all bills
    console.log("\nTEST 2: Get All Bills");

    assert.ok(getAllBills().some(item => item.id === bill.id));

    console.log("PASS: All bills retrieved");


    // TEST 3: Get bill by ID
    console.log("\nTEST 3: Get Bill By ID");

    assert.equal(getBillById(bill.id).id, bill.id);

    console.log("PASS: Bill found by ID");


    // TEST 4: Get bill by order ID
    console.log("\nTEST 4: Get Bill By Order ID");

    assert.equal(
        getBillByOrderId("TEST-ORDER-001").id,
        bill.id
    );

    console.log("PASS: Bill found by order ID");


    // TEST 5: Apply discount
    console.log("\nTEST 5: Apply Discount");

    const discountedBill = applyDiscount(bill.id, 10);

    assert.equal(discountedBill.discountAmount, 100);
    assert.equal(discountedBill.taxAmount, 45);
    assert.equal(discountedBill.total, 945);

    console.log("PASS: Discount calculated correctly");


    // TEST 6: Apply tax
    console.log("\nTEST 6: Apply Tax");

    const taxedBill = applyTax(bill.id, 10);

    assert.equal(taxedBill.taxAmount, 90);
    assert.equal(taxedBill.total, 990);

    console.log("PASS: Tax calculated correctly");


    // TEST 7: Add tip
    console.log("\nTEST 7: Add Tip");

    const tippedBill = addTip(bill.id, 50);

    assert.equal(tippedBill.tip, 50);
    assert.equal(tippedBill.total, 1040);

    console.log("PASS: Tip added correctly");


    // TEST 8: Get unpaid bills
    console.log("\nTEST 8: Get Unpaid Bills");

    assert.ok(
        getUnpaidBills().some(item => item.id === bill.id)
    );

    console.log("PASS: Unpaid bills retrieved");


    // TEST 9: Reject invalid discount
    console.log("\nTEST 9: Invalid Discount");

    assert.throws(() => applyDiscount(bill.id, 150));

    console.log("PASS: Invalid discount rejected");


    // TEST 10: Reject invalid payment method
    console.log("\nTEST 10: Invalid Payment Method");

    assert.throws(() => payBill(bill.id, "Bitcoin"));

    console.log("PASS: Invalid payment method rejected");


    // TEST 11: Pay bill
    console.log("\nTEST 11: Pay Bill");

    const paidBill = payBill(bill.id, "Cash");

    assert.equal(paidBill.status, "paid");
    assert.equal(paidBill.paymentMethod, "Cash");
    assert.ok(paidBill.paidAt);

    console.log("PASS: Bill paid successfully");


    // TEST 12: Prevent second payment
    console.log("\nTEST 12: Prevent Double Payment");

    assert.equal(payBill(bill.id, "Card"), null);

    console.log("PASS: Second payment prevented");


    // TEST 13: Prevent duplicate bill
    console.log("\nTEST 13: Duplicate Bill");

    assert.throws(
        () => createBill("TEST-ORDER-001", 1000)
    );

    console.log("PASS: Duplicate bill prevented");


    // TEST 14: Print bill
    console.log("\nTEST 14: Print Bill");

    assert.equal(printBill(bill.id).id, bill.id);

    console.log("PASS: Bill printed successfully");


    console.log("\n================================");
    console.log("ALL 14 TESTS PASSED SUCCESSFULLY");
    console.log("================================");

} finally {

    // Restore original bills data
    writeData(FILE_NAME, originalBills);

    console.log("\nOriginal bills data restored.");
}
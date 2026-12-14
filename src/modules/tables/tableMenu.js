// tableMenu.js
// Console menu for the Table Management module.
// app.js calls:  await runTableMenu(ask)

import {
registerTable,
findTablesForParty,
assignTable,
freeTable,
displayTableMap,
} from "./tableService.js";

// "tbl-02", " TBL-02 " and "2" all become "TBL-02"
function normalizeTableId(text) {
const value = text.trim().toUpperCase();
if (/^\d+$/.test(value)) {
return "TBL-" + value.padStart(2, "0");
}
return value;
}

// Text typed by the user -> number. Empty or non-number text -> NaN.
function toNumber(text) {
const value = text.trim();
if (value === "") return NaN;
return Number(value);
}

function printResult(result) {
if (result.success) {
const t = result.table;
console.log(`OK: ${t.id} | seats ${t.capacity} | ${t.status} | order ${t.currentOrderId ?? "-"}`);
} else {
console.log("Error: " + result.message);
}
}

function printMenu() {
console.log("\n===== TABLE MANAGEMENT =====");
console.log("1. Show table map");
console.log("2. Register a new table");
console.log("3. Find tables for a party");
console.log("4. Assign a table to an order");
console.log("5. Free a table");
console.log("0. Back");
}

export async function runTableMenu(ask) {
let running = true;

while (running) {
printMenu();
const choice = (await ask("Choose: ")).trim();

try {
  if (choice === "1") {
    displayTableMap();
  } else if (choice === "2") {
    const number = toNumber(await ask("Table number: "));
    const capacity = toNumber(await ask("Capacity (seats): "));
    printResult(registerTable(number, capacity));
  } else if (choice === "3") {
    const size = toNumber(await ask("Party size: "));
    const found = findTablesForParty(size);
    if (found.length === 0) {
      console.log("No suitable free table.");
    } else {
      found.forEach((t) => console.log(`${t.id} - seats ${t.capacity}`));
    }
  } else if (choice === "4") {
    const tableId = normalizeTableId(await ask("Table id (e.g. TBL-01 or 1): "));
    const orderId = (await ask("Order id (e.g. ORD-0001): ")).trim();
    printResult(assignTable(tableId, orderId));
  } else if (choice === "5") {
    const tableId = normalizeTableId(await ask("Table id (e.g. TBL-01 or 1): "));
    printResult(freeTable(tableId));
  } else if (choice === "0") {
    running = false;
  } else {
    console.log("Invalid choice, please type 0-5.");
  }
} catch (error) {
  console.log("Something went wrong: " + error.message);
}
}
}
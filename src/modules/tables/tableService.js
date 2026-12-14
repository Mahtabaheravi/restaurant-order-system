import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const filepath = path.join(__dirname, "../../data/tables.json");
function readTables() {
const text = fs.readFileSync(filepath, "utf-8");
return JSON.parse(text);
}
export function getAllTables() { return readTables(); }
export function getTableById(id) { return readTables().find((table) => table.id === id); }

function saveTables(tables) {
const text = JSON.stringify(tables, null, 2);
fs.writeFileSync(filepath, text);
}
export function registerTable(number, capacity) {
if (!Number.isInteger(number) || number <= 0) {
return { success: false, message: "Table number must be a positive whole number" };
}
if (!Number.isInteger(capacity) || capacity <= 0) {
return { success: false, message: "Capacity must be a positive whole number" };
}
const tables = readTables();
const exists = tables.some((table) => table.number === number);
if (exists) {
return { success: false, message: "Table number already exists" };
}
const newTable = {
id: "TBL-" + String(number).padStart(2, "0"),
number: number,
capacity: capacity,
status: "free",
currentOrderId: null,
};
tables.push(newTable);
saveTables(tables);
return { success: true, table: newTable };
}

export function findTablesForParty(partySize) {
if (!Number.isInteger(partySize) || partySize <= 0) {
return [];
}
const tables = readTables();
const suitable = tables.filter(
(table) => table.status === "free" && table.capacity >= partySize
);
suitable.sort((a, b) => a.capacity - b.capacity);
return suitable;
}

function updateTableFields(tableId, changes) {
const tables = readTables();
const index = tables.findIndex((table) => table.id === tableId);
if (index === -1) {
return { success: false, message: "Table not found" };
}
tables[index] = { ...tables[index], ...changes };
saveTables(tables);
return { success: true, table: tables[index] };
}

export function assignTable(tableId, orderId) {
if (typeof orderId !== "string" || orderId.trim() === "") {
return { success: false, message: "Order id is required" };
}
const table = getTableById(tableId);
if (!table) {
return { success: false, message: "Table not found" };
}
if (table.status !== "free") {
return { success: false, message: "Table is not free" };
}
const orderAlreadyHasTable = readTables().some((t) => t.currentOrderId === orderId);
if (orderAlreadyHasTable) {
return { success: false, message: "This order already has a table" };
}
return updateTableFields(tableId, {
status: "occupied",
currentOrderId: orderId,
});
}

export function freeTable(tableId) {
const table = getTableById(tableId);
if (!table) {
return { success: false, message: "Table not found" };
}
if (table.status === "free") {
return { success: false, message: "Table is already free" };
}
return updateTableFields(tableId, {
status: "free",
currentOrderId: null,
});
}

export function displayTableMap() {
const tables = readTables().sort((a, b) => a.number - b.number);

console.log("\n===== TABLE MAP =====");
console.log("Table | Seats | Status   | Order");
tables.forEach((table) => {
const order = table.currentOrderId ?? "-";
console.log(
` ${String(table.number).padEnd(5)} | ${String(table.capacity).padEnd(5)} | ${table.status.padEnd(8)} | ${order}`
);
});
console.log("");
}

// app.js calls run(rl) when "Table Management" is chosen.
export async function run(rl) {
const { runTableMenu } = await import("./tableMenu.js");
await runTableMenu((question) => rl.question(question));
}
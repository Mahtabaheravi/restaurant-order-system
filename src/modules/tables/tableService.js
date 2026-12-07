import fs from "fs";
const filepath = "./src/data/tables.json";
function readTables() {
    const text = fs.readFileSync(filepath, "utf-8");
    return JSON.parse(text);
}
export function getAllTables() {
    return readTables();
}
export function getTableById(id) {
return readTables().find((table) => table.id === id);
}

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
    currentOrderId: null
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
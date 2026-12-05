import fs from "node:fs/promises";

import path from "node:path";

import { fileURLToPath } from "node:url";

import {

  validateName,

  validatePrice,

  validateRequired

} from "../../utils/validator.js";

// File paths

const __filename = fileURLToPath(import.meta.url);

const __dirname = path.dirname(__filename);

const menuFile = path.resolve(__dirname, "../../data/menu.json");

const counterFile = path.resolve(__dirname, "../../data/menuCounter.json");

// Valid menu categories

const categories = ["starter", "main", "dessert", "drink"];

// Read menu data

async function readMenu() {

  try {

    const data = await fs.readFile(menuFile, "utf-8");

    const menu = JSON.parse(data);

    if (!Array.isArray(menu)) {

      throw new Error("Menu data must be an array.");

    }

    return menu;

  } catch (error) {

    throw new Error(`Unable to read menu file: ${error.message}`);

  }

}

// Save menu data

async function saveMenu(menu) {

  await fs.writeFile(

    menuFile,

    JSON.stringify(menu, null, 2),

    "utf-8"

  );

}

// Generate unique item ID

async function generateItemId(menu) {

  const maxExistingId = menu.reduce((max, item) => {

    const number = Number(item.id.split("-")[1]);

    return Number.isFinite(number) ? Math.max(max, number) : max;

  }, 0);

  let nextId = maxExistingId + 1;

  try {

    const data = await fs.readFile(counterFile, "utf-8");

    const counter = JSON.parse(data);

    if (

      Number.isInteger(counter.nextId) &&

      counter.nextId > nextId

    ) {

      nextId = counter.nextId;

    }

  } catch (error) {

    if (error.code !== "ENOENT") {

      throw new Error("Unable to read menu ID counter.");

    }

  }

  await fs.writeFile(

    counterFile,

    JSON.stringify({ nextId: nextId + 1 }, null, 2),

    "utf-8"

  );

  return `ITM-${String(nextId).padStart(4, "0")}`;

}

// Get all menu items

export async function getAllMenuItems() {

  return await readMenu();

}

// Get item by ID

export async function getItemById(id) {

  const menu = await readMenu();

  return menu.find(item => item.id === id);

}

// Get items by category

export async function getItemsByCategory(category) {

  if (!categories.includes(category)) {

    throw new Error("Invalid category.");

  }

  const menu = await readMenu();

  return menu.filter(item => item.category === category);

}

// Check item availability

export async function isItemAvailable(id) {

  const menu = await readMenu();

  const item = menu.find(item => item.id === id);

  return item ? item.isAvailable : false;

}

// Add a new menu item

export async function addMenuItem(

  name,

  category,

  price,

  description

) {

  const menu = await readMenu();

  if (!validateName(name)) {

    throw new Error("Name is required.");

  }

  if (

    typeof description !== "string" ||

    !validateRequired(description)

  ) {

    throw new Error("Description is required.");

  }

  if (!categories.includes(category)) {

    throw new Error("Invalid category.");

  }

  if (

    typeof price !== "number" ||

    !validatePrice(price)

  ) {

    throw new Error("Price must be a valid positive number.");

  }

  const newItem = {

    id: await generateItemId(menu),

    name: name.trim(),

    category,

    price,

    description: description.trim(),

    isAvailable: true

  };

  menu.push(newItem);

  await saveMenu(menu);

  return newItem;

}

// Update menu item

export async function updateMenuItem(id, updates) {

  const menu = await readMenu();

  const index = menu.findIndex(item => item.id === id);

  if (index === -1) {

    throw new Error("Menu item not found.");

  }

  if (

    !updates ||

    typeof updates !== "object" ||

    Array.isArray(updates)

  ) {

    throw new Error("Updates must be a valid object.");

  }

  const allowedFields = [

    "name",

    "category",

    "price",

    "description",

    "isAvailable"

  ];

  const invalidFields = Object.keys(updates).filter(

    field => !allowedFields.includes(field)

  );

  if (invalidFields.length > 0) {

    throw new Error("Invalid update field.");

  }

  if (

    updates.name !== undefined &&

    !validateName(updates.name)

  ) {

    throw new Error("Invalid item name.");

  }

  if (

    updates.description !== undefined &&

    (

      typeof updates.description !== "string" ||

      !validateRequired(updates.description)

    )

  ) {

    throw new Error("Invalid description.");

  }

  if (

    updates.category !== undefined &&

    !categories.includes(updates.category)

  ) {

    throw new Error("Invalid category.");

  }

  if (

    updates.price !== undefined &&

    (

      typeof updates.price !== "number" ||

      !validatePrice(updates.price)

    )

  ) {

    throw new Error("Invalid price.");

  }

  if (

    updates.isAvailable !== undefined &&

    typeof updates.isAvailable !== "boolean"

  ) {

    throw new Error("Availability must be true or false.");

  }

  const updatedItem = {

    ...menu[index],

    ...updates,

    name: updates.name !== undefined

      ? updates.name.trim()

      : menu[index].name,

    description: updates.description !== undefined

      ? updates.description.trim()

      : menu[index].description,

    id

  };

  menu[index] = updatedItem;

  await saveMenu(menu);

  return updatedItem;

}

// Delete menu item

export async function deleteMenuItem(id) {

  const menu = await readMenu();

  const exists = menu.some(item => item.id === id);

  if (!exists) {

    throw new Error("Menu item not found.");

  }

  const updatedMenu = menu.filter(item => item.id !== id);

  await saveMenu(updatedMenu);

  return true;

}

// Deactivate menu item

export async function deactivateMenuItem(id) {

  return await updateMenuItem(id, {

    isAvailable: false

  });

}

// Change item availability

export async function setItemAvailability(id, available) {

  if (typeof available !== "boolean") {

    throw new Error("Availability must be true or false.");

  }

  return await updateMenuItem(id, {

    isAvailable: available

  });

}

// Search menu items by name

export async function searchMenuItems(searchText) {

  if (

    typeof searchText !== "string" ||

    !searchText.trim()

  ) {

    throw new Error("Search text must be a non-empty string.");

  }

  const menu = await readMenu();

  return menu.filter(item =>

    item.name

      .toLowerCase()

      .includes(searchText.trim().toLowerCase())

  );

}

// Display menu grouped by category

export async function displayMenu() {

  const menu = await readMenu();

  const groupedMenu = {};

  categories.forEach(category => {

    groupedMenu[category] = menu.filter(

      item => item.category === category

    );

  });

  Object.entries(groupedMenu).forEach(([category, items]) => {

    console.log(`\n--- ${category.toUpperCase()} ---`);

    items.forEach(item => {

      console.log(

        `${item.name} | ${item.price} AFN | ${

          item.isAvailable ? "Available" : "Unavailable"

        }`

      );

    });

  });

}
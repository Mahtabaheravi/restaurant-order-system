import {
    getAllMenuItems,
    addMenuItem,
    getItemById,
    updateMenuItem,
    deleteMenuItem,
    searchMenuItems,
    setItemAvailability
} from "./menuService.js";

// ==========================================
// MENU MANAGEMENT INTERFACE
// ==========================================

export async function run(rl) {

    async function ask(question) {
        return await rl.question(question);
    }

    function showMenuOptions() {
        console.log("\n========== MENU MANAGEMENT ==========");
        console.log("1. View All Menu Items");
        console.log("2. Add New Menu Item");
        console.log("3. Update Menu Item");
        console.log("4. Delete Menu Item");
        console.log("5. Search Menu Item");
        console.log("6. Change Item Availability");
        console.log("7. Back to Main Menu");
        console.log("=====================================");
    }

    while (true) {
        showMenuOptions();

        const choice = (await ask("\nSelect an option: ")).trim();

        try {
            switch (choice) {

                case "1": {
                    const items = await getAllMenuItems();

                    if (items.length === 0) {
                        console.log("\nNo menu items found.");
                        break;
                    }

                    console.log("\n========== ALL MENU ITEMS ==========");

                    items.forEach(item => {
                        console.log(`
ID: ${item.id}
Name: ${item.name}
Category: ${item.category}
Price: ${item.price} AFN
Description: ${item.description}
Availability: ${item.isAvailable ? "Available" : "Unavailable"}
-------------------------------------`);
                    });
                    break;
                }

                case "2": {
                    console.log("\n========== ADD MENU ITEM ==========");

                    const name = await ask("Item name: ");

                    console.log("Categories: starter, main, dessert, drink");

                    const category = (await ask("Category: "))
                        .trim().toLowerCase();

                    const priceInput = await ask("Price (AFN): ");
                    const price = Number(priceInput);

                    const description = await ask("Description: ");

                    const newItem = await addMenuItem(
                        name,
                        category,
                        price,
                        description
                    );

                    console.log("\nMenu item added successfully!");
                    console.log("Item ID:", newItem.id);
                    break;
                }

                case "3": {
                    console.log("\n========== UPDATE MENU ITEM ==========");

                    const id = (await ask("Enter item ID: ")).trim();

                    const item = await getItemById(id);

                    if (!item) {
                        console.log("\nMenu item not found.");
                        break;
                    }

                    console.log("\nLeave a field empty to keep its current value.");

                    const name = await ask(`Name (${item.name}): `);
                    const category = await ask(`Category (${item.category}): `);
                    const priceInput = await ask(`Price (${item.price}): `);
                    const description = await ask(`Description (${item.description}): `);

                    const updates = {};

                    if (name.trim()) updates.name = name;

                    if (category.trim()) {
                        updates.category = category.trim().toLowerCase();
                    }

                    if (priceInput.trim()) {
                        updates.price = Number(priceInput);
                    }

                    if (description.trim()) {
                        updates.description = description;
                    }

                    if (Object.keys(updates).length === 0) {
                        console.log("\nNo changes made.");
                        break;
                    }

                    await updateMenuItem(id, updates);

                    console.log("\nMenu item updated successfully!");
                    break;
                }

                case "4": {
                    console.log("\n========== DELETE MENU ITEM ==========");

                    const id = (await ask("Enter item ID: ")).trim();

                    const item = await getItemById(id);

                    if (!item) {
                        console.log("\nMenu item not found.");
                        break;
                    }

                    console.log(`Item: ${item.name}`);

                    const confirmation = (
                        await ask("Are you sure you want to delete it? (yes/no): ")
                    ).trim().toLowerCase();

                    if (confirmation === "yes") {
                        await deleteMenuItem(id);
                        console.log("\nMenu item deleted successfully!");
                    } else {
                        console.log("\nDeletion cancelled.");
                    }
                    break;
                }

                case "5": {
                    console.log("\n========== SEARCH MENU ITEM ==========");

                    const searchText = await ask("Enter item name: ");

                    const results = await searchMenuItems(searchText);

                    if (results.length === 0) {
                        console.log("\nNo matching items found.");
                        break;
                    }

                    console.log("\nSearch Results:");

                    results.forEach(item => {
                        console.log(
                            `${item.id} | ${item.name} | ${item.price} AFN | ${item.category}`
                        );
                    });
                    break;
                }

                case "6": {
                    console.log("\n========== CHANGE AVAILABILITY ==========");

                    const id = (await ask("Enter item ID: ")).trim();

                    const item = await getItemById(id);

                    if (!item) {
                        console.log("\nMenu item not found.");
                        break;
                    }

                    console.log("1. Available");
                    console.log("2. Unavailable");

                    const availability = (await ask("Select status: ")).trim();

                    if (availability !== "1" && availability !== "2") {
                        console.log("\nInvalid availability option.");
                        break;
                    }

                    const updatedItem = await setItemAvailability(
                        id,
                        availability === "1"
                    );

                    console.log(
                        `\n${updatedItem.name} is now ${
                            updatedItem.isAvailable ? "Available" : "Unavailable"
                        }.`
                    );
                    break;
                }

                case "7":
                    console.log("\nReturning to main menu...");
                    return;

                default:
                    console.log("\nInvalid option. Please select 1-7.");
            }

        } catch (error) {
            console.log("\nOperation failed:", error.message);
        }
    }
}
import { readData } from "./fileManager.js";

// Generate a unique ID
export function generateId(prefix = "ID", existingIds = [], digits = 4) {

    if (!Array.isArray(existingIds)) {
        throw new Error("Existing IDs must be an array.");
    }

    if (!/^[A-Z]+$/.test(prefix)) {
        throw new Error("Prefix must contain uppercase letters only.");
    }

    if (!Number.isInteger(digits) || digits < 1) {
        throw new Error("Digits must be a positive integer.");
    }

    let highestNumber = 0;

    existingIds.forEach(item => {

        const id = typeof item === "string"
            ? item
            : item?.id;

        if (typeof id !== "string") {
            return;
        }

        const match = id.match(
            new RegExp(`^${prefix}-(\\d+)$`)
        );

        if (match) {
            highestNumber = Math.max(
                highestNumber,
                Number(match[1])
            );
        }
    });

    const nextNumber = highestNumber + 1;

    return `${prefix}-${String(nextNumber).padStart(digits, "0")}`;
}

// Generate ID directly from a JSON file
export function generateIdFromFile(fileName, prefix = "ID", digits = 4) {

    const data = readData(fileName);

    return generateId(prefix, data, digits);
}
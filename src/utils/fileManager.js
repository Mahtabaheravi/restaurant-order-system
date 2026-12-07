import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_FOLDER = path.join(__dirname, "../data");

// Create data folder if it does not exist
if (!fs.existsSync(DATA_FOLDER)) {
    fs.mkdirSync(DATA_FOLDER, { recursive: true });
}

// Read data from JSON file
export function readData(fileName) {
    const filePath = path.join(DATA_FOLDER, fileName);

    try {
        if (!fs.existsSync(filePath)) {
            return [];
        }

        const data = fs.readFileSync(filePath, "utf8");

        if (data.trim() === "") {
            return [];
        }

        const parsedData = JSON.parse(data);

        if (!Array.isArray(parsedData)) {
            throw new Error("JSON data must be an array.");
        }

        return parsedData;

    } catch (error) {
        throw new Error(
            `Error reading ${fileName}: ${error.message}`
        );
    }
}

// Write data to JSON file
export function writeData(fileName, data) {
    const filePath = path.join(DATA_FOLDER, fileName);

    try {
        if (!Array.isArray(data)) {
            throw new Error("Data must be an array.");
        }

        fs.mkdirSync(DATA_FOLDER, { recursive: true });

        fs.writeFileSync(
            filePath,
            JSON.stringify(data, null, 4),
            "utf8"
        );

        return true;

    } catch (error) {
        throw new Error(
            `Error writing ${fileName}: ${error.message}`
        );
    }
}

// Check if a file exists
export function fileExists(fileName) {
    const filePath = path.join(DATA_FOLDER, fileName);

    return fs.existsSync(filePath);
}

// Create a JSON file if it does not exist
export function createFile(fileName) {
    const filePath = path.join(DATA_FOLDER, fileName);

    try {
        if (!fs.existsSync(filePath)) {
            fs.writeFileSync(
                filePath,
                JSON.stringify([], null, 4),
                "utf8"
            );
        }

        return true;

    } catch (error) {
        throw new Error(
            `Error creating ${fileName}: ${error.message}`
        );
    }
}

// Delete a JSON file
export function deleteFile(fileName) {
    const filePath = path.join(DATA_FOLDER, fileName);

    try {
        if (!fs.existsSync(filePath)) {
            return false;
        }

        fs.unlinkSync(filePath);

        return true;

    } catch (error) {
        throw new Error(
            `Error deleting ${fileName}: ${error.message}`
        );
    }
}
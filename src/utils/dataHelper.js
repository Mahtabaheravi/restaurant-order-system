// Get today's date
export function getToday() {
    return formatDate(new Date());
}

// Get current date and time
export function getCurrentDateTime() {
    return new Date().toISOString();
}

// Get current timestamp
export function getTimestamp() {
    return Date.now();
}

// Get order creation time
export function getOrderTime() {
    return getCurrentDateTime();
}

// Check if a date is valid
export function isValidDate(date) {
    if (date === null || date === undefined || date === "") {
        return false;
    }
    return !Number.isNaN(new Date(date).getTime());
}

// Format date as YYYY-MM-DD
export function formatDate(date) {
    const value = new Date(date);
    if (Number.isNaN(value.getTime())) {
        throw new Error("Invalid date provided.");
    }
    return value.toISOString().split("T")[0];
}

// Format date and time
export function formatDateTime(date) {
    const value = new Date(date);
    if (Number.isNaN(value.getTime())) {
        throw new Error("Invalid date provided.");
    }
    return value.toLocaleString();
}

// Calculate duration between two dates
export function getDuration(startDate, endDate) {
    if (!isValidDate(startDate) || !isValidDate(endDate)) {
        throw new Error("Invalid date provided.");
    }
    const start = new Date(startDate);
    const end = new Date(endDate);
    const difference = end.getTime() - start.getTime();
    const totalMinutes = Math.floor(Math.abs(difference) / (1000 * 60));
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;
    return {hours, minutes, totalMinutes, milliseconds: difference};
}

// Get duration in minutes
export function getDurationInMinutes(startDate, endDate) {
    return getDuration(startDate, endDate).totalMinutes;
}

// Get duration in seconds
export function getDurationInSeconds(startDate, endDate) {
    if (!isValidDate(startDate) || !isValidDate(endDate)) {
        throw new Error("Invalid date provided.");
    }
    const start = new Date(startDate);
    const end = new Date(endDate);
    return Math.floor(
        Math.abs(end.getTime() - start.getTime()) / 1000
    );
}
// Check if a date is today
export function isToday(date) {
    if (!isValidDate(date)) {
        return false;
    }
    return formatDate(date) === getToday();
}

// Get date difference in days
export function getDaysDifference(startDate, endDate) {
    if (!isValidDate(startDate) || !isValidDate(endDate)) {
        throw new Error("Invalid date provided.");
    }
    const start = new Date(startDate);
    const end = new Date(endDate);
    const difference = Math.abs(end.getTime() - start.getTime());
    return Math.floor(difference / (1000 * 60 * 60 * 24));
}

// Check if a date is in the past
export function isPastDate(date) {
    if (!isValidDate(date)) {
        return false;
    }
    return new Date(date).getTime() < Date.now();
}
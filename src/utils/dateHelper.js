export function getDateRange(period) {
    const now = new Date();
    const start = new Date(now);
    const end = new Date(now);
    if (period === "daily") {
        start.setHours(0, 0, 0, 0);
        end.setHours(23, 59, 59, 999);
    } 
    else if (period === "weekly") {
        const day = start.getDay();
        const difference = day === 0 ? 6 : day - 1;
        start.setDate(start.getDate() - difference);
        start.setHours(0, 0, 0, 0);
        end.setTime(start.getTime());
        end.setDate(end.getDate() + 6);
        end.setHours(23, 59, 59, 999);
    } 
    else if (period === "monthly") {
        start.setDate(1);
        start.setHours(0, 0, 0, 0);
        end.setMonth(end.getMonth() + 1, 0);
        end.setHours(23, 59, 59, 999);
    } 
    else {
        throw new Error("Invalid period. Use daily, weekly, or monthly.");
    }
    return { start, end };
}

//check whether a date belongs to a selected period
export function isWithinPeriod(date, period) {
    const dateValue = new Date(date);
    if (Number.isNaN(dateValue.getTime())) {
        return false;
    }
    const { start, end } = getDateRange(period);
    return dateValue >= start && dateValue <= end;
}
//get the hour from a date
export function getHour(date) {
    const dateValue = new Date(date);
    if (Number.isNaN(dateValue.getTime())) {
        return null;
    }
    return dateValue.getHours();
}

//get the weekday name from a date
export function getDayName(date) {
    const dateValue = new Date(date);
    if (Number.isNaN(dateValue.getTime())) {
        return null;
    }
    return dateValue.toLocaleDateString("en-US", {
        weekday: "long"
    });
}
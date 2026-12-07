const VALIDATION_MESSAGES = {
    price: "Price must be a positive number.",
    quantity: "Quantity must be a positive integer.",
    tableNumber: "Table number must be a positive integer.",
    name: "Name cannot be empty.",
    email: "Please enter a valid email address.",
    required: "This field is required.",
    amount: "Amount must be a positive number.",
    discount: "Discount must be between 0 and 100."
};
// Validate price
export function validatePrice(price) {
    return (
        price !== "" && price !== null &&
        price !== undefined && Number.isFinite(Number(price)) &&
        Number(price) > 0
    );
}

// Validate quantity
export function validateQuantity(quantity) {
    return (quantity !== "" && quantity !== null && Number.isInteger(Number(quantity)) && Number(quantity) > 0);
}

// Validate table number
export function validateTableNumber(tableNumber) {
    return (tableNumber !== "" && tableNumber !== null &&
        Number.isInteger(Number(tableNumber)) && Number(tableNumber) > 0
    );
}

// Validate name
export function validateName(name) {
    return (typeof name === "string" && name.trim().length > 0);
}

// Validate email
export function validateEmail(email) {
    if (typeof email !== "string") {
        return false;
    }
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

// Validate required fields
export function validateRequired(value) {
    return (value !== undefined && value !== null && String(value).trim() !== "");
}

// Validate amount
export function validateAmount(amount) {
    return validatePrice(amount);
}

// Validate discount percentage
export function validateDiscount(discount) {
    return (discount !== "" && discount !== null && Number.isFinite(Number(discount)) &&
        Number(discount) >= 0 && Number(discount) <= 100);
}

// Validate payment method
export function validatePaymentMethod(method) {
    const validMethods = ["Cash", "Card", "Online"];
    return validMethods.includes(method);
}

// Validate order status
export function validateOrderStatus(status) {
    const validStatuses = ["placed", "preparing", "ready", "served", "cancelled"];
    return validStatuses.includes(status);
}
// Validate menu item
export function validateItem(item) {
    const errors = [];
    if (!item || typeof item !== "object") {
        return {
            isValid: false,
            errors: ["Invalid item data"]
        };
    }
    if (!validateName(item.name)) {
        errors.push(VALIDATION_MESSAGES.name);
    }
    if (!validatePrice(item.price)) {
        errors.push(VALIDATION_MESSAGES.price);
    }
    return {
        isValid: errors.length === 0, errors
    };
}

// Validate multiple fields
export function validateFields(data, rules) {
    const errors = [];
    for (const field in rules) {
        const value = data[field];
        for (const rule of rules[field]) {
            if (!rule.validate(value)) {
                errors.push(rule.message);
            }
        }
    }

    return {
        isValid: errors.length === 0, errors
    };
}

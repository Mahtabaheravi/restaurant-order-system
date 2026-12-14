import { getAllOrders } from "../orders/orderService.js";
import { getAllBills, getUnpaidBills } from "../billing/billService.js";
import { getAllMenuItems } from "../menu/menuService.js";
import {isWithinPeriod, getHour, getDayName} from "../../utils/dateHelper.js";
//get paid bills for a selected period
function getPaidBillsByPeriod(period) {
    return getAllBills().filter(bill => bill.status === "paid" && isWithinPeriod(bill.paidAt || bill.createdAt, period));
}
//daily, weekly, or monthly sales summary
export function getSalesSummary(period) {
    const bills = getPaidBillsByPeriod(period);
    const totalSales = bills.reduce((sum, bill) => sum + Number(bill.total || 0), 0);
    const averageOrderValue = bills.length > 0 ? totalSales / bills.length : 0;
    return { period, totalOrders: bills.length, totalSales: Number(totalSales.toFixed(2)),
        averageOrderValue: Number(averageOrderValue.toFixed(2))
    };
}
//get the most and least popular dishes
export function getPopularDishes() {
    const orders = getAllOrders().filter(order => order.status === "served");
    const dishCounts = {};
    orders.forEach(order => {
        order.items.forEach(item => {
            if (!dishCounts[item.itemId]) {
                dishCounts[item.itemId] = {itemId: item.itemId, name: item.name, quantity: 0};
            }
            dishCounts[item.itemId].quantity += item.quantity;
        });
    });
    const dishes = Object.values(dishCounts).sort((a, b) => b.quantity - a.quantity);
    return {mostPopular: dishes.length > 0 ? dishes[0] : null,
        leastPopular: dishes.length > 0 ? dishes[dishes.length - 1] : null,
        allDishes: dishes
    };
}
//calculate revenue for each menu category
export async function getRevenueByCategory() {
    const orders = getAllOrders().filter(order => order.status === "served");
    const menuItems = await getAllMenuItems();
    const categoryRevenue = {};
    menuItems.forEach(item => {
        if (!categoryRevenue[item.category]) {
            categoryRevenue[item.category] = 0;
        }
    });
    orders.forEach(order => {
        order.items.forEach(orderItem => {
            const menuItem = menuItems.find(item => item.id === orderItem.itemId);
            if (menuItem) {
                categoryRevenue[menuItem.category] += orderItem.price * orderItem.quantity;
            }
        });
    });
    return Object.entries(categoryRevenue).map(([category, revenue]) => ({
        category,
        revenue: Number(revenue.toFixed(2))
    }));
}
//find the busiest hours
export function getBusiestHours() {
    const orders = getAllOrders().filter(order => order.status !== "cancelled");
    const hourCounts = {};
    orders.forEach(order => {
        const hour = getHour(order.createdAt);
        if (hour === null) return;
        hourCounts[hour] = (hourCounts[hour] || 0) + 1;
    });
    return Object.entries(hourCounts)
        .map(([hour, count]) => ({hour: `${String(hour).padStart(2, "0")}:00`, orders: count}))
        .sort((a, b) => b.orders - a.orders);
}
//find the busiest days
export function getBusiestDays() {
    const orders = getAllOrders().filter(order => order.status !== "cancelled");
    const dayCounts = {};
    orders.forEach(order => {
        const day = getDayName(order.createdAt);
        if (day === null) return;
        dayCounts[day] = (dayCounts[day] || 0) + 1;
    });
    return Object.entries(dayCounts)
        .map(([day, count]) => ({day, orders: count}))
        .sort((a, b) => b.orders - a.orders);
}

//calculate total discounts and taxes
export function getFinancialSummary() {
    const bills = getAllBills();
    const totalDiscounts = bills.reduce((sum, bill) => sum + Number(bill.discountAmount || 0), 0);
    const totalTax = bills.reduce((sum, bill) => sum + Number(bill.taxAmount || 0),0);
    const paidBills = bills.filter(bill => bill.status === "paid");
    const totalPaidRevenue = paidBills.reduce((sum, bill) => sum + Number(bill.total || 0),0);
    return {totalBills: bills.length,
        paidBills: paidBills.length,
        unpaidBills: getUnpaidBills().length,
        totalDiscounts: Number(totalDiscounts.toFixed(2)),
        totalTax: Number(totalTax.toFixed(2)),
        totalPaidRevenue: Number(totalPaidRevenue.toFixed(2))
    };
}

//get a complete report
export async function getCompleteReport() {
    return {
        dailySales: getSalesSummary("daily"),
        weeklySales: getSalesSummary("weekly"),
        monthlySales: getSalesSummary("monthly"),
        popularDishes: getPopularDishes(),
        categoryRevenue: await getRevenueByCategory(),
        busiestHours: getBusiestHours(),
        busiestDays: getBusiestDays(),
        financialSummary: getFinancialSummary()
    };
}

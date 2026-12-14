import {getSalesSummary, getPopularDishes, getRevenueByCategory,
    getBusiestHours, getBusiestDays, getFinancialSummary
} from "./reportService.js";
import { getUnpaidBills } from "../billing/billService.js";
//display sales report
function displaySalesReport(period) {
    const report = getSalesSummary(period);
    console.log(`\n========== ${period.toUpperCase()} SALES REPORT ==========`);
    console.log(`Total Paid Orders: ${report.totalOrders}`);
    console.log(`Total Sales: ${report.totalSales.toFixed(2)} AFN`);
    console.log(`Average Order Value: ${report.averageOrderValue.toFixed(2)} AFN`);
    console.log("========================================");
}
//display popular dishes
function displayPopularDishes() {
    const report = getPopularDishes();
    console.log("\n========== POPULAR DISHES ==========");
    if (!report.mostPopular) {
        console.log("No served orders found");
        return;
    }
    console.log(`Most Popular: ${report.mostPopular.name} (${report.mostPopular.quantity} sold)`);
    console.log(`Least Popular: ${report.leastPopular.name} (${report.leastPopular.quantity} sold)`);
    console.log("\n---------- ALL DISHES --------------");
    report.allDishes.forEach((dish, index) => {
        console.log(`${index + 1}. ${dish.name} | Quantity Sold: ${dish.quantity}`);
    });
    console.log("====================================");
}
//display revenue by category
async function displayCategoryRevenue() {
    const categories = await getRevenueByCategory();
    console.log("\n========== REVENUE BY CATEGORY ==========");
    if (categories.length === 0) {
        console.log("No category data found");
        return;
    }
    categories.forEach(category => {
        console.log(`${category.category} | ${category.revenue.toFixed(2)} AFN`);
    });
    console.log("=========================================");
}
//display busiest hours and days
function displayBusyTimes() {
    const hours = getBusiestHours();
    const days = getBusiestDays();
    console.log("\n========== BUSIEST HOURS ==========");
    if (hours.length === 0) {
        console.log("No order data found");
    } else {
        hours.forEach((item, index) => {
            console.log(`${index + 1}. ${item.hour} | ${item.orders} orders`);
        });
    }
    console.log("\n========== BUSIEST DAYS ==========");
    if (days.length === 0) {
        console.log("No order data found");
    } else {
        days.forEach((item, index) => {
            console.log(`${index + 1}. ${item.day} | ${item.orders} orders`);
        });
    }
    console.log("==================================");
}
//display financial summary
function displayFinancialSummary() {
    const report = getFinancialSummary();
    console.log("\n========== FINANCIAL SUMMARY ==========");
    console.log(`Total Bills: ${report.totalBills}`);
    console.log(`Paid Bills: ${report.paidBills}`);
    console.log(`Unpaid Bills: ${report.unpaidBills}`);
    console.log(`Total Discounts: ${report.totalDiscounts.toFixed(2)} AFN`);
    console.log(`Total Tax: ${report.totalTax.toFixed(2)} AFN`);
    console.log(`Total Paid Revenue: ${report.totalPaidRevenue.toFixed(2)} AFN`);
    console.log("=======================================");
}
//display unpaid bills
function displayUnpaidBills() {
    const bills = getUnpaidBills();
    console.log("\n========== UNPAID BILLS ==========");
    if (bills.length === 0) {
        console.log("There are no unpaid bills");
        return;
    }
    let totalUnpaid = 0;
    bills.forEach((bill, index) => {
        console.log(`\n${index + 1}. Bill ID: ${bill.id}`);
        console.log(`   Order ID: ${bill.orderId}`);
        console.log(`   Amount: ${Number(bill.total || 0).toFixed(2)} AFN`);
        totalUnpaid += Number(bill.total || 0);
    });
    console.log("\n----------------------------------");
    console.log(`Total Unpaid Amount: ${totalUnpaid.toFixed(2)} AFN`);
    console.log("==================================");
}
//display reports menu
function showReportsMenu() {
    console.log("\n========== REPORTS & ANALYTICS ==========");
    console.log("1. Daily Sales Report");
    console.log("2. Weekly Sales Report");
    console.log("3. Monthly Sales Report");
    console.log("4. Popular Dishes");
    console.log("5. Revenue by Category");
    console.log("6. Busiest Hours and Days");
    console.log("7. Financial Summary");
    console.log("8. Unpaid Bills");
    console.log("9. Back to Main Menu");
    console.log("=========================================");
}
//main reports interface
export async function run(rl) {
    let running = true;
    while (running) {
        showReportsMenu();
        const choice = (await rl.question("Select an option: ")).trim();
        try {
            switch (choice) {
                case "1":
                    displaySalesReport("daily");
                    break;
                case "2":
                    displaySalesReport("weekly");
                    break;
                case "3":
                    displaySalesReport("monthly");
                    break;
                case "4":
                    displayPopularDishes();
                    break;
                case "5":
                    await displayCategoryRevenue();
                    break;
                case "6":
                    displayBusyTimes();
                    break;
                case "7":
                    displayFinancialSummary();
                    break;
                case "8":
                    displayUnpaidBills();
                    break;
                case "9":
                    running = false;
                    console.log("\nReturning to main menu...");
                    break;
                default:
                    console.log("\nInvalid choice. Please select 1-9.");
            }
        } catch (error) {
            console.log(`\nError: ${error.message}`);
        }
    }
}

const Expense = require("../models/Expense");

// Add a new expense
const addExpense = async (req, res) => {
    try {
        const { title, amount, category, date } = req.body;

        // Basic validation
        if (!title || !amount || !category || !date) {
            return res.status(400).json({
                message: "Please provide all expense details"
            });
        }

        // Validate amount
        if (Number(amount) <= 0 || !Number.isFinite(Number(amount))) {
            return res.status(400).json({
                message: "Amount must be greater than zero"
            });
        }

        // Create a new expense
        const newExpense = new Expense({
            title,
            amount,
            category,
            date
        });

        // Save expense in MongoDB
        const savedExpense = await newExpense.save();

        res.status(201).json({
            message: "Expense added successfully",
            expense: savedExpense
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};


// Get all expenses

const getExpenses = async (req, res) => {
    try {
        // Get search and filter values from URL
        const { search, category, startDate, endDate } = req.query;

        // Create an empty filter object
        let filter = {};

        // Search by title
        if (search) {
            filter.title = {
                $regex: search,
                $options: "i"
            };
        }

        // Filter by category
        if (category) {
            filter.category = category;
        }

        // Filter by date range
        if (startDate || endDate) {
            filter.date = {};

            if (startDate) {
                filter.date.$gte = new Date(startDate);
            }

            if (endDate) {
                const end = new Date(endDate);
                end.setHours(23, 59, 59, 999);
                filter.date.$lte = end;
            }
        }

        // Find matching expenses
        const expenses = await Expense.find(filter).sort({ date: -1 });

        res.status(200).json({
            message: "Expenses fetched successfully",
            count: expenses.length,
            expenses
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

// Update an existing expense
const updateExpense = async (req, res) => {
    try {
        const { id } = req.params;

        const updatedExpense = await Expense.findByIdAndUpdate(
            id,
            req.body,
            {
                new: true,
                runValidators: true
            }
        );

        if (!updatedExpense) {
            return res.status(404).json({
                message: "Expense not found"
            });
        }

        res.status(200).json({
            message: "Expense updated successfully",
            expense: updatedExpense
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};
// Delete an expense
const deleteExpense = async (req, res) => {
    try {
        const { id } = req.params;

        const deletedExpense = await Expense.findByIdAndDelete(id);

        if (!deletedExpense) {
            return res.status(404).json({
                message: "Expense not found"
            });
        }

        res.status(200).json({
            message: "Expense deleted successfully",
            expense: deletedExpense
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};


const getExpenseSummary = async (req, res) => {
    try {
        // Calculate total spending
        const totalResult = await Expense.aggregate([
            {
                $group: {
                    _id: null,
                    total: { $sum: "$amount" }
                }
            }
        ]);

        const totalSpending = totalResult.length > 0
            ? totalResult[0].total
            : 0;

        // Get current month start and end dates
        const now = new Date();

        const startOfMonth = new Date(
            now.getFullYear(),
            now.getMonth(),
            1
        );

        const startOfNextMonth = new Date(
            now.getFullYear(),
            now.getMonth() + 1,
            1
        );

        // Calculate current month spending
        const monthlyResult = await Expense.aggregate([
            {
                $match: {
                    date: {
                        $gte: startOfMonth,
                        $lt: startOfNextMonth
                    }
                }
            },
            {
                $group: {
                    _id: null,
                    total: { $sum: "$amount" }
                }
            }
        ]);

        const monthlySpending = monthlyResult.length > 0
            ? monthlyResult[0].total
            : 0;

        // Calculate category-wise spending
        const categorySummary = await Expense.aggregate([
            {
                $group: {
                    _id: "$category",
                    total: { $sum: "$amount" }
                }
            }
        ]);

        res.status(200).json({
            totalSpending,
            monthlySpending,
            categorySummary
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};


module.exports = {
    addExpense,
    getExpenses,
    updateExpense,
    deleteExpense,
    getExpenseSummary
};

const express = require("express");

const router = express.Router();

// Import controller functions
const {
    addExpense,
    getExpenses,
    updateExpense,
    deleteExpense,
    getExpenseSummary
} = require("../controllers/expenseController");

// POST API - Add a new expense
router.post("/", addExpense);

// GET API - Get all expenses
router.get("/", getExpenses);
router.post("/", addExpense);
router.get("/", getExpenses);
router.get("/summary", getExpenseSummary);
router.put("/:id", updateExpense);
router.delete("/:id", deleteExpense);

// PUT API - Update an existing expense
router.put("/:id", updateExpense);

// DELETE API - Delete an expense
router.delete("/:id", deleteExpense);

module.exports = router;

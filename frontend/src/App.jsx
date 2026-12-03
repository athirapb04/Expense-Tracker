
import { useState, useEffect } from "react";
import "./App.css";

import {
  getExpenses,
  addExpense,
  updateExpense,
  deleteExpense,
  getExpenseSummary
} from "./api/expenseApi";

function App() {
  // Expense data from MongoDB
  const [expenses, setExpenses] = useState([]);

  // Loading and error states
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Summary data from backend
  const [summary, setSummary] = useState({
    totalSpending: 0,
    monthlySpending: 0,
    categorySummary: []
  });

  // Form states
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("Food");
  const [date, setDate] = useState("");
  const [editingId, setEditingId] = useState(null);

  // Search and filter states
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const categories = ["Food", "Travel", "Bills", "Shopping", "Other"];

  // Fetch expenses and summary from backend
  const fetchData = async () => {
    try {
      setLoading(true);
      setError("");

      const expenseResponse = await getExpenses();
      const summaryResponse = await getExpenseSummary();

      // Convert MongoDB data into a format suitable for the UI
      const formattedExpenses = expenseResponse.data.expenses.map(
        (expense) => ({
          ...expense,
          date: expense.date
            ? expense.date.slice(0, 10)
            : ""
        })
      );

      setExpenses(formattedExpenses);
      setSummary(summaryResponse.data);

    } catch (error) {
      console.error("Error fetching data:", error);
      setError(
        "Unable to load expenses. Please check whether the backend and MongoDB are running."
      );
    } finally {
      setLoading(false);
    }
  };

  // Fetch data when the dashboard loads
  useEffect(() => {
    fetchData();
  }, []);

  // Reset form
  const resetForm = () => {
    setTitle("");
    setAmount("");
    setCategory("Food");
    setDate("");
    setEditingId(null);
    setShowForm(false);
  };

  // Open add form
  const openAddForm = () => {
    resetForm();
    setShowForm(true);
  };

  // Add or update expense
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (
      !title.trim() ||
      !amount ||
      Number(amount) <= 0 ||
      !date
    ) {
      alert("Please enter valid expense details.");
      return;
    }

    const expenseData = {
      title: title.trim(),
      amount: Number(amount),
      category,
      date
    };

    try {
      if (editingId) {
        // Update existing expense in MongoDB
        await updateExpense(editingId, expenseData);
        alert("Expense updated successfully!");
      } else {
        // Add new expense to MongoDB
        await addExpense(expenseData);
        alert("Expense added successfully!");
      }

      resetForm();

      // Refresh dashboard with latest database data
      await fetchData();

    } catch (error) {
      console.error("Error saving expense:", error);

      alert(
        error.response?.data?.message ||
        "Unable to save expense. Please try again."
      );
    }
  };

  // Edit expense
  const handleEdit = (expense) => {
    setEditingId(expense._id);
    setTitle(expense.title);
    setAmount(String(expense.amount));
    setCategory(expense.category);
    setDate(expense.date);
    setShowForm(true);
  };

  // Delete expense
  const handleDelete = async (id) => {
    if (
      window.confirm(
        "Are you sure you want to delete this expense?"
      )
    ) {
      try {
        await deleteExpense(id);

        alert("Expense deleted successfully!");

        await fetchData();

      } catch (error) {
        console.error("Error deleting expense:", error);

        alert(
          error.response?.data?.message ||
          "Unable to delete expense."
        );
      }
    }
  };

  // Search, category and date filtering
  const filteredExpenses = expenses.filter((expense) => {
    const matchesSearch = expense.title
      .toLowerCase()
      .includes(searchTerm.toLowerCase());

    const matchesCategory =
      selectedCategory === "All" ||
      expense.category === selectedCategory;

    const matchesStartDate =
      !startDate || expense.date >= startDate;

    const matchesEndDate =
      !endDate || expense.date <= endDate;

    return (
      matchesSearch &&
      matchesCategory &&
      matchesStartDate &&
      matchesEndDate
    );
  });

  // Category-wise spending
  const categoryTotals = categories.map((categoryName) => {
    const categoryData = summary.categorySummary.find(
      (item) => item._id === categoryName
    );

    return {
      category: categoryName,
      total: categoryData ? categoryData.total : 0
    };
  });

  // Currency formatting
  const formatAmount = (value) =>
    Number(value || 0).toLocaleString("en-IN");

  return (
    <div className="dashboard">

      {/* Header */}
      <header className="header">
        <div>
          <h1>Expense Tracker</h1>
          <p>Manage your money wisely</p>
        </div>

        <button
          className="add-button"
          onClick={openAddForm}
        >
          + Add Expense
        </button>
      </header>

      {/* Loading message */}
      {loading && (
        <p className="loading-message">
          Loading your expenses...
        </p>
      )}

      {/* Error message */}
      {error && (
        <p className="error-message">
          {error}
          <button onClick={fetchData}>
            Retry
          </button>
        </p>
      )}

      {!loading && !error && (
        <>

          {/* Add and Edit Form */}
          {showForm && (
            <section className="form-section">
              <h2>
                {editingId
                  ? "Edit Expense"
                  : "Add New Expense"}
              </h2>

              <form onSubmit={handleSubmit}>
                <label>Expense Title</label>

                <input
                  type="text"
                  placeholder="Enter expense title"
                  value={title}
                  onChange={(e) =>
                    setTitle(e.target.value)
                  }
                  required
                />

                <label>Amount (₹)</label>

                <input
                  type="number"
                  placeholder="Enter amount"
                  value={amount}
                  onChange={(e) =>
                    setAmount(e.target.value)
                  }
                  min="0.01"
                  step="0.01"
                  required
                />

                <label>Category</label>

                <select
                  value={category}
                  onChange={(e) =>
                    setCategory(e.target.value)
                  }
                >
                  {categories.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>

                <label>Date</label>

                <input
                  type="date"
                  value={date}
                  onChange={(e) =>
                    setDate(e.target.value)
                  }
                  required
                />

                <div className="form-buttons">
                  <button
                    type="submit"
                    className="save-button"
                  >
                    {editingId
                      ? "Update Expense"
                      : "Save Expense"}
                  </button>

                  <button
                    type="button"
                    className="cancel-button"
                    onClick={resetForm}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </section>
          )}

          {/* Summary Cards */}
          <section className="summary-container">

            <div className="summary-card">
              <h3>Total Expenses</h3>

              <h2>
                ₹{formatAmount(summary.totalSpending)}
              </h2>

              <p>Overall spending</p>
            </div>

            <div className="summary-card">
              <h3>This Month</h3>

              <h2>
                ₹{formatAmount(summary.monthlySpending)}
              </h2>

              <p>Current month spending</p>
            </div>

            <div className="summary-card">
              <h3>Total Transactions</h3>

              <h2>{expenses.length}</h2>

              <p>Recorded expenses</p>
            </div>

          </section>

          {/* Category Breakdown */}
          <section className="expenses-section">
            <h2>Category-wise Spending</h2>

            <table>
              <thead>
                <tr>
                  <th>Category</th>
                  <th>Total Spent</th>
                </tr>
              </thead>

              <tbody>
                {categoryTotals.map((item) => (
                  <tr key={item.category}>
                    <td>{item.category}</td>

                    <td>
                      ₹{formatAmount(item.total)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>

          {/* Expense List */}
          <section className="expenses-section">
            <h2>Recent Expenses</h2>

            {/* Search and Category Filter */}
            <div className="filters">
              <input
                type="text"
                placeholder="Search by title..."
                value={searchTerm}
                onChange={(e) =>
                  setSearchTerm(e.target.value)
                }
              />

              <select
                value={selectedCategory}
                onChange={(e) =>
                  setSelectedCategory(e.target.value)
                }
              >
                <option value="All">
                  All Categories
                </option>

                {categories.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            {/* Date Filters */}
            <div className="date-filters">

              <div>
                <label>From Date</label>

                <input
                  type="date"
                  value={startDate}
                  max={endDate || undefined}
                  onChange={(e) =>
                    setStartDate(e.target.value)
                  }
                />
              </div>

              <div>
                <label>To Date</label>

                <input
                  type="date"
                  value={endDate}
                  min={startDate || undefined}
                  onChange={(e) =>
                    setEndDate(e.target.value)
                  }
                />
              </div>

              <button
                className="clear-button"
                onClick={() => {
                  setSearchTerm("");
                  setSelectedCategory("All");
                  setStartDate("");
                  setEndDate("");
                }}
              >
                Clear Filters
              </button>

            </div>

            {/* Expense Table */}
            <table>
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Category</th>
                  <th>Date</th>
                  <th>Amount</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredExpenses.length > 0 ? (
                  filteredExpenses.map((expense) => (
                    <tr key={expense._id}>
                      <td>{expense.title}</td>

                      <td>{expense.category}</td>

                      <td>{expense.date}</td>

                      <td>
                        ₹{formatAmount(expense.amount)}
                      </td>

                      <td className="action-buttons">

                        <button
                          className="edit-button"
                          onClick={() =>
                            handleEdit(expense)
                          }
                        >
                          Edit
                        </button>

                        <button
                          className="delete-button"
                          onClick={() =>
                            handleDelete(expense._id)
                          }
                        >
                          Delete
                        </button>

                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan="5"
                      className="no-expenses"
                    >
                      No expenses found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>

          </section>

        </>
      )}

    </div>
  );
}

export default App;

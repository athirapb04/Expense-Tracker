# Expense Tracker 💰

A full-stack Expense Tracker application that helps users manage their daily expenses, monitor spending, and understand their spending patterns.

## Features

- Add new expenses
- View all expenses
- Edit existing expenses
- Delete expenses
- Search expenses by title
- Filter expenses by category and date range
- View total and monthly spending
- View category-wise spending summary
- Responsive user interface

## Technologies Used

### Frontend
- React.js
- JavaScript
- CSS
- Axios
- Vite

### Backend
- Node.js
- Express.js
- REST API

### Database
- MongoDB
- Mongoose

## Project Structure

```text
Expense-Tracker/
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── models/
│   ├── routes/
│   └── server.js
├── frontend/
│   └── src/
└── postman/
```

## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/athirapb04/Expense-Tracker.git
cd Expense-Tracker
```

### 2. Backend setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/expense_tracker
```

Start the backend:

```bash
npm run dev
```

### 3. Frontend setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/expenses | Get all expenses |
| POST | /api/expenses | Add an expense |
| GET | /api/expenses/:id | Get one expense |
| PUT | /api/expenses/:id | Update an expense |
| DELETE | /api/expenses/:id | Delete an expense |
| GET | /api/expenses/summary | Get expense summary |

## Expense Categories

- Food
- Travel
- Bills
- Shopping
- Other

## Author

Athira P.B.

GitHub: https://github.com/athirapb04
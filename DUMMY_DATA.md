# DUMMY_DATA.md

# Smart Expense Tracker

## Dummy Data & Mock Dataset

Version 2.0

---

# Project Overview

This file contains realistic mock data for frontend development and testing.

Purpose

* Populate UI Components
* Test Dashboard
* Render Charts
* Verify Filters
* Test Search
* Demonstrate Responsive Layout

---

# User Profile

```json
{
  "name": "Prathamesh Patil",
  "email": "prathamesh@example.com",
  "currency": "INR",
  "theme": "Dark",
  "language": "English",
  "avatar": "assets/images/avatar.png"
}
```

---

# Income Categories

```json
[
  "Salary",
  "Freelancing",
  "Business",
  "Investment",
  "Bonus",
  "Gift",
  "Refund",
  "Other"
]
```

---

# Expense Categories

```json
[
  "Food",
  "Shopping",
  "Travel",
  "Education",
  "Medical",
  "Bills",
  "Entertainment",
  "Rent",
  "EMI",
  "Fuel",
  "Groceries",
  "Other"
]
```

---

# Transactions

```json
[
  {
    "id": 1,
    "title": "Monthly Salary",
    "amount": 50000,
    "type": "income",
    "category": "Salary",
    "date": "2026-06-01",
    "notes": "June Salary"
  },
  {
    "id": 2,
    "title": "Netflix",
    "amount": 649,
    "type": "expense",
    "category": "Entertainment",
    "date": "2026-06-03",
    "notes": "Subscription"
  },
  {
    "id": 3,
    "title": "Groceries",
    "amount": 3500,
    "type": "expense",
    "category": "Food",
    "date": "2026-06-05",
    "notes": "Monthly Grocery"
  },
  {
    "id": 4,
    "title": "Freelance Project",
    "amount": 18000,
    "type": "income",
    "category": "Freelancing",
    "date": "2026-06-10",
    "notes": "Website Design"
  },
  {
    "id": 5,
    "title": "Fuel",
    "amount": 2200,
    "type": "expense",
    "category": "Travel",
    "date": "2026-06-12",
    "notes": "Bike Fuel"
  },
  {
    "id": 6,
    "title": "Electricity Bill",
    "amount": 1850,
    "type": "expense",
    "category": "Bills",
    "date": "2026-06-15",
    "notes": "Monthly Bill"
  },
  {
    "id": 7,
    "title": "Stock Dividend",
    "amount": 2500,
    "type": "income",
    "category": "Investment",
    "date": "2026-06-18",
    "notes": "Dividend Income"
  },
  {
    "id": 8,
    "title": "Medical Checkup",
    "amount": 1200,
    "type": "expense",
    "category": "Medical",
    "date": "2026-06-20",
    "notes": "Routine Checkup"
  },
  {
    "id": 9,
    "title": "Online Shopping",
    "amount": 4999,
    "type": "expense",
    "category": "Shopping",
    "date": "2026-06-22",
    "notes": "Headphones"
  },
  {
    "id": 10,
    "title": "Bonus",
    "amount": 10000,
    "type": "income",
    "category": "Bonus",
    "date": "2026-06-25",
    "notes": "Performance Bonus"
  }
]
```

---

# Dashboard Statistics

```json
{
  "totalIncome": 80500,
  "totalExpense": 14398,
  "currentBalance": 66102,
  "monthlyIncome": 80500,
  "monthlyExpense": 14398,
  "savings": 66102,
  "savingsRate": "82%"
}
```

---

# Expense by Category

```json
[
  { "category": "Food", "amount": 3500 },
  { "category": "Shopping", "amount": 4999 },
  { "category": "Travel", "amount": 2200 },
  { "category": "Bills", "amount": 1850 },
  { "category": "Medical", "amount": 1200 },
  { "category": "Entertainment", "amount": 649 }
]
```

---

# Monthly Analytics

```json
[
  { "month": "Jan", "income": 60000, "expense": 18000 },
  { "month": "Feb", "income": 55000, "expense": 21000 },
  { "month": "Mar", "income": 72000, "expense": 26000 },
  { "month": "Apr", "income": 65000, "expense": 23000 },
  { "month": "May", "income": 70000, "expense": 24000 },
  { "month": "Jun", "income": 80500, "expense": 14398 }
]
```

---

# User Settings

```json
{
  "theme": "dark",
  "currency": "INR",
  "notifications": true,
  "autoSave": true,
  "language": "English"
}
```

---

# Notifications

```json
[
  "Transaction Added Successfully",
  "Transaction Updated",
  "Transaction Deleted",
  "Data Imported Successfully",
  "Data Exported Successfully",
  "Theme Changed to Dark Mode"
]
```

---

# Empty State

```json
{
  "title": "No Transactions Yet",
  "description": "Start by adding your first income or expense to see analytics and insights."
}
```

---

# Chart Colors

```json
[
  "#2563EB",
  "#22C55E",
  "#F59E0B",
  "#EF4444",
  "#8B5CF6",
  "#06B6D4",
  "#EC4899",
  "#14B8A6"
]
```

---

# Testing Scenarios

* Add a new income transaction
* Add a new expense transaction
* Edit an existing transaction
* Delete a transaction
* Search by title
* Filter by category
* Filter by date
* Switch between Dark and Light mode
* Export JSON data
* Import JSON data
* Verify dashboard statistics update
* Verify charts update automatically

---

# Expected Result

The UI should always display realistic financial data, smooth chart animations, responsive layouts, and a premium 3D fintech experience using the above dataset.

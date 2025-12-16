# Bahari Stationary - Full Stack

This project contains a React Frontend and a Node.js/Express Backend.

## 1. Frontend (Browser Preview)
The frontend is currently running in the browser using a **Mock Database Service** (`services/mockDatabase.ts`). This allows you to test the UI, checkout flow, and admin dashboard without setting up a server.

## 2. Backend (Node.js + MongoDB)
The backend code is located in the `backend/` folder. It provides a real REST API connected to MongoDB.

### Setup Instructions

1.  **Navigate to backend folder:**
    ```bash
    cd backend
    ```

2.  **Install Dependencies:**
    ```bash
    npm install
    ```

3.  **Database Configuration:**
    Ensure you have MongoDB installed locally or use MongoDB Atlas.
    Create a `.env` file in `backend/` if needed, or default settings will use `mongodb://localhost:27017/bahari`.

4.  **Run Server:**
    ```bash
    npm start
    ```
    The server will start on `http://localhost:5000`.

### Connecting Frontend to Real Backend

1.  Open `services/api.ts`.
2.  Change line 6:
    ```typescript
    const USE_REAL_BACKEND = true; 
    ```
3.  Ensure your Node.js server is running on port 5000.
4.  The frontend will now fetch data from your real MongoDB database instead of the mock LocalStorage.

## Features Implemented
- **User Auth:** Login/Register with JSON Web Tokens (JWT structure prepared).
- **Products:** CRUD operations, Stock Management.
- **Orders:** Order creation, status updates, inventory deduction.
- **Coupons:** Discount management.

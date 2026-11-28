# Ammamma's Pickles — AWT Mini Project

A beginner-friendly full-stack pickle shop using HTML, CSS, JavaScript, Node.js, Express and MongoDB.

## Requirements
- Node.js LTS and npm
- VS Code
- MongoDB Atlas account (or local MongoDB)
- A modern browser

## 1. Configure the backend
Open a terminal in `backend` and run:
```bash
npm install
```
Copy `.env.example` to `.env` and fill in your MongoDB connection string.
Then run:
```bash
npm run dev
```
The API runs at http://localhost:5000. Test `http://localhost:5000/api/health`.

## 2. Run the frontend
Open `frontend/index.html` with VS Code Live Server, or serve the folder with:
```bash
npx serve frontend
```
The frontend calls `http://localhost:5000` by default. If your backend URL changes, edit `API_BASE` in `frontend/js/app.js`.

## 3. MongoDB Atlas
1. Create a free/available cluster at https://www.mongodb.com/atlas.
2. Create a database user and password.
3. In Network Access, allow your development IP address.
4. Copy the Node.js connection string and replace `<password>`.
5. Put it in `backend/.env` as `MONGODB_URI=...`.
6. Restart the backend. On first start, sample products are inserted automatically if the products collection is empty.

## 4. Test
- Open the website.
- Add products to cart.
- Open cart and change quantities.
- Checkout with customer name, phone and address.
- The order is stored in MongoDB and visible through `GET /api/orders` (for project demonstration only; do not expose this route publicly in a real store).

## Project folders
- `frontend/`: website UI
- `backend/`: REST API and MongoDB models

## Important before submission
- Replace demo phone/email/address with real business details or remove them.
- Use real product prices and photos only after confirming them.
- Add authentication before using any admin/order-management feature in a real business.
- Never upload `.env` or database passwords to GitHub.

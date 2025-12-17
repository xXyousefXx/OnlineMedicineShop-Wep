# PharmaCare Online Medicine Shop

## Overview
PharmaCare is an online medicine shop web application built with Node.js/Express backend and vanilla JavaScript frontend. It allows users to browse medicines, add them to cart, and complete orders. Admins can manage products and view users.

## Project Architecture

### Backend
- **Framework**: Express.js
- **Database**: PostgreSQL (using `pg` package)
- **Authentication**: Username/password with bcrypt hashing

### Frontend
- **Technology**: Vanilla HTML/CSS/JavaScript
- **API Communication**: Fetch API with relative URLs

### Directory Structure
```
OnlineMedicineShop-Web-Project-main/
├── db.js               # PostgreSQL database connection and initialization
├── server.js           # Express server setup
├── seed.js             # Database seeding script
├── routes/
│   ├── auth.js         # Authentication routes (login, register)
│   ├── products.js     # Product CRUD routes
│   ├── orders.js       # Order management routes
│   └── cart.js         # Cart routes (frontend-handled)
└── public/
    ├── index.html      # Main HTML page
    ├── css/style.css   # Styles
    └── js/script.js    # Frontend JavaScript
```

## Database Schema
- **users**: id, username, email, password (hashed), role, created_at
- **products**: id, name, description, price, stock, category, image, created_at
- **orders**: id, user_id, items (JSONB), total_amount, payment_details, status, created_at

## Demo Accounts
- Admin: `admin` / `admin123`
- User: `user` / `user123`

## Recent Changes (December 2024)
- Migrated from MongoDB to PostgreSQL
- Added bcrypt password hashing for security
- Fixed frontend script loading issue
- Updated API URLs to use relative paths
- Configured server to run on port 5000

## Running the Project
The server runs automatically via the configured workflow on port 5000.

To re-seed the database:
```bash
cd OnlineMedicineShop-Web-Project-main && node seed.js
```

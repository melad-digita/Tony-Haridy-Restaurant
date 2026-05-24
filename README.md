# 🍔 Tony & Haridy Restaurant Management System

A premium full-stack restaurant management web application for **Tony & Haridy**, inspired by authentic Egyptian street food culture.  
The system provides a complete digital experience for customers and administrators including:

- 🔐 Authentication System  
- 🍽️ Dynamic Menu Management  
- 🛒 Shopping Cart & Checkout  
- 📦 Real-time Order Placement  
- 👨‍💼 Admin Dashboard & CRUD Operations  
- 🐳 Docker Deployment Support  

Built using:

- Flask
- SQLAlchemy
- MySQL
- Tailwind CSS
- Vanilla JavaScript

---

# 📁 Project Structure

```text
BOUNC AND PROJECT/
│
├── .vscode/
│
├── routes/
│   ├── customer.py
│   ├── order.py
│   ├── page.py
│   └── product.py
│
├── static/
│   ├── css/
│   │   └── style.css
│   │
│   ├── images/
│   │
│   └── js/
│       ├── _notes.js
│       ├── add_meal_success.js
│       ├── admin.js
│       ├── cart.js
│       ├── checkout.js
│       ├── main.js
│       ├── manage_meals.js
│       └── menu_filter.js
│
├── templates/
│   ├── add_meal.html
│   ├── cart.html
│   ├── checkout.html
│   ├── dashboard.html
│   ├── edit_meal.html
│   ├── index.html
│   ├── login.html
│   ├── manage_meals.html
│   ├── meal_detail.html
│   ├── menu.html
│   └── register.html
│
├── .flaskenv
├── app.py
├── Dockerfile
├── model.py
├── secret.env
└── requirements.txt
```

---

# 🚀 Features

## 👤 Customer Features

- User Registration & Login
- Browse Restaurant Menu
- Search & Filter Meals by Category
- Add Meals to Cart
- Dynamic Cart Calculations
- Checkout & Order Placement
- Responsive Modern UI

---

## 👨‍💼 Admin Features

- Add New Meals
- Edit Existing Meals
- Delete Meals
- Manage Product Catalog
- View Incoming Orders
- Real-time Dashboard Updates

---

# 💾 Database Configuration

## Database Name

```sql
shop_4
```

---

# 🛠️ Database Setup

```sql
CREATE DATABASE IF NOT EXISTS shop_4;
USE shop_4;

SET FOREIGN_KEY_CHECKS = 0;

DROP TABLE IF EXISTS order_items;
DROP TABLE IF EXISTS orders;
DROP TABLE IF EXISTS products;
DROP TABLE IF EXISTS customers;

SET FOREIGN_KEY_CHECKS = 1;

CREATE TABLE IF NOT EXISTS customers (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    password VARCHAR(256) NOT NULL,
    phone VARCHAR(20)
);

CREATE TABLE IF NOT EXISTS products (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    price DECIMAL(10,2) NOT NULL,
    category VARCHAR(50) NOT NULL,
    description TEXT,
    image_url TEXT
);

CREATE TABLE IF NOT EXISTS orders (
    id INT AUTO_INCREMENT PRIMARY KEY,
    order_date DATETIME DEFAULT CURRENT_TIMESTAMP,
    customer_id INT NOT NULL,
    customer_name VARCHAR(100) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    address TEXT NOT NULL,
    payment_method VARCHAR(50) NOT NULL,
    total_price DECIMAL(10,2) NOT NULL,
    status VARCHAR(50) DEFAULT 'Pending',
    FOREIGN KEY (customer_id)
        REFERENCES customers(id)
        ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS order_items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    order_id INT NOT NULL,
    product_id INT NOT NULL,
    quantity INT NOT NULL,
    price DECIMAL(10,2) NOT NULL,
    FOREIGN KEY (order_id)
        REFERENCES orders(id)
        ON DELETE CASCADE,
    FOREIGN KEY (product_id)
        REFERENCES products(id)
        ON DELETE CASCADE
);
```

---

# ▶️ Run The Application

```bash
pip install -r requirements.txt
python app.py
```

Open:

```text
http://127.0.0.1:5000
```

---

# 🐳 Docker Deployment

```bash
docker build -t tony-haridy-app .
docker run -p 5000:5000 tony-haridy-app
```

Open:

```text
http://localhost:5000
```

---

# 🧠 Technologies Used

- Python
- Flask
- SQLAlchemy
- MySQL
- Tailwind CSS
- HTML5
- CSS3
- JavaScript
- Docker

---

# 👨‍💻 Developed By

**Tony & Haridy Team** 🍕🔥

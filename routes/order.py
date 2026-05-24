from flask import Blueprint, jsonify, request, render_template
from sqlalchemy import text
from model import db

order_dp = Blueprint('order', __name__)

@order_dp.route("/add", methods=['GET', 'POST'])
def add_order():
    if request.method == 'POST':
        try:
            q = text("SELECT id, name FROM customers WHERE email=:email").params(email=request.form['email'])
            user_result = db.session.execute(q).fetchone()

            if user_result:
                user = dict(user_result._mapping)
                
                q = text("SELECT id, price FROM products WHERE name=:name").params(name=request.form['name'])
                prod_result = db.session.execute(q).fetchone()

                if prod_result:
                    pro = dict(prod_result._mapping)

                    q_order = text("""
                        INSERT INTO orders (order_date, customer_id, customer_name, phone, address, payment_method, total_price, status) 
                        VALUES (NOW(), :c_id, :c_name, '01200000000', 'Manual Order Address', 'Cash on Delivery', :total, 'Pending')
                    """)
                    db.session.execute(q_order, {
                        "c_id": user['id'], 
                        "c_name": user['name'], 
                        "total": pro['price']
                    })
                    
                    order_id_result = db.session.execute(text("SELECT LAST_INSERT_ID()")).fetchone()
                    new_order_id = int(order_id_result[0]) 

                    q_item = text("""
                        INSERT INTO order_items (order_id, product_id, quantity, price)
                        VALUES (:o_id, :p_id, 1, :price)
                    """)
                    db.session.execute(q_item, {
                        "o_id": new_order_id, 
                        "p_id": pro['id'], 
                        "price": pro['price']
                    })

                    db.session.commit()
                    return jsonify({"message": "ORDER PLACED SUCCESSFULLY"})
                else:
                    return jsonify({"ERROR": "MEAL/PRODUCT NOT FOUND"})
            else:
                return jsonify({"ERROR": "CUSTOMER NOT FOUND"})
                
        except Exception as e:
            db.session.rollback()
            return jsonify({"ERROR": "Internal Server Error", "details": str(e)}), 500
            
    return render_template("add_order.html")

@order_dp.route("/api/place-order", methods=['POST'])
def place_order_api():
    try:
        data = request.get_json()
        if not data:
            return jsonify({"message": "No data provided"}), 400

        c_name = data.get('customer_name')
        phone = data.get('phone')
        address = data.get('address')
        payment = data.get('payment_method', 'Cash on Delivery')
        total_price = data.get('total_price', 0.0)
        items = data.get('items') 

        if not items or len(items) == 0:
            return jsonify({"message": "Your cart is empty!"}), 400

        q_user = text("SELECT id FROM customers WHERE name = :name LIMIT 1")
        user_result = db.session.execute(q_user, {"name": c_name}).fetchone()

        if user_result:
            customer_id = user_result._mapping['id']
        else:
            fallback_user = db.session.execute(text("SELECT id FROM customers LIMIT 1")).fetchone()
            if fallback_user:
                customer_id = fallback_user._mapping['id']
            else:
                return jsonify({"message": "Customer accounts table is empty."}), 400

        q_order = text("""
            INSERT INTO orders (order_date, customer_id, customer_name, phone, address, payment_method, total_price, status) 
            VALUES (NOW(), :c_id, :c_name, :phone, :address, :payment, :total, 'Pending')
        """)
        db.session.execute(q_order, {
            "c_id": customer_id, "c_name": c_name, "phone": phone, 
            "address": address, "payment": payment, "total": total_price
        })
        
        order_id_result = db.session.execute(text("SELECT LAST_INSERT_ID()")).fetchone()
        new_order_id = int(order_id_result[0])

        for item in items:
            q_product = text("SELECT id, price FROM products WHERE name = :name LIMIT 1")
            prod_result = db.session.execute(q_product, {"name": item['name']}).fetchone()

            if prod_result:
                product_id = prod_result._mapping['id']
                item_price = prod_result._mapping['price']
                qty = item.get('quantity', item.get('qty', 1))

                q_item = text("""
                    INSERT INTO order_items (order_id, product_id, quantity, price)
                    VALUES (:o_id, :p_id, :qty, :price)
                """)
                db.session.execute(q_item, {
                    "o_id": new_order_id, "p_id": product_id, "qty": qty, "price": item_price
                })

        db.session.commit()
        return jsonify({"message": "ORDER PLACED SUCCESSFULLY"}), 200

    except Exception as e:
        db.session.rollback()
        print("Error:", str(e))
        return jsonify({"message": "Internal Server Error", "error": str(e)}), 500

@order_dp.route("/list")
def list_orders():
    q = text("""
        SELECT 
            orders.id AS order_id, 
            orders.order_date, 
            orders.status,
            orders.customer_name, 
            orders.phone,
            orders.address,
            orders.total_price,
            MAX(products.image_url) AS product_image,
            GROUP_CONCAT(CONCAT(products.name, ' (x', order_items.quantity, ')') SEPARATOR ', ') AS meals_summary
        FROM orders
        JOIN order_items ON orders.id = order_items.order_id
        JOIN products ON order_items.product_id = products.id
        GROUP BY 
            orders.id, 
            orders.order_date, 
            orders.status, 
            orders.customer_name, 
            orders.phone, 
            orders.address, 
            orders.total_price
        ORDER BY orders.order_date DESC
    """)
    rows = db.session.execute(q).fetchall()
    orders_list = [dict(row._mapping) for row in rows]
    return render_template("dashboard.html", orders=orders_list)
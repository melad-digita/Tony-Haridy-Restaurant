from flask import Flask

from sqlalchemy import text  
from model import db
from dotenv import load_dotenv
import os
from routes.page import page_dp
from routes.customer import customer_dp
from routes.order import order_dp
from routes.product import product_dp

load_dotenv(dotenv_path="secret.env")

app = Flask(__name__)
app.config['SECRET_KEY'] = 'tony_haridy_secret_key'
app.config['SQLALCHEMY_DATABASE_URI'] = os.getenv('SQLALCHEMY_DATABASE_URI')
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

db.init_app(app)


# blueprints registration
app.register_blueprint(page_dp)
app.register_blueprint(customer_dp, url_prefix='/customer')
app.register_blueprint(order_dp, url_prefix='/order')
app.register_blueprint(product_dp, url_prefix='/product')

if __name__ == "__main__":
    app.run(debug=True)
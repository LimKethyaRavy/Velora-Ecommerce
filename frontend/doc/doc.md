====================Folder	Role for frontend================

app/	Manage routing and protected routes.
assets/	Store images, icons, and custom fonts used in the frontend.
components/	Store reusable UI components, such as buttons, modals, and tables.
features/	Organize business features, such as products, suppliers, orders, and checkout.
hooks/	Store reusable custom React hooks.
layouts/	Define shared page structures, such as the admin sidebar and storefront navbar.
services/	Configure API communication with the Laravel backend.
utils/	Store reusable helper functions, such as price and date formatting.



 =================================API design====================

 *For order controller: 
 1. Receiving order information when a customer checks out.
2. Retrieving order information when a customer opens My Orders.

1. ProductController — Product management
Main responsibility: Manage and provide product information.
API	Responsibility
GET /api/products	Retrieve all products
GET /api/products/{id}	Retrieve one product
POST /api/products	Create a product (Admin)
PUT /api/products/{id}	Update a product (Admin)
DELETE /api/products/{id}	Delete a product (Admin)
ProductController handles:
- Product information
- Categories
- Product variants (size, color, SKU)
- Product images
- Product filtering and searching
- Product pagination

It does not handle checkout or order creation.
2. CartContext — Shopping cart management
Main responsibility: Temporarily manage the customer's shopping cart.

In our current project, React manages the cart using localStorage (velora_cart).

It handles: 
- Add products to cart
- Remove products
- Update quantities
- Calculate estimated cart subtotal
- Store cart data locally

It does not create actual orders in the database.
3. OrderController — Order management
Main responsibility: Handle the complete order lifecycle.
API	Responsibility
POST /api/orders	Create order from checkout
GET /api/orders	Retrieve customer's orders
GET /api/orders/{id}	Retrieve order details
PATCH /api/orders/{id}/cancel	Cancel eligible order
OrderController handles:
- Receiving checkout information
- Validating cart items
- Checking product stock
- Retrieving actual product prices
- Calculating order totals
- Creating orders
- Creating order items
- Updating stock
- Retrieving order history

4. PaymentController — Payment management
Main responsibility: Handle payments separately from orders.
API	Responsibility
POST /api/payments	Initiate payment
GET /api/payments/{id}	Retrieve payment information
POST /api/payments/verify	Verify payment result
PaymentController handles:
- Bakong KHQR payments
- Payment verification
- Payment status
- Payment records
- COD payment collection records


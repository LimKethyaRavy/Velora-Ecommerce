import "./App.css";
import AdminLayout from "./layouts/AdminLayout";
import PublicLayout from "./layouts/PublicLayout";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useNavigate,
  useParams,
} from "react-router-dom";
import { useEffect, useState } from "react";
import { DotsRing } from "./components/dots-ring";
import Dashboard from "./page/admin/Dashboard/Dashboard";
import ProductFeature from "./page/admin/products/ProductFeature";
import Supplier from "./page/admin/Suppliers/Supplier";
import Category from "./page/admin/category/Category";
// import Order from "./page/admin/Order/Order";
import ProductForm from "./components/admin-components/ProductForm";
import { getCategory } from "./service/categoryService";
import { getSupplier } from "./service/supplierService";
import { showProduct } from "./service/productService";
import LoginScreen from "./page/admin/auth/LoginScreen";
import HomePage from "./page/public_site/HomePage";
import CategoryForm from "./page/admin/category/CategoryForm";
import Register from "./page/public_site/Auth-PublicSite/Register";
import Login from "./page/public_site/Auth-PublicSite/Login";
import ShopPage from "./page/public_site/Shop-page/ShopPage";
import ProductDetail from "./page/public_site/productDetailPage/ProductDetail";
import CartPage from "./page/public_site/cart/CartPage";
import WishlistPage from "./page/public_site/wishlist-page/WishlistPage";
import CategoryPage from "./page/public_site/Category-page/CategoryPage";
import GoogleCallback from "./page/public_site/Auth-PublicSite/GoogleCallback/GoogleCallback";
import FacebookCallBack from "./page/public_site/Auth-PublicSite/FacebookCallBack/FacebookCallBack";
import UserProfile from "./page/User/UserProfile";
import Checkout from "./page/public_site/checkout-page/Checkout";
import AdminOrder from "./page/admin/Order/AdminOrder";
import AdminOrderDetail from "./page/admin/Order/AdminOrderDetail";
import AdminProfile from "./page/admin/AdminProfile/AdminProfile";
import AdminPayment from "./page/admin/payments/AdminPayment";
// import OrderTracking from "./components/public-site-components/Order-Tracking/OrderTracking";
import OrderTrackingPage from "./page/public_site/OrderTrackingPage/OrderTrackingPage";
import ProtectedAdminRoute from "./Guard/ProtectedAdminRoute";
import useAdminSession from "./hook/useAdminSession";

  function AdminSessionManager() {
    useAdminSession();

    return null;
  }

function ProductFormPage() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = Boolean(id);
  const [categories, setCategories] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [initialValues, setInitialValues] = useState(null);
  const [loading, setLoading] = useState(true);




  useEffect(() => {
    const loadFormData = async () => {
      try {
        const [categoryResponse, supplierResponse] = await Promise.all([
          getCategory({ page: 1, search: "" }),
          getSupplier(),
        ]);

        const firstCategoryPage = categoryResponse?.data ?? categoryResponse;
        const firstCategoryRows = Array.isArray(firstCategoryPage?.data)
          ? firstCategoryPage.data
          : Array.isArray(firstCategoryPage)
            ? firstCategoryPage
            : [];
        const lastCategoryPage = Number(firstCategoryPage?.last_page ?? 1);
        const remainingCategoryResponses = await Promise.all(
          Array.from(
            { length: Math.max(0, lastCategoryPage - 1) },
            (_, index) => getCategory({ page: index + 2, search: "" }),
          ),
        );
        const allCategories = [
          ...firstCategoryRows,
          ...remainingCategoryResponses.flatMap((response) => {
            const page = response?.data ?? response;
            return Array.isArray(page?.data) ? page.data : [];
          }),
        ];

        setCategories(allCategories);
        setSuppliers(
          Array.isArray(supplierResponse?.data)
            ? supplierResponse.data
            : (supplierResponse?.data?.data ?? []),
        );

        if (isEdit) {
          const productResponse = await showProduct(id);
          setInitialValues(productResponse?.data ?? productResponse);
        }
      } catch (error) {
        console.error("Failed to load product form data", error);
      } finally {
        setLoading(false);
      }
    };

    loadFormData();
  }, [id, isEdit]);

  if (loading) {
    return (
      <div className="flex min-h-[200px] flex-col items-center justify-center gap-3 text-sm text-slate-500">
        <DotsRing className="size-9 text-slate-700" />
        <span>Loading product form...</span>
      </div>
    );
  }

  return (
    <ProductForm
      mode={isEdit ? "edit" : "create"}
      productId={id}
      initialValues={initialValues}
      categories={categories}
      suppliers={suppliers}
      onClose={() => navigate("/admin/products")}
      onSuccess={() => navigate("/admin/products")}
    />
  );
}

function App() {
  return (
    <BrowserRouter>

    <AdminSessionManager />
      <Routes>
        <Route path="/" element={<PublicLayout />}>
          <Route path="/register" element={<Register />} />

          <Route path="/login" element={<Login />} />
          <Route path="/profile" element={<UserProfile />} />
          <Route path="callback" element={<GoogleCallback />} />
          <Route path="callback" element={<FacebookCallBack />} />
          <Route index element={<Navigate to="/home" replace />} />
          <Route path="home" element={<HomePage />} />
          <Route path="shop" element={<Navigate to="/shop/home" replace />} />
          <Route path="shop/home" element={<HomePage />} />

          <Route path="shop/all" element={<ShopPage />} />
          <Route path="shop/:collection" element={<ShopPage />} />
          <Route path="categories/:categorySlug" element={<CategoryPage />} />
          <Route
            path="categories/:categorySlug/:subcategorySlug"
            element={<CategoryPage />}
          />

          <Route path="products/:id" element={<ProductDetail />} />

          <Route path="cart" element={<CartPage />} />

          <Route path="wishlist" element={<WishlistPage />} />
          <Route path="ordertracking" element={<OrderTrackingPage />} />
          <Route path="ordertracking/:id" element={<OrderTrackingPage />} />
        </Route>

        <Route path="checkout" element={<Checkout />} />

        <Route path="/admin/login" element={<LoginScreen />} />

        <Route
          path="/admin"
          element={
            <ProtectedAdminRoute>
              <AdminLayout />
            </ProtectedAdminRoute>
          }
        >
          <Route index element={<Navigate to="/admin/login" replace />} />

          <Route path="storefront" element={<HomePage />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="profile" element={<AdminProfile />} />
          <Route path="products" element={<ProductFeature />} />
          <Route path="products/create" element={<ProductFormPage />} />
          <Route path="products/:id/edit" element={<ProductFormPage />} />
          <Route
            path="productfeature"
            element={<Navigate to="/admin/products" replace />}
          />

          <Route path="supplier" element={<Supplier />} />
          <Route path="category" element={<Category />} />
          <Route path="category/create" element={<CategoryForm />} />
          <Route path="category/:id/edit" element={<CategoryForm />} />
          <Route path="admin_order" element={<AdminOrder />} />
          <Route path="admin_order/:id" element={<AdminOrderDetail />} />
          <Route path="orders/:id" element={<AdminOrderDetail />} />
          <Route path="admin_payment" element={<AdminPayment />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;

import React, { useState, useRef, useEffect, useContext } from "react";
import {
  Search,
  Heart,
  ShoppingCart,
  Menu,
  X,
  ChevronDown,
  User,
  LogOut,
  Package,
  LayoutDashboard,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../feature/context/AuthContext";
import CartContext from "../../feature/context/CartContext";
import CategoryContext from "@/feature/context/CategoryContext";
import NavbarSearch from "./NavbarSearch";
const Navbar = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const { user, isAuthenticate, logoutPublic } = useAuth();
  const { cartCount } = useContext(CartContext);
  const { categories, loading: categoriesLoading } =
    useContext(CategoryContext);
  const navigate = useNavigate();
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const closeMenu = () => {
    setMenuOpen(false);
  };

  const isAdmin = String(user?.role ?? "").toLowerCase() === "admin";

  const handleLogout = async () => {
    setProfileOpen(false);
    setMenuOpen(false);
    await logoutPublic();
    navigate("/login");
  };

  const getInitials = (name = "") => {
    return name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() || "")
      .join("");
  };

  const [mobileCategoriesOpen, setMobileCategoriesOpen] = useState(false);
  const [expandedCategory, setExpandedCategory] = useState(null);

  const mainCategories = categories.filter(
    (category) =>
      category.parent_id === null || category.parent_id === undefined,
  );

  const getSubCategories = (parentId) => {
    return categories.filter(
      (category) => Number(category.parent_id) === Number(parentId),
    );
  };

  return (
    <header className="w-full bg-white sticky top-0 z-50 shadow-sm">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
        <div className="h-[70px] flex items-center justify-between gap-5">
          <Link
            to="/"
            className="shrink-0 text-2xl sm:text-3xl font-serif tracking-[0.18em] text-[#1c1c1c]"
          >
            VELORA
          </Link>

          <nav className="hidden lg:flex items-center gap-7 xl:gap-9">
            <Link
              to="/"
              className="text-[13px] text-gray-800 hover:text-[#a58b73] transition-colors"
            >
              Home
            </Link>

            <div className="relative group">
              <Link
                to="/shop"
                className="flex items-center gap-1 text-[13px] text-gray-800 hover:text-[#a58b73] transition-colors"
              >
                Shop
                <ChevronDown
                  size={13}
                  className="transition-transform duration-300 group-hover:rotate-180"
                />
              </Link>

              <div className="absolute top-full left-0 pt-4 w-64 opacity-0 invisible translate-y-2 group-hover:opacity-100 group-hover:visible group-hover:translate-y-0 group-focus-within:opacity-100 group-focus-within:visible transition-all duration-200 z-50">
                <div className="bg-white border border-gray-100 shadow-xl p-5">
                  <p className="text-[10px] tracking-[0.2em] font-semibold text-gray-400 mb-4">
                    DISCOVER
                  </p>

                  <div className="flex flex-col gap-4">
                    <Link
                      to="/shop/all"
                      className="text-sm text-gray-700 hover:text-[#a58b73] transition-colors"
                    >
                      All Products
                    </Link>

                    <Link
                      to="/shop/new-arrivals"
                      className="text-sm text-gray-700 hover:text-[#a58b73] transition-colors"
                    >
                      New Arrivals
                    </Link>

                    <Link
                      to="/shop/best-sellers"
                      className="text-sm text-gray-700 hover:text-[#a58b73] transition-colors"
                    >
                      Best Sellers
                    </Link>

                    <Link
                      to="/shop/trending"
                      className="text-sm text-gray-700 hover:text-[#a58b73] transition-colors"
                    >
                      Trending Now
                    </Link>

                    <Link
                      to="/shop/sale"
                      className="text-sm text-red-600 hover:text-red-700 transition-colors"
                    >
                      Sale
                    </Link>
                  </div>
                </div>
              </div>
            </div>

            <div className="relative group">
              <Link
                to="/categories"
                className="flex items-center gap-1 text-[13px] text-gray-800 hover:text-[#a58b73] transition-colors"
              >
                Categories
                <ChevronDown
                  size={13}
                  className="transition-transform duration-300 group-hover:rotate-180"
                />
              </Link>

              <div className="absolute top-full left-1/2 -translate-x-1/2 pt-4 w-[680px] opacity-0 invisible translate-y-2 group-hover:opacity-100 group-hover:visible group-hover:translate-y-0 group-focus-within:opacity-100 group-focus-within:visible transition-all duration-200 z-50">
                <div className="bg-white border border-gray-100 shadow-xl p-8">
                  <div className="flex items-center justify-between mb-6">
                    <div>
                      <p className="text-[10px] tracking-[0.2em] text-gray-400 font-semibold mb-1">
                        EXPLORE VELORA
                      </p>

                      <h3 className="font-serif text-xl text-[#1c1c1c]">
                        Shop by Category
                      </h3>
                    </div>

                    <Link
                      to="/categories"
                      className="flex items-center gap-2 text-xs text-gray-600 hover:text-[#a58b73] transition-colors"
                    >
                      View All
                      <span>→</span>
                    </Link>
                  </div>

                  {categoriesLoading ? (
                    <p className="text-sm text-gray-400 py-5">
                      Loading categories...
                    </p>
                  ) : mainCategories.length > 0 ? (
                    <div className="grid grid-cols-3 gap-x-8 gap-y-7">
                      {mainCategories.map((category) => (
                        <div key={category.id}>
                          <Link
                            to={`/categories/${encodeURIComponent(category.slug)}`}
                            className="text-sm font-semibold text-[#1c1c1c] hover:text-[#a58b73] transition-colors"
                          >
                            {category.name}
                          </Link>

                          <div className="flex flex-col gap-2 mt-3">
                            {getSubCategories(category.id).map((sub) => (
                              <Link
                                key={sub.id}
                                to={`/categories/${encodeURIComponent(category.slug)}/${encodeURIComponent(sub.slug)}`}
                                className="text-xs text-gray-500 hover:text-[#a58b73] transition-colors"
                              >
                                {sub.name}
                              </Link>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-gray-400 py-5">
                      No categories available.
                    </p>
                  )}
                </div>
              </div>
            </div>

            <Link
              to="/about"
              className="text-[13px] text-gray-800 hover:text-[#a58b73] transition-colors"
            >
              About
            </Link>

            <Link
              to="/contact"
              className="text-[13px] text-gray-800 hover:text-[#a58b73] transition-colors"
            >
              Contact
            </Link>
          </nav>

          <div className="flex items-center gap-3 sm:gap-5">
            <div className="hidden md:flex items-center bg-[#f5f3f1] rounded-full px-4 py-2 w-[190px] xl:w-[220px]">
              <NavbarSearch variant="desktop"/>
            </div>

            <Link
              to="/wishlist"
              aria-label="Wishlist"
              className="relative text-gray-800 hover:text-[#a58b73] transition-colors"
            >
              <Heart size={21} strokeWidth={1.5} />
            </Link>

            <Link
              to="/cart"
              aria-label="Shopping cart"
              className="relative text-gray-800 hover:text-[#a58b73] transition-colors"
            >
              <ShoppingCart size={21} strokeWidth={1.5} />

              {cartCount > 0 && (
                <span className="absolute -top-2 -right-2 min-w-[17px] h-[17px] px-1 rounded-full bg-red-500 text-white text-[10px] flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </Link>

            {isAuthenticate && user ? (
              <div className="relative hidden lg:block" ref={dropdownRef}>
                <button
                  type="button"
                  onClick={() => setProfileOpen((prev) => !prev)}
                  className="flex items-center gap-2 pl-1 pr-2 py-1 rounded-full hover:bg-[#f5f3f1] transition-colors"
                  aria-label="Account menu"
                >
                  {user.avatar ? (
                    <img
                      src={user.avatar}
                      alt={user.name}
                      referrerPolicy="no-referrer"
                      className="w-8 h-8 rounded-full object-cover border border-gray-200"
                    />
                  ) : (
                    <span className="w-8 h-8 rounded-full bg-[#3b5570] text-white text-xs font-medium flex items-center justify-center">
                      {getInitials(user.name) || <User size={15} />}
                    </span>
                  )}

                  <span className="text-[13px] font-medium text-gray-800 max-w-[110px] truncate">
                    {user.name}
                  </span>

                  <ChevronDown
                    size={13}
                    className={`text-gray-500 transition-transform ${
                      profileOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {profileOpen && (
                  <div className="absolute right-0 mt-2.5 w-56 bg-white border border-gray-100 rounded-xl shadow-lg py-2 z-50">
                    <div className="px-4 py-2.5 border-b border-gray-100">
                      <p className="text-xs font-semibold text-[#1c1c1c] truncate">
                        {user.name}
                      </p>
                      <p className="text-[11px] text-gray-500 truncate mt-0.5">
                        {user.email}
                      </p>
                    </div>

                    <div className="py-1">
                      <Link
                        to="/profile"
                        onClick={() => setProfileOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2 text-xs text-gray-700 hover:bg-[#f5f3f1] hover:text-[#a58b73] transition-colors"
                      >
                        <User size={14} />
                        <span>My Profile</span>
                      </Link>

                      <Link
                        to="/profile?section=orders"
                        onClick={() => setProfileOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2 text-xs text-gray-700 hover:bg-[#f5f3f1] hover:text-[#a58b73] transition-colors"
                      >
                        <Package size={14} />
                        <span>My Orders</span>
                      </Link>

                      {isAdmin && (
                        <Link
                          to="/admin/dashboard"
                          onClick={() => setProfileOpen(false)}
                          className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-[#3b5570] hover:bg-[#f5f3f1] transition-colors"
                        >
                          <LayoutDashboard size={14} />
                          <span>Admin Dashboard</span>
                        </Link>
                      )}
                    </div>

                    <div className="border-t border-gray-100 pt-1">
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2.5 px-4 py-2 text-xs text-red-600 hover:bg-red-50 transition-colors"
                      >
                        <LogOut size={14} />
                        <span>Sign out</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <Link
                to="/login"
                className="hidden lg:inline-flex items-center gap-1.5 text-[13px] text-gray-800 hover:text-[#a58b73] transition-colors"
              >
                <User size={20} strokeWidth={1.5} />
                <span>Sign in</span>
              </Link>
            )}

       
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="lg:hidden text-gray-800 hover:text-[#a58b73] transition-colors"
              aria-label="Toggle navigation menu"
              aria-expanded={menuOpen}
            >
              {menuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>

        {menuOpen && (
          <div className="lg:hidden border-t border-gray-100 py-5">
            <div className="flex items-center bg-[#f5f3f1] rounded-full px-4 py-3 mb-5 md:hidden">
              

              <NavbarSearch variant="mobile"/>
            </div>

            <nav className="flex flex-col gap-1">
        
              <Link
                to="/"
                onClick={closeMenu}
                className="px-3 py-3 text-sm text-gray-800 hover:bg-[#f5f3f1]"
              >
                Home
              </Link>

              <Link
                to="/shop"
                onClick={closeMenu}
                className="px-3 py-3 text-sm text-gray-800 hover:bg-[#f5f3f1]"
              >
                Shop
              </Link>

            
              <div>
                <button
                  type="button"
                  onClick={() => setMobileCategoriesOpen((prev) => !prev)}
                  className="w-full flex items-center justify-between px-3 py-3 text-sm text-gray-800 hover:bg-[#f5f3f1]"
                >
                  Categories
                  <ChevronDown
                    size={15}
                    className={`transition-transform duration-200 ${
                      mobileCategoriesOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {mobileCategoriesOpen && (
                  <div className="pl-5 pr-3 pb-3">
                    {categoriesLoading ? (
                      <p className="text-xs text-gray-400 py-2">
                        Loading categories...
                      </p>
                    ) : mainCategories.length > 0 ? (
                      mainCategories.map((category) => (
                        <div key={category.id}>
                          <div className="flex items-center justify-between py-2">
                            <Link
                              to={`/categories/${encodeURIComponent(category.slug)}`}
                              onClick={closeMenu}
                              className="text-sm font-medium text-gray-800 hover:text-[#a58b73]"
                            >
                              {category.name}
                            </Link>

                            {getSubCategories(category.id).length > 0 && (
                              <button
                                type="button"
                                onClick={() =>
                                  setExpandedCategory((prev) =>
                                    prev === category.id ? null : category.id,
                                  )
                                }
                                className="p-2 text-gray-500"
                                aria-label={`Toggle ${category.name} subcategories`}
                              >
                                <ChevronDown
                                  size={14}
                                  className={`transition-transform duration-200 ${
                                    expandedCategory === category.id
                                      ? "rotate-180"
                                      : ""
                                  }`}
                                />
                              </button>
                            )}
                          </div>

                          {expandedCategory === category.id && (
                            <div className="ml-3 border-l border-gray-200 pl-4 pb-2 flex flex-col gap-3">
                              {getSubCategories(category.id).map((sub) => (
                                <Link
                                  key={sub.id}
                                  to={`/categories/${encodeURIComponent(category.slug)}/${encodeURIComponent(sub.slug)}`}
                                  onClick={closeMenu}
                                  className="text-xs text-gray-500 hover:text-[#a58b73]"
                                >
                                  {sub.name}
                                </Link>
                              ))}
                            </div>
                          )}
                        </div>
                      ))
                    ) : (
                      <p className="text-xs text-gray-400 py-2">
                        No categories available.
                      </p>
                    )}
                  </div>
                )}
              </div>

           
              <Link
                to="/about"
                onClick={closeMenu}
                className="px-3 py-3 text-sm text-gray-800 hover:bg-[#f5f3f1]"
              >
                About
              </Link>


              <Link
                to="/contact"
                onClick={closeMenu}
                className="px-3 py-3 text-sm text-gray-800 hover:bg-[#f5f3f1]"
              >
                Contact
              </Link>
            </nav>

            <div className="border-t border-gray-100 mt-4 pt-4 px-3">
              {isAuthenticate && user ? (
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    {user.avatar ? (
                      <img
                        src={user.avatar}
                        alt={user.name}
                        referrerPolicy="no-referrer"
                        className="w-10 h-10 rounded-full object-cover border border-gray-200"
                      />
                    ) : (
                      <span className="w-10 h-10 rounded-full bg-[#3b5570] text-white text-sm font-medium flex items-center justify-center">
                        {getInitials(user.name) || <User size={18} />}
                      </span>
                    )}

                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-gray-900 truncate">
                        {user.name}
                      </p>
                      <p className="text-xs text-gray-500 truncate">
                        {user.email}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-col gap-1 pt-1">
                    <Link
                      to="/profile"
                      onClick={closeMenu}
                      className="flex items-center gap-2 py-2 text-sm text-gray-700 hover:text-[#a58b73]"
                    >
                      <User size={15} />
                      <span>My Profile</span>
                    </Link>

                    <Link
                      to="/profile?section=orders"
                      onClick={closeMenu}
                      className="flex items-center gap-2 py-2 text-sm text-gray-700 hover:text-[#a58b73]"
                    >
                      <Package size={15} />
                      <span>My Orders</span>
                    </Link>

                    {isAdmin && (
                      <Link
                        to="/admin/dashboard"
                        onClick={closeMenu}
                        className="flex items-center gap-2 py-2 text-sm font-medium text-[#3b5570] hover:text-[#a58b73]"
                      >
                        <LayoutDashboard size={15} />
                        <span>Admin Dashboard</span>
                      </Link>
                    )}

                    <button
                      type="button"
                      onClick={handleLogout}
                      className="flex items-center gap-2 py-2 text-sm text-red-600 hover:text-red-700 text-left"
                    >
                      <LogOut size={15} />
                      <span>Sign out</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-5">
                  <Link
                    to="/login"
                    onClick={closeMenu}
                    className="text-sm font-medium text-gray-800 hover:text-[#a58b73]"
                  >
                    Sign in
                  </Link>

                  <Link
                    to="/register"
                    onClick={closeMenu}
                    className="text-sm text-gray-600 hover:text-[#a58b73]"
                  >
                    Create account
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  );
};

export default Navbar;

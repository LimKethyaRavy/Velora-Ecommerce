import React, { useContext, useEffect, useState } from "react";
import { QrCode, Wallet } from "lucide-react";
import CartContext from "@/feature/context/CartContext";
import Navbar from "@/components/shared/Navbar";
import { useAuth } from "@/feature/context/AuthContext";
import { useShopAlert } from "@/UI/AlertModel";
import { processOrder } from "@/service/Order";
import { QRCodeSVG } from "qrcode.react";
import { generatePayment, verifyPayment } from "@/service/PaymentService";
import { useNavigate } from "react-router-dom";

const inputClass =
  "w-full bg-white border border-gray-200 px-4 py-3 text-sm outline-none placeholder:text-gray-400 focus:border-black transition-colors";

const paymentOptions = [
  {
    id: "bakong",
    title: "Bakong KHQR",
    text: "Scan a KHQR code with your banking app.",
    Icon: QrCode,
  },
  {
    id: "cash_on_delivery",
    title: "Cash on delivery",
    text: "Pay when your order arrives.",
    Icon: Wallet,
  },
];

const formatPrice = (price) => `$${Number(price).toFixed(2)}`;

const Field = ({
  label,
  name,
  className = "",
  as: Tag = "input",
  ...props
}) => (
  <div className={className}>
    <label htmlFor={name} className="block text-sm text-gray-600 mb-2">
      {label}
    </label>
    <Tag id={name} name={name} className={inputClass} {...props} />
  </div>
);

const Section = ({ title, children }) => (
  <section className="border-b border-gray-200 py-8 first:pt-0">
    <h2 className="text-base font-semibold text-gray-900 mb-5">{title}</h2>
    {children}
  </section>
);

const Checkout = () => {
  const { user, isAuthenticate } = useAuth();
  const shopAlert = useShopAlert();
  const { cartItem, cartSubtotal, updateQuantity, removeCartItem, cartClear } =
    useContext(CartContext);

  const [paymentMethod, setPaymentMethod] = useState("bakong");
  const [isGeneratingPayment, setIsGeneratingPayment] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);

  const [createdOrder, setCreatedOrder] = useState(null);
  const [paymentData, setPaymentData] = useState(null);
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [paymentCountdown, setPaymentCountdown] = useState(0);

  const [paymentComplete, setPaymentComplete] = useState(false);
  const [paymentStatusMessage, setPaymentStatusMessage] = useState("");
  const [checkoutError, setCheckoutError] = useState("");

  const navigate = useNavigate();

  const startBakongPayment = async (orderId) => {
    try {
      setIsGeneratingPayment(true);
      setCheckoutError("");

      const response = await generatePayment(orderId);

      if (
        response.status !== "success" ||
        !response.payment_id ||
        !response.qr_string
      ) {
        throw new Error("Unable to generate payment QR.");
      }

      setPaymentData(response);
      setPaymentModalOpen(true);
      setPaymentStatusMessage("");

      console.log("Bakong payment generated:", response);
    } catch (error) {
      console.error("Payment generation failed:", error);

      setCheckoutError(
        error.response?.data?.message ||
          error.message ||
          "Unable to generate Bakong QR.",
      );
    } finally {
      setIsGeneratingPayment(false);
    }
  };

  const handleVerifyPayment = async () => {
    if (!paymentData?.payment_id || isVerifying) return;

    try {
      setIsVerifying(true);
      setPaymentStatusMessage("");

      const response = await verifyPayment(paymentData.payment_id);

      console.log("Payment verification:", response);

      if (response.paid === true) {
        setPaymentComplete(true);
        setPaymentStatusMessage("Payment successful!");
        cartClear();

        navigate(`/ordertracking/${createdOrder.id}`, {
          state: { order: createdOrder },
        });
      } else {
        setPaymentStatusMessage(
          response.message || "Payment is still pending.",
        );
      }
    } catch (error) {
      console.error("Payment verification failed:", error);

      setPaymentStatusMessage(
        error.response?.data?.message ||
          "Unable to verify payment. Please try again.",
      );
    } finally {
      setIsVerifying(false);
    }
  };
  const [shippingInfo, setShippingInfo] = useState({
    full_name: isAuthenticate ? user?.name || "" : "",
    email: isAuthenticate ? user?.email || "" : "",
    phone_number: "",
    province: "Phnom Penh",
    district: "",
    address: "",
    delivery_note: "",
  });

  const [isSubmitting, setSubmitting] = useState(false);
  useEffect(() => {
    if (!isAuthenticate || !user) return;

    setShippingInfo((prev) => ({
      ...prev,
      full_name: prev.full_name || user.name || "",
      email: prev.email || user.email || "",
    }));
  }, [user, isAuthenticate]);

  useEffect(() => {
    if (!paymentData?.expires_at) {
      setPaymentCountdown(0);
      return undefined;
    }

    const updateCountdown = () => {
      const expiresAt = new Date(paymentData.expires_at).getTime();
      const remainingSeconds = Math.max(
        0,
        Math.floor((expiresAt - Date.now()) / 1000),
      );

      setPaymentCountdown(remainingSeconds);
    };

    updateCountdown();
    const intervalId = window.setInterval(updateCountdown, 1000);

    return () => window.clearInterval(intervalId);
  }, [paymentData]);

  useEffect(() => {
    if (!paymentModalOpen) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setPaymentModalOpen(false);
      }
    };

    window.addEventListener("keydown", handleEscape);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleEscape);
    };
  }, [paymentModalOpen]);

  const deliveryFee = cartSubtotal >= 100 ? 0 : 2;
  const total = cartSubtotal + deliveryFee;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setShippingInfo((prev) => ({ ...prev, [name]: value }));
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();

    const requiredFields = [
      ["full_name", "Full name"],
      ["phone_number", "Phone number"],
      ["email", "Email address"],
      ["province", "Province / city"],
      ["district", "District"],
      ["address", "Street address"],
    ];
    const missingField = requiredFields.find(
      ([name]) => !shippingInfo[name].trim(),
    );

    if (missingField) {
      shopAlert.warning({
        title: "Missing delivery information",
        message: `Please fill in ${missingField[1].toLowerCase()} before placing your order.`,
        confirmText: "Review details",
      });
      document.querySelector(`[name="${missingField[0]}"]`)?.focus();
      return;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(shippingInfo.email.trim())) {
      shopAlert.warning({
        title: "Invalid email address",
        message: "Please enter a valid email address such as name@example.com.",
        confirmText: "Review details",
      });
      document.querySelector('[name="email"]')?.focus();
      return;
    }

    const phoneVaild = /^(\+855|0)[0-9]{8,9}$/.test(
      shippingInfo.phone_number.replace(/[\s-]/g, ""),
    );

    if (!phoneVaild) {
      shopAlert.warning({
        title: "Invalid phone number",
        message: "Please enter a valid Cambodian phone number.",
        confirmText: "Try again",
      });
      return;
    }

    if (!paymentMethod) {
      shopAlert.warning({
        title: "Choose a payment method",
        message: "Please select how you would like to pay.",
        confirmText: "Review details",
      });
      return;
    }

    if (cartItem.length === 0) return;

    const invalidStock = cartItem.find(
      (item) => Number(item.quantity) > Number(item.stock_quantity),
    );

    if (invalidStock) {
      shopAlert.warning({
        title: "Insufficient stock",
        message: `${invalidStock.name} does not have enough stock available.`,
        confirmText: "Review cart",
      });
      return;
    }

    const checkoutData = {
      shipping_address: {
        full_name: shippingInfo.full_name.trim(),
        email: shippingInfo.email.trim(),
        phone_number: shippingInfo.phone_number.trim(),
        province: shippingInfo.province.trim(),
        district: shippingInfo.district.trim(),
        address: shippingInfo.address.trim(),
        delivery_note: shippingInfo.delivery_note.trim(),
      },

      payment_method:
        paymentMethod === "bakong" ? "bakong_khqr" : "cash_on_delivery",

      items: cartItem.map((item) => ({
        product_variant_id: item.variant_id,
        quantity: item.quantity,
      })),
    };

    try {
      setSubmitting(true);

      const response = await processOrder(checkoutData);
      const order = response.data;

      setCreatedOrder(order);

      console.log("Order created", order);

      if (paymentMethod === "bakong") {
        await startBakongPayment(order.id);
      } else {
        cartClear();

        navigate(`/ordertracking/${order.id}`, { state: { order } });
        return;
      }

      shopAlert.success({
        title: "Order placed",
        message: `Order #${order.id} was created successfully.`,
      });
    } catch (error) {
      console.error("Order creation failed:", error);

      const message =
        error.response?.data?.message ||
        "Unable to place your order. Please try again.";

      shopAlert.error({
        title: "Order not placed",
        message,
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleRemoveItem = (item) => {
    shopAlert.removeItem({
      itemName: `${item.name}${item.size ? ` - ${item.size}` : ""}${item.color ? ` / ${item.color}` : ""}`,
      message: "This item will be removed from your shopping bag.",
      successMessage: `${item.name} was removed from your cart.`,
      onConfirm: () => {
        removeCartItem(item.variant_id);
      },
    });
  };

  const bind = (name) => ({
    name,
    value: shippingInfo[name],
    onChange: handleChange,
  });

  const formatCountdown = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, "0")}`;
  };

  if (cartItem.length === 0 && !paymentData && !paymentComplete) {
    return (
      <div className="min-h-screen bg-white">
        <Navbar />
        <div className="max-w-5xl mx-auto px-5 py-20 text-center">
          <h1 className="text-3xl font-semibold text-gray-900">
            Your bag is empty
          </h1>
          <p className="text-sm text-gray-500 mt-3">
            Add a few pieces before checking out.
          </p>
          <a
            href="/shop"
            className="inline-block mt-8 bg-black text-white px-10 py-3.5 text-sm"
          >
            CONTINUE SHOPPING
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white text-gray-900">
      <Navbar />

      <main className="max-w-5xl mx-auto px-5 py-10">
        <header className="mb-10">
          <p className="text-xs tracking-widest text-gray-500">YOUR DETAILS</p>
          <h1 className="text-3xl font-semibold mt-2">Checkout</h1>
          <p className="text-sm text-gray-500 mt-2">
            Tell us where to send your pieces and how you’d like to pay.
          </p>
        </header>

        <div className="grid gap-10 lg:grid-cols-[1fr_320px] items-start">
          <form id="checkout-form" onSubmit={handlePlaceOrder} noValidate>
            <Section title="Contact">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field
                  label="Full name"
                  {...bind("full_name")}
                  autoComplete="name"
                  required
                />
                <Field
                  label="Phone number"
                  type="tel"
                  {...bind("phone_number")}
                  autoComplete="tel"
                  placeholder="+855 XX XXX XXX"
                  required
                />
                <Field
                  label="Email address"
                  type="email"
                  className="sm:col-span-2"
                  {...bind("email")}
                  autoComplete="email"
                  placeholder="example@email.com"
                  required
                />
              </div>
            </Section>

            <Section title="Shipping address">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Province / city" {...bind("province")} required />
                <Field label="District" {...bind("district")} required />
                <Field
                  label="Street address"
                  className="sm:col-span-2"
                  {...bind("address")}
                  autoComplete="street-address"
                  placeholder="House number, street, village"
                  required
                />
                <Field
                  label="Delivery note (optional)"
                  className="sm:col-span-2"
                  {...bind("delivery_note")}
                />
              </div>
            </Section>

            <Section title="Payment method">
              <div className="grid gap-3 sm:grid-cols-2">
                {paymentOptions.map(({ id, title, text, Icon }) => (
                  <label
                    key={id}
                    className={`flex gap-3 border p-4 cursor-pointer focus-within:ring-2 focus-within:ring-gray-400 ${
                      paymentMethod === id ? "border-black" : "border-gray-200"
                    }`}
                  >
                    <input
                      type="radio"
                      name="payment"
                      value={id}
                      checked={paymentMethod === id}
                      onChange={() => setPaymentMethod(id)}
                      className="mt-1 accent-black"
                    />
                    <span className="flex-1">
                      <span className="block text-sm font-medium">{title}</span>
                      <span className="block text-xs text-gray-500 mt-1">
                        {text}
                      </span>
                    </span>
                    <Icon size={20} strokeWidth={1.5} />
                  </label>
                ))}
              </div>
            </Section>
          </form>

          <aside className="border border-gray-200 p-5 lg:sticky lg:top-6">
            <h2 className="text-base font-semibold mb-2">Order Summary</h2>

            <ul className="divide-y divide-gray-200">
              {cartItem.map((item) => (
                <li key={item.variant_id} className="flex gap-3 py-4">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-16 h-20 object-cover bg-gray-100 shrink-0"
                  />

                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between gap-2 text-sm">
                      <h3>{item.name}</h3>
                      <span>{formatPrice(item.price * item.quantity)}</span>
                    </div>
                    <p className="text-xs text-gray-500 mt-1">
                      Color: {item.color || "N/A"}, Size: {item.size || "N/A"}
                    </p>

                    <div className="flex items-center justify-between mt-2 text-sm">
                      <div className="flex items-center">
                        <button
                          type="button"
                          aria-label="Decrease quantity"
                          className="w-7 h-7 disabled:opacity-30"
                          disabled={item.quantity <= 1}
                          onClick={() =>
                            updateQuantity(item.variant_id, item.quantity - 1)
                          }
                        >
                          −
                        </button>
                        <span className="w-6 text-center">{item.quantity}</span>
                        <button
                          type="button"
                          aria-label="Increase quantity"
                          className="w-7 h-7 disabled:opacity-30"
                          disabled={item.quantity >= item.stock_quantity}
                          onClick={() =>
                            updateQuantity(item.variant_id, item.quantity + 1)
                          }
                        >
                          +
                        </button>
                      </div>
                      <button
                        type="button"
                        className="text-xs text-gray-500 underline hover:text-black"
                        onClick={() => handleRemoveItem(item)}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>

            <dl className="border-t border-gray-200 pt-4 space-y-3 text-sm">
              <div className="flex justify-between">
                <dt className="text-gray-500">Subtotal</dt>
                <dd>{formatPrice(cartSubtotal)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-gray-500">Delivery</dt>
                <dd>{deliveryFee === 0 ? "Free" : formatPrice(deliveryFee)}</dd>
              </div>
              <div className="flex justify-between border-t border-gray-200 pt-4 text-base font-semibold">
                <dt>Total</dt>
                <dd>{formatPrice(total)}</dd>
              </div>
            </dl>

            {deliveryFee > 0 && (
              <p className="text-xs text-gray-500 mt-3">
                Add {formatPrice(100 - cartSubtotal)} more for free delivery.
              </p>
            )}

            <button
              type="submit"
              form="checkout-form"
              disabled={isSubmitting}
              className="w-full mt-5 bg-black text-white py-3.5 text-sm hover:bg-gray-800 transition-colors disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isSubmitting ? "PLACING ORDER..." : "PLACE ORDER"}
            </button>
          </aside>
        </div>
      </main>

      {paymentData && paymentModalOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center p-4"
          role="presentation"
        >
          <button
            type="button"
            aria-label="Close payment"
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setPaymentModalOpen(false)}
          />

          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="bakong-payment-title"
            className="relative w-full max-w-md bg-white px-6 py-6 sm:px-8 sm:py-8 shadow-2xl"
          >
            <button
              type="button"
              aria-label="Close payment modal"
              className="absolute right-4 top-4 text-2xl leading-none text-gray-400 hover:text-black"
              onClick={() => setPaymentModalOpen(false)}
            >
              ×
            </button>

            {paymentComplete ? (
              <div className="py-8 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-2xl text-emerald-700">
                  ✓
                </div>
                <h2 className="mt-5 text-2xl font-semibold">
                  Thank you for your order!
                </h2>
                <p className="mt-2 text-sm text-gray-500">
                  Order #{createdOrder?.id} has been paid successfully.
                </p>
                <button
                  type="button"
                  onClick={() => setPaymentModalOpen(false)}
                  className="mt-6 w-full bg-black py-3 text-sm text-white"
                >
                  DONE
                </button>
              </div>
            ) : (
              <>
                <p className="text-xs tracking-widest text-gray-500">
                  SECURE PAYMENT
                </p>
                <h2
                  id="bakong-payment-title"
                  className="mt-2 text-xl font-semibold"
                >
                  Complete Your Payment
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  Order #{createdOrder?.id}
                </p>

                <div className="mt-4 flex justify-center bg-gray-50 p-4">
                  <QRCodeSVG
                    value={paymentData.qr_string}
                    size={220}
                    level="H"
                  />
                </div>

                <div
                  className={`mt-4 border px-4 py-3 text-center ${
                    paymentCountdown === 0
                      ? "border-red-200 bg-red-50"
                      : "border-gray-200"
                  }`}
                >
                  <p className="text-xs text-gray-500">
                    {paymentCountdown === 0
                      ? "QR code expired"
                      : "QR code expires in"}
                  </p>
                  {paymentCountdown > 0 && (
                    <p className="mt-1 text-2xl font-semibold tabular-nums text-red-600">
                      {formatCountdown(paymentCountdown)}
                    </p>
                  )}
                </div>

                <p className="mt-4 text-center text-sm font-medium">
                  Scan with a Bakong-supported banking app
                </p>

                {paymentData.deeplink && (
                  <a
                    href={paymentData.deeplink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block text-center mt-3 text-sm underline"
                  >
                    Open Bakong App
                  </a>
                )}

                {paymentStatusMessage && (
                  <p className="mt-3 text-center text-sm text-gray-600">
                    {paymentStatusMessage}
                  </p>
                )}

                <button
                  type="button"
                  disabled={isVerifying || paymentCountdown === 0}
                  onClick={handleVerifyPayment}
                  className="mt-5 w-full bg-black py-3.5 text-sm text-white hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isVerifying
                    ? "CHECKING PAYMENT..."
                    : paymentCountdown === 0
                      ? "QR CODE EXPIRED"
                      : "I HAVE PAID"}
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Checkout;

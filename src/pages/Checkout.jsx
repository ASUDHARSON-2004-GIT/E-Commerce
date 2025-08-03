import { useEffect, useState } from "react";
import { auth, db } from "../firebase";
import { doc, getDoc, updateDoc } from "firebase/firestore";
import { motion } from "framer-motion";

export default function Checkout() {
  const [cartItems, setCartItems] = useState([]);
  const [addresses, setAddresses] = useState([]);
  const [selectedAddress, setSelectedAddress] = useState(null);
  const [total, setTotal] = useState(0);
  const [orderPlaced, setOrderPlaced] = useState(false);

  // ✅ Fetch cart & address from Firestore
  useEffect(() => {
    const fetchCheckoutData = async () => {
      if (!auth.currentUser) return;

      const userRef = doc(db, "users", auth.currentUser.uid);
      const userSnap = await getDoc(userRef);

      if (userSnap.exists()) {
        const userData = userSnap.data();
        setCartItems(userData.cart || []);
        setAddresses(userData.addresses || []);
      }
    };

    fetchCheckoutData();
  }, []);

  // ✅ Calculate total when cart changes
  useEffect(() => {
    const newTotal = cartItems.reduce((acc, item) => acc + item.price * item.qty, 0);
    setTotal(newTotal);
  }, [cartItems]);

  // ✅ Handle placing order
  const handlePlaceOrder = async () => {
  if (selectedAddress === null) {  // ✅ FIX: check for null instead of falsy value
    alert("⚠️ Please select a delivery address");
    return;
  }


    // ✅ Simulate order placement
    setOrderPlaced(true);

    // ✅ Clear cart in Firestore
    const userRef = doc(db, "users", auth.currentUser.uid);
    await updateDoc(userRef, { cart: [] });

    // ✅ Optional: Save order history later

    // ✅ Hide success message after 3 sec & redirect
    setTimeout(() => {
      window.location.href = "/"; // redirect to home or orders page
    }, 3000);
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-5xl mx-auto bg-white rounded-xl shadow-lg p-6">
        <h2 className="text-3xl font-bold mb-6">✅ Checkout</h2>

        {/* ✅ Order Placed Animation */}
        {orderPlaced ? (
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 200, damping: 15 }}
            className="text-center py-10"
          >
            <h2 className="text-4xl font-bold text-green-600">🎉 Order Confirmed!</h2>
            <p className="text-gray-600 mt-3">Thank you for shopping with us.</p>
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 2 }}
              className="text-6xl mt-5"
            >
              ✅
            </motion.div>
          </motion.div>
        ) : (
          <>
            {/* ✅ Cart Items */}
            <div className="mb-6">
              <h3 className="text-2xl font-semibold mb-3">🛒 Your Cart</h3>
              {cartItems.length === 0 ? (
                <p className="text-gray-600">Your cart is empty.</p>
              ) : (
                <div className="space-y-4">
                  {cartItems.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between border-b pb-3"
                    >
                      <div className="flex items-center gap-4">
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-20 h-20 rounded-md object-cover"
                        />
                        <div>
                          <h4 className="text-lg font-semibold">{item.name}</h4>
                          <p className="text-gray-600">
                            ₹{item.price} × {item.qty}
                          </p>
                        </div>
                      </div>
                      <p className="font-semibold text-green-700">
                        ₹{item.price * item.qty}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* ✅ Address Selection */}
            <div className="mb-6">
              <h3 className="text-2xl font-semibold mb-3">🏠 Select Delivery Address</h3>
              {addresses.length === 0 ? (
                <p className="text-gray-600">No saved addresses. Please add one in your profile.</p>
              ) : (
                <div className="space-y-3">
                  {addresses.map((addr, index) => (
                    <label
                      key={index}
                      className={`block p-4 border rounded-lg cursor-pointer ${
                        selectedAddress === index ? "border-green-500 bg-green-50" : "border-gray-300"
                      }`}
                    >
                      <input
                        type="radio"
                        name="address"
                        value={index}
                        checked={selectedAddress === index}
                        onChange={() => setSelectedAddress(index)}
                        className="mr-3"
                      />
                      <span className="font-semibold">{addr.fullName} - {addr.phone}</span>
                      <p>{addr.street}, {addr.city}, {addr.state} - {addr.zip}</p>
                    </label>
                  ))}
                </div>
              )}
            </div>

            {/* ✅ Total & Place Order */}
            <div className="flex justify-between items-center border-t pt-4">
              <h3 className="text-2xl font-bold">Total: ₹{total}</h3>
              <button
                onClick={handlePlaceOrder}
                className="bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition"
              >
                🚀 Place Order
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

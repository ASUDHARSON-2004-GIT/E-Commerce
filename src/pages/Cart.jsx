import { useEffect, useState } from "react";
import { auth, db } from "../firebase";
import { doc, getDoc, updateDoc } from "firebase/firestore";
import { removeFromCart, clearCart } from "../utils/cart"; 
import { useNavigate } from "react-router-dom";


export default function Cart() {
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0); // ✅ NEW: Track total price
  const navigate = useNavigate();

  // ✅ Fetch cart from Firestore
  useEffect(() => {
    const fetchCart = async () => {
      if (!auth.currentUser) {
        setLoading(false);
        return;
      }

      const userRef = doc(db, "users", auth.currentUser.uid);
      const userSnap = await getDoc(userRef);

      if (userSnap.exists()) {
        const items = userSnap.data().cart || [];
        setCartItems(items);
        calculateTotal(items); // ✅ Calculate total on load
      }
      setLoading(false);
    };

    fetchCart();
  }, []);

  // ✅ Calculate total price
  const calculateTotal = (items) => {
    const totalPrice = items.reduce((acc, item) => acc + item.price * item.qty, 0);
    setTotal(totalPrice);
  };

  // ✅ Update quantity in Firestore
  const updateQuantity = async (productId, type) => {
    const userRef = doc(db, "users", auth.currentUser.uid);
    const userSnap = await getDoc(userRef);

    if (userSnap.exists()) {
      let updatedCart = userSnap.data().cart || [];

      updatedCart = updatedCart.map((item) => {
        if (item.id === productId) {
          if (type === "increase") item.qty += 1;
          if (type === "decrease" && item.qty > 1) item.qty -= 1;
        }
        return item;
      });

      await updateDoc(userRef, { cart: updatedCart });
      setCartItems(updatedCart);
      calculateTotal(updatedCart); // ✅ Update total when qty changes
    }
  };

  // ✅ Remove item from cart
  const removeItem = async (productId) => {
    await removeFromCart(auth.currentUser.uid, productId);
    const updatedCart = cartItems.filter((item) => item.id !== productId);
    setCartItems(updatedCart);
    calculateTotal(updatedCart);
  };

  // ✅ Clear entire cart
  const handleClearCart = async () => {
    await clearCart(auth.currentUser.uid);
    setCartItems([]);
    setTotal(0); // ✅ Reset total
  };

  if (loading) {
    return <p className="text-center p-6">⏳ Loading your cart...</p>;
  }

  return (
    <div className="max-w-5xl mx-auto p-6">
      <h2 className="text-3xl font-bold mb-6">🛒 Your Cart</h2>

      {cartItems.length === 0 ? (
        <p className="text-gray-500 text-lg">Your cart is empty 🛍</p>
      ) : (
        <>
          <div className="space-y-4">
            {cartItems.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between bg-white shadow p-4 rounded-lg"
              >
                {/* ✅ Product Image */}
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-20 h-20 object-cover rounded"
                />

                {/* ✅ Product Info */}
                <div className="flex-1 ml-4">
                  <h3 className="text-lg font-semibold">{item.name}</h3>
                  <p className="text-gray-600">₹{item.price}</p>
                </div>

                {/* ✅ Quantity Controls */}
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => updateQuantity(item.id, "decrease")}
                    className="px-2 py-1 bg-gray-300 rounded hover:bg-gray-400"
                  >
                    ➖
                  </button>
                  <span className="px-3">{item.qty}</span>
                  <button
                    onClick={() => updateQuantity(item.id, "increase")}
                    className="px-2 py-1 bg-gray-300 rounded hover:bg-gray-400"
                  >
                    ➕
                  </button>
                </div>

                {/* ✅ Remove Button */}
                <button
                  onClick={() => removeItem(item.id)}
                  className="ml-4 text-red-500 hover:text-red-700"
                >
                  ❌ Remove
                </button>
              </div>
            ))}
          </div>

          {/* ✅ Total Section */}
          <div className="mt-6 p-4 bg-gray-100 rounded-lg shadow">
            <h3 className="text-2xl font-bold">
              Total: <span className="text-green-700">₹{total}</span>
            </h3>
            <button 
            onClick={() => navigate("/checkout")}
            className="mt-4 w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition">
              ✅ Proceed to Checkout
            </button>
            <button
              onClick={() => navigate("/checkout")}
              className="mt-2 w-full bg-red-500 text-white py-2 rounded-lg hover:bg-red-600 transition"
            >
              🗑 Clear Cart
            </button>
          </div>
        </>
      )}
    </div>
  );
}

import { useState, useEffect } from "react";
import { auth, db } from "../firebase";
import {
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
  RecaptchaVerifier,
  signInWithPhoneNumber
} from "firebase/auth";
import { motion } from "framer-motion";
import { doc, setDoc, getDoc } from "firebase/firestore";

export default function Profile() {
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState("overview");

  // ✅ Store multiple addresses
  const [addresses, setAddresses] = useState([]);
  const [newAddress, setNewAddress] = useState({
    fullName: "",
    phone: "",
    street: "",
    city: "",
    state: "",
    zip: ""
  });

  // ✅ OTP modal states
  const [showOtpModal, setShowOtpModal] = useState(false);
  const [countryCode, setCountryCode] = useState("+91");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [confirmationResult, setConfirmationResult] = useState(null);

  // ✅ Track login state & fetch addresses
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser) {
        setUser(currentUser);

        // ✅ Fetch addresses from Firestore
        const docRef = doc(db, "users", currentUser.uid);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setAddresses(docSnap.data().addresses || []);
        }
      } else {
        setUser(null);
      }
    });
    return () => unsubscribe();
  }, []);

  // ✅ Google login
  const handleGoogleLogin = async () => {
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
    } catch (error) {
      console.error("Google Login Error:", error);
    }
  };

  // ✅ Logout
  const handleLogout = async () => {
    await signOut(auth);
    setActiveTab("overview");
  };

  // ✅ OTP - Send Code
  const handleSendOtp = async () => {
    if (!phoneNumber) {
      alert("📞 Please enter your phone number");
      return;
    }

    const fullPhone = `${countryCode}${phoneNumber}`;
    try {
      if (!window.recaptchaVerifier) {
        window.recaptchaVerifier = new RecaptchaVerifier(
          auth,
          "recaptcha-container",
          { size: "invisible" }
        );
      }

      const appVerifier = window.recaptchaVerifier;
      const confirmation = await signInWithPhoneNumber(auth, fullPhone, appVerifier);

      setConfirmationResult(confirmation);
      setOtpSent(true);
      alert(`✅ OTP sent to ${fullPhone}`);
    } catch (error) {
      console.error("❌ Error sending OTP:", error);
      alert("❌ Failed to send OTP");
    }
  };

  // ✅ OTP - Verify Code
  const handleVerifyOtp = async () => {
    if (!otp || !confirmationResult) {
      alert("⚠️ Please enter OTP");
      return;
    }
    try {
      await confirmationResult.confirm(otp);
      alert("✅ Phone login successful!");
      setShowOtpModal(false);
    } catch (error) {
      console.error("❌ OTP Verification Failed:", error);
      alert("❌ Wrong OTP");
    }
  };

  // ✅ Save new address to Firestore
  const handleAddressSave = async () => {
    if (!user) return;

    const updatedAddresses = [...addresses, newAddress];

    await setDoc(
      doc(db, "users", user.uid),
      {
        name: user.displayName,
        email: user.email,
        addresses: updatedAddresses,
      },
      { merge: true }
    );

    setAddresses(updatedAddresses);
    setNewAddress({ fullName: "", phone: "", street: "", city: "", state: "", zip: "" });

    alert("✅ Address saved successfully!");
  };

  // ✅ Delete address from Firestore
  const handleDeleteAddress = async (index) => {
    if (!user) return;

    const updatedAddresses = addresses.filter((_, i) => i !== index);

    await setDoc(
      doc(db, "users", user.uid),
      { addresses: updatedAddresses },
      { merge: true }
    );

    setAddresses(updatedAddresses);
    alert("❌ Address deleted!");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-green-100 p-6">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="max-w-5xl mx-auto bg-white/70 backdrop-blur-md rounded-3xl shadow-2xl p-8 border border-green-100"
      >
        {!user ? (
          // ✅ LOGIN SCREEN
          <div className="text-center">
            <motion.h2
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="text-4xl font-extrabold text-green-700 mb-4"
            >
              Welcome to Your ShopEase Account
            </motion.h2>

            <p className="text-gray-600 mb-6">
              Sign in to manage your orders, addresses, and settings
            </p>

            {/* ✅ Google Login Button */}
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleGoogleLogin}
              className="bg-gradient-to-r from-red-500 to-red-600 text-white px-8 py-3 rounded-full shadow-md hover:shadow-xl transition text-lg font-semibold"
            >
              🚀 Sign in with Google
            </motion.button>

            {/* ✅ OTP Login Button */}
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setShowOtpModal(true)}
              className="mt-3 bg-blue-500 text-white px-8 py-3 rounded-full shadow-md hover:shadow-xl transition text-lg font-semibold"
            >
              📲 Login with OTP
            </motion.button>
          </div>
        ) : (
          // ✅ PROFILE DASHBOARD
          <div>
            {/* ✅ User Info */}
            <div className="flex items-center space-x-6 mb-6">
              <motion.img
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ duration: 0.5 }}
                src={user.photoURL || "https://via.placeholder.com/80"}
                alt="Profile"
                className="w-20 h-20 rounded-full border-4 border-green-200 shadow-md"
                referrerPolicy="no-referrer"
              />
              <div>
                <h2 className="text-4xl font-bold bg-gradient-to-r from-green-600 to-emerald-400 text-transparent bg-clip-text">
                  {user.displayName || "Phone User"}
                </h2>
                <p className="text-gray-600">{user.email || user.phoneNumber}</p>
                <button
                  onClick={handleLogout}
                  className="mt-2 text-red-500 underline"
                >
                  Logout
                </button>
              </div>
            </div>

            {/* ✅ Tabs */}
            <div className="flex space-x-6 border-b-2 border-green-200 mb-6">
              {["overview", "orders", "address", "cart", "settings"].map((tab) => (
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`pb-2 px-2 ${
                    activeTab === tab
                      ? "border-b-4 border-green-500 text-green-700 font-semibold"
                      : "text-gray-600 hover:text-green-600"
                  } capitalize transition`}
                >
                  {tab}
                </motion.button>
              ))}
            </div>

            {/* ✅ Tab Content */}
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
            >
              {activeTab === "overview" && (
                <p className="text-gray-700 text-lg">
                  👋 Welcome back, {user.displayName || "Phone User"}!  
                  Here you can manage your account, view orders, and update your info.
                </p>
              )}

              {activeTab === "orders" && (
                <div>
                  <h3 className="text-2xl font-semibold mb-2 text-green-700">📦 Your Orders</h3>
                  <p className="text-gray-600">No orders yet — start shopping now!</p>
                </div>
              )}

              {activeTab === "address" && (
                <div>
                  <h3 className="text-2xl font-semibold mb-2 text-green-700">🏡 Saved Addresses</h3>

                  {/* ✅ Display Saved Addresses */}
                  <ul className="mb-6 space-y-4">
                    {addresses.length === 0 ? (
                      <p className="text-gray-600">No saved addresses yet.</p>
                    ) : (
                      addresses.map((addr, index) => (
                        <li key={index} className="border p-4 rounded-lg bg-white shadow flex justify-between items-center">
                          <div>
                            <p className="font-semibold">{addr.fullName} — {addr.phone}</p>
                            <p>{addr.street}, {addr.city}, {addr.state} - {addr.zip}</p>
                          </div>
                          <button
                            onClick={() => handleDeleteAddress(index)}
                            className="text-red-500 font-bold hover:text-red-700"
                          >
                            🗑 Delete
                          </button>
                        </li>
                      ))
                    )}
                  </ul>

                  {/* ✅ Add New Address Form */}
                  <div className="grid grid-cols-2 gap-4">
                    <input type="text" placeholder="Full Name"
                      value={newAddress.fullName} onChange={(e) => setNewAddress({ ...newAddress, fullName: e.target.value })}
                      className="border p-3 rounded-lg shadow-sm focus:ring-2 focus:ring-green-300"/>
                    <input type="text" placeholder="Phone Number"
                      value={newAddress.phone} onChange={(e) => setNewAddress({ ...newAddress, phone: e.target.value })}
                      className="border p-3 rounded-lg shadow-sm focus:ring-2 focus:ring-green-300"/>
                    <input type="text" placeholder="Street"
                      value={newAddress.street} onChange={(e) => setNewAddress({ ...newAddress, street: e.target.value })}
                      className="border p-3 rounded-lg shadow-sm focus:ring-2 focus:ring-green-300 col-span-2"/>
                    <input type="text" placeholder="City"
                      value={newAddress.city} onChange={(e) => setNewAddress({ ...newAddress, city: e.target.value })}
                      className="border p-3 rounded-lg shadow-sm focus:ring-2 focus:ring-green-300"/>
                    <input type="text" placeholder="State"
                      value={newAddress.state} onChange={(e) => setNewAddress({ ...newAddress, state: e.target.value })}
                      className="border p-3 rounded-lg shadow-sm focus:ring-2 focus:ring-green-300"/>
                    <input type="text" placeholder="ZIP Code"
                      value={newAddress.zip} onChange={(e) => setNewAddress({ ...newAddress, zip: e.target.value })}
                      className="border p-3 rounded-lg shadow-sm focus:ring-2 focus:ring-green-300 col-span-2"/>
                  </div>

                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    onClick={handleAddressSave}
                    className="mt-4 bg-green-600 text-white px-5 py-2 rounded-lg shadow hover:bg-green-700"
                  >
                    💾 Save Address
                  </motion.button>
                </div>
              )}

              {activeTab === "cart" && (
                <div>
                  <h3 className="text-2xl font-semibold mb-2 text-green-700">🛒 Your Cart</h3>
                  <p className="text-gray-600">Your cart is empty.</p>
                </div>
              )}

              {activeTab === "settings" && (
                <div>
                  <h3 className="text-2xl font-semibold mb-2 text-green-700">⚙️ Account Settings</h3>
                  <p className="text-gray-600">More settings coming soon.</p>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </motion.div>

      {/* ✅ OTP Modal */}
      {showOtpModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-lg p-6 w-96">
            <h2 className="text-2xl font-bold mb-4 text-center">📱 Login with OTP</h2>

            {/* ✅ Country Code + Phone Number */}
            <div className="flex gap-2 mb-4">
              <input
                type="text"
                value={countryCode}
                onChange={(e) => setCountryCode(e.target.value)}
                className="w-20 border rounded px-2 py-2"
                placeholder="+91"
              />
              <input
                type="text"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                className="flex-1 border rounded px-2 py-2"
                placeholder="Enter phone number"
              />
            </div>

            <button
              onClick={handleSendOtp}
              className="bg-green-600 text-white px-4 py-2 rounded w-full hover:bg-green-700"
            >
              📤 Send OTP
            </button>

            {/* ✅ OTP Input Section */}
            {otpSent && (
              <div className="mt-4">
                <input
                  type="text"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  className="border rounded px-2 py-2 w-full mb-2"
                  placeholder="Enter OTP"
                />
                <button
                  onClick={handleVerifyOtp}
                  className="bg-blue-600 text-white px-4 py-2 rounded w-full hover:bg-blue-700"
                >
                  ✅ Verify OTP
                </button>
              </div>
            )}

            {/* ✅ Close Button */}
            <button
              onClick={() => setShowOtpModal(false)}
              className="mt-4 text-red-500 underline w-full"
            >
              ❌ Close
            </button>

            {/* ✅ reCAPTCHA Container */}
            <div id="recaptcha-container" className="mt-2"></div>
          </div>
        </div>
      )}
    </div>
  );
}

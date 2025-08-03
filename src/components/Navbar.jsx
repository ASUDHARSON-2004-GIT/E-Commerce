import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { auth } from "../firebase";
import { GoogleAuthProvider, signInWithPopup, signOut, onAuthStateChanged } from "firebase/auth";

export default function Navbar() {
  const [user, setUser] = useState(null);

  // ✅ Check if user is logged in or not
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    return () => unsubscribe();
  }, []);

  // ✅ Handle Google login
  const handleLogin = async () => {
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
    } catch (error) {
      console.error("Google Login Error:", error);
    }
  };

  // ✅ Handle Logout
  const handleLogout = async () => {
    await signOut(auth);
  };

  return (
    <nav className="bg-green-700 text-white px-6 py-4 flex justify-between items-center shadow-md sticky top-0 z-50">
      <h1 className="text-2xl font-bold">ShopEase</h1>
      
      <div className="flex items-center space-x-6">
        <Link to="/" className="hover:text-yellow-300">Home</Link>
        <Link to="/shop" className="hover:text-yellow-300">Shop</Link>
        <Link to="/cart" className="hover:text-yellow-300">Cart</Link>
        <Link to="/about" className="hover:text-yellow-300">About</Link>
        <Link to="/profile" className="hover:text-yellow-300">Profile</Link>


        {/* ✅ If user is logged in, show profile pic + logout button */}
        {user ? (
          <div className="flex items-center space-x-4">
            <img
              src={user?.photoURL || "https://via.placeholder.com/40"}
              alt="profile"
              referrerPolicy="no-referrer"
              className="w-10 h-10 rounded-full border-2 border-white"
            />
            
          </div>
        ) : (
          <Link
            to="/login"
            className="bg-yellow-400 text-black px-4 py-2 rounded hover:bg-yellow-500 transition"
          >
            Login
          </Link>
        )}

      </div>
    </nav>
  );
}

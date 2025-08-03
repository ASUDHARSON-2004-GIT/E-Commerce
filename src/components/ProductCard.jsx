import { addToCart } from "../utils/cart";
import { auth } from "../firebase";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";

export default function ProductCard({ product }) {
  return (
    <motion.div
      whileHover={{ scale: 1.05 }}
      transition={{ type: "spring", stiffness: 300 }}
      className="bg-white shadow-lg rounded-lg p-4 hover:shadow-xl cursor-pointer"
    >
      {/* ✅ Clicking on image or product name will take user to product details page */}
      <Link to={`/product/${product.id}`}>
        <img
          src={product.image}
          alt={product.name}
          className="w-full h-48 object-cover rounded-md"
        />
        <h3 className="text-xl font-semibold mt-2">{product.name}</h3>
      </Link>

      {/* ✅ Product Price */}
      <p className="text-gray-600">₹{product.price}</p>

      {/* ✅ Add to Cart Button */}
      <button
        onClick={() => {
          if (auth.currentUser) {
            addToCart(auth.currentUser.uid, {
              id: product.id,
              name: product.name,
              price: product.price,
              image: product.image,
            });
            alert(`${product.name} added to cart ✅`);
          } else {
            alert("Please log in first!");
          }
        }}
        className="bg-blue-600 text-white px-4 py-2 mt-3 rounded w-full hover:bg-blue-700 transition"
      >
        ➕ Add to Cart
      </button>
    </motion.div>
  );
}

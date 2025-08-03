import { useParams, Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { doc, getDoc, collection, getDocs, query, limit } from "firebase/firestore";
import { db, auth } from "../firebase";
import { addToCart } from "../utils/cart";
import { motion } from "framer-motion";

export default function ProductDetail() {
  const { id } = useParams(); // ✅ product id from URL
  const [product, setProduct] = useState(null);
  const [recommended, setRecommended] = useState([]);
  const [loading, setLoading] = useState(true);

  // ✅ Fetch product details from Firestore
  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const docRef = doc(db, "products", id);
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
          setProduct({ id: docSnap.id, ...docSnap.data() });
        } else {
          setProduct(null);
        }
      } catch (error) {
        console.error("⚠️ Error fetching product:", error);
        setProduct(null);
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id]);

  // ✅ Fetch recommended products
  useEffect(() => {
    const fetchRecommended = async () => {
      try {
        const q = query(collection(db, "products"), limit(5));
        const querySnapshot = await getDocs(q);
        const recData = querySnapshot.docs
          .map((doc) => ({ id: doc.id, ...doc.data() }))
          .filter((item) => item.id !== id); // ✅ remove current product
        setRecommended(recData);
      } catch (error) {
        console.error("⚠️ Error fetching recommended products:", error);
      }
    };

    fetchRecommended();
  }, [id]);

  // ✅ Loading state
  if (loading) {
    return <p className="p-6 text-lg font-semibold">⏳ Loading product...</p>;
  }

  // ✅ Product not found
  if (!product) {
    return <p className="p-6 text-red-600 font-semibold">❌ Product not found</p>;
  }

  return (
    <div className="p-6">
      {/* ✅ Product Details Section */}
      <div className="flex flex-col md:flex-row items-center md:items-start gap-8">
        {/* ✅ Product Image */}
        <motion.img
          src={product.image}
          alt={product.name}
          className="w-80 h-80 object-cover rounded-lg shadow-md"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
        />

        {/* ✅ Product Info */}
        <div className="max-w-lg">
          <h1 className="text-4xl font-bold mb-2">{product.name}</h1>
          <p className="text-xl text-green-700 font-semibold mb-4">
            ₹{product.price}
          </p>
          <p className="text-gray-600 mb-6">
            {product.description || "No description available"}
          </p>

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
            className="bg-blue-600 text-white px-6 py-3 rounded-lg w-full hover:bg-blue-700 transition"
          >
            🛒 Add to Cart
          </button>

        </div>
      </div>

      {/* ✅ Recommended Products Section */}
      <div className="mt-12">
        <h2 className="text-2xl font-bold mb-4">🔗 You Might Also Like</h2>

        {recommended.length === 0 ? (
          <p className="text-gray-500">No recommendations found.</p>
        ) : (
          <div className="flex gap-4 overflow-x-auto no-scrollbar pb-4">
            {recommended.map((item) => (
              <Link
                to={`/product/${item.id}`}
                key={item.id}
                className="min-w-[200px] bg-white rounded-lg shadow p-3 hover:scale-105 transition"
              >
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-full h-36 object-cover rounded-md"
                />
                <h3 className="text-sm font-semibold mt-2">{item.name}</h3>
                <p className="text-gray-500 text-sm">₹{item.price}</p>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

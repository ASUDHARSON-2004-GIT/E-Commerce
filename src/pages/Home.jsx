import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { collection, getDocs, query, where, limit } from "firebase/firestore";
import { db } from "../firebase";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import "swiper/css/pagination";
import "swiper/css/navigation";
import { Autoplay, Pagination, Navigation } from "swiper/modules";


export default function Home() {
  const [trendingProducts, setTrendingProducts] = useState([]);
  const [recommendedProducts, setRecommendedProducts] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [bannerProducts, setBannerProducts] = useState([]);

useEffect(() => {
  const fetchBannerProducts = async () => {
    try {
      const q = query(
        collection(db, "products"),
        where("featured", "==", true)  // ✅ Only fetch featured products
      );
      const querySnapshot = await getDocs(q);
      setBannerProducts(querySnapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })));
    } catch (error) {
      console.error("⚠️ Error fetching featured products:", error);
    }
  };

  fetchBannerProducts();
}, []);



  // ✅ Fetch 5 Trending + 5 Recommended products from Firestore
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const q1 = query(collection(db, "products"), limit(5));
        const querySnapshot1 = await getDocs(q1);
        setTrendingProducts(
          querySnapshot1.docs.map((doc) => ({ id: doc.id, ...doc.data() }))
        );

        // ✅ Fetch another 5 products for recommended
        const q2 = query(collection(db, "products"), limit(10));
        const querySnapshot2 = await getDocs(q2);
        setRecommendedProducts(
          querySnapshot2.docs.slice(5, 10).map((doc) => ({
            id: doc.id,
            ...doc.data(),
          }))
        );
      } catch (error) {
        console.error("❌ Error fetching products:", error);
      }
    };

    fetchProducts();
  }, []);

  return (
    <div className="w-full bg-gray-50">
      {/* ✅ Sticky Search Bar */}
      <div className="sticky top-0 z-50 bg-white shadow-md">
        <div className="max-w-6xl mx-auto flex items-center gap-2 p-3">
          <input
            type="text"
            placeholder="Search for products..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="flex-grow border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400"
          />
          <button className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition">
            🔍 Search
          </button>
        </div>
      </div>

     {/* ✅ Product Banner Slider */}
{/* ✅ Product Banner Slider */}
<section className="relative w-full h-[60vh] bg-gray-50 mb-10">
  <Swiper
    spaceBetween={30}
    centeredSlides={true}
    autoplay={{
      delay: 3000,
      disableOnInteraction: false,
    }}
    pagination={{ clickable: true }}
    navigation={true}
    modules={[Autoplay, Pagination, Navigation]}
    className="h-full"
  >
    {bannerProducts.length === 0 ? (
      <div className="flex justify-center items-center h-full">
        <p className="text-lg text-gray-600">⏳ Loading featured products...</p>
      </div>
    ) : (
      bannerProducts.map((product) => (
        <SwiperSlide key={product.id}>
          <Link
            to={`/product/${product.id}`}
            className="flex items-center justify-center gap-10 bg-white h-[60vh] px-6 md:px-16"
          >
            {/* ✅ Product Image (smaller now) */}
            <img
              src={product.image}
              alt={product.name}
              className="w-[250px] md:w-[300px] lg:w-[350px] h-auto object-contain rounded-xl shadow-lg"
            />

            {/* ✅ Product Info */}
            <div className="max-w-lg">
              <h2 className="text-3xl font-bold text-gray-800 mb-3">
                {product.name}
              </h2>
              <p className="text-gray-600 text-lg mb-4 line-clamp-3">
                {product.description || "No description available"}
              </p>
              <p className="text-2xl font-semibold text-green-700 mb-6">
                ₹{product.price}
              </p>
              <button className="bg-blue-600 text-white px-6 py-3 rounded-lg shadow hover:bg-blue-700 transition">
                🛒 View Details
              </button>
            </div>
          </Link>
        </SwiperSlide>
      ))
    )}
  </Swiper>
</section>




      {/* ✅ Trending Products Section */}
      <section className="p-6">
        <h2 className="text-3xl font-bold mb-4">🔥 Trending Products</h2>
        {trendingProducts.length === 0 ? (
          <p>⏳ Loading products...</p>
        ) : (
          <div className="flex gap-4 overflow-x-auto pb-4 no-scrollbar">
            {trendingProducts.map((product) => (
              <motion.div
                key={product.id}
                whileHover={{ scale: 1.05 }}
                className="min-w-[250px] bg-white rounded-lg shadow-md p-4"
              >
                <Link to={`/product/${product.id}`}>
                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-full h-40 object-cover rounded-md"
                  />
                  <h3 className="text-lg font-semibold mt-2">{product.name}</h3>
                  <p className="text-gray-500">₹{product.price}</p>
                </Link>
              </motion.div>
            ))}
          </div>
        )}
      </section>

      {/* ✅ Recommended Products Section */}
      <section className="p-6 bg-gray-100">
        <h2 className="text-3xl font-bold mb-4">✨ Recommended for You</h2>
        {recommendedProducts.length === 0 ? (
          <p>⏳ Loading products...</p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
            {recommendedProducts.map((product) => (
              <motion.div
                key={product.id}
                whileHover={{ scale: 1.05 }}
                className="bg-white rounded-lg shadow-md p-4"
              >
                <Link to={`/product/${product.id}`}>
                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-full h-40 object-cover rounded-md"
                  />
                  <h3 className="text-md font-semibold mt-2">{product.name}</h3>
                  <p className="text-gray-500">₹{product.price}</p>
                </Link>
              </motion.div>
            ))}
          </div>
        )}
      </section>

      {/* ✅ Footer */}
      <footer className="bg-gray-900 text-gray-400 text-center p-4 mt-6">
        <p>© {new Date().getFullYear()} ShopEasy. All rights reserved.</p>
      </footer>
    </div>
  );
}

import { doc, getDoc, setDoc, updateDoc } from "firebase/firestore";
import { db } from "../firebase";

export const addToCart = async (userId, product) => {
  const userRef = doc(db, "users", userId);
  const userSnap = await getDoc(userRef);

  if (!userSnap.exists()) {
    // ✅ Create user document with first cart item
    await setDoc(userRef, { cart: [{ ...product, qty: 1 }] }, { merge: true });
    return;
  }

  const existingCart = userSnap.data().cart || [];
  const productIndex = existingCart.findIndex((item) => item.id === product.id);

  if (productIndex !== -1) {
    // ✅ Product already exists → increase qty
    existingCart[productIndex].qty += 1;
  } else {
    // ✅ Add new product
    existingCart.push({ ...product, qty: 1 });
  }

  await updateDoc(userRef, { cart: existingCart });
};
export const clearCart = async (userId) => {
  try {
    const userRef = doc(db, "users", userId);
    await updateDoc(userRef, { cart: [] });
    console.log("✅ Cart cleared");
  } catch (error) {
    console.error("❌ Error clearing cart:", error);
  }
};
export const removeFromCart = async (userId, productId) => {
  try {
    const userRef = doc(db, "users", userId);
    const userSnap = await getDoc(userRef);

    if (userSnap.exists()) {
      const existingCart = userSnap.data().cart || [];

      // ✅ Filter out the product to remove it
      const updatedCart = existingCart.filter(item => item.id !== productId);

      await updateDoc(userRef, { cart: updatedCart });
      console.log(`❌ Product ${productId} removed from cart`);
    }
  } catch (error) {
    console.error("🔥 Error removing from cart:", error);
  }
};



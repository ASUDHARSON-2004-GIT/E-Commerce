import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyCbUT3ukI9-cKKUDzMTJ3CMAsRHdjjQi00",
  authDomain: "shopesay-137b9.firebaseapp.com",
  projectId: "shopesay-137b9",
  storageBucket: "shopesay-137b9.firebasestorage.app",
  messagingSenderId: "777837590768",
  appId: "1:777837590768:web:b26670de4d747417d46a35"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);

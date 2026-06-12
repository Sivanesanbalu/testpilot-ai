import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyCjjIR6ke3XMkYIcLEGV-BQBA9hC2A7ANU",
  authDomain: "testpilot-front.firebaseapp.com",
  projectId: "testpilot-front",
  storageBucket: "testpilot-front.firebasestorage.app",
  messagingSenderId: "58915933458",
  appId: "1:58915933458:android:20c1900913b969ce4ab7cb",
};

const app = initializeApp(firebaseConfig);

// Authentication
export const auth = getAuth(app);

// Firestore Database
export const db = getFirestore(app);

export default app;
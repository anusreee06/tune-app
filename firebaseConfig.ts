import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
  authDomain: "https://firebaseapp.com",
  projectId: "tune-1cb70",
  storageBucket: "tune-1cb70.firebasestorage.app",
  messagingSenderId: "546055391911",
  appId: "1:546055391911:web:e836fec87a352f426b6982",
  measurementId: "G-T8M0Y9NXTN"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
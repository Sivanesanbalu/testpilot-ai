import {
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  updateProfile,
} from "firebase/auth";

import { auth } from "./firebase";

const provider = new GoogleAuthProvider();

// Email Signup

export const signup = async (
  name: string,
  email: string,
  password: string
) => {
  const userCredential =
    await createUserWithEmailAndPassword(
      auth,
      email,
      password
    );

  await updateProfile(
    userCredential.user,
    {
      displayName: name,
    }
  );

  return userCredential;
};

// Email Login

export const login = (
  email: string,
  password: string
) =>
  signInWithEmailAndPassword(
    auth,
    email,
    password
  );

// Google Login

export const googleLogin = () =>
  signInWithPopup(
    auth,
    provider
  );

// Logout

export const logout = () =>
  signOut(auth);

// Current User

export const getCurrentUser = () =>
  auth.currentUser;
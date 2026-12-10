import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  User as FirebaseUser,
  onAuthStateChanged,
  signInWithPopup,
  GoogleAuthProvider,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  updateProfile as updateFirebaseProfile,
} from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { auth, db } from '../services/firebase';
import { UserProfile } from '../types';

interface AuthContextType {
  currentUser: FirebaseUser | null;
  userProfile: UserProfile | null;
  isAdmin: boolean;
  loading: boolean;
  loginWithGoogle: () => Promise<void>;
  loginWithEmail: (email: string, pass: string) => Promise<void>;
  registerWithEmail: (email: string, pass: string, name: string) => Promise<void>;
  logout: () => Promise<void>;
  updateCustomerProfile: (data: Partial<UserProfile>) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const ADMIN_EMAIL = 'rajan.gupta.96678@gmail.com';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<FirebaseUser | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [isAdmin, setIsAdmin] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);

  const syncUserProfile = async (user: FirebaseUser | null) => {
    if (!user) {
      setUserProfile(null);
      setIsAdmin(false);
      return;
    }

    const isVerifiedPrimaryAdmin =
      user.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase() && Boolean(user.emailVerified);

    try {
      const [userDocSnap, adminDocSnap] = await Promise.all([
        getDoc(doc(db, 'users', user.uid)),
        getDoc(doc(db, 'admins', user.uid)).catch(() => null),
      ]);

      const hasAdminRegistry = Boolean(adminDocSnap && adminDocSnap.exists());

      if (userDocSnap.exists()) {
        const profile = userDocSnap.data() as UserProfile;
        setUserProfile(profile);
        setIsAdmin(isVerifiedPrimaryAdmin || hasAdminRegistry || profile.role === 'admin');
      } else {
        const newProfile: UserProfile = {
          uid: user.uid,
          email: user.email || '',
          displayName: user.displayName || user.email?.split('@')[0] || 'Royal Patron',
          role: isVerifiedPrimaryAdmin ? 'admin' : 'customer',
          createdAt: new Date().toISOString(),
        };
        await setDoc(doc(db, 'users', user.uid), newProfile);
        setUserProfile(newProfile);
        setIsAdmin(isVerifiedPrimaryAdmin || hasAdminRegistry);
      }
    } catch (err) {
      console.warn('Profile sync note:', err);
      setUserProfile({
        uid: user.uid,
        email: user.email || '',
        displayName: user.displayName || 'Royal Patron',
        role: isVerifiedPrimaryAdmin ? 'admin' : 'customer',
      });
      setIsAdmin(isVerifiedPrimaryAdmin);
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);
      await syncUserProfile(user);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const loginWithGoogle = async () => {
    const provider = new GoogleAuthProvider();
    await signInWithPopup(auth, provider);
  };

  const loginWithEmail = async (email: string, pass: string) => {
    await signInWithEmailAndPassword(auth, email, pass);
  };

  const registerWithEmail = async (email: string, pass: string, name: string) => {
    const credential = await createUserWithEmailAndPassword(auth, email, pass);
    if (credential.user) {
      await updateFirebaseProfile(credential.user, { displayName: name });
      const newProfile: UserProfile = {
        uid: credential.user.uid,
        email,
        displayName: name,
        role: 'customer',
        createdAt: new Date().toISOString(),
      };
      await setDoc(doc(db, 'users', credential.user.uid), newProfile);
      setUserProfile(newProfile);
      setIsAdmin(false);
    }
  };

  const logout = async () => {
    await signOut(auth);
    setCurrentUser(null);
    setUserProfile(null);
    setIsAdmin(false);
  };

  const updateCustomerProfile = async (data: Partial<UserProfile>) => {
    if (!currentUser) return;
    const allowedUpdates: Partial<UserProfile> = {
      ...(data.displayName !== undefined ? { displayName: data.displayName } : {}),
      ...(data.phone !== undefined ? { phone: data.phone } : {}),
      ...(data.address !== undefined ? { address: data.address } : {}),
      ...(data.city !== undefined ? { city: data.city } : {}),
      ...(data.state !== undefined ? { state: data.state } : {}),
      ...(data.pinCode !== undefined ? { pinCode: data.pinCode } : {}),
      updatedAt: new Date().toISOString(),
    };
    const userDocRef = doc(db, 'users', currentUser.uid);
    await setDoc(userDocRef, allowedUpdates, { merge: true });
    setUserProfile((prev) => (prev ? { ...prev, ...allowedUpdates } : null));
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        userProfile,
        isAdmin,
        loading,
        loginWithGoogle,
        loginWithEmail,
        registerWithEmail,
        logout,
        updateCustomerProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

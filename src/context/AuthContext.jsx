/**
 * Auth Context Provider
 * Provides current user state and Firestore user data throughout the app.
 */
import { createContext, useContext, useState, useEffect } from 'react';
import { onUserStatusChanged, completeGoogleRedirectLogin } from '../services/auth';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../services/firebase';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    let authSettled = false;
    let redirectSettled = false;

    const finishLoadingIfReady = () => {
      if (active && authSettled && redirectSettled) {
        setLoading(false);
      }
    };

    completeGoogleRedirectLogin()
      .then((res) => {
        if (active && res?.user) {
          setUser(res.user);
          if (res.userData) setUserData(res.userData);
        }
      })
      .finally(() => {
        redirectSettled = true;
        finishLoadingIfReady();
      });

    const unsubscribe = onUserStatusChanged(async (firebaseUser) => {
      if (!active) return;
      if (firebaseUser) {
        setUser(firebaseUser);
        try {
          const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
          if (active && userDoc.exists()) {
            setUserData({ uid: userDoc.id, ...userDoc.data() });
          }
        } catch (error) {
          console.error('Error fetching user data:', error);
        }
      } else {
        setUser(null);
        setUserData(null);
      }
      authSettled = true;
      finishLoadingIfReady();
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  /** Refresh user data from Firestore */
  const refreshUserData = async () => {
    if (user) {
      const userDoc = await getDoc(doc(db, 'users', user.uid));
      if (userDoc.exists()) {
        setUserData({ uid: userDoc.id, ...userDoc.data() });
      }
    }
  };

  return (
    <AuthContext.Provider value={{ user, userData, loading, refreshUserData }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

export default AuthContext;

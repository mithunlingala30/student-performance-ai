import { createContext, useContext, useEffect, useState } from 'react';
import {
  signInWithEmail,
  signInWithGoogle,
  registerWithEmail,
  logoutUser,
  onAuthChange,
  getUserProfile,
  updateUserProfile,
} from '../services/firebase';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthChange(async (user) => {
      setCurrentUser(user);
      if (user) {
        try {
          const profile = await getUserProfile(user.uid);
          setUserProfile(profile || {
            name: user.displayName || user.email?.split('@')[0] || 'User',
            email: user.email,
            role: 'Faculty',
            department: 'Computer Science & Engineering',
            avatarInitials: (user.displayName || user.email || 'U').slice(0, 2).toUpperCase(),
          });
        } catch (e) {
          console.warn('Error fetching user profile:', e);
        }
      } else {
        setUserProfile({
          name: 'Dr. Ananya Sharma',
          role: 'Faculty',
          department: 'Computer Science & Engineering',
          avatarInitials: 'AS',
          email: 'ananya.sharma@university.edu',
        });
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const login = (email, password) => signInWithEmail(email, password);
  const loginWithGoogle = () => signInWithGoogle();
  const register = (data) => registerWithEmail(data);
  const logout = () => logoutUser();
  const updateProfile = async (data) => {
    if (currentUser) {
      await updateUserProfile(currentUser.uid, data);
      setUserProfile((prev) => ({ ...prev, ...data }));
    }
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        userProfile,
        loading,
        login,
        loginWithGoogle,
        register,
        logout,
        updateProfile,
      }}
    >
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

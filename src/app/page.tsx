
"use client";

import { useState, useEffect } from "react";
import AppLayout from "@/app/components/app-layout";
import LandingPage from "@/app/components/landing-page";
import AuthPage from "@/app/components/auth-page";

export default function Home() {
  const [view, setView] = useState<'landing' | 'auth' | 'app'>('landing');

  useEffect(() => {
    // Check if user is already logged in
    const user = localStorage.getItem("currentUser");
    if (user) {
      setView('app');
    }
  }, []);

  const handleStart = () => {
    // Navigate from Landing to Login/Signup
    setView('auth');
  };

  const handleAuthSuccess = () => {
    // Navigate from Auth to Main App
    setView('app');
  };

  const handleLogout = () => {
    localStorage.removeItem("currentUser");
    setView('auth');
  };

  if (view === 'landing') {
    return <LandingPage onStart={handleStart} />;
  }

  if (view === 'auth') {
    return <AuthPage onAuthSuccess={handleAuthSuccess} />;
  }

  return <AppLayout onLogout={handleLogout} />;
}

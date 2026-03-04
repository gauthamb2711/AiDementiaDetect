
"use client";

import { useState } from "react";
import AppLayout from "@/app/components/app-layout";
import LandingPage from "@/app/components/landing-page";
import AuthPage from "@/app/components/auth-page";

/**
 * The root Home component manages the high-level application flow:
 * 1. Landing Page (Introduction and value prop)
 * 2. Auth Page (Login/Signup via local storage)
 * 3. App Layout (The main dashboard and assessment modules)
 */
export default function Home() {
  const [view, setView] = useState<'landing' | 'auth' | 'app'>('landing');

  const handleStart = () => {
    // Navigate from Landing to Login/Signup as requested
    setView('auth');
  };

  const handleAuthSuccess = () => {
    // Navigate from Auth to Main App after successful login
    setView('app');
  };

  const handleLogout = () => {
    // Clear session and return to landing page
    localStorage.removeItem("currentUser");
    setView('landing');
  };

  // Conditional rendering based on current view state
  if (view === 'landing') {
    return <LandingPage onStart={handleStart} />;
  }

  if (view === 'auth') {
    return <AuthPage onAuthSuccess={handleAuthSuccess} />;
  }

  return <AppLayout onLogout={handleLogout} />;
}

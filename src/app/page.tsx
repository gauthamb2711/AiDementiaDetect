
"use client";

import { useState } from "react";
import AppLayout from "@/app/components/app-layout";
import LandingPage from "@/app/components/landing-page";

export default function Home() {
  const [hasStarted, setHasStarted] = useState(false);

  if (!hasStarted) {
    return <LandingPage onStart={() => setHasStarted(true)} />;
  }

  return <AppLayout />;
}

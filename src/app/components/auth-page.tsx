
"use client";

import React, { useState } from "react";
import { BrainCircuit, Mail, Lock, User, ArrowRight, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";

interface AuthPageProps {
  onAuthSuccess: () => void;
}

export default function AuthPage({ onAuthSuccess }: AuthPageProps) {
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleAuth = (type: 'login' | 'signup', e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);
    
    const formData = new FormData(e.currentTarget);
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;
    const name = formData.get("name") as string || "User";

    // Mock authentication logic using localStorage
    setTimeout(() => {
      if (type === 'signup') {
        const users = JSON.parse(localStorage.getItem("app_users") || "[]");
        users.push({ email, password, name });
        localStorage.setItem("app_users", JSON.stringify(users));
      }

      // Set session
      localStorage.setItem("currentUser", JSON.stringify({ email, name }));
      setIsLoading(false);
      onAuthSuccess();
      
      toast({
        title: type === 'login' ? "Welcome Back!" : "Account Created!",
        description: `Successfully signed in as ${name}.`,
      });
    }, 1200);
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 relative">
      <div className="fixed inset-0 -z-10 h-full w-full bg-gradient-to-br from-indigo-950 via-gray-900 to-purple-950" />
      
      <div className="flex items-center gap-2 mb-8 animate-in fade-in slide-in-from-top-4 duration-1000">
        <BrainCircuit className="w-10 h-10 text-primary" />
        <span className="text-3xl font-bold tracking-tighter text-white">
          ClarityCog
        </span>
      </div>

      <Card className="w-full max-w-[400px] bg-white/5 border-white/10 backdrop-blur-xl shadow-2xl animate-in zoom-in-95 duration-500">
        <CardHeader>
          <CardTitle className="text-2xl text-center">Secure Access</CardTitle>
          <CardDescription className="text-center">
            Log in or sign up to track your cognitive wellness journey.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="login" className="w-full">
            <TabsList className="grid w-full grid-cols-2 mb-6 bg-white/10">
              <TabsTrigger value="login">Login</TabsTrigger>
              <TabsTrigger value="signup">Sign Up</TabsTrigger>
            </TabsList>
            
            <TabsContent value="login" className="animate-in fade-in-50 duration-500">
              <form onSubmit={(e) => handleAuth('login', e)} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input id="email" name="email" type="email" placeholder="email@example.com" className="pl-10 bg-white/5 border-white/10" required />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password">Password</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input id="password" name="password" type="password" placeholder="••••••••" className="pl-10 bg-white/5 border-white/10" required />
                  </div>
                </div>
                <Button type="submit" className="w-full h-12 mt-4 font-bold transition-all active:scale-95" disabled={isLoading}>
                  {isLoading ? <Loader2 className="animate-spin mr-2" /> : "Sign In"}
                </Button>
              </form>
            </TabsContent>

            <TabsContent value="signup" className="animate-in fade-in-50 duration-500">
              <form onSubmit={(e) => handleAuth('signup', e)} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="signup-name">Full Name</Label>
                  <div className="relative">
                    <User className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input id="signup-name" name="name" type="text" placeholder="Your Name" className="pl-10 bg-white/5 border-white/10" required />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="signup-email">Email</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input id="signup-email" name="email" type="email" placeholder="email@example.com" className="pl-10 bg-white/5 border-white/10" required />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="signup-password">Password</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input id="signup-password" name="password" type="password" className="pl-10 bg-white/5 border-white/10" required />
                  </div>
                </div>
                <Button type="submit" className="w-full h-12 mt-4 font-bold transition-all active:scale-95" disabled={isLoading}>
                  {isLoading ? <Loader2 className="animate-spin mr-2" /> : "Create Account"}
                </Button>
              </form>
            </TabsContent>
          </Tabs>
        </CardContent>
        <CardFooter className="flex flex-col gap-2">
          <p className="text-[10px] text-center text-muted-foreground">
            By continuing, you agree to our Terms of Service and Privacy Policy.
          </p>
        </CardFooter>
      </Card>
      
      <p className="mt-8 text-sm text-muted-foreground flex items-center gap-1 animate-pulse">
        Secured by ClarityCog AI <ArrowRight className="w-3 h-3" />
      </p>
    </div>
  );
}

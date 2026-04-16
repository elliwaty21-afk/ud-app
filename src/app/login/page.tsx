'use client'

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/auth-context';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Eye, EyeOff, TrendingUp } from 'lucide-react';
import { motion } from 'framer-motion';
import NeuralNetworkAnimation from '@/components/ui/neural-network-animation';

export default function LoginPage() {
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [showPassword, setShowPassword] = React.useState(false);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [resetSent, setResetSent] = React.useState(false);
  const router = useRouter();
  const { session } = useAuth();

  React.useEffect(() => {
    if (session) {
      router.push('/dashboard');
    }
  }, [session, router]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setResetSent(false);
    try {
      await new Promise(resolve => setTimeout(resolve, 500));
      const { error: authError } = await supabase.auth.signInWithPassword({ email, password });
      if (authError) throw new Error("Invalid login credentials. Please try again.");
    } catch (err: any) {
      setError(err.message);
      setPassword('');
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordReset = async () => {
      if (!email) {
          setError("Please enter your email to reset your password.");
          return;
      }
      setLoading(true);
      setError(null);
      try {
          const { error: resetError } = await supabase.auth.resetPasswordForEmail(email, {
              redirectTo: `${window.location.origin}/reset-password`
          });
          if (resetError) throw resetError;
          setResetSent(true);
          setError(null);
      } catch (err: any) {
          setError(err.message || "Failed to send reset link.");
      } finally {
          setLoading(false);
      }
  }

  const cardVariants = {
    shake: { x: [0, -10, 10, -10, 10, -5, 5, 0], transition: { duration: 0.6 } },
    initial: { x: 0 }
  };

  return (
    <div className="w-full min-h-screen grid grid-cols-1 lg:grid-cols-2">
        <div className="flex items-center justify-center p-6 sm:p-12">
            <motion.div
                className="w-full max-w-sm"
                variants={cardVariants}
                animate={error ? "shake" : "initial"}
            >
                <Card className="border-none sm:border-solid">
                    <form onSubmit={handleLogin}>
                    <CardHeader>
                        <CardTitle className="text-2xl">Welcome Back</CardTitle>
                        <CardDescription>Enter your email and password to access your dashboard.</CardDescription>
                    </CardHeader>
                    <CardContent className="grid gap-4">
                        {resetSent && <div className="bg-green-100 text-green-800 text-sm p-3 rounded-md">Password reset link sent. Please check your email.</div>}
                        {error && !resetSent && <div className="bg-destructive/10 text-destructive text-sm p-3 rounded-md">{error}</div>}
                        <div className="grid gap-2">
                          <Label htmlFor="email">Email</Label>
                          <Input id="email" type="email" placeholder="name@email.com" required value={email} onChange={e => setEmail(e.target.value)} disabled={loading} />
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="password">Password</Label>
                            <div className="relative">
                                <Input id="password" type={showPassword ? 'text' : 'password'} placeholder="Password" required value={password} onChange={e => setPassword(e.target.value)} disabled={loading} />
                                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-2 top-1/2 -translate-y-1/2 h-7 w-7 flex items-center justify-center text-muted-foreground" aria-label={showPassword ? "Hide password" : "Show password"}>
                                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                                </button>
                            </div>
                             <div className="text-right text-sm pt-1">
                                <button type="button" onClick={handlePasswordReset} className="font-medium text-primary hover:underline disabled:opacity-50" disabled={loading || !email}>Forgot Password?</button>
                            </div>
                        </div>
                    </CardContent>
                    <CardFooter className="flex flex-col items-stretch gap-4">
                        <Button type="submit" className="w-full" disabled={loading}>{loading ? 'Signing In...' : 'Sign In'}</Button>
                        <div className="text-center text-sm text-muted-foreground">Don't have an account?{" "}<span className="font-medium">Contact an administrator.</span></div>
                    </CardFooter>
                    </form>
                </Card>
            </motion.div>
        </div>
        {/* -- START: ROBUST RIGHT COLUMN -- */}
        <div className="hidden lg:grid bg-gray-900 border-l overflow-hidden place-items-center">
            {/* Layer 1: Animation (in the back) */}
            <div className="col-start-1 row-start-1 w-full h-full">
              <NeuralNetworkAnimation />
            </div>
            {/* Layer 2: Content (in the front) */}
            <div className="col-start-1 row-start-1 flex flex-col items-center justify-center text-center space-y-4 p-10 relative z-10">
                <div className="inline-block p-4 bg-primary rounded-lg">
                    <TrendingUp className="size-10 text-primary-foreground" />
                </div>
                <h1 className="text-4xl font-bold tracking-tight text-white">Cuan Dashboard</h1>
                <p className="text-xl text-muted-foreground max-w-md">
                    Your All-in-One Financial Command Center. Make smarter decisions with powerful data analysis.
                </p>
            </div>
        </div>
        {/* -- END: ROBUST RIGHT COLUMN -- */}
    </div>
  );
}

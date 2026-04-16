'use client'

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Eye, EyeOff, TrendingUp, CheckCircle } from 'lucide-react';
import NeuralNetworkAnimation from '@/components/ui/neural-network-animation';
import Link from 'next/link';

export default function ResetPasswordPage() {
  const [password, setPassword] = React.useState('');
  const [confirmPassword, setConfirmPassword] = React.useState('');
  const [showPassword, setShowPassword] = React.useState(false);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [success, setSuccess] = React.useState(false);
  const router = useRouter();

  // This effect checks for the access token in the URL fragment (#)
  // Supabase redirects here with a hash containing the session info.
  React.useEffect(() => {
    // This is a one-time operation. When the page loads, we check the hash.
    // Supabase puts the access_token in the URL fragment.
    const hash = window.location.hash;
    const params = new URLSearchParams(hash.substring(1)); // remove #
    const accessToken = params.get('access_token');
    const type = params.get('type');
    
    // If it's a recovery flow, we need to set the session for the user
    // so that we can then call `updateUser` successfully.
    if (type === 'recovery' && accessToken) {
        supabase.auth.setSession({
            access_token: accessToken,
            refresh_token: '' // Recovery tokens are single-use and don't have a refresh token
        }).catch(err => {
            console.error("Error setting session from recovery token:", err);
            setError("The password recovery link is invalid or has expired.");
        });
    }
}, []);


  const handlePasswordUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(false);

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    if (password.length < 6) {
        setError("Password must be at least 6 characters long.");
        return;
    }

    setLoading(true);

    try {
        // Now that the session is set from the URL, we can update the user.
        const { error: updateError } = await supabase.auth.updateUser({
            password: password
        });

        if (updateError) {
            throw updateError;
        }

        // On success, show the success message
        setSuccess(true);

        // Sign out to clear the temporary recovery session and force a clean login.
        await supabase.auth.signOut();

    } catch (err: any) {
      setError(err.message || "Failed to update password. The link may have expired or is invalid.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full min-h-screen grid grid-cols-1 lg:grid-cols-2">
        <div className="flex items-center justify-center p-6 sm:p-12">
            <div className="w-full max-w-sm">
                {success ? (
                    <Card>
                        <CardHeader className="text-center">
                            <CheckCircle className="mx-auto h-12 w-12 text-green-500" />
                            <CardTitle className="text-2xl pt-4">Password Updated</CardTitle>
                            <CardDescription>
                                Your password has been changed successfully. You can now log in with your new credentials.
                            </CardDescription>
                        </CardHeader>
                        <CardFooter>
                           <Button asChild className="w-full">
                                <Link href="/login">Back to Login</Link>
                            </Button>
                        </CardFooter>
                    </Card>
                ) : (
                    <Card>
                        <form onSubmit={handlePasswordUpdate}>
                        <CardHeader>
                            <CardTitle className="text-2xl">Create New Password</CardTitle>
                            <CardDescription>
                            Enter and confirm your new password. It must be at least 6 characters long.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="grid gap-4">
                            {error && (
                                <div className="bg-destructive/10 text-destructive text-sm p-3 rounded-md">
                                    {error}
                                </div>
                            )}
                            <div className="grid gap-2">
                                <Label htmlFor="password">New Password</Label>
                                <div className="relative">
                                    <Input 
                                        id="password" 
                                        type={showPassword ? 'text' : 'password'}
                                        placeholder="Enter new password"
                                        required 
                                        value={password}
                                        onChange={e => setPassword(e.target.value)}
                                        disabled={loading}
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute right-2 top-1/2 -translate-y-1/2 h-7 w-7 flex items-center justify-center text-muted-foreground"
                                    >
                                        {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                                    </button>
                                </div>
                            </div>
                             <div className="grid gap-2">
                                <Label htmlFor="confirm-password">Confirm New Password</Label>
                                <Input 
                                    id="confirm-password" 
                                    type={showPassword ? 'text' : 'password'}
                                    placeholder="Confirm new password"
                                    required 
                                    value={confirmPassword}
                                    onChange={e => setConfirmPassword(e.target.value)}
                                    disabled={loading}
                                />
                            </div>
                        </CardContent>
                        <CardFooter>
                            <Button type="submit" className="w-full" disabled={loading}>
                                {loading ? 'Updating...' : 'Update Password'}
                            </Button>
                        </CardFooter>
                        </form>
                    </Card>
                )}
            </div>
        </div>
         <div className="hidden lg:flex relative items-center justify-center bg-gray-900 p-10 border-l overflow-hidden">
             <div className="absolute inset-0 z-0">
                <NeuralNetworkAnimation />
            </div>
            <div className="relative z-10 text-center space-y-4">
                <div className="inline-block p-4 bg-primary rounded-lg">
                    <TrendingUp className="size-10 text-primary-foreground" />
                </div>
                <h1 className="text-4xl font-bold tracking-tight text-white">Cuan Dashboard</h1>
                <p className="text-xl text-muted-foreground max-w-md">
                    Your All-in-One Financial Command Center. Make smarter decisions with powerful data analysis.
                </p>
            </div>
        </div>
    </div>
  );
}

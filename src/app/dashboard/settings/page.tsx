'use client'

import * as React from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/auth-context';
import { PageHeader, PageHeaderTitle, PageHeaderDescription } from '@/components/dashboard/page-header';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/components/ui/use-toast";

function ProfileSettings() {
  const { user, session } = useAuth();
  const { toast } = useToast();
  const [fullName, setFullName] = React.useState(user?.full_name || '');
  const [email, setEmail] = React.useState(session?.user?.email || '');
  const [loading, setLoading] = React.useState(false);

  const handleProfileUpdate = async () => {
    if (!user || !session) return;
    setLoading(true);
    try {
      // Update full name in profiles table
      if (fullName !== user.full_name) {
        const { error: profileError } = await supabase
          .from('profiles')
          .update({ full_name: fullName })
          .eq('id', user.id);
        if (profileError) throw profileError;
      }

      // Update email in auth.users
      if (email !== session.user.email) {
        const { error: emailError } = await supabase.auth.updateUser({ email });
        if (emailError) throw emailError;
        toast({
          title: "Confirm Your New Email",
          description: "A confirmation link has been sent to your new email address.",
        });
      }

      toast({ title: "Success", description: "Profile updated successfully!" });
    } catch (error: any) {
      toast({ variant: "destructive", title: "Error", description: error.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Profile</CardTitle>
        <CardDescription>Manage your public profile information.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="fullName">Full Name</Label>
          <Input id="fullName" value={fullName} onChange={(e) => setFullName(e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
      </CardContent>
      <CardFooter>
        <Button onClick={handleProfileUpdate} disabled={loading}>{loading ? 'Saving...' : 'Save Changes'}</Button>
      </CardFooter>
    </Card>
  );
}

function PasswordSettings() {
  const { toast } = useToast();
  const [newPassword, setNewPassword] = React.useState('');
  const [confirmPassword, setConfirmPassword] = React.useState('');
  const [loading, setLoading] = React.useState(false);

  const handlePasswordUpdate = async () => {
    if (newPassword !== confirmPassword) {
      toast({ variant: "destructive", title: "Error", description: "New passwords do not match." });
      return;
    }
    if (newPassword.length < 6) {
        toast({ variant: "destructive", title: "Error", description: "Password must be at least 6 characters long." });
        return;
    }

    setLoading(true);
    try {
      const { error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) throw error;
      toast({ title: "Success", description: "Your password has been updated." });
      setNewPassword('');
      setConfirmPassword('');
    } catch (error: any) {
      toast({ variant: "destructive", title: "Error", description: error.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Change Password</CardTitle>
        <CardDescription>Update your password here. After saving, you will be logged out.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="newPassword">New Password</Label>
          <Input id="newPassword" type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="confirmPassword">Confirm New Password</Label>
          <Input id="confirmPassword" type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} />
        </div>
      </CardContent>
      <CardFooter>
        <Button onClick={handlePasswordUpdate} disabled={loading}>{loading ? 'Saving...' : 'Save New Password'}</Button>
      </CardFooter>
    </Card>
  );
}

export default function SettingsPage() {
  const [isPasswordRecovery, setIsPasswordRecovery] = React.useState(false);

  React.useEffect(() => {
    // Supabase redirects with a hash fragment for password recovery
    const hash = window.location.hash;
    if (hash.includes('access_token') && hash.includes('type=recovery')) {
      setIsPasswordRecovery(true);
    }
  }, []);

  return (
    <main className="grid flex-1 items-start gap-4 p-4 sm:px-6 sm:py-0 md:gap-8">
      <div className="space-y-4">
        <PageHeader>
          <PageHeaderTitle>Settings</PageHeaderTitle>
          <PageHeaderDescription>Manage your account settings and preferences.</PageHeaderDescription>
        </PageHeader>

        {isPasswordRecovery ? (
          <PasswordSettings />
        ) : (
          <Tabs defaultValue="profile">
            <TabsList>
              <TabsTrigger value="profile">Profile</TabsTrigger>
              <TabsTrigger value="password">Security</TabsTrigger>
            </TabsList>
            <TabsContent value="profile">
              <ProfileSettings />
            </TabsContent>
            <TabsContent value="password">
              <PasswordSettings />
            </TabsContent>
          </Tabs>
        )}
      </div>
    </main>
  );
}

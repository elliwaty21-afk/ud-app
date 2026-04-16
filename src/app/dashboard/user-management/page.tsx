'use client'

import * as React from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth, UserProfile, UserRole } from '@/contexts/auth-context';
import { PageHeader, PageHeaderTitle, PageHeaderDescription } from '@/components/dashboard/page-header';
import { Button } from "@/components/ui/button";
import { PlusCircle, MoreHorizontal, Trash2 } from 'lucide-react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

// --- Invite User Dialog Component ---
function InviteUserDialog({ onUserInvited }: { onUserInvited: () => void }) {
  const [isOpen, setIsOpen] = React.useState(false);
  const [fullName, setFullName] = React.useState('');
  const [email, setEmail] = React.useState('');
  const [role, setRole] = React.useState<UserRole>('Buyer');
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const handleInvite = async () => {
    setLoading(true);
    setError(null);
    try {
      const { data, error: rpcError } = await supabase.rpc('invite_user', {
        invite_email: email,
        invite_role: role,
        invite_full_name: fullName
      });

      if (rpcError) throw rpcError;
      if (data.error) throw new Error(data.error);

      onUserInvited(); // Refresh the user list
      setIsOpen(false); // Close the dialog on success
      
    } catch (e: any) {
      setError(e.message || "An unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button>
          <PlusCircle className="mr-2 h-4 w-4" />
          Invite User
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Invite New User</DialogTitle>
          <DialogDescription>
            An invitation will be sent to the user to set up their account and password.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          {error && <p className="text-sm text-destructive">{error}</p>}
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="name" className="text-right">Full Name</Label>
            <Input id="name" value={fullName} onChange={(e) => setFullName(e.target.value)} className="col-span-3" />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="email" className="text-right">Email</Label>
            <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="col-span-3" />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="role" className="text-right">Role</Label>
            <Select onValueChange={(v) => setRole(v as UserRole)} defaultValue={role}>
              <SelectTrigger className="col-span-3">
                <SelectValue placeholder="Select a role" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Buyer">Buyer</SelectItem>
                <SelectItem value="Akuntan">Akuntan</SelectItem>
                <SelectItem value="Admin">Admin</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setIsOpen(false)} disabled={loading}>Cancel</Button>
          <Button onClick={handleInvite} disabled={loading}>{loading ? 'Sending...' : 'Send Invitation'}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// --- Main Page Component ---
export default function UserManagementPage() {
  const { user } = useAuth();
  const [users, setUsers] = React.useState<UserProfile[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const fetchUsers = React.useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { data, error } = await supabase.from('profiles').select('id, full_name, role');
      if (error) throw error;
      setUsers(data as UserProfile[]);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    if (user?.role === 'Admin') {
      fetchUsers();
    }
  }, [user, fetchUsers]);

  if (user?.role !== 'Admin') {
    return (
      <div className="p-8 text-center">
        <p className="text-lg font-semibold text-destructive">Access Denied</p>
        <p className="text-muted-foreground">You do not have permission to view this page.</p>
      </div>
    );
  }

  return (
    <main className="grid flex-1 items-start gap-4 p-4 sm:px-6 sm:py-0 md:gap-8">
      <div className="space-y-4">
        <PageHeader>
          <div className="flex items-center justify-between">
            <div>
              <PageHeaderTitle>User Management</PageHeaderTitle>
              <PageHeaderDescription>Invite, view, and manage user roles within the system.</PageHeaderDescription>
            </div>
            <InviteUserDialog onUserInvited={fetchUsers} />
          </div>
        </PageHeader>

        <div className="border rounded-lg">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Full Name</TableHead>
                <TableHead>Role</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow><TableCell colSpan={3} className="text-center">Loading users...</TableCell></TableRow>
              ) : error ? (
                <TableRow><TableCell colSpan={3} className="text-center text-destructive">Error: {error}</TableCell></TableRow>
              ) : users.length > 0 ? (
                users.map((u) => (
                  <TableRow key={u.id}>
                    <TableCell className="font-medium">{u.full_name}</TableCell>
                    <TableCell>{u.role}</TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="icon" disabled={u.id === user.id}> 
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow><TableCell colSpan={3} className="text-center">No users found.</TableCell></TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </div>
    </main>
  );
}

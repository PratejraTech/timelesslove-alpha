import React, { useState } from 'react';
import { 
  Dialog, 
  DialogTrigger, 
  GlassDialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription,
  DialogFooter
} from '../ui/glass-dialog';
import { GlassButton } from '../ui/glass-button';
import { GlassInput } from '../ui/glass-input';
import { useAuth } from '../../../contexts/AuthContext';
import { supabase } from '../../../lib/supabase';
import { toast } from 'sonner';
import { Mail, Loader2, Copy, Check } from 'lucide-react';
import { cn } from '../../../lib/utils';

interface InviteMemberModalProps {
  trigger?: React.ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export function InviteMemberModal({ trigger, open, onOpenChange }: InviteMemberModalProps) {
  const [internalOpen, setInternalOpen] = useState(false);
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<'adult' | 'teen' | 'child' | 'grandparent'>('adult');
  const [loading, setLoading] = useState(false);
  const [invitedToken, setInvitedToken] = useState<string | null>(null);
  const { user, profile } = useAuth();
  const [copied, setCopied] = useState(false);

  const isControlled = open !== undefined;
  const showOpen = isControlled ? open : internalOpen;
  const setShowOpen = isControlled ? onOpenChange! : setInternalOpen;

  const handleInvite = async () => {
    if (!email || !user || !profile?.family_unit_id) return;

    setLoading(true);
    try {
      // 1. Generate a token (handled by DB function usually, but we can do it here if needed, 
      //    or rely on the trigger. The schema says default uuid, but we might want a readable token).
      //    Actually, the schema has `generate_invite_token()` function.
      //    However, to simplify, we will just insert and let the DB defaults handle what they can,
      //    but `token` column is NOT NULL. So we should generate one.
      
      const token = crypto.randomUUID(); // Simple unique token
      const expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + 7); // 7 days expiry

      const { data, error } = await supabase
        .from('invites')
        .insert({
          family_unit_id: profile.family_unit_id,
          invited_by: user.id,
          email: email,
          role: role,
          token: token,
          status: 'pending',
          expires_at: expiresAt.toISOString()
        })
        .select()
        .single();

      if (error) throw error;

      toast.success(`Invite sent to ${email}`);
      setInvitedToken(token);
      
      // In a real app, this would trigger an email. 
      // Here we will show the link to copy.

    } catch (error: any) {
      console.error('Invite failed:', error);
      toast.error(error.message || 'Failed to send invite');
    } finally {
      setLoading(false);
    }
  };

  const copyLink = () => {
    // Assuming the signup page handles ?token=...
    const link = `${window.location.origin}/signup?token=${invitedToken}`;
    navigator.clipboard.writeText(link);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    toast.success('Invite link copied to clipboard');
  };

  const resetForm = () => {
    setEmail('');
    setRole('adult');
    setInvitedToken(null);
    setLoading(false);
  };

  return (
    <Dialog open={showOpen} onOpenChange={(val) => {
      setShowOpen(val);
      if (!val) setTimeout(resetForm, 300);
    }}>
      {trigger && <DialogTrigger asChild>{trigger}</DialogTrigger>}
      
      <GlassDialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Invite Family Member</DialogTitle>
          <DialogDescription>
            Send an email invitation to join your family circle.
          </DialogDescription>
        </DialogHeader>

        {!invitedToken ? (
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <GlassInput
                  type="email"
                  placeholder="name@example.com"
                  className="pl-9"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Role</label>
              <div className="grid grid-cols-2 gap-2">
                {(['adult', 'grandparent', 'teen', 'child'] as const).map((r) => (
                  <div
                    key={r}
                    onClick={() => setRole(r)}
                    className={cn(
                      "cursor-pointer rounded-lg border p-3 flex items-center justify-center capitalize transition-all",
                      role === r 
                        ? "bg-primary/10 border-primary text-primary font-medium" 
                        : "border-border hover:bg-muted/50"
                    )}
                  >
                    {r}
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="py-6 space-y-4">
            <div className="p-4 bg-green-500/10 border border-green-500/20 rounded-lg text-center">
              <h3 className="text-green-600 dark:text-green-400 font-semibold mb-1">Invite Created!</h3>
              <p className="text-sm text-muted-foreground">
                Share this link with {email}
              </p>
            </div>
            
            <div className="flex gap-2">
              <GlassInput 
                readOnly 
                value={`${window.location.origin}/signup?token=${invitedToken}`}
                className="font-mono text-xs"
              />
              <GlassButton onClick={copyLink} className="shrink-0" size="icon">
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              </GlassButton>
            </div>
          </div>
        )}

        <DialogFooter>
          {!invitedToken ? (
            <>
              <GlassButton variant="ghost" onClick={() => setShowOpen(false)}>
                Cancel
              </GlassButton>
              <GlassButton 
                variant="primary" 
                onClick={handleInvite}
                disabled={!email || loading}
                isLoading={loading}
              >
                Send Invite
              </GlassButton>
            </>
          ) : (
            <GlassButton variant="primary" onClick={() => setShowOpen(false)}>
              Done
            </GlassButton>
          )}
        </DialogFooter>
      </GlassDialogContent>
    </Dialog>
  );
}

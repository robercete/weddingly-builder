import { useState, type FormEvent } from 'react';
import { toast } from 'sonner';
import { Button } from './ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from './ui/card';
import { Input } from './ui/input';

interface AdminAccessManagerProps {
  hasWeddingSite: boolean;
}

export default function AdminAccessManager({
  hasWeddingSite,
}: AdminAccessManagerProps) {
  const [email, setEmail] = useState('');
  const [invitationUrl, setInvitationUrl] = useState('');
  const [expiresAt, setExpiresAt] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const createInvitation = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setInvitationUrl('');
    setIsSubmitting(true);

    try {
      const response = await fetch('/api/admin/invitations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Could not create invitation');
      }

      setInvitationUrl(result.invitationUrl);
      setExpiresAt(new Date(result.expiresAt).toLocaleString());
      toast.success('Invitation link created');
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Could not create invitation';
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const copyInvitation = async () => {
    try {
      await navigator.clipboard.writeText(invitationUrl);
      toast.success('Invitation link copied');
    } catch {
      toast.error('Could not copy the invitation link');
    }
  };

  return (
    <Card className="max-w-2xl">
      <CardHeader>
        <CardTitle>Administrator access</CardTitle>
        <CardDescription>
          Invite someone to manage this wedding website. The link can be used
          once and expires after seven days. Email is not sent automatically;
          share the link privately.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        {!hasWeddingSite ? (
          <p className="text-sm text-muted-foreground">
            Save your wedding website before inviting another administrator.
          </p>
        ) : (
          <>
            <form onSubmit={createInvitation} className="space-y-3">
              <label htmlFor="admin-email" className="text-sm font-medium">
                Email address
              </label>
              <Input
                id="admin-email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                disabled={isSubmitting}
                placeholder="your@email.com"
              />
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? 'Creating invitation...' : 'Create invitation'}
              </Button>
            </form>

            {invitationUrl && (
              <div className="space-y-3 rounded-md border p-4">
                <p className="text-sm">
                  Share this link privately. It expires at {expiresAt}.
                </p>
                <Input
                  aria-label="Invitation link"
                  readOnly
                  value={invitationUrl}
                  onFocus={(event) => event.currentTarget.select()}
                />
                <Button type="button" onClick={copyInvitation}>
                  Copy invitation link
                </Button>
              </div>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}

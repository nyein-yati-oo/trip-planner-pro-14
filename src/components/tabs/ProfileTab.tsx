import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { AlertCircle, RefreshCw } from "lucide-react";

interface ProfileTabProps {
  userId: string;
}

const ProfileTab = ({ userId }: ProfileTabProps) => {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [bookings, setBookings] = useState<any[]>([]);
  const [saving, setSaving] = useState(false);
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [cancelDialog, setCancelDialog] = useState<any>(null);
  const [cancelReason, setCancelReason] = useState("");
  const { toast } = useToast();

  const fetchData = async () => {
    setLoadingProfile(true);
    setProfileError(null);
    try {
      const { data: profile, error: profileErr } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", userId)
        .maybeSingle();

      if (profileErr) {
        setProfileError(profileErr.message);
        setLoadingProfile(false);
        return;
      }

      if (!profile) {
        // Profile missing - create via upsert
        const { data: session } = await supabase.auth.getSession();
        const meta = session?.session?.user?.user_metadata;
        const { error: upsertErr } = await supabase.from("profiles").upsert({
          id: userId,
          email: session?.session?.user?.email || "",
          full_name: meta?.full_name || "User",
          role: "customer",
        });
        if (upsertErr) {
          setProfileError(upsertErr.message);
          setLoadingProfile(false);
          return;
        }
        // Refetch
        const { data: refetched } = await supabase.from("profiles").select("*").eq("id", userId).maybeSingle();
        if (refetched) {
          setFullName(refetched.full_name || "");
          setEmail(refetched.email || "");
        }
      } else {
        setFullName(profile.full_name || "");
        setEmail(profile.email || "");
      }

      const { data: bookingData } = await supabase
        .from("bookings")
        .select("*, cities:destination_city_id(name)")
        .eq("user_id", userId)
        .order("created_at", { ascending: false });
      if (bookingData) setBookings(bookingData);
    } catch (err: any) {
      setProfileError(err?.message || "Unknown error");
    } finally {
      setLoadingProfile(false);
    }
  };

  useEffect(() => { fetchData(); }, [userId]);

  const handleSave = async () => {
    setSaving(true);
    const { error } = await supabase.from("profiles").update({ full_name: fullName }).eq("id", userId);
    setSaving(false);
    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Saved", description: "Profile updated successfully." });
    }
  };

  const canCancel = (b: any) => {
    return b.status === "CONFIRMED" || b.status === "PAID";
  };

  const handleCancelRequest = async () => {
    if (!cancelDialog || !cancelReason.trim()) {
      toast({ title: "Required", description: "Please provide a reason.", variant: "destructive" });
      return;
    }

    const createdAt = new Date(cancelDialog.created_at);
    const now = new Date();
    const hoursDiff = (now.getTime() - createdAt.getTime()) / (1000 * 60 * 60);
    const finalTotal = Number(cancelDialog.final_total);

    let cancellationFee = 0;
    let refundAmount = finalTotal;

    if (hoursDiff > 24) {
      cancellationFee = finalTotal * 0.10;
      refundAmount = finalTotal - cancellationFee;
    }

    const { error: reqError } = await supabase.from("cancellation_requests").insert({
      booking_id: cancelDialog.id,
      user_id: userId,
      request_reason: cancelReason,
      refund_amount: refundAmount,
      cancellation_fee: cancellationFee,
      status: "PENDING",
    });

    if (reqError) {
      toast({ title: "Error", description: reqError.message, variant: "destructive" });
      return;
    }

    await supabase.from("bookings").update({ status: "CANCEL_REQUESTED" }).eq("id", cancelDialog.id);

    toast({ title: "Request Submitted", description: `Cancellation request sent. Refund: $${refundAmount.toFixed(2)}` });
    setCancelDialog(null);
    setCancelReason("");
    fetchData();
  };

  const statusColor = (s: string) => {
    if (s === "CONFIRMED" || s === "PAID") return "default";
    if (s === "CANCELED") return "destructive";
    return "secondary";
  };

  if (loadingProfile) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="flex flex-col items-center gap-3">
          <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full" />
          <p className="text-muted-foreground text-sm">Loading profile...</p>
        </div>
      </div>
    );
  }

  if (profileError) {
    return (
      <Card className="shadow-card border-0">
        <CardContent className="py-12">
          <div className="flex flex-col items-center gap-4 text-center">
            <AlertCircle className="h-10 w-10 text-destructive" />
            <div>
              <p className="font-semibold text-lg">Could not load your profile</p>
              <p className="text-sm text-muted-foreground mt-1">{profileError}</p>
            </div>
            <Button onClick={fetchData} variant="outline" className="gap-2">
              <RefreshCw className="h-4 w-4" /> Retry
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <Card className="shadow-card border-0">
        <CardHeader><CardTitle className="text-primary">Your Profile</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Full Name</Label>
              <Input value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Enter your name" />
            </div>
            <div className="space-y-2">
              <Label>Email</Label>
              <Input value={email} disabled className="bg-muted" />
            </div>
          </div>
          <Button onClick={handleSave} disabled={saving}>
            {saving ? "Saving..." : "Update Name"}
          </Button>
        </CardContent>
      </Card>

      <Card className="shadow-card border-0">
        <CardHeader><CardTitle className="text-primary">Booking History</CardTitle></CardHeader>
        <CardContent>
          {bookings.length === 0 ? (
            <p className="text-muted-foreground text-sm">No bookings yet. Start exploring packages!</p>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Code</TableHead>
                    <TableHead>Destination</TableHead>
                    <TableHead>Dates</TableHead>
                    <TableHead>Total</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {bookings.map((b) => (
                    <TableRow key={b.id}>
                      <TableCell className="font-mono text-sm">{b.booking_code}</TableCell>
                      <TableCell>{(b.cities as any)?.name || "—"}</TableCell>
                      <TableCell className="text-sm">{b.start_date} → {b.end_date}</TableCell>
                      <TableCell className="font-semibold">${Number(b.final_total).toFixed(2)}</TableCell>
                      <TableCell><Badge variant={statusColor(b.status)}>{b.status}</Badge></TableCell>
                      <TableCell>
                        {canCancel(b) && (
                          <Button size="sm" variant="destructive" onClick={() => setCancelDialog(b)}>
                            Cancel
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Cancel dialog */}
      <Dialog open={!!cancelDialog} onOpenChange={(open) => !open && setCancelDialog(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-primary">Request Cancellation</DialogTitle>
          </DialogHeader>
          {cancelDialog && (
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">
                Booking: <span className="font-semibold">{cancelDialog.booking_code}</span> — Total: ${Number(cancelDialog.final_total).toFixed(2)}
              </p>
              {(() => {
                const hoursDiff = (new Date().getTime() - new Date(cancelDialog.created_at).getTime()) / (1000 * 60 * 60);
                const fee = hoursDiff > 24 ? Number(cancelDialog.final_total) * 0.10 : 0;
                return (
                  <div className="bg-accent p-3 rounded text-sm">
                    {hoursDiff <= 24 ? (
                      <p className="text-primary font-medium">✅ Free cancellation (within 24 hours)</p>
                    ) : (
                      <p className="text-destructive font-medium">⚠️ Cancellation fee: ${fee.toFixed(2)} (10%)</p>
                    )}
                    <p>Refund: ${(Number(cancelDialog.final_total) - fee).toFixed(2)}</p>
                  </div>
                );
              })()}
              <div className="space-y-2">
                <Label>Reason (required) *</Label>
                <Textarea value={cancelReason} onChange={e => setCancelReason(e.target.value)} placeholder="Why do you want to cancel?" />
              </div>
              <Button onClick={handleCancelRequest} disabled={!cancelReason.trim()} variant="destructive" className="w-full">
                Submit Cancellation Request
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ProfileTab;

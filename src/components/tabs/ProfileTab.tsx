import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";

interface ProfileTabProps {
  userId: string;
}

const ProfileTab = ({ userId }: ProfileTabProps) => {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [bookings, setBookings] = useState<any[]>([]);
  const [saving, setSaving] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    const fetchProfile = async () => {
      const { data } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", userId)
        .maybeSingle();
      if (data) {
        setFullName(data.full_name || "");
        setEmail(data.email || "");
      }
    };

    const fetchBookings = async () => {
      const { data } = await supabase
        .from("bookings")
        .select("*, cities:destination_city_id(name)")
        .eq("user_id", userId)
        .order("created_at", { ascending: false });
      if (data) setBookings(data);
    };

    fetchProfile();
    fetchBookings();
  }, [userId]);

  const handleSave = async () => {
    setSaving(true);
    const { error } = await supabase
      .from("profiles")
      .update({ full_name: fullName })
      .eq("id", userId);
    setSaving(false);
    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Saved", description: "Profile updated successfully." });
    }
  };

  const statusColor = (s: string) => {
    if (s === "CONFIRMED") return "default";
    if (s === "PAID") return "secondary";
    return "destructive";
  };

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
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default ProfileTab;

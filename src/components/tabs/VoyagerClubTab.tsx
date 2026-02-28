import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Trophy, Star, Gift, Info } from "lucide-react";

interface VoyagerClubTabProps {
  userId: string;
}

const tierInfo = [
  { tier: "BRONZE", range: "0 – 2,500 pts", multiplier: "1×", color: "bg-bronze" },
  { tier: "SILVER", range: "2,501 – 10,000 pts", multiplier: "2×", color: "bg-silver" },
  { tier: "GOLD", range: "10,001+ pts", multiplier: "3×", discount: "5% off all bookings", color: "bg-gold" },
];

const offers = [
  { code: "500", points: 500, desc: "$50 off your next booking" },
  { code: "1000", points: 1000, desc: "5% off your next booking" },
  { code: "2000", points: 2000, desc: "10% off your next booking" },
];

const VoyagerClubTab = ({ userId }: VoyagerClubTabProps) => {
  const [membership, setMembership] = useState<any>(null);
  const [showDetails, setShowDetails] = useState(false);

  useEffect(() => {
    supabase.from("membership").select("*").eq("user_id", userId).maybeSingle().then(({ data }) => {
      if (data) setMembership(data);
    });
  }, [userId]);

  const tierColorClass = (tier: string) => {
    if (tier === "GOLD") return "text-gold";
    if (tier === "SILVER") return "text-silver";
    return "text-bronze";
  };

  if (!membership) return (
    <div className="flex items-center justify-center py-12">
      <div className="flex flex-col items-center gap-3">
        <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full" />
        <p className="text-muted-foreground text-sm">Loading Voyager Club...</p>
      </div>
    </div>
  );

  return (
    <div className="space-y-6 animate-fade-in">
      <Card className="shadow-card border-0">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-primary flex items-center gap-2">
              <Trophy className="h-5 w-5" /> Voyager Club
            </CardTitle>
            <Button variant="outline" size="sm" onClick={() => setShowDetails(true)} className="gap-1">
              <Info className="h-4 w-4" /> Details
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-6">
            <div className="text-center p-6 rounded-lg bg-accent flex-1">
              <p className="text-sm text-muted-foreground mb-1">Points</p>
              <p className="text-3xl font-bold text-primary">{membership.points?.toLocaleString() || 0}</p>
            </div>
            <div className="text-center p-6 rounded-lg bg-accent flex-1">
              <p className="text-sm text-muted-foreground mb-1">Tier</p>
              <p className={`text-3xl font-bold ${tierColorClass(membership.tier)}`}>{membership.tier}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="shadow-card border-0">
        <CardHeader><CardTitle className="text-primary flex items-center gap-2"><Star className="h-5 w-5" /> Tier Levels</CardTitle></CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {tierInfo.map(t => (
              <div key={t.tier} className={`p-4 rounded-lg border-2 ${membership.tier === t.tier ? "border-primary bg-accent" : "border-border"}`}>
                <p className="font-semibold text-lg">{t.tier}</p>
                <p className="text-sm text-muted-foreground">{t.range}</p>
                <p className="text-sm mt-1">Points multiplier: <span className="font-semibold">{t.multiplier}</span></p>
                {t.discount && <p className="text-sm text-primary font-medium mt-1">{t.discount}</p>}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card className="shadow-card border-0">
        <CardHeader><CardTitle className="text-primary flex items-center gap-2"><Gift className="h-5 w-5" /> Available Offers</CardTitle></CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground mb-4">Redeem offers during booking checkout. One offer per booking.</p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {offers.map(o => (
              <div key={o.code} className={`p-4 rounded-lg border ${membership.points >= o.points ? "border-primary bg-accent" : "border-border opacity-60"}`}>
                <p className="font-semibold">{o.points} Points</p>
                <p className="text-sm text-muted-foreground mt-1">{o.desc}</p>
                {membership.points >= o.points ? (
                  <Badge className="mt-2">Available</Badge>
                ) : (
                  <p className="text-xs text-muted-foreground mt-2">Need {o.points - membership.points} more pts</p>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Details Modal */}
      <Dialog open={showDetails} onOpenChange={setShowDetails}>
        <DialogContent className="max-w-lg max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-primary flex items-center gap-2">
              <Trophy className="h-5 w-5" /> Voyager Club — How It Works
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-6">
            <div>
              <h3 className="font-semibold text-lg mb-2">🏆 Tier System</h3>
              <p className="text-sm text-muted-foreground mb-3">
                Your tier determines your points multiplier and exclusive benefits. Tiers are calculated automatically based on your total accumulated points.
              </p>
              <div className="space-y-2">
                <div className="p-3 rounded-lg bg-accent border border-border">
                  <p className="font-semibold text-bronze">🥉 Bronze (0 – 2,500 pts)</p>
                  <p className="text-sm text-muted-foreground">Starting tier. Earn 1× points on every dollar spent.</p>
                </div>
                <div className="p-3 rounded-lg bg-accent border border-border">
                  <p className="font-semibold text-silver">🥈 Silver (2,501 – 10,000 pts)</p>
                  <p className="text-sm text-muted-foreground">Earn 2× points on every dollar spent. Double the rewards!</p>
                </div>
                <div className="p-3 rounded-lg bg-accent border border-border">
                  <p className="font-semibold text-gold">🥇 Gold (10,001+ pts)</p>
                  <p className="text-sm text-muted-foreground">Earn 3× points + automatic 5% discount on all bookings!</p>
                </div>
              </div>
            </div>
            <div>
              <h3 className="font-semibold text-lg mb-2">💰 Earning Points</h3>
              <p className="text-sm text-muted-foreground">
                Points are earned on the final total of each booking. Your tier multiplier at the time of booking determines how many points you earn:
              </p>
              <p className="text-sm font-medium mt-2">Points = floor(Final Total × Tier Multiplier)</p>
            </div>
            <div>
              <h3 className="font-semibold text-lg mb-2">🎁 Redeeming Offers</h3>
              <p className="text-sm text-muted-foreground mb-2">
                Spend your points on discounts during checkout. Only one offer can be used per booking.
              </p>
              <ul className="text-sm space-y-1 text-muted-foreground">
                <li>• <strong>500 pts</strong> → $50 flat discount</li>
                <li>• <strong>1,000 pts</strong> → 5% off your booking</li>
                <li>• <strong>2,000 pts</strong> → 10% off your booking</li>
              </ul>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default VoyagerClubTab;

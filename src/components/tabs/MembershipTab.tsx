import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Trophy, Star, Gift } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface MembershipTabProps {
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

const MembershipTab = ({ userId }: MembershipTabProps) => {
  const [membership, setMembership] = useState<any>(null);
  const { toast } = useToast();

  const fetchMembership = async () => {
    const { data } = await supabase
      .from("membership")
      .select("*")
      .eq("user_id", userId)
      .maybeSingle();
    if (data) setMembership(data);
  };

  useEffect(() => { fetchMembership(); }, [userId]);

  const tierColorClass = (tier: string) => {
    if (tier === "GOLD") return "text-gold";
    if (tier === "SILVER") return "text-silver";
    return "text-bronze";
  };

  if (!membership) return <div className="text-center py-12 text-muted-foreground">Loading membership...</div>;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Status card */}
      <Card className="shadow-card border-0">
        <CardHeader>
          <CardTitle className="text-primary flex items-center gap-2">
            <Trophy className="h-5 w-5" /> Your Membership
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-6">
            <div className="text-center p-6 rounded-lg bg-accent flex-1">
              <p className="text-sm text-muted-foreground mb-1">Points</p>
              <p className="text-3xl font-bold text-primary">{membership.points.toLocaleString()}</p>
            </div>
            <div className="text-center p-6 rounded-lg bg-accent flex-1">
              <p className="text-sm text-muted-foreground mb-1">Tier</p>
              <p className={`text-3xl font-bold ${tierColorClass(membership.tier)}`}>{membership.tier}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tier info */}
      <Card className="shadow-card border-0">
        <CardHeader><CardTitle className="text-primary flex items-center gap-2"><Star className="h-5 w-5" /> Tier Levels</CardTitle></CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {tierInfo.map((t) => (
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

      {/* Offers */}
      <Card className="shadow-card border-0">
        <CardHeader><CardTitle className="text-primary flex items-center gap-2"><Gift className="h-5 w-5" /> Available Offers</CardTitle></CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground mb-4">Redeem offers during booking checkout. You can use one offer per booking.</p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {offers.map((o) => (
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
    </div>
  );
};

export default MembershipTab;

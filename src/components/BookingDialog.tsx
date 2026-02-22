import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useToast } from "@/hooks/use-toast";
import { calculateBooking, generateBookingCode, getTierFromPoints } from "@/lib/booking-utils";

interface BookingDialogProps {
  pkg: any;
  userId: string;
  type: "PACKAGE" | "CUSTOMIZE";
  onClose: () => void;
  prefillAdults?: number;
  prefillChildren?: number;
  prefillStartDate?: string;
  prefillEndDate?: string;
}

const BookingDialog = ({ pkg, userId, type, onClose, prefillAdults, prefillChildren, prefillStartDate, prefillEndDate }: BookingDialogProps) => {
  const [startDate, setStartDate] = useState(prefillStartDate || "");
  const [endDate, setEndDate] = useState(prefillEndDate || "");
  const [adults, setAdults] = useState(prefillAdults || pkg.recommended_adults || 2);
  const [children, setChildren] = useState(prefillChildren || pkg.recommended_children || 0);
  const [transport, setTransport] = useState<"FLIGHT" | "BUS">("FLIGHT");
  const [transportOptions, setTransportOptions] = useState<any[]>([]);
  const [selectedTransportId, setSelectedTransportId] = useState("");
  const [offerCode, setOfferCode] = useState("");
  const [membership, setMembership] = useState<any>(null);
  const [calculation, setCalculation] = useState<any>(null);
  const [submitting, setSubmitting] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    supabase.from("membership").select("*").eq("user_id", userId).maybeSingle().then(({ data }) => {
      if (data) setMembership(data);
    });
  }, [userId]);

  // Load transport options
  useEffect(() => {
    const fetchTransport = async () => {
      const cityId = pkg.destination_city_id;
      const city = await supabase.from("cities").select("*, countries:country_id(id)").eq("id", cityId).maybeSingle();
      if (!city.data) return;

      if (transport === "FLIGHT") {
        const { data } = await supabase.from("flights").select("*")
          .or(`city_id.eq.${cityId},and(country_id.eq.${city.data.country_id},type.eq.COUNTRY_FLIGHT)`)
          .gte("seats_available", adults + children);
        setTransportOptions(data || []);
      } else {
        const { data } = await supabase.from("buses").select("*")
          .eq("city_id", cityId)
          .gte("seats_available", adults + children);
        setTransportOptions(data || []);
      }
      setSelectedTransportId("");
    };
    if (pkg.destination_city_id) fetchTransport();
  }, [transport, pkg.destination_city_id, adults, children]);

  // Calculate
  useEffect(() => {
    if (!startDate || !endDate || !membership) return;
    const start = new Date(startDate);
    const end = new Date(endDate);
    if (end <= start) return;

    const nights = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
    const selected = transportOptions.find((t) => t.id === selectedTransportId);

    const calc = calculateBooking({
      nights,
      adults,
      children,
      hotelPricePerNight: pkg.includes_hotel ? Number(pkg.hotel_price_per_night) : 0,
      includesMeals: pkg.includes_meals,
      mealsPriceAdultPerDay: Number(pkg.meals_price_adult_per_day),
      mealsPriceChildPerDay: Number(pkg.meals_price_child_per_day),
      transportPriceAdult: selected ? Number(selected.price_per_adult) : 0,
      transportPriceChild: selected ? Number(selected.price_per_child) : 0,
      includesRoundTrip: pkg.includes_round_trip,
      transportationBase: Number(pkg.transportation_base),
      basePackageFee: Number(pkg.base_package_fee),
      tier: membership.tier,
      userPoints: membership.points,
      offerCode: (offerCode && offerCode !== "none") ? offerCode : undefined,
    });

    setCalculation({ ...calc, nights });
  }, [startDate, endDate, adults, children, selectedTransportId, offerCode, membership, transportOptions, pkg]);

  const handleBook = async () => {
    if (!calculation || !membership) return;

    const start = new Date(startDate);
    const end = new Date(endDate);
    if (end <= start) {
      toast({ title: "Invalid Dates", description: "End date must be after start date.", variant: "destructive" });
      return;
    }

    if (!selectedTransportId) {
      toast({ title: "Select Transport", description: "Please select a flight or bus.", variant: "destructive" });
      return;
    }

    const selected = transportOptions.find((t) => t.id === selectedTransportId);
    if (selected && selected.seats_available < calculation.passengerTotal) {
      toast({ title: "Not enough seats", description: "Not enough seats available.", variant: "destructive" });
      return;
    }

    setSubmitting(true);

    // Deduct offer points first
    if (calculation.offerPointsSpent > 0) {
      const newPoints = membership.points - calculation.offerPointsSpent;
      await supabase.from("membership").update({ points: newPoints, tier: getTierFromPoints(newPoints) }).eq("user_id", userId);
    }

    const bookingCode = generateBookingCode();
    const { error } = await supabase.from("bookings").insert({
      booking_code: bookingCode,
      user_id: userId,
      destination_city_id: pkg.destination_city_id,
      booking_type: type,
      start_date: startDate,
      end_date: endDate,
      nights: calculation.nights,
      adults,
      children,
      passenger_total: calculation.passengerTotal,
      selected_transport: transport,
      selected_flight_id: transport === "FLIGHT" ? selectedTransportId : null,
      selected_bus_id: transport === "BUS" ? selectedTransportId : null,
      selected_package_id: pkg.id,
      tier_at_booking: membership.tier,
      points_earned: calculation.pointsEarned,
      offer_code: offerCode || null,
      offer_points_spent: calculation.offerPointsSpent,
      subtotal: calculation.subtotal,
      discount_amount: calculation.discountAmount,
      offer_discount_amount: calculation.offerDiscountAmount,
      final_total: calculation.finalTotal,
      status: "CONFIRMED",
    });

    if (error) {
      toast({ title: "Booking Failed", description: error.message, variant: "destructive" });
      setSubmitting(false);
      return;
    }

    // Update seats
    if (transport === "FLIGHT") {
      await supabase.from("flights").update({ seats_available: selected.seats_available - calculation.passengerTotal }).eq("id", selectedTransportId);
    } else {
      await supabase.from("buses").update({ seats_available: selected.seats_available - calculation.passengerTotal }).eq("id", selectedTransportId);
    }

    // Add points
    const currentPoints = membership.points - calculation.offerPointsSpent + calculation.pointsEarned;
    await supabase.from("membership").update({ points: currentPoints, tier: getTierFromPoints(currentPoints) }).eq("user_id", userId);

    setSubmitting(false);
    toast({ title: "Booking Confirmed!", description: `Code: ${bookingCode}. Points earned: ${calculation.pointsEarned}` });
    onClose();
  };

  return (
    <Dialog open onOpenChange={() => onClose()}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-primary">Book: {pkg.title}</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Start Date</Label>
              <Input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>End Date</Label>
              <Input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Adults</Label>
              <Input type="number" min={1} value={adults} onChange={(e) => setAdults(Number(e.target.value))} />
            </div>
            <div className="space-y-2">
              <Label>Children</Label>
              <Input type="number" min={0} value={children} onChange={(e) => setChildren(Number(e.target.value))} />
            </div>
          </div>

          {/* Transport selection */}
          <div className="space-y-2">
            <Label>Transport Type</Label>
            <RadioGroup value={transport} onValueChange={(v) => setTransport(v as "FLIGHT" | "BUS")} className="flex gap-4">
              <div className="flex items-center gap-2">
                <RadioGroupItem value="FLIGHT" id="flight" />
                <Label htmlFor="flight">Flight</Label>
              </div>
              <div className="flex items-center gap-2">
                <RadioGroupItem value="BUS" id="bus" />
                <Label htmlFor="bus">Bus</Label>
              </div>
            </RadioGroup>
          </div>

          <div className="space-y-2">
            <Label>Select {transport === "FLIGHT" ? "Flight" : "Bus"}</Label>
            <Select value={selectedTransportId} onValueChange={setSelectedTransportId}>
              <SelectTrigger><SelectValue placeholder={`Choose a ${transport.toLowerCase()}`} /></SelectTrigger>
              <SelectContent>
                {transportOptions.map((t) => (
                  <SelectItem key={t.id} value={t.id}>
                    {transport === "FLIGHT" ? t.flight_code : t.bus_code} — {t.from_city} → {t.to_city} (${Number(t.price_per_adult)}/adult, {t.seats_available} seats)
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Offer */}
          {membership && membership.points > 0 && (
            <div className="space-y-2">
              <Label>Redeem Offer (optional)</Label>
              <Select value={offerCode} onValueChange={setOfferCode}>
                <SelectTrigger><SelectValue placeholder="No offer" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">No offer</SelectItem>
                  {membership.points >= 500 && <SelectItem value="500">500 pts → $50 off</SelectItem>}
                  {membership.points >= 1000 && <SelectItem value="1000">1000 pts → 5% off</SelectItem>}
                  {membership.points >= 2000 && <SelectItem value="2000">2000 pts → 10% off</SelectItem>}
                </SelectContent>
              </Select>
            </div>
          )}

          {/* Summary */}
          {calculation && (
            <div className="bg-accent rounded-lg p-4 space-y-2 text-sm">
              <p className="font-semibold text-foreground">Booking Summary</p>
              <div className="flex justify-between"><span className="text-muted-foreground">Nights</span><span>{calculation.nights}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Passengers</span><span>{calculation.passengerTotal}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Base Fee</span><span>${Number(pkg.base_package_fee).toFixed(2)}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Hotel</span><span>${calculation.hotelTotal.toFixed(2)}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Meals</span><span>${calculation.mealsTotal.toFixed(2)}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Transport</span><span>${calculation.transportTotal.toFixed(2)}</span></div>
              <div className="flex justify-between font-medium"><span>Subtotal</span><span>${calculation.subtotal.toFixed(2)}</span></div>
              {calculation.discountAmount > 0 && (
                <div className="flex justify-between text-primary"><span>Gold Discount (5%)</span><span>-${calculation.discountAmount.toFixed(2)}</span></div>
              )}
              {calculation.offerDiscountAmount > 0 && (
                <div className="flex justify-between text-primary"><span>Offer Discount</span><span>-${calculation.offerDiscountAmount.toFixed(2)}</span></div>
              )}
              <div className="flex justify-between font-bold text-lg border-t pt-2"><span>Total</span><span>${calculation.finalTotal.toFixed(2)}</span></div>
              <div className="flex justify-between text-primary"><span>Points to earn</span><span>+{calculation.pointsEarned}</span></div>
            </div>
          )}

          <Button onClick={handleBook} className="w-full" disabled={submitting || !calculation}>
            {submitting ? "Booking..." : "Confirm Booking"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default BookingDialog;

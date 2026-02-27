import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Hotel, Plane, Bus, Star, Wallet } from "lucide-react";
import BookingDialog from "@/components/BookingDialog";

interface CustomizeTabProps {
  userId: string;
}

interface TripOption {
  label: string;
  hotel: any;
  transport: any;
  transportType: "FLIGHT" | "BUS";
  hotelTotal: number;
  transportTotal: number;
  totalPrice: number;
}

const CustomizeTab = ({ userId }: CustomizeTabProps) => {
  const [countries, setCountries] = useState<any[]>([]);
  const [cities, setCities] = useState<any[]>([]);
  const [selectedCountry, setSelectedCountry] = useState("");
  const [selectedCity, setSelectedCity] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [adults, setAdults] = useState(1);
  const [children, setChildren] = useState(0);
  const [budget, setBudget] = useState(500);
  const [options, setOptions] = useState<TripOption[]>([]);
  const [closestMatches, setClosestMatches] = useState<TripOption[]>([]);
  const [searched, setSearched] = useState(false);
  const [cityImage, setCityImage] = useState("");
  const [bookingOption, setBookingOption] = useState<any>(null);

  useEffect(() => {
    supabase.from("countries").select("*").order("name").then(({ data }) => {
      if (data) setCountries(data);
    });
  }, []);

  useEffect(() => {
    if (selectedCountry) {
      supabase.from("cities").select("*").eq("country_id", selectedCountry).order("name").then(({ data }) => {
        if (data) setCities(data);
      });
    } else {
      setCities([]);
    }
    setSelectedCity("");
  }, [selectedCountry]);

  useEffect(() => {
    const city = cities.find(c => c.id === selectedCity);
    setCityImage(city?.city_image_url || "");
  }, [selectedCity, cities]);

  const handleSearch = async () => {
    if (!selectedCity || !startDate || !endDate) return;
    setSearched(true);

    const start = new Date(startDate);
    const end = new Date(endDate);
    if (end <= start) return;

    const nights = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
    const passengers = adults + children;

    // Fetch hotels and transports for the city
    const [hotelsRes, flightsRes, busesRes] = await Promise.all([
      supabase.from("hotels").select("*").eq("city_id", selectedCity).gte("max_guests", passengers).gt("available_rooms", 0).order("price_per_night"),
      supabase.from("flights").select("*").eq("city_id", selectedCity).gte("seats_available", passengers).order("price_per_adult"),
      supabase.from("buses").select("*").eq("city_id", selectedCity).gte("seats_available", passengers).order("price_per_adult"),
    ]);

    const hotels = hotelsRes.data || [];
    const flights = flightsRes.data || [];
    const buses = busesRes.data || [];

    // Generate all combinations
    const combos: TripOption[] = [];
    const transports = [
      ...flights.map(f => ({ ...f, _type: "FLIGHT" as const })),
      ...buses.map(b => ({ ...b, _type: "BUS" as const })),
    ];

    for (const hotel of hotels) {
      for (const transport of transports) {
        const hotelTotal = Number(hotel.price_per_night) * nights;
        const transportTotal = (Number(transport.price_per_adult) * adults) + (Number(transport.price_per_child) * children);
        const totalPrice = hotelTotal + transportTotal;

        combos.push({
          label: "",
          hotel,
          transport,
          transportType: transport._type,
          hotelTotal,
          transportTotal,
          totalPrice,
        });
      }
    }

    // Sort by price
    combos.sort((a, b) => a.totalPrice - b.totalPrice);

    // Filter within budget
    const withinBudget = combos.filter(c => c.totalPrice <= budget);

    if (withinBudget.length >= 3) {
      const cheapest = withinBudget[0];
      const comfort = withinBudget[withinBudget.length - 1];
      const midIndex = Math.floor(withinBudget.length / 2);
      const balanced = withinBudget[midIndex];
      
      setOptions([
        { ...cheapest, label: "💰 Cheapest" },
        { ...balanced, label: "⚖️ Balanced" },
        { ...comfort, label: "✨ Comfort" },
      ]);
      setClosestMatches([]);
    } else if (withinBudget.length > 0) {
      setOptions(withinBudget.map((o, i) => ({
        ...o,
        label: i === 0 ? "💰 Cheapest" : i === withinBudget.length - 1 ? "✨ Best Available" : "⚖️ Balanced",
      })));
      setClosestMatches([]);
    } else {
      setOptions([]);
      // Show closest matches
      const closest = combos.slice(0, 3).map(o => ({
        ...o,
        label: `Over by $${(o.totalPrice - budget).toFixed(0)}`,
      }));
      setClosestMatches(closest);
    }
  };

  const renderOptionCard = (opt: TripOption, isOverBudget = false) => (
    <Card key={`${opt.hotel.id}-${opt.transport.id}`} className="shadow-card border-0 overflow-hidden">
      {cityImage && (
        <div className="h-32">
          <img src={cityImage} alt="City" className="w-full h-full object-cover" />
        </div>
      )}
      <CardContent className="p-4 space-y-3">
        <div className="flex justify-between items-center">
          <Badge variant={isOverBudget ? "destructive" : "default"}>{opt.label}</Badge>
          <span className="font-bold text-lg text-primary">${opt.totalPrice.toFixed(0)}</span>
        </div>

        {/* Hotel */}
        <div className="flex gap-3 items-center p-2 rounded bg-accent">
          <img src={opt.hotel.image_url} alt={opt.hotel.name} className="w-16 h-12 rounded object-cover" />
          <div className="flex-1">
            <p className="font-medium text-sm">{opt.hotel.name}</p>
            <div className="flex gap-0.5">
              {Array.from({ length: opt.hotel.star_rating }).map((_, i) => (
                <Star key={i} className="h-3 w-3 fill-gold text-gold" />
              ))}
            </div>
            <p className="text-xs text-muted-foreground">${Number(opt.hotel.price_per_night)}/night × nights = ${opt.hotelTotal.toFixed(0)}</p>
          </div>
        </div>

        {/* Transport */}
        <div className="flex gap-3 items-center p-2 rounded bg-accent">
          <img src={opt.transport.image_url} alt="" className="w-16 h-12 rounded object-cover" />
          <div className="flex-1">
            <div className="flex items-center gap-2">
              {opt.transportType === "FLIGHT" ? <Plane className="h-3 w-3" /> : <Bus className="h-3 w-3" />}
              <span className="font-medium text-sm">{opt.transport.flight_code || opt.transport.bus_code}</span>
              {opt.transport.airline_logo_url && (
                <img src={opt.transport.airline_logo_url} alt="" className="h-4" onError={e => (e.currentTarget.style.display = 'none')} />
              )}
            </div>
            <p className="text-xs text-muted-foreground">${opt.transportTotal.toFixed(0)} total transport</p>
          </div>
        </div>

        {isOverBudget && (
          <p className="text-xs text-muted-foreground">
            💡 Try fewer nights, a cheaper hotel, or switch to bus transport.
          </p>
        )}

        <Button className="w-full" size="sm" onClick={() => {
          // Create a pseudo-package for BookingDialog
          setBookingOption({
            id: null,
            title: `${opt.label} Trip`,
            destination_city_id: selectedCity,
            includes_hotel: true,
            hotel_price_per_night: opt.hotel.price_per_night,
            includes_meals: false,
            meals_price_adult_per_day: 0,
            meals_price_child_per_day: 0,
            includes_round_trip: false,
            includes_transportation: true,
            transportation_base: 0,
            base_package_fee: 0,
            transport_allowed: opt.transportType === "FLIGHT" ? "FLIGHT" : "BUS",
            recommended_adults: adults,
            recommended_children: children,
            customAdults: adults,
            customChildren: children,
            customStartDate: startDate,
            customEndDate: endDate,
            _preselectedTransportId: opt.transport.id,
            _preselectedTransportType: opt.transportType,
          });
        }}>
          Book This Option
        </Button>
      </CardContent>
    </Card>
  );

  return (
    <div className="space-y-6 animate-fade-in">
      {cityImage && (
        <div className="relative h-48 rounded-xl overflow-hidden">
          <img src={cityImage} alt="Destination" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
        </div>
      )}

      <Card className="shadow-card border-0">
        <CardHeader><CardTitle className="text-primary flex items-center gap-2"><Wallet className="h-5 w-5" /> Build Your Trip</CardTitle></CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label>Destination Country *</Label>
              <Select value={selectedCountry} onValueChange={setSelectedCountry}>
                <SelectTrigger><SelectValue placeholder="Select country" /></SelectTrigger>
                <SelectContent>
                  {countries.map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Destination City *</Label>
              <Select value={selectedCity} onValueChange={setSelectedCity} disabled={!selectedCountry}>
                <SelectTrigger><SelectValue placeholder="Select city" /></SelectTrigger>
                <SelectContent>
                  {cities.map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Start Date *</Label>
              <Input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>End Date *</Label>
              <Input type="date" value={endDate} onChange={e => setEndDate(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Adults *</Label>
              <Input type="number" min={1} value={adults} onChange={e => setAdults(Number(e.target.value))} />
            </div>
            <div className="space-y-2">
              <Label>Children (under 8)</Label>
              <Input type="number" min={0} value={children} onChange={e => setChildren(Number(e.target.value))} />
            </div>
            <div className="space-y-2">
              <Label>Trip Wallet ($) — min $200</Label>
              <Input type="number" min={200} value={budget} onChange={e => setBudget(Number(e.target.value))} />
            </div>
          </div>
          <Button onClick={handleSearch} className="mt-6" disabled={!selectedCountry || !selectedCity || !startDate || !endDate || budget < 200}>
            Build Trip Options
          </Button>
        </CardContent>
      </Card>

      {searched && options.length > 0 && (
        <div>
          <h3 className="text-xl font-semibold text-primary mb-4">Your Trip Options</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {options.map(o => renderOptionCard(o))}
          </div>
        </div>
      )}

      {searched && options.length === 0 && closestMatches.length > 0 && (
        <div>
          <h3 className="text-xl font-semibold text-primary mb-2">No options fit your Trip Wallet</h3>
          <p className="text-muted-foreground mb-4">Here are the closest matches — consider adjusting your budget or trip duration.</p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {closestMatches.map(o => renderOptionCard(o, true))}
          </div>
        </div>
      )}

      {searched && options.length === 0 && closestMatches.length === 0 && (
        <p className="text-center text-muted-foreground py-8">No hotels or transport available for this destination. Try another city.</p>
      )}

      {bookingOption && (
        <BookingDialog
          pkg={bookingOption}
          userId={userId}
          type="CUSTOMIZE"
          onClose={() => setBookingOption(null)}
          prefillAdults={bookingOption.customAdults}
          prefillChildren={bookingOption.customChildren}
          prefillStartDate={bookingOption.customStartDate}
          prefillEndDate={bookingOption.customEndDate}
        />
      )}
    </div>
  );
};

export default CustomizeTab;

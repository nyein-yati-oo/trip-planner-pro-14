import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Plane, Bus, Hotel, Star } from "lucide-react";

interface IndividualServicesTabProps {
  userId: string;
}

const IndividualServicesTab = ({ userId }: IndividualServicesTabProps) => {
  const [countries, setCountries] = useState<any[]>([]);
  const [cities, setCities] = useState<any[]>([]);
  const [selectedCountry, setSelectedCountry] = useState("");
  const [selectedCity, setSelectedCity] = useState("");
  const [cityImage, setCityImage] = useState("");

  // Flight inputs
  const [flightFromCity, setFlightFromCity] = useState("Yangon");
  const [flightDate, setFlightDate] = useState("");
  const [flightAdults, setFlightAdults] = useState(1);
  const [flightChildren, setFlightChildren] = useState(0);
  const [flights, setFlights] = useState<any[]>([]);
  const [flightsSearched, setFlightsSearched] = useState(false);

  // Hotel inputs
  const [hotelCheckin, setHotelCheckin] = useState("");
  const [hotelCheckout, setHotelCheckout] = useState("");
  const [hotelGuests, setHotelGuests] = useState(2);
  const [hotels, setHotels] = useState<any[]>([]);
  const [hotelsSearched, setHotelsSearched] = useState(false);

  // Bus inputs
  const [busFromCity, setBusFromCity] = useState("Yangon");
  const [busDate, setBusDate] = useState("");
  const [busAdults, setBusAdults] = useState(1);
  const [busChildren, setBusChildren] = useState(0);
  const [buses, setBuses] = useState<any[]>([]);
  const [busesSearched, setBusesSearched] = useState(false);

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
    if (selectedCity) {
      const city = cities.find(c => c.id === selectedCity);
      setCityImage(city?.city_image_url || "");
    } else {
      setCityImage("");
    }
  }, [selectedCity, cities]);

  const searchFlights = async () => {
    if (!selectedCity) return;
    setFlightsSearched(true);
    const { data } = await supabase.from("flights").select("*")
      .eq("city_id", selectedCity)
      .gte("seats_available", flightAdults + flightChildren);
    setFlights(data || []);
  };

  const searchHotels = async () => {
    if (!selectedCity) return;
    setHotelsSearched(true);
    const { data } = await supabase.from("hotels").select("*")
      .eq("city_id", selectedCity)
      .gte("max_guests", hotelGuests)
      .gt("available_rooms", 0)
      .order("star_rating", { ascending: false });
    setHotels(data || []);
  };

  const searchBuses = async () => {
    if (!selectedCity) return;
    setBusesSearched(true);
    const { data } = await supabase.from("buses").select("*")
      .eq("city_id", selectedCity)
      .gte("seats_available", busAdults + busChildren);
    setBuses(data || []);
  };

  const countrySelect = (
    <div className="space-y-2">
      <Label>Country *</Label>
      <Select value={selectedCountry} onValueChange={setSelectedCountry}>
        <SelectTrigger><SelectValue placeholder="Select country" /></SelectTrigger>
        <SelectContent>
          {countries.map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
        </SelectContent>
      </Select>
    </div>
  );

  const citySelect = (
    <div className="space-y-2">
      <Label>City *</Label>
      <Select value={selectedCity} onValueChange={setSelectedCity} disabled={!selectedCountry}>
        <SelectTrigger><SelectValue placeholder="Select city" /></SelectTrigger>
        <SelectContent>
          {cities.map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
        </SelectContent>
      </Select>
    </div>
  );

  return (
    <div className="space-y-6 animate-fade-in">
      {cityImage && (
        <div className="relative h-48 rounded-xl overflow-hidden">
          <img src={cityImage} alt="City" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
        </div>
      )}

      <Tabs defaultValue="flights" className="space-y-4">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="flights" className="gap-1.5"><Plane className="h-4 w-4" /><span className="hidden sm:inline">Flights</span></TabsTrigger>
          <TabsTrigger value="hotels" className="gap-1.5"><Hotel className="h-4 w-4" /><span className="hidden sm:inline">Hotels</span></TabsTrigger>
          <TabsTrigger value="buses" className="gap-1.5"><Bus className="h-4 w-4" /><span className="hidden sm:inline">Buses</span></TabsTrigger>
        </TabsList>

        {/* FLIGHTS */}
        <TabsContent value="flights">
          <Card className="shadow-card border-0">
            <CardHeader><CardTitle className="text-primary">Search Flights</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label>From City *</Label>
                  <Input value={flightFromCity} onChange={e => setFlightFromCity(e.target.value)} />
                </div>
                {countrySelect}
                {citySelect}
                <div className="space-y-2">
                  <Label>Date *</Label>
                  <Input type="date" value={flightDate} onChange={e => setFlightDate(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>Adults *</Label>
                  <Input type="number" min={1} value={flightAdults} onChange={e => setFlightAdults(Number(e.target.value))} />
                </div>
                <div className="space-y-2">
                  <Label>Children</Label>
                  <Input type="number" min={0} value={flightChildren} onChange={e => setFlightChildren(Number(e.target.value))} />
                </div>
              </div>
              <button onClick={searchFlights} disabled={!selectedCity || !flightDate} className="inline-flex items-center justify-center rounded-md text-sm font-medium bg-primary text-primary-foreground hover:bg-primary/90 h-10 px-4 py-2 disabled:opacity-50">
                Search Flights
              </button>

              {flightsSearched && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                  {flights.length === 0 && <p className="text-muted-foreground col-span-full text-center py-6">No flights found.</p>}
                  {flights.map(f => {
                    const total = (Number(f.price_per_adult) * flightAdults) + (Number(f.price_per_child) * flightChildren);
                    return (
                      <Card key={f.id} className="shadow-card border-0 overflow-hidden">
                        <div className="h-32 relative">
                          <img src={f.image_url} alt={f.flight_code} className="w-full h-full object-cover" />
                          <div className="absolute top-2 left-2">
                            <img src={f.airline_logo_url} alt={f.airline} className="h-8 bg-white/90 rounded px-1" onError={e => (e.currentTarget.style.display = 'none')} />
                          </div>
                        </div>
                        <CardContent className="p-4 space-y-2">
                          <div className="flex justify-between items-center">
                            <span className="font-semibold">{f.flight_code}</span>
                            <Badge variant="outline">{f.airline}</Badge>
                          </div>
                          <p className="text-sm text-muted-foreground">{f.from_city} → {f.to_city}</p>
                          <p className="text-sm text-muted-foreground">
                            {new Date(f.depart_time).toLocaleString()} — {new Date(f.arrive_time).toLocaleString()}
                          </p>
                          <div className="flex justify-between text-sm">
                            <span>Adult: ${Number(f.price_per_adult)} | Child: ${Number(f.price_per_child)}</span>
                            <span>{f.seats_available} seats</span>
                          </div>
                          <div className="flex justify-between items-center pt-2 border-t">
                            <span className="font-bold text-primary">Total: ${total.toFixed(2)}</span>
                            <Badge>{f.baggage_kg}kg baggage</Badge>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* HOTELS */}
        <TabsContent value="hotels">
          <Card className="shadow-card border-0">
            <CardHeader><CardTitle className="text-primary">Search Hotels</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {countrySelect}
                {citySelect}
                <div className="space-y-2">
                  <Label>Check-in *</Label>
                  <Input type="date" value={hotelCheckin} onChange={e => setHotelCheckin(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>Check-out *</Label>
                  <Input type="date" value={hotelCheckout} onChange={e => setHotelCheckout(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>Guests *</Label>
                  <Input type="number" min={1} value={hotelGuests} onChange={e => setHotelGuests(Number(e.target.value))} />
                </div>
              </div>
              <button onClick={searchHotels} disabled={!selectedCity || !hotelCheckin || !hotelCheckout} className="inline-flex items-center justify-center rounded-md text-sm font-medium bg-primary text-primary-foreground hover:bg-primary/90 h-10 px-4 py-2 disabled:opacity-50">
                Search Hotels
              </button>

              {hotelsSearched && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                  {hotels.length === 0 && <p className="text-muted-foreground col-span-full text-center py-6">No hotels found.</p>}
                  {hotels.map(h => {
                    const checkin = new Date(hotelCheckin);
                    const checkout = new Date(hotelCheckout);
                    const nights = Math.max(1, Math.ceil((checkout.getTime() - checkin.getTime()) / (1000 * 60 * 60 * 24)));
                    const total = Number(h.price_per_night) * nights;
                    return (
                      <Card key={h.id} className="shadow-card border-0 overflow-hidden">
                        <div className="h-32">
                          <img src={h.image_url} alt={h.name} className="w-full h-full object-cover" />
                        </div>
                        <CardContent className="p-4 space-y-2">
                          <div className="flex justify-between items-center">
                            <span className="font-semibold">{h.name}</span>
                            <div className="flex gap-0.5">
                              {Array.from({ length: h.star_rating }).map((_, i) => (
                                <Star key={i} className="h-3.5 w-3.5 fill-gold text-gold" />
                              ))}
                            </div>
                          </div>
                          <p className="text-sm text-muted-foreground">${Number(h.price_per_night)}/night · Max {h.max_guests} guests · {h.available_rooms} rooms</p>
                          <div className="flex flex-wrap gap-1">
                            {(h.amenities as string[])?.map((a: string) => (
                              <Badge key={a} variant="outline" className="text-xs">{a}</Badge>
                            ))}
                          </div>
                          <div className="flex justify-between items-center pt-2 border-t">
                            <span className="text-sm text-muted-foreground">{nights} night{nights > 1 ? 's' : ''}</span>
                            <span className="font-bold text-primary">Total: ${total.toFixed(2)}</span>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* BUSES */}
        <TabsContent value="buses">
          <Card className="shadow-card border-0">
            <CardHeader><CardTitle className="text-primary">Search Buses</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label>From City *</Label>
                  <Input value={busFromCity} onChange={e => setBusFromCity(e.target.value)} />
                </div>
                {countrySelect}
                {citySelect}
                <div className="space-y-2">
                  <Label>Date *</Label>
                  <Input type="date" value={busDate} onChange={e => setBusDate(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>Adults *</Label>
                  <Input type="number" min={1} value={busAdults} onChange={e => setBusAdults(Number(e.target.value))} />
                </div>
                <div className="space-y-2">
                  <Label>Children</Label>
                  <Input type="number" min={0} value={busChildren} onChange={e => setBusChildren(Number(e.target.value))} />
                </div>
              </div>
              <button onClick={searchBuses} disabled={!selectedCity || !busDate} className="inline-flex items-center justify-center rounded-md text-sm font-medium bg-primary text-primary-foreground hover:bg-primary/90 h-10 px-4 py-2 disabled:opacity-50">
                Search Buses
              </button>

              {busesSearched && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                  {buses.length === 0 && <p className="text-muted-foreground col-span-full text-center py-6">No buses found.</p>}
                  {buses.map(b => {
                    const total = (Number(b.price_per_adult) * busAdults) + (Number(b.price_per_child) * busChildren);
                    return (
                      <Card key={b.id} className="shadow-card border-0 overflow-hidden">
                        <div className="h-32 relative">
                          <img src={b.image_url} alt={b.bus_code} className="w-full h-full object-cover" />
                          <div className="absolute top-2 left-2">
                            <img src={b.bus_logo_url} alt={b.operator} className="h-8 bg-white/90 rounded px-1" onError={e => (e.currentTarget.style.display = 'none')} />
                          </div>
                        </div>
                        <CardContent className="p-4 space-y-2">
                          <div className="flex justify-between items-center">
                            <span className="font-semibold">{b.bus_code}</span>
                            <Badge variant="outline">{b.operator}</Badge>
                          </div>
                          <p className="text-sm text-muted-foreground">{b.from_city} → {b.to_city}</p>
                          <p className="text-sm text-muted-foreground">
                            {new Date(b.depart_time).toLocaleString()} — {new Date(b.arrive_time).toLocaleString()}
                          </p>
                          <div className="flex justify-between text-sm">
                            <span>Adult: ${Number(b.price_per_adult)} | Child: ${Number(b.price_per_child)}</span>
                            <span>{b.seats_available} seats</span>
                          </div>
                          <div className="flex justify-between items-center pt-2 border-t">
                            <span className="font-bold text-primary">Total: ${total.toFixed(2)}</span>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default IndividualServicesTab;

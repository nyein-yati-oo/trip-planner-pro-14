import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Hotel, Utensils, Bus, RotateCcw } from "lucide-react";
import BookingDialog from "@/components/BookingDialog";

interface CustomizeTabProps {
  userId: string;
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
  const [results, setResults] = useState<any[]>([]);
  const [similar, setSimilar] = useState<any[]>([]);
  const [searched, setSearched] = useState(false);
  const [bookingPkg, setBookingPkg] = useState<any | null>(null);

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

  const handleSearch = async () => {
    setSearched(true);
    const { data: allPkgs } = await supabase
      .from("packages")
      .select("*, cities:destination_city_id(name, country_id, countries:country_id(name))");

    if (!allPkgs) return;

    // Your Customize Packages: match country & optional city & budget >= min_budget
    let matched = allPkgs.filter((p: any) => {
      const matchCountry = (p.cities as any)?.country_id === selectedCountry;
      const matchCity = (selectedCity && selectedCity !== "any") ? p.destination_city_id === selectedCity : true;
      const matchBudget = budget >= Number(p.min_budget);
      return matchCountry && matchCity && matchBudget;
    });
    matched.sort((a: any, b: any) => Math.abs(Number(a.min_budget) - budget) - Math.abs(Number(b.min_budget) - budget));
    setResults(matched);

    if (matched.length === 0) {
      // Similar packages
      let sim = allPkgs
        .filter((p: any) => (p.cities as any)?.country_id === selectedCountry)
        .sort((a: any, b: any) => Math.abs(Number(a.min_budget) - budget) - Math.abs(Number(b.min_budget) - budget));
      if (sim.length === 0) {
        sim = [...allPkgs].sort((a: any, b: any) => Math.abs(Number(a.min_budget) - budget) - Math.abs(Number(b.min_budget) - budget));
      }
      setSimilar(sim.slice(0, 6));
    } else {
      setSimilar([]);
    }
  };

  const renderCard = (pkg: any) => (
    <Card key={pkg.id} className="shadow-card border-0 hover:shadow-elevated transition-shadow">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg text-foreground">{pkg.title}</CardTitle>
        <p className="text-sm text-muted-foreground">{(pkg.cities as any)?.countries?.name} → {(pkg.cities as any)?.name}</p>
      </CardHeader>
      <CardContent className="space-y-3">
        <p className="text-sm text-muted-foreground">{pkg.description}</p>
        <div className="flex flex-wrap gap-2">
          {pkg.includes_hotel && <Badge variant="outline" className="gap-1"><Hotel className="h-3 w-3" />Hotel</Badge>}
          {pkg.includes_meals && <Badge variant="outline" className="gap-1"><Utensils className="h-3 w-3" />Meals</Badge>}
          {pkg.includes_transportation && <Badge variant="outline" className="gap-1"><Bus className="h-3 w-3" />Transport</Badge>}
          {pkg.includes_round_trip && <Badge variant="outline" className="gap-1"><RotateCcw className="h-3 w-3" />Round Trip</Badge>}
        </div>
        <div className="flex items-center justify-between pt-2">
          <span className="text-sm text-muted-foreground">From <span className="font-semibold text-foreground">${Number(pkg.min_budget).toFixed(0)}</span></span>
          <Button size="sm" onClick={() => setBookingPkg({ ...pkg, customAdults: adults, customChildren: children, customStartDate: startDate, customEndDate: endDate })}>
            Book
          </Button>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="space-y-6 animate-fade-in">
      <Card className="shadow-card border-0">
        <CardHeader><CardTitle className="text-primary">Customize Your Trip</CardTitle></CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label>Country *</Label>
              <Select value={selectedCountry} onValueChange={setSelectedCountry}>
                <SelectTrigger><SelectValue placeholder="Select country" /></SelectTrigger>
                <SelectContent>
                  {countries.map((c) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>City (optional)</Label>
              <Select value={selectedCity} onValueChange={setSelectedCity} disabled={!selectedCountry}>
                <SelectTrigger><SelectValue placeholder="Any city" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="any">Any city</SelectItem>
                  {cities.map((c) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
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
              <Label>Children (under 8)</Label>
              <Input type="number" min={0} value={children} onChange={(e) => setChildren(Number(e.target.value))} />
            </div>
            <div className="space-y-2">
              <Label>Budget ($) — min 200</Label>
              <Input type="number" min={200} value={budget} onChange={(e) => setBudget(Number(e.target.value))} />
            </div>
          </div>
          <Button onClick={handleSearch} className="mt-6" disabled={!selectedCountry || !startDate || !endDate || budget < 200}>
            Search Packages
          </Button>
        </CardContent>
      </Card>

      {searched && results.length > 0 && (
        <div>
          <h3 className="text-xl font-semibold text-primary mb-4">Your Customize Packages</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {results.map(renderCard)}
          </div>
        </div>
      )}

      {searched && results.length === 0 && similar.length > 0 && (
        <div>
          <h3 className="text-xl font-semibold text-primary mb-2">No exact match found</h3>
          <p className="text-muted-foreground mb-4">Here are some similar packages:</p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {similar.map(renderCard)}
          </div>
        </div>
      )}

      {bookingPkg && (
        <BookingDialog
          pkg={bookingPkg}
          userId={userId}
          type="CUSTOMIZE"
          onClose={() => setBookingPkg(null)}
          prefillAdults={bookingPkg.customAdults}
          prefillChildren={bookingPkg.customChildren}
          prefillStartDate={bookingPkg.customStartDate}
          prefillEndDate={bookingPkg.customEndDate}
        />
      )}
    </div>
  );
};

export default CustomizeTab;

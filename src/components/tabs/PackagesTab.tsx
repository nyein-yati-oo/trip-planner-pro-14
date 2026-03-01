import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Hotel, Utensils, Bus, RotateCcw, Clock, Eye } from "lucide-react";
import BookingDialog from "@/components/BookingDialog";
import PackageDetailModal from "@/components/PackageDetailModal";

interface PackagesTabProps {
  userId: string;
}

const PackagesTab = ({ userId }: PackagesTabProps) => {
  const [countries, setCountries] = useState<any[]>([]);
  const [selectedCountry, setSelectedCountry] = useState<string>("");
  const [selectedType, setSelectedType] = useState<string>("");
  const [packages, setPackages] = useState<any[]>([]);
  const [bookingPkg, setBookingPkg] = useState<any | null>(null);
  const [detailPkg, setDetailPkg] = useState<any | null>(null);

  useEffect(() => {
    supabase.from("countries").select("*").order("name").then(({ data }) => {
      if (data) setCountries(data);
    });
  }, []);

  useEffect(() => {
    const fetchPackages = async () => {
      let query = supabase
        .from("packages")
        .select("*, cities:destination_city_id(name, city_image_url, country_id, countries:country_id(name))");

      if (selectedType && selectedType !== "all") query = query.eq("package_type", selectedType);

      const { data } = await query;
      let filtered = data || [];

      if (selectedCountry && selectedCountry !== "all") {
        filtered = filtered.filter(
          (p: any) => (p.cities as any)?.country_id === selectedCountry
        );
      }

      setPackages(filtered);
    };
    fetchPackages();
  }, [selectedCountry, selectedType]);

  const typeColors: Record<string, string> = {
    GROUP: "bg-ocean text-ocean-foreground",
    INDIVIDUAL: "bg-primary text-primary-foreground",
    FAMILY: "bg-gold text-gold-foreground",
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Filters */}
      <div className="flex flex-wrap gap-4">
        <Select value={selectedCountry} onValueChange={setSelectedCountry}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="All Countries" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Countries</SelectItem>
            {countries.map((c) => (
              <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={selectedType} onValueChange={setSelectedType}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="All Types" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Types</SelectItem>
            <SelectItem value="GROUP">Group</SelectItem>
            <SelectItem value="INDIVIDUAL">Individual</SelectItem>
            <SelectItem value="FAMILY">Family</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Package cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {packages.map((pkg) => (
          <Card key={pkg.id} className="shadow-card border-0 hover:shadow-elevated transition-shadow overflow-hidden">
            {/* City image header */}
            {(pkg.cities as any)?.city_image_url && (
              <div className="h-36 relative">
                <img src={(pkg.cities as any).city_image_url} alt={(pkg.cities as any)?.name} className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                <div className="absolute bottom-2 left-3 text-white">
                  <p className="text-xs opacity-90">{(pkg.cities as any)?.countries?.name} → {(pkg.cities as any)?.name}</p>
                </div>
                <span className={`absolute top-2 right-2 text-xs px-2 py-1 rounded-full font-medium ${typeColors[pkg.package_type] || ""}`}>
                  {pkg.package_type}
                </span>
              </div>
            )}
            <CardHeader className={`pb-3 ${(pkg.cities as any)?.city_image_url ? 'pt-3' : ''}`}>
              <div className="flex items-start justify-between">
                <CardTitle className="text-lg text-foreground">{pkg.title}</CardTitle>
                {!(pkg.cities as any)?.city_image_url && (
                  <span className={`text-xs px-2 py-1 rounded-full font-medium ${typeColors[pkg.package_type] || ""}`}>
                    {pkg.package_type}
                  </span>
                )}
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground line-clamp-2">{pkg.description}</p>
              <div className="flex flex-wrap gap-2">
                <Badge variant="outline" className="gap-1"><Clock className="h-3 w-3" />{pkg.package_duration_nights}N</Badge>
                {pkg.includes_hotel && <Badge variant="outline" className="gap-1"><Hotel className="h-3 w-3" />Hotel</Badge>}
                {pkg.includes_meals && <Badge variant="outline" className="gap-1"><Utensils className="h-3 w-3" />Meals</Badge>}
                {pkg.includes_transportation && <Badge variant="outline" className="gap-1"><Bus className="h-3 w-3" />Transport</Badge>}
                {pkg.includes_round_trip && <Badge variant="outline" className="gap-1"><RotateCcw className="h-3 w-3" />Round Trip</Badge>}
              </div>
              <div className="flex items-center justify-between pt-2">
                <span className="text-sm text-muted-foreground">From <span className="text-foreground font-semibold">${Number(pkg.min_budget).toFixed(0)}</span></span>
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" onClick={() => setDetailPkg(pkg)}>
                    <Eye className="h-3.5 w-3.5 mr-1" />Details
                  </Button>
                  <Button size="sm" onClick={() => setBookingPkg(pkg)}>Book Now</Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
        {packages.length === 0 && (
          <p className="col-span-full text-center text-muted-foreground py-12">No packages found. Try different filters.</p>
        )}
      </div>

      {detailPkg && (
        <PackageDetailModal
          pkg={detailPkg}
          onClose={() => setDetailPkg(null)}
          onBook={() => {
            setBookingPkg(detailPkg);
            setDetailPkg(null);
          }}
        />
      )}

      {bookingPkg && (
        <BookingDialog
          pkg={bookingPkg}
          userId={userId}
          type="PACKAGE"
          onClose={() => setBookingPkg(null)}
        />
      )}
    </div>
  );
};

export default PackagesTab;

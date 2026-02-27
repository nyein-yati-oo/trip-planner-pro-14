import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useRole } from "@/hooks/useRole";
import { signOut } from "@/lib/booking-utils";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { LogOut, Globe, MapPin, Plane, Bus, Hotel, Package, Users, XCircle, Plus, Pencil, Trash2 } from "lucide-react";
import logo from "@/assets/logo.jpg";

const AdminDashboard = () => {
  const { user, isAdmin, loading } = useRole();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("countries");

  // CRUD states
  const [countries, setCountries] = useState<any[]>([]);
  const [cities, setCities] = useState<any[]>([]);
  const [hotels, setHotels] = useState<any[]>([]);
  const [flights, setFlights] = useState<any[]>([]);
  const [buses, setBuses] = useState<any[]>([]);
  const [packages, setPackages] = useState<any[]>([]);
  const [customers, setCustomers] = useState<any[]>([]);
  const [cancellations, setCancellations] = useState<any[]>([]);

  // Edit dialog
  const [editDialog, setEditDialog] = useState<{ open: boolean; type: string; item: any | null }>({ open: false, type: "", item: null });
  const [formData, setFormData] = useState<any>({});

  useEffect(() => {
    if (!loading && (!user || !isAdmin)) navigate("/home");
  }, [loading, user, isAdmin, navigate]);

  useEffect(() => {
    fetchData();
  }, [activeTab]);

  const fetchData = async () => {
    switch (activeTab) {
      case "countries":
        supabase.from("countries").select("*").order("name").then(({ data }) => setCountries(data || []));
        break;
      case "cities":
        supabase.from("cities").select("*, countries:country_id(name)").order("name").then(({ data }) => setCities(data || []));
        break;
      case "hotels":
        supabase.from("hotels").select("*, cities:city_id(name)").order("name").then(({ data }) => setHotels(data || []));
        break;
      case "flights":
        supabase.from("flights").select("*, cities:city_id(name)").order("flight_code").then(({ data }) => setFlights(data || []));
        break;
      case "buses":
        supabase.from("buses").select("*, cities:city_id(name)").order("bus_code").then(({ data }) => setBuses(data || []));
        break;
      case "packages":
        supabase.from("packages").select("*, cities:destination_city_id(name)").order("title").then(({ data }) => setPackages(data || []));
        break;
      case "customers": {
        const { data: profiles } = await supabase.from("profiles").select("*").eq("role", "customer");
        if (profiles) {
          const enriched = await Promise.all(profiles.map(async (p: any) => {
            const { data: mem } = await supabase.from("membership").select("*").eq("user_id", p.id).maybeSingle();
            const { data: bookings } = await supabase.from("bookings").select("final_total").eq("user_id", p.id);
            return {
              ...p,
              tier: mem?.tier || "BRONZE",
              points: mem?.points || 0,
              totalBookings: bookings?.length || 0,
              totalSpent: bookings?.reduce((sum: number, b: any) => sum + Number(b.final_total), 0) || 0,
            };
          }));
          setCustomers(enriched);
        }
        break;
      }
      case "cancellations":
        supabase.from("cancellation_requests").select("*, bookings:booking_id(booking_code, final_total, user_id), profiles:user_id(full_name, email)").order("requested_at", { ascending: false }).then(({ data }) => setCancellations(data || []));
        break;
    }
  };

  const handleDelete = async (table: string, id: string) => {
    const { error } = await (supabase.from(table as any) as any).delete().eq("id", id);
    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Deleted" });
      fetchData();
    }
  };

  const handleSave = async () => {
    const { type, item } = editDialog;
    const tableMap: Record<string, string> = {
      country: "countries", city: "cities", hotel: "hotels",
      flight: "flights", bus: "buses", package: "packages",
    };
    const table = tableMap[type];
    if (!table) return;

    let result;
    if (item?.id) {
      result = await (supabase.from(table as any) as any).update(formData).eq("id", item.id);
    } else {
      result = await (supabase.from(table as any) as any).insert(formData);
    }

    if (result.error) {
      toast({ title: "Error", description: result.error.message, variant: "destructive" });
    } else {
      toast({ title: "Saved" });
      setEditDialog({ open: false, type: "", item: null });
      fetchData();
    }
  };

  const handleCancellation = async (id: string, action: "APPROVED" | "REJECTED", adminNote: string, bookingId: string) => {
    const { error } = await supabase.from("cancellation_requests").update({ status: action, admin_note: adminNote || null }).eq("id", id);
    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
      return;
    }
    if (action === "APPROVED") {
      await supabase.from("bookings").update({ status: "CANCELED" }).eq("id", bookingId);
    }
    toast({ title: action === "APPROVED" ? "Cancellation Approved" : "Request Rejected" });
    fetchData();
  };

  const openEdit = (type: string, item: any | null = null) => {
    setFormData(item ? { ...item } : {});
    setEditDialog({ open: true, type, item });
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center"><div className="animate-pulse text-primary">Loading...</div></div>;

  return (
    <div className="min-h-screen bg-background">
      <header className="gradient-primary text-primary-foreground sticky top-0 z-50">
        <div className="container mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full border-2 border-primary-foreground/30 overflow-hidden flex items-center justify-center">
              <img src={logo} alt="Logo" className="h-full w-full object-cover" />
            </div>
            <span className="font-bold text-lg">Admin Dashboard</span>
          </div>
          <Button variant="ghost" size="sm" onClick={async () => { await signOut(); navigate("/"); }} className="text-primary-foreground hover:bg-primary-foreground/10">
            <LogOut className="h-4 w-4 mr-2" />Logout
          </Button>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="flex flex-wrap gap-1 h-auto p-1">
            <TabsTrigger value="countries" className="gap-1"><Globe className="h-3.5 w-3.5" />Countries</TabsTrigger>
            <TabsTrigger value="cities" className="gap-1"><MapPin className="h-3.5 w-3.5" />Cities</TabsTrigger>
            <TabsTrigger value="hotels" className="gap-1"><Hotel className="h-3.5 w-3.5" />Hotels</TabsTrigger>
            <TabsTrigger value="flights" className="gap-1"><Plane className="h-3.5 w-3.5" />Flights</TabsTrigger>
            <TabsTrigger value="buses" className="gap-1"><Bus className="h-3.5 w-3.5" />Buses</TabsTrigger>
            <TabsTrigger value="packages" className="gap-1"><Package className="h-3.5 w-3.5" />Packages</TabsTrigger>
            <TabsTrigger value="customers" className="gap-1"><Users className="h-3.5 w-3.5" />Customers</TabsTrigger>
            <TabsTrigger value="cancellations" className="gap-1"><XCircle className="h-3.5 w-3.5" />Cancellations</TabsTrigger>
          </TabsList>

          {/* Countries */}
          <TabsContent value="countries">
            <Card className="shadow-card border-0">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="text-primary">Countries</CardTitle>
                <Button size="sm" onClick={() => openEdit("country")}><Plus className="h-4 w-4 mr-1" />Add</Button>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader><TableRow><TableHead>Name</TableHead><TableHead>Image</TableHead><TableHead>Actions</TableHead></TableRow></TableHeader>
                  <TableBody>
                    {countries.map(c => (
                      <TableRow key={c.id}>
                        <TableCell>{c.name}</TableCell>
                        <TableCell>{c.country_image_url && <img src={c.country_image_url} className="h-10 w-16 object-cover rounded" />}</TableCell>
                        <TableCell className="flex gap-1">
                          <Button size="sm" variant="outline" onClick={() => openEdit("country", c)}><Pencil className="h-3 w-3" /></Button>
                          <Button size="sm" variant="destructive" onClick={() => handleDelete("countries", c.id)}><Trash2 className="h-3 w-3" /></Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Cities */}
          <TabsContent value="cities">
            <Card className="shadow-card border-0">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="text-primary">Cities</CardTitle>
                <Button size="sm" onClick={() => openEdit("city")}><Plus className="h-4 w-4 mr-1" />Add</Button>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader><TableRow><TableHead>Name</TableHead><TableHead>Country</TableHead><TableHead>Image</TableHead><TableHead>Actions</TableHead></TableRow></TableHeader>
                  <TableBody>
                    {cities.map(c => (
                      <TableRow key={c.id}>
                        <TableCell>{c.name}</TableCell>
                        <TableCell>{(c.countries as any)?.name}</TableCell>
                        <TableCell>{c.city_image_url && <img src={c.city_image_url} className="h-10 w-16 object-cover rounded" />}</TableCell>
                        <TableCell className="flex gap-1">
                          <Button size="sm" variant="outline" onClick={() => openEdit("city", c)}><Pencil className="h-3 w-3" /></Button>
                          <Button size="sm" variant="destructive" onClick={() => handleDelete("cities", c.id)}><Trash2 className="h-3 w-3" /></Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Hotels */}
          <TabsContent value="hotels">
            <Card className="shadow-card border-0">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="text-primary">Hotels</CardTitle>
                <Button size="sm" onClick={() => openEdit("hotel")}><Plus className="h-4 w-4 mr-1" />Add</Button>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader><TableRow><TableHead>Name</TableHead><TableHead>City</TableHead><TableHead>Stars</TableHead><TableHead>Price/Night</TableHead><TableHead>Rooms</TableHead><TableHead>Actions</TableHead></TableRow></TableHeader>
                    <TableBody>
                      {hotels.map(h => (
                        <TableRow key={h.id}>
                          <TableCell>{h.name}</TableCell>
                          <TableCell>{(h.cities as any)?.name}</TableCell>
                          <TableCell>{"⭐".repeat(h.star_rating)}</TableCell>
                          <TableCell>${Number(h.price_per_night)}</TableCell>
                          <TableCell>{h.available_rooms}</TableCell>
                          <TableCell className="flex gap-1">
                            <Button size="sm" variant="outline" onClick={() => openEdit("hotel", h)}><Pencil className="h-3 w-3" /></Button>
                            <Button size="sm" variant="destructive" onClick={() => handleDelete("hotels", h.id)}><Trash2 className="h-3 w-3" /></Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Flights */}
          <TabsContent value="flights">
            <Card className="shadow-card border-0">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="text-primary">Flights</CardTitle>
                <Button size="sm" onClick={() => openEdit("flight")}><Plus className="h-4 w-4 mr-1" />Add</Button>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader><TableRow><TableHead>Code</TableHead><TableHead>Route</TableHead><TableHead>Airline</TableHead><TableHead>Seats</TableHead><TableHead>Actions</TableHead></TableRow></TableHeader>
                    <TableBody>
                      {flights.map(f => (
                        <TableRow key={f.id}>
                          <TableCell className="font-mono">{f.flight_code}</TableCell>
                          <TableCell>{f.from_city} → {f.to_city}</TableCell>
                          <TableCell>{f.airline}</TableCell>
                          <TableCell>{f.seats_available}</TableCell>
                          <TableCell className="flex gap-1">
                            <Button size="sm" variant="outline" onClick={() => openEdit("flight", f)}><Pencil className="h-3 w-3" /></Button>
                            <Button size="sm" variant="destructive" onClick={() => handleDelete("flights", f.id)}><Trash2 className="h-3 w-3" /></Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Buses */}
          <TabsContent value="buses">
            <Card className="shadow-card border-0">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="text-primary">Buses</CardTitle>
                <Button size="sm" onClick={() => openEdit("bus")}><Plus className="h-4 w-4 mr-1" />Add</Button>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader><TableRow><TableHead>Code</TableHead><TableHead>Route</TableHead><TableHead>Operator</TableHead><TableHead>Seats</TableHead><TableHead>Actions</TableHead></TableRow></TableHeader>
                    <TableBody>
                      {buses.map(b => (
                        <TableRow key={b.id}>
                          <TableCell className="font-mono">{b.bus_code}</TableCell>
                          <TableCell>{b.from_city} → {b.to_city}</TableCell>
                          <TableCell>{b.operator}</TableCell>
                          <TableCell>{b.seats_available}</TableCell>
                          <TableCell className="flex gap-1">
                            <Button size="sm" variant="outline" onClick={() => openEdit("bus", b)}><Pencil className="h-3 w-3" /></Button>
                            <Button size="sm" variant="destructive" onClick={() => handleDelete("buses", b.id)}><Trash2 className="h-3 w-3" /></Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Packages */}
          <TabsContent value="packages">
            <Card className="shadow-card border-0">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="text-primary">Packages</CardTitle>
                <Button size="sm" onClick={() => openEdit("package")}><Plus className="h-4 w-4 mr-1" />Add</Button>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader><TableRow><TableHead>Title</TableHead><TableHead>Type</TableHead><TableHead>City</TableHead><TableHead>Min Budget</TableHead><TableHead>Actions</TableHead></TableRow></TableHeader>
                    <TableBody>
                      {packages.map(p => (
                        <TableRow key={p.id}>
                          <TableCell>{p.title}</TableCell>
                          <TableCell><Badge variant="outline">{p.package_type}</Badge></TableCell>
                          <TableCell>{(p.cities as any)?.name}</TableCell>
                          <TableCell>${Number(p.min_budget)}</TableCell>
                          <TableCell className="flex gap-1">
                            <Button size="sm" variant="outline" onClick={() => openEdit("package", p)}><Pencil className="h-3 w-3" /></Button>
                            <Button size="sm" variant="destructive" onClick={() => handleDelete("packages", p.id)}><Trash2 className="h-3 w-3" /></Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Customers */}
          <TabsContent value="customers">
            <Card className="shadow-card border-0">
              <CardHeader><CardTitle className="text-primary">Customers</CardTitle></CardHeader>
              <CardContent>
                <Table>
                  <TableHeader><TableRow><TableHead>Name</TableHead><TableHead>Email</TableHead><TableHead>Tier</TableHead><TableHead>Points</TableHead><TableHead>Bookings</TableHead><TableHead>Total Spent</TableHead></TableRow></TableHeader>
                  <TableBody>
                    {customers.map(c => (
                      <TableRow key={c.id}>
                        <TableCell>{c.full_name || "—"}</TableCell>
                        <TableCell>{c.email}</TableCell>
                        <TableCell><Badge variant="outline">{c.tier}</Badge></TableCell>
                        <TableCell>{c.points}</TableCell>
                        <TableCell>{c.totalBookings}</TableCell>
                        <TableCell>${c.totalSpent.toFixed(2)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Cancellations */}
          <TabsContent value="cancellations">
            <CancellationsView cancellations={cancellations} onAction={handleCancellation} />
          </TabsContent>
        </Tabs>
      </main>

      {/* Edit Dialog */}
      <Dialog open={editDialog.open} onOpenChange={(open) => !open && setEditDialog({ open: false, type: "", item: null })}>
        <DialogContent className="max-w-lg max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-primary">{editDialog.item?.id ? "Edit" : "Add"} {editDialog.type}</DialogTitle>
          </DialogHeader>
          <EditForm type={editDialog.type} formData={formData} setFormData={setFormData} onSave={handleSave} />
        </DialogContent>
      </Dialog>
    </div>
  );
};

// Edit form component
const EditForm = ({ type, formData, setFormData, onSave }: { type: string; formData: any; setFormData: (d: any) => void; onSave: () => void }) => {
  const update = (key: string, value: any) => setFormData({ ...formData, [key]: value });

  const fields: Record<string, { label: string; key: string; type?: string }[]> = {
    country: [
      { label: "Name", key: "name" },
      { label: "Image URL", key: "country_image_url" },
    ],
    city: [
      { label: "Name", key: "name" },
      { label: "Country ID", key: "country_id" },
      { label: "Image URL", key: "city_image_url" },
    ],
    hotel: [
      { label: "Name", key: "name" },
      { label: "City ID", key: "city_id" },
      { label: "Star Rating", key: "star_rating", type: "number" },
      { label: "Price/Night", key: "price_per_night", type: "number" },
      { label: "Max Guests", key: "max_guests", type: "number" },
      { label: "Available Rooms", key: "available_rooms", type: "number" },
      { label: "Image URL", key: "image_url" },
    ],
    flight: [
      { label: "Flight Code", key: "flight_code" },
      { label: "Country ID", key: "country_id" },
      { label: "City ID", key: "city_id" },
      { label: "From", key: "from_city" },
      { label: "To", key: "to_city" },
      { label: "Airline", key: "airline" },
      { label: "Price/Adult", key: "price_per_adult", type: "number" },
      { label: "Price/Child", key: "price_per_child", type: "number" },
      { label: "Seats", key: "seats_available", type: "number" },
      { label: "Baggage (kg)", key: "baggage_kg", type: "number" },
      { label: "Image URL", key: "image_url" },
      { label: "Airline Logo URL", key: "airline_logo_url" },
    ],
    bus: [
      { label: "Bus Code", key: "bus_code" },
      { label: "Country ID", key: "country_id" },
      { label: "City ID", key: "city_id" },
      { label: "From", key: "from_city" },
      { label: "To", key: "to_city" },
      { label: "Operator", key: "operator" },
      { label: "Price/Adult", key: "price_per_adult", type: "number" },
      { label: "Price/Child", key: "price_per_child", type: "number" },
      { label: "Seats", key: "seats_available", type: "number" },
      { label: "Image URL", key: "image_url" },
      { label: "Bus Logo URL", key: "bus_logo_url" },
    ],
    package: [
      { label: "Title", key: "title" },
      { label: "Type (GROUP/INDIVIDUAL/FAMILY)", key: "package_type" },
      { label: "Destination City ID", key: "destination_city_id" },
      { label: "Min Budget", key: "min_budget", type: "number" },
      { label: "Base Fee", key: "base_package_fee", type: "number" },
      { label: "Hotel Price/Night", key: "hotel_price_per_night", type: "number" },
      { label: "Duration Nights", key: "package_duration_nights", type: "number" },
      { label: "Highlights", key: "highlights" },
    ],
  };

  return (
    <div className="space-y-4">
      {(fields[type] || []).map(f => (
        <div key={f.key} className="space-y-1">
          <Label>{f.label}</Label>
          <Input
            type={f.type || "text"}
            value={formData[f.key] || ""}
            onChange={e => update(f.key, f.type === "number" ? Number(e.target.value) : e.target.value)}
          />
        </div>
      ))}
      <Button onClick={onSave} className="w-full">Save</Button>
    </div>
  );
};

// Cancellations sub-component
const CancellationsView = ({ cancellations, onAction }: { cancellations: any[]; onAction: (id: string, action: "APPROVED" | "REJECTED", note: string, bookingId: string) => void }) => {
  const [notes, setNotes] = useState<Record<string, string>>({});
  const pending = cancellations.filter(c => c.status === "PENDING");
  const resolved = cancellations.filter(c => c.status !== "PENDING");

  return (
    <div className="space-y-6">
      <Card className="shadow-card border-0">
        <CardHeader><CardTitle className="text-primary">Pending Requests ({pending.length})</CardTitle></CardHeader>
        <CardContent>
          {pending.length === 0 ? (
            <p className="text-muted-foreground text-sm">No pending requests.</p>
          ) : (
            <div className="space-y-4">
              {pending.map(c => (
                <div key={c.id} className="border rounded-lg p-4 space-y-3">
                  <div className="flex justify-between">
                    <div>
                      <p className="font-semibold">Booking: {(c.bookings as any)?.booking_code}</p>
                      <p className="text-sm text-muted-foreground">By: {(c.profiles as any)?.full_name || (c.profiles as any)?.email}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm">Refund: <span className="font-semibold text-primary">${Number(c.refund_amount).toFixed(2)}</span></p>
                      <p className="text-sm text-muted-foreground">Fee: ${Number(c.cancellation_fee).toFixed(2)}</p>
                    </div>
                  </div>
                  <p className="text-sm"><strong>Reason:</strong> {c.request_reason}</p>
                  <div className="space-y-2">
                    <Textarea
                      placeholder="Admin note (required for rejection)"
                      value={notes[c.id] || ""}
                      onChange={e => setNotes({ ...notes, [c.id]: e.target.value })}
                    />
                    <div className="flex gap-2">
                      <Button size="sm" onClick={() => onAction(c.id, "APPROVED", notes[c.id] || "", c.booking_id)}>Approve</Button>
                      <Button size="sm" variant="destructive" disabled={!notes[c.id]} onClick={() => onAction(c.id, "REJECTED", notes[c.id] || "", c.booking_id)}>Reject</Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
      {resolved.length > 0 && (
        <Card className="shadow-card border-0">
          <CardHeader><CardTitle className="text-primary">Resolved ({resolved.length})</CardTitle></CardHeader>
          <CardContent>
            <Table>
              <TableHeader><TableRow><TableHead>Booking</TableHead><TableHead>Status</TableHead><TableHead>Refund</TableHead><TableHead>Note</TableHead></TableRow></TableHeader>
              <TableBody>
                {resolved.map(c => (
                  <TableRow key={c.id}>
                    <TableCell>{(c.bookings as any)?.booking_code}</TableCell>
                    <TableCell><Badge variant={c.status === "APPROVED" ? "default" : "destructive"}>{c.status}</Badge></TableCell>
                    <TableCell>${Number(c.refund_amount).toFixed(2)}</TableCell>
                    <TableCell className="text-sm">{c.admin_note || "—"}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default AdminDashboard;

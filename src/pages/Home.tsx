import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useRole } from "@/hooks/useRole";
import { signOut } from "@/lib/booking-utils";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { User, Package, Settings, Trophy, LogOut, Compass, Search } from "lucide-react";
import ProfileTab from "@/components/tabs/ProfileTab";
import PackagesTab from "@/components/tabs/PackagesTab";
import CustomizeTab from "@/components/tabs/CustomizeTab";
import VoyagerClubTab from "@/components/tabs/VoyagerClubTab";
import IndividualServicesTab from "@/components/tabs/IndividualServicesTab";
import logo from "@/assets/logo.jpg";

const Home = () => {
  const { user, role, loading } = useRole();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && !user) navigate("/");
    if (!loading && role === "admin") navigate("/admin");
  }, [user, role, loading, navigate]);

  const handleLogout = async () => {
    await signOut();
    navigate("/");
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-3">
          <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full" />
          <p className="text-muted-foreground text-sm">Loading your session...</p>
        </div>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="min-h-screen bg-background">
      <header className="gradient-primary text-primary-foreground sticky top-0 z-50">
        <div className="container mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full border-2 border-primary-foreground/30 overflow-hidden flex items-center justify-center">
              <img src={logo} alt="Wanderlust" className="h-full w-full object-cover" />
            </div>
            <span className="font-bold text-lg hidden sm:inline">Wanderlust Bookings</span>
          </div>
          <Button variant="ghost" size="sm" onClick={handleLogout} className="text-primary-foreground hover:bg-primary-foreground/10">
            <LogOut className="h-4 w-4 mr-2" />
            Logout
          </Button>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6">
        <Tabs defaultValue="profile" className="space-y-6">
          <TabsList className="grid w-full grid-cols-5 max-w-2xl mx-auto">
            <TabsTrigger value="profile" className="gap-1.5">
              <User className="h-4 w-4" />
              <span className="hidden sm:inline">Profile</span>
            </TabsTrigger>
            <TabsTrigger value="packages" className="gap-1.5">
              <Package className="h-4 w-4" />
              <span className="hidden sm:inline">Packages</span>
            </TabsTrigger>
            <TabsTrigger value="customize" className="gap-1.5">
              <Settings className="h-4 w-4" />
              <span className="hidden sm:inline">Customize</span>
            </TabsTrigger>
            <TabsTrigger value="services" className="gap-1.5">
              <Search className="h-4 w-4" />
              <span className="hidden sm:inline">Services</span>
            </TabsTrigger>
            <TabsTrigger value="voyager" className="gap-1.5">
              <Trophy className="h-4 w-4" />
              <span className="hidden sm:inline">Voyager Club</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="profile"><ProfileTab userId={user.id} /></TabsContent>
          <TabsContent value="packages"><PackagesTab userId={user.id} /></TabsContent>
          <TabsContent value="customize"><CustomizeTab userId={user.id} /></TabsContent>
          <TabsContent value="services"><IndividualServicesTab userId={user.id} /></TabsContent>
          <TabsContent value="voyager"><VoyagerClubTab userId={user.id} /></TabsContent>
        </Tabs>
      </main>
    </div>
  );
};

export default Home;

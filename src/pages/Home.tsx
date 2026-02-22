import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { signOut } from "@/lib/booking-utils";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { User, Package, Settings, Trophy, LogOut } from "lucide-react";
import ProfileTab from "@/components/tabs/ProfileTab";
import PackagesTab from "@/components/tabs/PackagesTab";
import CustomizeTab from "@/components/tabs/CustomizeTab";
import MembershipTab from "@/components/tabs/MembershipTab";
import logo from "@/assets/logo.jpg";

const Home = () => {
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && !user) navigate("/login");
  }, [user, loading, navigate]);

  const handleLogout = async () => {
    await signOut();
    navigate("/");
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-pulse text-primary text-lg">Loading...</div>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="gradient-primary text-primary-foreground sticky top-0 z-50">
        <div className="container mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img src={logo} alt="TravelT" className="h-10 rounded" />
            <span className="font-bold text-lg hidden sm:inline">TravelT</span>
          </div>
          <Button variant="ghost" size="sm" onClick={handleLogout} className="text-primary-foreground hover:bg-primary-foreground/10">
            <LogOut className="h-4 w-4 mr-2" />
            Logout
          </Button>
        </div>
      </header>

      {/* Content */}
      <main className="container mx-auto px-4 py-6">
        <Tabs defaultValue="profile" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4 max-w-lg mx-auto">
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
            <TabsTrigger value="membership" className="gap-1.5">
              <Trophy className="h-4 w-4" />
              <span className="hidden sm:inline">Membership</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="profile"><ProfileTab userId={user.id} /></TabsContent>
          <TabsContent value="packages"><PackagesTab userId={user.id} /></TabsContent>
          <TabsContent value="customize"><CustomizeTab userId={user.id} /></TabsContent>
          <TabsContent value="membership"><MembershipTab userId={user.id} /></TabsContent>
        </Tabs>
      </main>
    </div>
  );
};

export default Home;

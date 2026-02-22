import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Plane, Hotel, MapPin, Users } from "lucide-react";
import logo from "@/assets/logo.jpg";

const services = [
  { icon: Plane, title: "Flight Bookings", desc: "Book flights to 6 stunning destinations across Asia and Europe." },
  { icon: Hotel, title: "Hotel & Packages", desc: "All-inclusive packages with hotels, meals, and transport." },
  { icon: MapPin, title: "Custom Tours", desc: "Build your own trip — choose country, city, dates, and budget." },
  { icon: Users, title: "Membership Rewards", desc: "Earn points on every booking and unlock tier discounts." },
];

const Landing = () => {
  return (
    <div className="min-h-screen bg-background">
      {/* Hero */}
      <section className="gradient-hero text-primary-foreground">
        <div className="container mx-auto px-4 py-20 text-center space-y-8">
          <img src={logo} alt="TravelT" className="h-28 mx-auto animate-float drop-shadow-lg" />
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight">
            Your Adventure Starts Here
          </h1>
          <p className="text-lg md:text-xl max-w-2xl mx-auto opacity-90">
            Discover breathtaking destinations across Thailand, Japan, Singapore, South Korea, France, and Italy.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
            <Link to="/register">
              <Button size="lg" variant="secondary" className="text-base px-8 font-semibold">
                Register
              </Button>
            </Link>
            <Link to="/login">
              <Button size="lg" variant="outline" className="text-base px-8 font-semibold border-primary-foreground/30 text-primary-foreground hover:bg-primary-foreground/10">
                Log In
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Services */}
      <section className="container mx-auto px-4 py-16">
        <h2 className="text-3xl font-bold text-center text-primary mb-12">Our Services</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {services.map((s) => (
            <Card key={s.title} className="shadow-card border-0 hover:shadow-elevated transition-shadow duration-300">
              <CardContent className="p-6 text-center space-y-4">
                <div className="w-14 h-14 rounded-full bg-accent flex items-center justify-center mx-auto">
                  <s.icon className="h-7 w-7 text-primary" />
                </div>
                <h3 className="text-lg font-semibold text-foreground">{s.title}</h3>
                <p className="text-sm text-muted-foreground">{s.desc}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-8">
        <p className="text-center text-sm text-muted-foreground">© 2026 TravelT. All rights reserved.</p>
      </footer>
    </div>
  );
};

export default Landing;

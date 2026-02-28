import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { signIn, validateEmail } from "@/lib/booking-utils";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import logo from "@/assets/logo.jpg";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();

    const emailError = validateEmail(email);
    if (emailError) {
      toast({ title: "Invalid Email", description: emailError, variant: "destructive" });
      return;
    }

    setLoading(true);
    const { data, error } = await signIn(email, password);
    setLoading(false);

    if (error) {
      toast({ title: "Login Failed", description: error.message, variant: "destructive" });
    } else {
      const userId = data?.user?.id;
      if (userId) {
        // Ensure profile exists
        const { data: profile } = await supabase.from("profiles").select("role").eq("id", userId).maybeSingle();
        if (!profile) {
          const meta = data?.user?.user_metadata;
          await supabase.from("profiles").upsert({
            id: userId,
            email: data?.user?.email || "",
            full_name: meta?.full_name || "User",
            role: "customer",
          });
          navigate("/home");
        } else if ((profile as any)?.role === "admin") {
          navigate("/admin");
        } else {
          navigate("/home");
        }
      } else {
        navigate("/home");
      }
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      <Card className="w-full max-w-md shadow-elevated border-0">
        <CardHeader className="text-center space-y-4">
          <div className="h-16 w-16 mx-auto rounded-full border-2 border-primary/20 overflow-hidden">
            <img src={logo} alt="Logo" className="h-full w-full object-cover" />
          </div>
          <CardTitle className="text-2xl font-bold text-primary">Welcome Back</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input id="password" type="password" placeholder="Your password" value={password} onChange={(e) => setPassword(e.target.value)} required />
            </div>
            <Button type="submit" className="w-full bg-primary text-primary-foreground hover:bg-primary/90 font-semibold" disabled={loading}>
              {loading ? "Logging in..." : "Log In"}
            </Button>
            <p className="text-center text-sm text-muted-foreground">
              Don't have an account? <Link to="/register" className="text-primary hover:underline font-medium">Register</Link>
            </p>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default Login;

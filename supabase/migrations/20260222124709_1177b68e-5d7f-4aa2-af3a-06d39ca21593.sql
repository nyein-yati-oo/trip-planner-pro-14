
-- Countries table
CREATE TABLE public.countries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text UNIQUE NOT NULL
);

-- Cities table
CREATE TABLE public.cities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  country_id uuid REFERENCES public.countries(id) ON DELETE CASCADE NOT NULL,
  name text NOT NULL,
  UNIQUE(country_id, name)
);

-- Profiles table
CREATE TABLE public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text,
  email text UNIQUE,
  created_at timestamptz DEFAULT now()
);

-- Membership table
CREATE TABLE public.membership (
  user_id uuid PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  points int DEFAULT 0,
  tier text DEFAULT 'BRONZE',
  updated_at timestamptz DEFAULT now()
);

-- Flights table
CREATE TABLE public.flights (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  country_id uuid REFERENCES public.countries(id) ON DELETE CASCADE NOT NULL,
  city_id uuid REFERENCES public.cities(id) ON DELETE SET NULL,
  flight_code text UNIQUE NOT NULL,
  from_city text NOT NULL,
  to_city text NOT NULL,
  depart_time timestamptz NOT NULL,
  arrive_time timestamptz NOT NULL,
  price_per_adult numeric NOT NULL,
  price_per_child numeric NOT NULL,
  seats_available int NOT NULL,
  type text NOT NULL CHECK (type IN ('COUNTRY_FLIGHT', 'CITY_FLIGHT'))
);

-- Buses table
CREATE TABLE public.buses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  country_id uuid REFERENCES public.countries(id) ON DELETE CASCADE NOT NULL,
  city_id uuid REFERENCES public.cities(id) ON DELETE CASCADE NOT NULL,
  bus_code text UNIQUE NOT NULL,
  from_city text NOT NULL,
  to_city text NOT NULL,
  depart_time timestamptz NOT NULL,
  arrive_time timestamptz NOT NULL,
  price_per_adult numeric NOT NULL,
  price_per_child numeric NOT NULL,
  seats_available int NOT NULL
);

-- Packages table
CREATE TABLE public.packages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  package_type text NOT NULL CHECK (package_type IN ('GROUP', 'INDIVIDUAL', 'FAMILY')),
  destination_city_id uuid REFERENCES public.cities(id) ON DELETE CASCADE NOT NULL,
  includes_hotel boolean DEFAULT false,
  includes_transportation boolean DEFAULT false,
  includes_round_trip boolean DEFAULT false,
  includes_meals boolean DEFAULT false,
  transport_allowed text DEFAULT 'FLIGHT_OR_BUS',
  hotel_price_per_night numeric DEFAULT 0,
  meals_price_adult_per_day numeric DEFAULT 0,
  meals_price_child_per_day numeric DEFAULT 0,
  transportation_base numeric DEFAULT 0,
  min_budget numeric DEFAULT 0,
  base_package_fee numeric DEFAULT 0,
  recommended_adults int DEFAULT 2,
  recommended_children int DEFAULT 0,
  description text
);

-- Bookings table
CREATE TABLE public.bookings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_code text UNIQUE NOT NULL,
  user_id uuid REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  destination_city_id uuid REFERENCES public.cities(id) ON DELETE CASCADE NOT NULL,
  booking_type text NOT NULL CHECK (booking_type IN ('PACKAGE', 'CUSTOMIZE')),
  start_date date NOT NULL,
  end_date date NOT NULL,
  nights int NOT NULL,
  adults int NOT NULL,
  children int DEFAULT 0,
  passenger_total int NOT NULL,
  selected_transport text CHECK (selected_transport IN ('FLIGHT', 'BUS')),
  selected_flight_id uuid REFERENCES public.flights(id),
  selected_bus_id uuid REFERENCES public.buses(id),
  selected_package_id uuid REFERENCES public.packages(id),
  tier_at_booking text,
  points_earned int DEFAULT 0,
  offer_code text,
  offer_points_spent int DEFAULT 0,
  subtotal numeric NOT NULL,
  discount_amount numeric DEFAULT 0,
  offer_discount_amount numeric DEFAULT 0,
  final_total numeric NOT NULL,
  status text DEFAULT 'CONFIRMED' CHECK (status IN ('PAID', 'CONFIRMED', 'CANCELED')),
  created_at timestamptz DEFAULT now()
);

-- Enable RLS on all tables
ALTER TABLE public.countries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.membership ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.flights ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.buses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.packages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;

-- Read-only policies for public data
CREATE POLICY "Anyone can read countries" ON public.countries FOR SELECT USING (true);
CREATE POLICY "Anyone can read cities" ON public.cities FOR SELECT USING (true);
CREATE POLICY "Anyone can read flights" ON public.flights FOR SELECT USING (true);
CREATE POLICY "Anyone can read buses" ON public.buses FOR SELECT USING (true);
CREATE POLICY "Anyone can read packages" ON public.packages FOR SELECT USING (true);

-- Profiles: own only
CREATE POLICY "Users can view own profile" ON public.profiles FOR SELECT TO authenticated USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE TO authenticated USING (auth.uid() = id);
CREATE POLICY "Users can insert own profile" ON public.profiles FOR INSERT TO authenticated WITH CHECK (auth.uid() = id);

-- Membership: own only
CREATE POLICY "Users can view own membership" ON public.membership FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Users can update own membership" ON public.membership FOR UPDATE TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own membership" ON public.membership FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

-- Bookings: own only
CREATE POLICY "Users can view own bookings" ON public.bookings FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own bookings" ON public.bookings FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own bookings" ON public.bookings FOR UPDATE TO authenticated USING (auth.uid() = user_id);

-- Trigger: auto-create profile and membership on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name)
  VALUES (NEW.id, NEW.email, '');
  
  INSERT INTO public.membership (user_id, points, tier, updated_at)
  VALUES (NEW.id, 0, 'BRONZE', now());
  
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- Function to update membership timestamp
CREATE OR REPLACE FUNCTION public.update_membership_timestamp()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE TRIGGER update_membership_updated_at
  BEFORE UPDATE ON public.membership
  FOR EACH ROW
  EXECUTE FUNCTION public.update_membership_timestamp();


-- 1. Add role to profiles
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS role text NOT NULL DEFAULT 'customer';

-- 2. Add image columns to countries and cities
ALTER TABLE public.countries ADD COLUMN IF NOT EXISTS country_image_url text;
ALTER TABLE public.cities ADD COLUMN IF NOT EXISTS city_image_url text;

-- 3. Add new columns to flights
ALTER TABLE public.flights ADD COLUMN IF NOT EXISTS airline text NOT NULL DEFAULT 'AirAsia';
ALTER TABLE public.flights ADD COLUMN IF NOT EXISTS baggage_kg integer NOT NULL DEFAULT 20;
ALTER TABLE public.flights ADD COLUMN IF NOT EXISTS image_url text NOT NULL DEFAULT 'https://images.unsplash.com/photo-1436491865332-7a61a109db05?w=400';
ALTER TABLE public.flights ADD COLUMN IF NOT EXISTS airline_logo_url text NOT NULL DEFAULT '';
ALTER TABLE public.flights ADD COLUMN IF NOT EXISTS created_at timestamptz DEFAULT now();

-- 4. Add new columns to buses
ALTER TABLE public.buses ADD COLUMN IF NOT EXISTS operator text NOT NULL DEFAULT 'JJ Express';
ALTER TABLE public.buses ADD COLUMN IF NOT EXISTS image_url text NOT NULL DEFAULT 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=400';
ALTER TABLE public.buses ADD COLUMN IF NOT EXISTS bus_logo_url text NOT NULL DEFAULT '';
ALTER TABLE public.buses ADD COLUMN IF NOT EXISTS created_at timestamptz DEFAULT now();

-- 5. Add new columns to packages
ALTER TABLE public.packages ADD COLUMN IF NOT EXISTS included_hotel_id uuid REFERENCES public.cities(id) ON DELETE SET NULL;
ALTER TABLE public.packages ADD COLUMN IF NOT EXISTS included_place_names text[] NOT NULL DEFAULT '{}';
ALTER TABLE public.packages ADD COLUMN IF NOT EXISTS default_transport_type text NOT NULL DEFAULT 'FLIGHT';
ALTER TABLE public.packages ADD COLUMN IF NOT EXISTS default_flight_id uuid;
ALTER TABLE public.packages ADD COLUMN IF NOT EXISTS default_bus_id uuid;
ALTER TABLE public.packages ADD COLUMN IF NOT EXISTS package_duration_nights integer NOT NULL DEFAULT 3;
ALTER TABLE public.packages ADD COLUMN IF NOT EXISTS highlights text NOT NULL DEFAULT '';

-- 6. Create hotels table
CREATE TABLE IF NOT EXISTS public.hotels (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  city_id uuid NOT NULL REFERENCES public.cities(id) ON DELETE CASCADE,
  name text NOT NULL,
  star_rating integer NOT NULL CHECK (star_rating >= 1 AND star_rating <= 5),
  price_per_night numeric NOT NULL,
  max_guests integer NOT NULL,
  amenities text[] NOT NULL DEFAULT '{}',
  image_url text NOT NULL,
  available_rooms integer NOT NULL DEFAULT 10,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE public.hotels ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read hotels" ON public.hotels FOR SELECT USING (true);
CREATE POLICY "Admins can insert hotels" ON public.hotels FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
);
CREATE POLICY "Admins can update hotels" ON public.hotels FOR UPDATE USING (
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
);
CREATE POLICY "Admins can delete hotels" ON public.hotels FOR DELETE USING (
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
);

-- 7. Create cancellation_requests table
CREATE TABLE IF NOT EXISTS public.cancellation_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id uuid NOT NULL REFERENCES public.bookings(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  request_reason text NOT NULL,
  requested_at timestamptz DEFAULT now(),
  refund_amount numeric NOT NULL,
  cancellation_fee numeric NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'PENDING',
  admin_note text
);

ALTER TABLE public.cancellation_requests ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own cancellation requests" ON public.cancellation_requests FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own cancellation requests" ON public.cancellation_requests FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Admins can view all cancellation requests" ON public.cancellation_requests FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
);
CREATE POLICY "Admins can update cancellation requests" ON public.cancellation_requests FOR UPDATE USING (
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
);

-- 8. Update packages included_hotel_id to reference hotels instead
ALTER TABLE public.packages DROP COLUMN IF EXISTS included_hotel_id;
ALTER TABLE public.packages ADD COLUMN IF NOT EXISTS included_hotel_id uuid;

-- 9. Admin RLS policies for existing tables
CREATE POLICY "Admins can manage countries" ON public.countries FOR ALL USING (
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
);
CREATE POLICY "Admins can manage cities" ON public.cities FOR ALL USING (
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
);
CREATE POLICY "Admins can manage flights" ON public.flights FOR ALL USING (
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
);
CREATE POLICY "Admins can manage buses" ON public.buses FOR ALL USING (
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
);
CREATE POLICY "Admins can manage packages" ON public.packages FOR ALL USING (
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
);
CREATE POLICY "Admins can view all bookings" ON public.bookings FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
);
CREATE POLICY "Admins can update all bookings" ON public.bookings FOR UPDATE USING (
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
);
CREATE POLICY "Admins can view all profiles" ON public.profiles FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
);
CREATE POLICY "Admins can view all memberships" ON public.membership FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
);

-- 10. Update handle_new_user to set role
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, role)
  VALUES (NEW.id, NEW.email, '', 'customer');
  
  INSERT INTO public.membership (user_id, points, tier, updated_at)
  VALUES (NEW.id, 0, 'BRONZE', now());
  
  RETURN NEW;
END;
$$;

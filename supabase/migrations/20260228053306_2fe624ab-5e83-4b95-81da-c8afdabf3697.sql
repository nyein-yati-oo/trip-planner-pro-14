
-- Create a security definer function to check admin role without triggering RLS recursion
CREATE OR REPLACE FUNCTION public.is_admin(_user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = _user_id AND role = 'admin'
  )
$$;

-- Drop and recreate the admin SELECT policy on profiles to use the function
DROP POLICY IF EXISTS "Admins can view all profiles" ON public.profiles;
CREATE POLICY "Admins can view all profiles"
  ON public.profiles FOR SELECT
  TO authenticated
  USING (public.is_admin(auth.uid()));

-- Fix bookings admin policies
DROP POLICY IF EXISTS "Admins can view all bookings" ON public.bookings;
CREATE POLICY "Admins can view all bookings"
  ON public.bookings FOR SELECT
  TO authenticated
  USING (public.is_admin(auth.uid()));

DROP POLICY IF EXISTS "Admins can update all bookings" ON public.bookings;
CREATE POLICY "Admins can update all bookings"
  ON public.bookings FOR UPDATE
  TO authenticated
  USING (public.is_admin(auth.uid()));

-- Fix cancellation_requests admin policies
DROP POLICY IF EXISTS "Admins can view all cancellation requests" ON public.cancellation_requests;
CREATE POLICY "Admins can view all cancellation requests"
  ON public.cancellation_requests FOR SELECT
  TO authenticated
  USING (public.is_admin(auth.uid()));

DROP POLICY IF EXISTS "Admins can update cancellation requests" ON public.cancellation_requests;
CREATE POLICY "Admins can update cancellation requests"
  ON public.cancellation_requests FOR UPDATE
  TO authenticated
  USING (public.is_admin(auth.uid()));

-- Fix membership admin policy
DROP POLICY IF EXISTS "Admins can view all memberships" ON public.membership;
CREATE POLICY "Admins can view all memberships"
  ON public.membership FOR SELECT
  TO authenticated
  USING (public.is_admin(auth.uid()));

-- Fix flights admin policy
DROP POLICY IF EXISTS "Admins can manage flights" ON public.flights;
CREATE POLICY "Admins can manage flights"
  ON public.flights FOR ALL
  TO authenticated
  USING (public.is_admin(auth.uid()));

-- Fix buses admin policy
DROP POLICY IF EXISTS "Admins can manage buses" ON public.buses;
CREATE POLICY "Admins can manage buses"
  ON public.buses FOR ALL
  TO authenticated
  USING (public.is_admin(auth.uid()));

-- Fix cities admin policy
DROP POLICY IF EXISTS "Admins can manage cities" ON public.cities;
CREATE POLICY "Admins can manage cities"
  ON public.cities FOR ALL
  TO authenticated
  USING (public.is_admin(auth.uid()));

-- Fix countries admin policy
DROP POLICY IF EXISTS "Admins can manage countries" ON public.countries;
CREATE POLICY "Admins can manage countries"
  ON public.countries FOR ALL
  TO authenticated
  USING (public.is_admin(auth.uid()));

-- Fix packages admin policy
DROP POLICY IF EXISTS "Admins can manage packages" ON public.packages;
CREATE POLICY "Admins can manage packages"
  ON public.packages FOR ALL
  TO authenticated
  USING (public.is_admin(auth.uid()));

-- Fix hotels admin policies
DROP POLICY IF EXISTS "Admins can insert hotels" ON public.hotels;
CREATE POLICY "Admins can insert hotels"
  ON public.hotels FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin(auth.uid()));

DROP POLICY IF EXISTS "Admins can update hotels" ON public.hotels;
CREATE POLICY "Admins can update hotels"
  ON public.hotels FOR UPDATE
  TO authenticated
  USING (public.is_admin(auth.uid()));

DROP POLICY IF EXISTS "Admins can delete hotels" ON public.hotels;
CREATE POLICY "Admins can delete hotels"
  ON public.hotels FOR DELETE
  TO authenticated
  USING (public.is_admin(auth.uid()));

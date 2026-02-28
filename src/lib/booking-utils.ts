import { supabase } from "@/integrations/supabase/client";

// Password validation
export const validatePassword = (password: string): string | null => {
  if (password.length < 8) return "Password must be at least 8 characters";
  if (!/[A-Z]/.test(password)) return "Password must include an uppercase letter";
  if (!/[a-z]/.test(password)) return "Password must include a lowercase letter";
  if (!/[0-9]/.test(password)) return "Password must include a number";
  if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) return "Password must include a special character";
  return null;
};

export const validateEmail = (email: string): string | null => {
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return "Invalid email format";
  return null;
};

export const signUp = async (email: string, password: string, fullName?: string) => {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { full_name: fullName || "" } },
  });
  return { data, error };
};

export const signIn = async (email: string, password: string) => {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  return { data, error };
};

export const signOut = async () => {
  const { error } = await supabase.auth.signOut();
  return { error };
};

export const getSession = async () => {
  const { data } = await supabase.auth.getSession();
  return data.session;
};

// Booking calculations
export const calculateBooking = (params: {
  nights: number;
  adults: number;
  children: number;
  hotelPricePerNight: number;
  includesMeals: boolean;
  mealsPriceAdultPerDay: number;
  mealsPriceChildPerDay: number;
  transportPriceAdult: number;
  transportPriceChild: number;
  includesRoundTrip: boolean;
  transportationBase: number;
  basePackageFee: number;
  tier: string;
  userPoints: number;
  offerCode?: string;
}) => {
  const days = params.nights + 1;
  const passengerTotal = params.adults + params.children;

  const hotelTotal = params.hotelPricePerNight * params.nights;

  let mealsTotal = 0;
  if (params.includesMeals) {
    mealsTotal =
      params.mealsPriceAdultPerDay * days * params.adults +
      params.mealsPriceChildPerDay * days * params.children;
  }

  let transportTotal =
    params.transportPriceAdult * params.adults +
    params.transportPriceChild * params.children;
  if (params.includesRoundTrip) {
    transportTotal *= 2;
  }

  const subtotal =
    params.basePackageFee +
    hotelTotal +
    mealsTotal +
    transportTotal +
    params.transportationBase;

  let discountAmount = 0;
  if (params.tier === "GOLD") {
    discountAmount = subtotal * 0.05;
  }

  let offerPointsSpent = 0;
  let offerDiscountAmount = 0;
  const afterGoldDiscount = subtotal - discountAmount;

  if (params.offerCode === "500") {
    if (params.userPoints >= 500) {
      offerPointsSpent = 500;
      offerDiscountAmount = 50;
    }
  } else if (params.offerCode === "1000") {
    if (params.userPoints >= 1000) {
      offerPointsSpent = 1000;
      offerDiscountAmount = afterGoldDiscount * 0.05;
    }
  } else if (params.offerCode === "2000") {
    if (params.userPoints >= 2000) {
      offerPointsSpent = 2000;
      offerDiscountAmount = afterGoldDiscount * 0.1;
    }
  }

  const finalTotal = Math.max(0, subtotal - discountAmount - offerDiscountAmount);

  const multiplier = params.tier === "GOLD" ? 3 : params.tier === "SILVER" ? 2 : 1;
  const pointsEarned = Math.floor(finalTotal * multiplier);

  return {
    hotelTotal,
    mealsTotal,
    transportTotal,
    subtotal,
    discountAmount,
    offerDiscountAmount,
    offerPointsSpent,
    finalTotal,
    pointsEarned,
    passengerTotal,
    days,
  };
};

export const getTierFromPoints = (points: number): string => {
  if (points >= 10001) return "GOLD";
  if (points >= 2501) return "SILVER";
  return "BRONZE";
};

export const generateBookingCode = (): string => {
  const now = new Date();
  const date = now.toISOString().slice(0, 10).replace(/-/g, "");
  const rand = Math.floor(Math.random() * 1000).toString().padStart(3, "0");
  return `B${date}-${rand}`;
};

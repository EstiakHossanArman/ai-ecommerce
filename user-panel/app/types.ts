export type Product = {
  id: number;
  name: string;
  slug: string;
  category: string;
  description: string;
  price: number;
  comparePrice?: number;
  rating: number;
  reviews: number;
  image: string;
  images?: string[];
  options?: Array<{ name: string; values: string[] }>;
  stock?: number;
  badge?: string;
  featured?: boolean;
};

export type CheckoutPayload = {
  customer: {
    name: string;
    email: string;
    address: string;
    city: string;
    postcode: string;
    phone: string;
  };
  items: Array<Product & { quantity: number }>;
  paymentMethod: "cod" | "bkash" | "nagad" | "sandbox";
  paymentRef?: string;
  note?: string;
  saveProfile?: boolean;
  couponCode?: string;
};

export type Order = {
  id: string;
  status: string;
  total?: number;
  paymentStatus?: string;
  paymentMethod?: string;
};
export type CartItem = Product & { quantity: number; variant?: string };

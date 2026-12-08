export type ProductVariant = {
  id: string;
  name: string;
  sku: string;
  price: number;
  inStock: boolean;
  color?: string | null;
  size?: string | null;
};

export type ProductSpecs = {
  display?: string | null;
  processor?: string | null;
  memory?: string | null;
  storage?: string | null;
  battery?: string | null;
  connectivity?: string | null;
  dimensions?: string | null;
  weight?: string | null;
};

export type Product = {
  id: string;
  name: string;
  slug: string;
  code: string;
  category: string;
  collection?: string | null;
  description: string;
  price: number;
  currency?: string | null;
  imageUrl: string;
  gallery?: string[];
  featured?: boolean;
  newArrival?: boolean;
  variants?: ProductVariant[];
  specs?: ProductSpecs;
  tags?: string[];
  createdAt?: string | null;
  updatedAt?: string | null;
};

export type BrandStory = {
  id: string;
  title: string;
  slug: string;
  eyebrow?: string | null;
  body: string;
  imageUrl: string;
  quote?: string | null;
  order?: number;
};

export type ContactMessage = {
  id?: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  createdAt?: string | null;
  status?: "new" | "read" | "archived";
};

export type ContactFormState = {
  name: string;
  email: string;
  subject: string;
  message: string;
};

export type ApiResponse<T> = {
  data: T;
  error?: string | null;
  message?: string | null;
};

export type ProductsResponse = ApiResponse<Product[]>;
export type ProductResponse = ApiResponse<Product>;
export type BrandStoriesResponse = ApiResponse<BrandStory[]>;
export type ContactMessageResponse = ApiResponse<ContactMessage>;
export type ContactMessagesResponse = ApiResponse<ContactMessage[]>;
export type ContactFormPayload = ContactMessage;
export type ProductQueryParams = {
  category?: string;
  featured?: boolean;
  search?: string;
};

export default Product;
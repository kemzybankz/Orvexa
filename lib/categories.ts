import type { SupabaseClient } from "@supabase/supabase-js";

export type Category = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  active: boolean;
  sort_order: number;
};

export async function getCategories(
  supabase: SupabaseClient,
  activeOnly = true
): Promise<Category[]> {
  let query = supabase
    .from("categories")
    .select(
      "id, name, slug, description, active, sort_order"
    )
    .order("sort_order", { ascending: true })
    .order("name", { ascending: true });

  if (activeOnly) {
    query = query.eq("active", true);
  }

  const { data, error } = await query;

  if (error) {
    throw new Error(error.message);
  }

  return data || [];
}
export const categories = [
  {
    name: "Artificial Intelligence",
    slug: "artificial-intelligence",
    description: "Explore artificial intelligence, machine learning, AI tools and automation.",
  },
  {
    name: "Technology",
    slug: "technology",
    description: "Discover technology insights, software, hardware and practical digital guides.",
  },
  {
    name: "Digital Safety",
    slug: "digital-safety",
    description: "Learn about cybersecurity, online privacy, scams and digital protection.",
  },
  {
    name: "Business",
    slug: "business",
    description: "Explore entrepreneurship, productivity, business automation and digital transformation.",
  },
  {
    name: "Digital Life",
    slug: "digital-life",
    description: "Practical advice for navigating technology and everyday digital experiences.",
  },
  {
    name: "Innovation",
    slug: "innovation",
    description: "Explore emerging technologies and innovative ideas shaping the future.",
  },
];

export function getCategory(slug: string) {
  return categories.find((category) => category.slug === slug);
}

export async function getCategoryBySlug(
  supabase: SupabaseClient,
  slug: string
): Promise<Category | null> {
  const { data, error } = await supabase
    .from("categories")
    .select("id, name, slug, description, active, sort_order")
    .eq("slug", slug)
    .eq("active", true)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  return data;
}

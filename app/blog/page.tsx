import { Metadata } from "next";
import BlogClient from "./BlogClient";
import { getStaticBlogs } from "@/lib/static-blogs";

export const metadata: Metadata = {
  title: "KCC Blog | Technical Insights & Community News",
  description: "Read about technical interview preparation, software engineering, hackathons, and updates from Kerala's top developer community.",
};

async function getBlogs() {
  const staticBlogs = getStaticBlogs();
  try {
    const res = await fetch("https://api.interviewkit.online/api/blogs/", {
      next: { revalidate: 86400, tags: ["blogs"] } // Cache for 24h, force-revalidate on demand
    });
    if (!res.ok) throw new Error("Failed to fetch blogs");
    const data = await res.json();
    const allBlogs = Array.isArray(data) ? data : (data.value || []);
    const publishedApiBlogs = allBlogs.filter((blog: any) => blog.published_at);
    
    // Merge static blogs, avoiding duplicates by slug
    const apiSlugs = new Set(publishedApiBlogs.map((b: any) => b.slug));
    const uniqueStatic = staticBlogs.filter((b) => !apiSlugs.has(b.slug));
    
    const combined = [...uniqueStatic, ...publishedApiBlogs];
    combined.sort((a, b) => new Date(b.published_at).getTime() - new Date(a.published_at).getTime());
    return combined;
  } catch (error) {
    console.error("Error loading blog data:", error);
    return staticBlogs;
  }
}

async function getCategories() {
  try {
    const res = await fetch("https://api.interviewkit.online/api/blogs/categories/", {
      next: { revalidate: 86400, tags: ["blogs"] } // Cache for 24h, force-revalidate on demand
    });
    if (!res.ok) throw new Error("Failed to fetch categories");
    const data = await res.json();
    return Array.isArray(data) ? data : [];
  } catch (error) {
    console.error("Error loading categories data:", error);
    return [];
  }
}

export default async function BlogPage() {
  const [blogs, categories] = await Promise.all([getBlogs(), getCategories()]);
  return <BlogClient initialBlogs={blogs} initialCategories={categories} />;
}

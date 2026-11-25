import type { Metadata } from "next";
import BlogDetailClient from "./BlogDetailClient";
import { getStaticBlogBySlug, getStaticBlogs } from "@/lib/static-blogs";

interface PageProps {
  params: Promise<{ slug: string }>;
}

async function getBlogDetails(slug: string) {
  // Check static blogs first
  const staticBlog = getStaticBlogBySlug(slug);
  if (staticBlog) {
    return staticBlog;
  }

  try {
    const res = await fetch(`https://api.interviewkit.online/api/blogs/${slug}/`, {
      next: { revalidate: 86400 } // cache for 24 hours
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const blog = await getBlogDetails(slug);
  
  if (!blog) {
    return {
      title: "Blog Not Found | KCC Publication",
    };
  }

  return {
    title: `${blog.title} | KCC Blog`,
    description: blog.excerpt,
    openGraph: {
      title: blog.title,
      description: blog.excerpt,
      type: "article",
      url: `/blog/${slug}`,
      images: blog.cover_image ? [blog.cover_image] : ["https://www.keralacoderscafe.in/og-image.jpg"],
    },
    twitter: {
      card: "summary_large_image",
      title: blog.title,
      description: blog.excerpt,
      images: blog.cover_image ? [blog.cover_image] : ["https://www.keralacoderscafe.in/og-image.jpg"],
    }
  };
}

export async function generateStaticParams() {
  const staticSlugs = getStaticBlogs().map((b) => ({ slug: b.slug }));
  try {
    const res = await fetch("https://api.interviewkit.online/api/blogs/", {
      next: { revalidate: 86400 }
    });
    if (!res.ok) return staticSlugs;
    const data = await res.json();
    const allBlogs = Array.isArray(data) ? data : (data.value || []);
    const apiSlugs = allBlogs
      .filter((blog: any) => blog.slug && blog.published_at && new Date(blog.published_at) >= new Date("2026-07-01"))
      .map((blog: any) => ({
        slug: blog.slug,
      }));
    return [...staticSlugs, ...apiSlugs];
  } catch (error) {
    console.error("Error generating static params for blogs:", error);
    return staticSlugs;
  }
}

export default async function BlogDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const blog = await getBlogDetails(slug);
  
  let similarBlogs = [];
  try {
    const res = await fetch("https://api.interviewkit.online/api/blogs/", {
      next: { revalidate: 86400 }
    });
    if (res.ok) {
      const data = await res.json();
      const allBlogs = Array.isArray(data) ? data : (data.value || []);
      const staticList = getStaticBlogs().map((b) => ({
        title: b.title,
        slug: b.slug,
        category: b.category?.name || "Technology",
      }));
      const combined = [
        ...staticList,
        ...allBlogs.map((b: any) => ({
          title: b.title,
          slug: b.slug,
          category: b.category?.name || "Community News",
        }))
      ];
      similarBlogs = combined
        .filter((b: any) => b.slug !== slug)
        .slice(0, 3);
    }
  } catch (error) {
    console.error("Failed to fetch similar blogs", error);
  }

  return <BlogDetailClient blog={blog} similarBlogs={similarBlogs} />;
}

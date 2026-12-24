import { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";
import { getSortedPosts } from "@/lib/posts";
import { PROJECTS } from "@/data/projects";
import { TOOLS } from "@/tools/registry";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = SITE_URL;

  const staticPages: MetadataRoute.Sitemap = [
    {
      url: baseUrl,
      changeFrequency: "weekly",
      priority: 1.0,
      lastModified: new Date(),
    },
    {
      url: `${baseUrl}/blog`,
      changeFrequency: "weekly",
      priority: 0.7,
      lastModified: new Date(),
    },
  ];

  const tools = ["tools", ...TOOLS.map((tool) => `tools/${tool.slug}`)].map(
    (path) => ({
      url: `${baseUrl}/${path}`,
      changeFrequency: "monthly" as const,
      priority: 0.6,
      lastModified: new Date(),
    })
  );

  const posts = await getSortedPosts();

  const blogPosts = posts.map((post) => ({
    url: `${baseUrl}/blog/${post.slug}`,
    changeFrequency: "monthly" as const,
    priority: 0.6,
    lastModified: post.date ? new Date(post.date) : new Date(),
  }));

  const caseStudies = PROJECTS.filter((project) => project.caseStudy).map(
    (project) => ({
      url: `${baseUrl}/projects/${project.id}`,
      changeFrequency: "monthly" as const,
      priority: 0.8,
      lastModified: new Date(),
    })
  );

  return [...staticPages, ...caseStudies, ...tools, ...blogPosts];
}

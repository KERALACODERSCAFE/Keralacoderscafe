export interface StaticBlog {
  id: number;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  cover_image: string | null;
  author_name: string;
  author?: {
    name: string;
    title: string | null;
  };
  category: {
    id: number;
    name: string;
    slug: string;
  };
  tags: {
    id: number;
    name: string;
    slug: string;
  }[];
  published_at: string;
  updated_at?: string;
}

export const STATIC_BLOGS: StaticBlog[] = [
  {
    id: 9001,
    title: "Amazon Kiro AI: Get 1 Year of Free AI Coding Tools for Students in 2026",
    slug: "amazon-kiro-ai-1-year-free-for-students-2026",
    excerpt: "Amazon Kiro is offering eligible university students 12 months of free access to its student plan with 1,000 AI credits per month. Learn about eligibility, features, and how to claim your offer.",
    cover_image: "/blogs/amazon-kiro-ai.png",
    author_name: "Kerala Coders Cafe",
    author: {
      name: "Kerala Coders Cafe",
      title: "Community Tech Desk",
    },
    category: {
      id: 6,
      name: "Technology",
      slug: "technology",
    },
    tags: [
      { id: 101, name: "Amazon Kiro", slug: "amazon-kiro" },
      { id: 102, name: "AWS", slug: "aws" },
      { id: 103, name: "AI", slug: "ai" },
      { id: 104, name: "Student Offers", slug: "student-offers" },
      { id: 105, name: "Free Credits", slug: "free-credits" },
      { id: 106, name: "Developer Tools", slug: "developer-tools" },
    ],
    published_at: "2026-11-25T20:00:00+05:30",
    updated_at: "2026-11-25T20:00:00+05:30",
    content: `
      <p>Are you a student interested in AI-powered coding tools? Here's an opportunity worth checking out!</p>
      
      <p><strong>Amazon Kiro is offering eligible university students 12 months of free access to its student plan.</strong> This gives students an opportunity to explore AI-assisted software development without paying for a subscription.</p>

      <h2>What is Kiro AI?</h2>
      <p>Kiro is an AI-powered development environment from Amazon Web Services (AWS). It helps developers build applications using AI agents and a spec-driven development approach.</p>
      <p>Instead of simply generating code, Kiro helps developers plan, design, implement, and test software projects.</p>

      <h2>What Do Students Get?</h2>
      <p>Eligible students can access:</p>
      <ul>
        <li><strong>1,000 AI credits per month</strong></li>
        <li><strong>12 months of free student access</strong></li>
        <li>AI-powered coding assistance</li>
        <li>Spec-driven development workflows</li>
        <li>AI agents for software development</li>
        <li>Access to Kiro's development environment</li>
      </ul>
      <p><em>Offer benefits and availability are subject to the current student plan terms.</em></p>

      <h2>Who Is Eligible?</h2>
      <p>To claim this offer, students generally need to:</p>
      <ul>
        <li>Be at least 18 years old.</li>
        <li>Be currently enrolled at an eligible university.</li>
        <li>Complete student verification through <strong>SheerID</strong>.</li>
        <li>Meet the eligibility requirements listed on Kiro's official student offer page.</li>
      </ul>
      <p>Students should check whether their university is supported before applying.</p>

      <h2>How to Claim the Free Offer</h2>
      <p>Follow these steps:</p>
      <ol>
        <li>Visit the official Kiro student offer page.</li>
        <li>Sign up or log in to your Kiro account.</li>
        <li>Check your university eligibility.</li>
        <li>Complete the student verification process.</li>
        <li>Once approved, activate your student benefits.</li>
      </ol>

      <p>
        <strong>Official Student Offer:</strong> <a href="https://kiro.dev/students/" target="_blank" rel="noopener noreferrer">https://kiro.dev/students/</a><br/>
        <strong>Kiro Website:</strong> <a href="https://kiro.dev/" target="_blank" rel="noopener noreferrer">https://kiro.dev/</a>
      </p>

      <h2>Why Should Developers Try Kiro?</h2>
      <p>Kiro can be useful for students learning Python, JavaScript, React, Django, and other technologies.</p>
      <p>You can explore how AI agents assist with:</p>
      <ul>
        <li>Understanding existing codebases.</li>
        <li>Generating application features.</li>
        <li>Planning software architecture.</li>
        <li>Writing and improving code.</li>
        <li>Debugging and testing applications.</li>
      </ul>
      <p>This is also a good opportunity to understand how agentic AI is changing the software development workflow.</p>

      <h2>Important Things to Know</h2>
      <ul>
        <li>The offer is subject to eligibility and verification.</li>
        <li>Monthly credits may have usage restrictions.</li>
        <li>Check the official terms for renewal and subscription details.</li>
        <li>The offer may not be available to every university.</li>
      </ul>

      <h2>Final Thoughts</h2>
      <p>AI-powered development tools are becoming an important part of modern software engineering. Opportunities like the Kiro student offer allow students to experiment with these tools and understand how AI can improve their development workflow.</p>
      <p>If you're a student interested in software development and AI, this is definitely worth exploring!</p>

      <p><strong>Found this useful? Share it with your developer friends!</strong></p>
      <p>Follow Kerala Coders Cafe for more AI tools, free developer resources, student offers, and technology updates.</p>
    `.trim(),
  },
];

export function getStaticBlogs() {
  return STATIC_BLOGS;
}

export function getStaticBlogBySlug(slug: string) {
  const decodedSlug = decodeURIComponent(slug).toLowerCase();
  return (
    STATIC_BLOGS.find(
      (b) =>
        b.slug.toLowerCase() === decodedSlug ||
        decodedSlug.includes(b.slug.toLowerCase()) ||
        b.slug.toLowerCase().includes(decodedSlug)
    ) || null
  );
}

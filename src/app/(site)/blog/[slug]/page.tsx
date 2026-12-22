import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeftIcon } from "@/components/icons";
import { JsonLd } from "@/components/json-ld";
import { PostMeta } from "@/components/post-card";
import { RichText } from "@/components/rich-text";
import { SanityImage } from "@/components/sanity-image";
import { getPost, getPosts, getSettings } from "@/content";
import { pageMetadata } from "@/lib/seo";
import { urlFor } from "@/sanity/lib/image";

export async function generateStaticParams() {
  return (await getPosts()).map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/blog/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) return {};
  return pageMetadata({
    path: `/blog/${slug}`,
    title: post.title,
    description: post.excerpt,
    type: "article",
    ownImage: true,
    publishedTime: post.publishedAt,
  });
}

export default async function PostPage({ params }: PageProps<"/blog/[slug]">) {
  const { slug } = await params;
  const [post, site] = await Promise.all([getPost(slug), getSettings()]);
  if (!post) notFound();

  const url = `${site.url}/blog/${post.slug}`;
  return (
    <article className="mx-auto max-w-3xl px-4 py-16 sm:px-6 sm:py-24">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Article",
          headline: post.title,
          description: post.excerpt,
          datePublished: post.publishedAt,
          author: { "@type": "Person", name: site.name, url: site.url },
          ...(post.coverImage?.asset && {
            image: urlFor(post.coverImage).width(1200).height(630).fit("crop").url(),
          }),
          mainEntityOfPage: url,
          url,
        }}
      />
      <Link href="/blog" className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-foreground">
        <ArrowLeftIcon width={16} height={16} /> All posts
      </Link>

      <div className="mt-10">
        <PostMeta post={post} />
      </div>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">{post.title}</h1>
      {post.excerpt && <p className="mt-4 text-base text-muted">{post.excerpt}</p>}

      {post.categories.length > 0 && (
        <ul className="mt-6 flex flex-wrap gap-1.5">
          {post.categories.map((c) => (
            <li key={c.slug}>
              <Link
                href={`/blog/category/${c.slug}`}
                className="inline-block rounded-full border border-border px-2.5 py-0.5 text-xs text-muted hover:border-accent hover:text-foreground"
              >
                {c.title}
              </Link>
            </li>
          ))}
        </ul>
      )}

      {post.coverImage?.asset && (
        <SanityImage
          value={{ ...post.coverImage, alt: post.coverImage.alt ?? "" }}
          priority
          className="mt-10 w-full rounded-2xl border border-border"
        />
      )}

      <RichText value={post.body} className="mt-12 space-y-5 text-base leading-relaxed" />
    </article>
  );
}

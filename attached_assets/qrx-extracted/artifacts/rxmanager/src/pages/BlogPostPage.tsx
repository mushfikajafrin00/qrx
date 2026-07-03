import { Link, useParams } from "wouter";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { useGetBlogPostBySlug } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { storageUrl } from "@/lib/storage";
import { ArrowLeft, Calendar, Newspaper } from "lucide-react";

function formatDate(iso?: string | null) {
  if (!iso) return "";
  return new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

export default function BlogPostPage() {
  const params = useParams();
  const slug = params.slug ?? "";
  const { data: post, isLoading, isError } = useGetBlogPostBySlug(slug);

  return (
    <PublicLayout>
      <div className="container mx-auto px-4 py-12 max-w-3xl">
        <Link href="/blog">
          <Button variant="ghost" size="sm" className="mb-6 gap-1.5"><ArrowLeft className="h-4 w-4" />Back to Blog</Button>
        </Link>

        {isLoading ? (
          <p className="text-center text-muted-foreground py-16">Loading…</p>
        ) : isError || !post ? (
          <div className="text-center py-16">
            <Newspaper className="h-12 w-12 text-muted-foreground/40 mx-auto mb-3" />
            <p className="text-muted-foreground">Article not found.</p>
          </div>
        ) : (
          <article>
            <h1 className="text-3xl font-bold leading-tight">{post.title}</h1>
            <div className="flex items-center gap-3 mt-3 text-sm text-muted-foreground">
              <span className="flex items-center gap-1"><Calendar className="h-4 w-4" />{formatDate(post.publishedAt ?? post.createdAt)}</span>
              {post.authorName && <span>· {post.authorName}</span>}
            </div>
            {storageUrl(post.coverImageUrl) && (
              <img src={storageUrl(post.coverImageUrl)} alt={post.title} className="w-full rounded-xl mt-6 object-cover max-h-96" />
            )}
            <div className="mt-8 text-base leading-relaxed whitespace-pre-wrap text-foreground/90">
              {post.content}
            </div>
          </article>
        )}
      </div>
    </PublicLayout>
  );
}

import { useRef, useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import {
  useListBlogPosts, useCreateBlogPost, useUpdateBlogPost, useDeleteBlogPost,
  getListBlogPostsQueryKey,
} from "@workspace/api-client-react";
import type { BlogPost } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { useUpload } from "@workspace/object-storage-web";
import { storageUrl, MAX_UPLOAD_BYTES, ALLOWED_IMAGE_TYPES } from "@/lib/storage";
import { Newspaper, Loader2, Image as ImageIcon, Pencil, Trash2, Plus, X } from "lucide-react";

const EMPTY = { title: "", slug: "", excerpt: "", content: "", coverImageUrl: "", authorName: "", status: "draft" as "draft" | "published" };

export default function AdminBlogPage() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { data: posts } = useListBlogPosts({ all: "true" });
  const invalidate = () => queryClient.invalidateQueries({ queryKey: getListBlogPostsQueryKey({ all: "true" }) });

  const createMut = useCreateBlogPost({ mutation: { onSuccess: invalidate } });
  const updateMut = useUpdateBlogPost({ mutation: { onSuccess: invalidate } });
  const deleteMut = useDeleteBlogPost({ mutation: { onSuccess: invalidate } });

  const fileRef = useRef<HTMLInputElement | null>(null);
  const { uploadFile, isUploading } = useUpload({ getAuthToken: () => localStorage.getItem("auth_token") });

  const [editing, setEditing] = useState<BlogPost | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY);

  const openCreate = () => { setEditing(null); setForm(EMPTY); setShowForm(true); };
  const openEdit = (p: BlogPost) => {
    setEditing(p);
    setForm({
      title: p.title, slug: p.slug, excerpt: p.excerpt ?? "", content: p.content ?? "",
      coverImageUrl: p.coverImageUrl ?? "", authorName: p.authorName ?? "",
      status: p.status === "published" ? "published" : "draft",
    });
    setShowForm(true);
  };
  const closeForm = () => { setShowForm(false); setEditing(null); setForm(EMPTY); };

  const handleCover = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) { toast({ title: "Unsupported file", description: "Use JPG, PNG, or WEBP.", variant: "destructive" }); return; }
    if (file.size > MAX_UPLOAD_BYTES) { toast({ title: "File too large", description: "Max 5MB.", variant: "destructive" }); return; }
    try {
      const res = await uploadFile(file);
      if (!res) throw new Error("upload failed");
      setForm(f => ({ ...f, coverImageUrl: res.objectPath }));
      toast({ title: "Cover image uploaded" });
    } catch { toast({ title: "Failed to upload image", variant: "destructive" }); }
  };

  const handleSave = async () => {
    if (!form.title.trim()) { toast({ title: "Title is required", variant: "destructive" }); return; }
    const data = {
      title: form.title.trim(),
      slug: form.slug.trim() || undefined,
      excerpt: form.excerpt.trim() || null,
      content: form.content,
      coverImageUrl: form.coverImageUrl || null,
      authorName: form.authorName.trim() || null,
      status: form.status,
    };
    try {
      if (editing) await updateMut.mutateAsync({ id: editing.id, data });
      else await createMut.mutateAsync({ data });
      toast({ title: editing ? "Post updated" : "Post created" });
      closeForm();
    } catch { toast({ title: "Failed to save post", variant: "destructive" }); }
  };

  const handleDelete = async (p: BlogPost) => {
    if (!confirm(`Delete "${p.title}"? This cannot be undone.`)) return;
    try { await deleteMut.mutateAsync({ id: p.id }); toast({ title: "Post deleted" }); }
    catch { toast({ title: "Failed to delete post", variant: "destructive" }); }
  };

  return (
    <DashboardLayout role="admin">
      <div className="space-y-6 max-w-3xl">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2"><Newspaper className="h-6 w-6 text-primary" />Blog</h1>
            <p className="text-muted-foreground text-sm mt-1">Write and publish articles shown on the public /blog page.</p>
          </div>
          {!showForm && <Button onClick={openCreate}><Plus className="h-4 w-4 mr-1.5" />New Post</Button>}
        </div>

        {showForm && (
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center justify-between">
                {editing ? "Edit Post" : "New Post"}
                <Button variant="ghost" size="icon" onClick={closeForm}><X className="h-4 w-4" /></Button>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="space-y-1.5"><Label>Title</Label><Input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} placeholder="Article title" /></div>
              <div className="space-y-1.5"><Label>Slug <span className="text-xs text-muted-foreground">(optional — auto-generated from title)</span></Label><Input value={form.slug} onChange={e => setForm(f => ({ ...f, slug: e.target.value }))} placeholder="my-article" /></div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1.5"><Label>Author name</Label><Input value={form.authorName} onChange={e => setForm(f => ({ ...f, authorName: e.target.value }))} placeholder="Dr. Amir" /></div>
                <div className="space-y-1.5">
                  <Label>Status</Label>
                  <Select value={form.status} onValueChange={v => setForm(f => ({ ...f, status: v as "draft" | "published" }))}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="draft">Draft</SelectItem>
                      <SelectItem value="published">Published</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-1.5"><Label>Excerpt <span className="text-xs text-muted-foreground">(short summary)</span></Label><Textarea rows={2} value={form.excerpt} onChange={e => setForm(f => ({ ...f, excerpt: e.target.value }))} placeholder="One or two sentences summarizing the article." /></div>
              <div className="space-y-1.5"><Label>Content</Label><Textarea rows={10} value={form.content} onChange={e => setForm(f => ({ ...f, content: e.target.value }))} placeholder="Write the full article here…" /></div>
              <div className="space-y-1.5">
                <Label>Cover image</Label>
                {storageUrl(form.coverImageUrl) && (
                  <img src={storageUrl(form.coverImageUrl)} alt="Cover" className="h-40 w-full object-cover rounded-lg border mb-2" />
                )}
                <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleCover} />
                <div className="flex flex-wrap gap-2">
                  <Button type="button" variant="outline" size="sm" disabled={isUploading} onClick={() => fileRef.current?.click()}>
                    {isUploading ? <Loader2 className="h-4 w-4 mr-1.5 animate-spin" /> : <ImageIcon className="h-4 w-4 mr-1.5" />}
                    {form.coverImageUrl ? "Change Image" : "Upload Image"}
                  </Button>
                  {form.coverImageUrl && <Button type="button" variant="ghost" size="sm" className="text-destructive" onClick={() => setForm(f => ({ ...f, coverImageUrl: "" }))}>Remove</Button>}
                </div>
              </div>
              <div className="flex gap-2 pt-1">
                <Button onClick={handleSave} disabled={createMut.isPending || updateMut.isPending}>{editing ? "Update Post" : "Create Post"}</Button>
                <Button variant="outline" onClick={closeForm}>Cancel</Button>
              </div>
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader><CardTitle className="text-base">All Posts</CardTitle></CardHeader>
          <CardContent>
            {!posts || posts.length === 0 ? (
              <p className="text-sm text-muted-foreground py-6 text-center">No posts yet. Click "New Post" to write your first article.</p>
            ) : (
              <div className="divide-y">
                {posts.map(p => (
                  <div key={p.id} className="flex items-center gap-3 py-3">
                    <div className="h-12 w-16 rounded bg-muted overflow-hidden shrink-0 flex items-center justify-center">
                      {storageUrl(p.coverImageUrl) ? <img src={storageUrl(p.coverImageUrl)} alt="" className="h-full w-full object-cover" /> : <Newspaper className="h-5 w-5 text-muted-foreground/40" />}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-medium text-sm truncate">{p.title}</p>
                      <p className="text-xs text-muted-foreground truncate">/{p.slug}</p>
                    </div>
                    <Badge variant={p.status === "published" ? "default" : "secondary"}>{p.status}</Badge>
                    <Button variant="ghost" size="icon" onClick={() => openEdit(p)}><Pencil className="h-4 w-4" /></Button>
                    <Button variant="ghost" size="icon" className="text-destructive" onClick={() => handleDelete(p)}><Trash2 className="h-4 w-4" /></Button>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}

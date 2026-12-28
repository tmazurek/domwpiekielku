import { defaultSiteContent, mergeSiteContent, type SiteContent } from "@/data/defaultContent";
import type { GalleryOverride } from "@/data/galleryConfig";
import type { ExtraGalleryImage, GalleryImage } from "@/lib/gallery";
import { supabase } from "@/lib/supabase";

export type RemoteGalleryState = {
  overrides: Record<string, GalleryOverride>;
  extraImages: ExtraGalleryImage[];
};

export const SITE_CONTENT_QUERY_KEY = ["site-content"] as const;
export const GALLERY_STATE_QUERY_KEY = ["gallery-state"] as const;

export async function fetchSiteContent(): Promise<SiteContent> {
  if (!supabase) return defaultSiteContent;

  const { data, error } = await supabase
    .from("site_content")
    .select("data")
    .eq("id", "main")
    .maybeSingle();

  if (error || !data) {
    return defaultSiteContent;
  }

  return mergeSiteContent(data.data);
}

export async function saveSiteContent(content: SiteContent, userId: string): Promise<void> {
  if (!supabase) {
    throw new Error("Supabase nie jest skonfigurowany.");
  }

  const { error } = await supabase.from("site_content").upsert(
    {
      id: "main",
      data: content,
      updated_by: userId,
    },
    { onConflict: "id" }
  );

  if (error) {
    throw error;
  }
}

export async function fetchGalleryState(): Promise<RemoteGalleryState> {
  if (!supabase) {
    return { overrides: {}, extraImages: [] };
  }

  const [overridesRes, extraRes] = await Promise.all([
    supabase
      .from("gallery_overrides")
      .select("id, hidden, caption, sort_order, folder"),
    supabase
      .from("gallery_extra_images")
      .select("id, url, storage_path, folder, caption, sort_order")
      .order("sort_order", { ascending: true }),
  ]);

  const overrides: Record<string, GalleryOverride> = {};
  if (!overridesRes.error && overridesRes.data) {
    for (const row of overridesRes.data) {
      overrides[row.id] = {
        hidden: row.hidden ?? false,
        caption: row.caption ?? undefined,
        order: row.sort_order ?? undefined,
        folder: row.folder ?? undefined,
      };
    }
  }

  const extraImages: ExtraGalleryImage[] =
    !extraRes.error && extraRes.data
      ? extraRes.data.map((row) => ({
          id: row.id,
          url: row.url,
          storagePath: row.storage_path,
          folder: row.folder,
          caption: row.caption ?? undefined,
          order: row.sort_order ?? 1000,
        }))
      : [];

  return { overrides, extraImages };
}

export async function upsertGalleryOverride(
  id: string,
  override: GalleryOverride
): Promise<void> {
  if (!supabase) {
    throw new Error("Supabase nie jest skonfigurowany.");
  }

  const { error } = await supabase.from("gallery_overrides").upsert(
    {
      id,
      hidden: Boolean(override.hidden),
      caption: override.caption?.trim() ? override.caption.trim() : null,
      sort_order: typeof override.order === "number" ? override.order : null,
      folder: override.folder || null,
    },
    { onConflict: "id" }
  );

  if (error) {
    throw error;
  }
}

export async function deleteGalleryOverride(id: string): Promise<void> {
  if (!supabase) {
    throw new Error("Supabase nie jest skonfigurowany.");
  }

  const { error } = await supabase.from("gallery_overrides").delete().eq("id", id);
  if (error) {
    throw error;
  }
}

export async function uploadGalleryImage(params: {
  file: File;
  folder: string;
  caption?: string;
  order?: number;
}): Promise<ExtraGalleryImage> {
  if (!supabase) {
    throw new Error("Supabase nie jest skonfigurowany.");
  }

  const { file, folder, caption, order = 1000 } = params;
  const safeExt = getSafeImageExtension(file);
  const uniqueName = `${Date.now()}-${crypto.randomUUID()}.${safeExt}`;
  const storagePath = `${folder}/${uniqueName}`;

  const { error: uploadError } = await supabase.storage
    .from("gallery")
    .upload(storagePath, file, {
      contentType: file.type || `image/${safeExt}`,
      upsert: false,
    });

  if (uploadError) {
    throw uploadError;
  }

  const { data: publicUrlData } = supabase.storage
    .from("gallery")
    .getPublicUrl(storagePath);

  const id = `upload/${storagePath}`;
  const url = publicUrlData.publicUrl;

  const { error: insertError } = await supabase.from("gallery_extra_images").insert({
    id,
    url,
    storage_path: storagePath,
    folder,
    caption: caption?.trim() || null,
    sort_order: order,
  });

  if (insertError) {
    // Best-effort cleanup so we don't leave an orphaned file if DB insert fails
    await supabase.storage.from("gallery").remove([storagePath]);
    throw insertError;
  }

  return {
    id,
    url,
    storagePath,
    folder,
    caption: caption?.trim() || undefined,
    order,
  };
}

export async function deleteGalleryExtraImage(image: GalleryImage): Promise<void> {
  if (!supabase) {
    throw new Error("Supabase nie jest skonfigurowany.");
  }

  if (image.storagePath) {
    const { error: storageError } = await supabase.storage
      .from("gallery")
      .remove([image.storagePath]);
    if (storageError) {
      throw storageError;
    }
  }

  const { error: rowError } = await supabase
    .from("gallery_extra_images")
    .delete()
    .eq("id", image.id);
  if (rowError) {
    throw rowError;
  }

  await supabase.from("gallery_overrides").delete().eq("id", image.id);
}

export async function checkIsAdmin(userId: string): Promise<boolean> {
  if (!supabase) return false;

  const { data, error } = await supabase
    .from("admins")
    .select("user_id")
    .eq("user_id", userId)
    .maybeSingle();

  if (error) {
    return false;
  }

  return Boolean(data?.user_id);
}

function getSafeImageExtension(file: File): string {
  const fromMime: Record<string, string> = {
    "image/jpeg": "jpg",
    "image/png": "png",
    "image/webp": "webp",
  };
  if (fromMime[file.type]) {
    return fromMime[file.type];
  }
  const match = file.name.toLowerCase().match(/\.(jpe?g|png|webp)$/);
  if (!match) {
    throw new Error("Dozwolone formaty zdjęć: JPG, PNG, WebP.");
  }
  return match[1] === "jpeg" ? "jpg" : match[1];
}

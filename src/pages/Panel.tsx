import { useEffect, useMemo, useState, type ChangeEvent, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import type { Session } from "@supabase/supabase-js";
import { toast } from "sonner";
import {
  ArrowLeft,
  Copy,
  Eye,
  EyeOff,
  ImagePlus,
  Loader2,
  LogOut,
  Plus,
  RotateCcw,
  Save,
  Trash2,
  Upload,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { defaultSiteContent, type SiteContent } from "@/data/defaultContent";
import {
  buildGallery,
  folderDisplayNames,
  folderOrder,
  type GalleryImage,
} from "@/lib/gallery";
import {
  checkIsAdmin,
  deleteGalleryExtraImage,
  fetchGalleryState,
  fetchSiteContent,
  GALLERY_STATE_QUERY_KEY,
  saveSiteContent,
  SITE_CONTENT_QUERY_KEY,
  uploadGalleryImage,
  upsertGalleryOverride,
} from "@/lib/siteData";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";

const Panel = () => {
  const queryClient = useQueryClient();
  const [session, setSession] = useState<Session | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loginPending, setLoginPending] = useState(false);

  const [draft, setDraft] = useState<SiteContent>(defaultSiteContent);
  const [savingContent, setSavingContent] = useState(false);

  const [folderFilter, setFolderFilter] = useState<string>("all");
  const [uploadFolder, setUploadFolder] = useState<string>("ogrod");
  const [uploadCaption, setUploadCaption] = useState("");
  const [uploading, setUploading] = useState(false);
  const [busyImageId, setBusyImageId] = useState<string | null>(null);
  const [imageEdits, setImageEdits] = useState<
    Record<string, { caption: string; folder: string; order: string }>
  >({});

  useEffect(() => {
    document.title = "Panel edycji | Dom w Piekiełku";
  }, []);

  useEffect(() => {
    if (!supabase) {
      setAuthLoading(false);
      return;
    }

    let mounted = true;

    supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return;
      setSession(data.session ?? null);
      setAuthLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    let active = true;

    if (!session?.user) {
      setIsAdmin(null);
      return;
    }

    setIsAdmin(null);
    checkIsAdmin(session.user.id).then((allowed) => {
      if (active) setIsAdmin(allowed);
    });

    return () => {
      active = false;
    };
  }, [session?.user]);

  const { data: remoteContent, isLoading: contentLoading } = useQuery({
    queryKey: SITE_CONTENT_QUERY_KEY,
    queryFn: fetchSiteContent,
    enabled: Boolean(session && isAdmin),
  });

  const { data: galleryState, isLoading: galleryLoading } = useQuery({
    queryKey: GALLERY_STATE_QUERY_KEY,
    queryFn: fetchGalleryState,
    enabled: Boolean(session && isAdmin),
  });

  useEffect(() => {
    if (remoteContent) {
      setDraft(remoteContent);
    }
  }, [remoteContent]);

  const allImages = useMemo(
    () =>
      buildGallery(
        galleryState?.overrides ?? {},
        galleryState?.extraImages ?? []
      ),
    [galleryState]
  );

  const visibleImages = useMemo(
    () =>
      folderFilter === "all"
        ? allImages
        : allImages.filter((img) => img.folder === folderFilter),
    [allImages, folderFilter]
  );

  useEffect(() => {
    const next: Record<string, { caption: string; folder: string; order: string }> = {};
    for (const img of allImages) {
      next[img.id] = {
        caption: img.caption === "Dom Piekiełko" ? "" : img.caption,
        folder: img.folder,
        order: String(img.order),
      };
    }
    setImageEdits(next);
  }, [allImages]);

  const handleLogin = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!supabase) return;

    setLoginPending(true);
    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    setLoginPending(false);

    if (error) {
      toast.error("Nie udało się zalogować: " + error.message);
      return;
    }

    toast.success("Zalogowano.");
    setPassword("");
  };

  const handleLogout = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    toast.success("Wylogowano.");
  };

  const handleSaveContent = async () => {
    if (!session?.user) return;
    setSavingContent(true);
    try {
      await saveSiteContent(draft, session.user.id);
      await queryClient.invalidateQueries({ queryKey: SITE_CONTENT_QUERY_KEY });
      toast.success("Zapisano zmiany na stronie głównej.");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Nieznany błąd";
      toast.error("Błąd zapisu: " + message);
    } finally {
      setSavingContent(false);
    }
  };

  const handleUploadFiles = async (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []);
    event.target.value = "";
    if (!files.length) return;

    setUploading(true);
    let uploadedCount = 0;

    try {
      const maxOrder = allImages.reduce((max, img) => Math.max(max, img.order), 999);
      for (let index = 0; index < files.length; index++) {
        const file = files[index];
        await uploadGalleryImage({
          file,
          folder: uploadFolder,
          caption: uploadCaption,
          order: maxOrder + 1 + index,
        });
        uploadedCount++;
      }
      await queryClient.invalidateQueries({ queryKey: GALLERY_STATE_QUERY_KEY });
      setUploadCaption("");
      toast.success(
        uploadedCount === 1
          ? "Dodano zdjęcie do galerii."
          : `Dodano ${uploadedCount} zdjęć do galerii.`
      );
    } catch (error) {
      const message = error instanceof Error ? error.message : "Nieznany błąd";
      toast.error("Błąd wgrywania zdjęcia: " + message);
    } finally {
      setUploading(false);
    }
  };

  const handleSaveImageMeta = async (image: GalleryImage) => {
    const edit = imageEdits[image.id];
    if (!edit) return;

    const parsedOrder = Number.parseInt(edit.order, 10);
    setBusyImageId(image.id);
    try {
      await upsertGalleryOverride(image.id, {
        hidden: image.hidden,
        caption: edit.caption.trim() || undefined,
        folder: edit.folder,
        order: Number.isFinite(parsedOrder) ? parsedOrder : image.order,
      });
      await queryClient.invalidateQueries({ queryKey: GALLERY_STATE_QUERY_KEY });
      toast.success("Zapisano ustawienia zdjęcia.");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Nieznany błąd";
      toast.error("Nie udało się zapisać: " + message);
    } finally {
      setBusyImageId(null);
    }
  };

  const handleToggleHidden = async (image: GalleryImage) => {
    const edit = imageEdits[image.id];
    const parsedOrder = edit ? Number.parseInt(edit.order, 10) : image.order;
    setBusyImageId(image.id);
    try {
      await upsertGalleryOverride(image.id, {
        hidden: !image.hidden,
        caption: edit?.caption.trim() || undefined,
        folder: edit?.folder || image.folder,
        order: Number.isFinite(parsedOrder) ? parsedOrder : image.order,
      });
      await queryClient.invalidateQueries({ queryKey: GALLERY_STATE_QUERY_KEY });
      toast.success(!image.hidden ? "Ukryto zdjęcie." : "Przywrócono zdjęcie.");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Nieznany błąd";
      toast.error("Błąd zmiany widoczności: " + message);
    } finally {
      setBusyImageId(null);
    }
  };

  const handleDeleteUploadedImage = async (image: GalleryImage) => {
    if (!window.confirm("Czy na pewno usunąć to wgrane zdjęcie?")) return;

    setBusyImageId(image.id);
    try {
      await deleteGalleryExtraImage(image);
      await queryClient.invalidateQueries({ queryKey: GALLERY_STATE_QUERY_KEY });
      toast.success("Usunięto zdjęcie.");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Nieznany błąd";
      toast.error("Błąd usuwania: " + message);
    } finally {
      setBusyImageId(null);
    }
  };

  const copyAdminSql = async () => {
    if (!session?.user) return;
    const sql = `insert into public.admins (user_id, note) values ('${session.user.id}', '${session.user.email ?? "admin"}');`;
    await navigator.clipboard.writeText(sql);
    toast.success("Skopiowano zapytanie SQL.");
  };

  if (!isSupabaseConfigured || !supabase) {
    return (
      <div className="min-h-screen bg-muted/30 flex items-center justify-center p-4">
        <Card className="max-w-lg w-full">
          <CardHeader>
            <CardTitle>Brak konfiguracji Supabase</CardTitle>
            <CardDescription>
              Ustaw zmienne środowiskowe <code>VITE_SUPABASE_URL</code> oraz{" "}
              <code>VITE_SUPABASE_PUBLISHABLE_KEY</code> w pliku <code>.env.local</code>, a
              następnie zrestartuj serwer deweloperski.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild variant="outline">
              <Link to="/">
                <ArrowLeft className="w-4 h-4" />
                Wróć na stronę główną
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (authLoading) {
    return (
      <div className="min-h-screen bg-muted/30 flex items-center justify-center p-4">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!session) {
    return (
      <div className="min-h-screen bg-muted/30 flex items-center justify-center p-4">
        <Card className="max-w-md w-full">
          <CardHeader>
            <CardTitle>Panel edycji ogłoszenia</CardTitle>
            <CardDescription>
              Zaloguj się, aby edytować treść strony oraz zarządzać galerią zdjęć.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="panel-email">E-mail</Label>
                <Input
                  id="panel-email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="twoj@email.pl"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="panel-password">Hasło</Label>
                <Input
                  id="panel-password"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
              <Button type="submit" className="w-full" disabled={loginPending}>
                {loginPending ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Logowanie...
                  </>
                ) : (
                  "Zaloguj się"
                )}
              </Button>
            </form>
            <div className="mt-4 pt-4 border-t text-center">
              <Button asChild variant="ghost" size="sm">
                <Link to="/">
                  <ArrowLeft className="w-4 h-4" />
                  Wróć do ogłoszenia
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (isAdmin === null) {
    return (
      <div className="min-h-screen bg-muted/30 flex items-center justify-center p-4">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!isAdmin) {
    const grantSql = `insert into public.admins (user_id, note) values ('${session.user.id}', '${session.user.email ?? "admin"}');`;
    return (
      <div className="min-h-screen bg-muted/30 flex items-center justify-center p-4">
        <Card className="max-w-xl w-full">
          <CardHeader>
            <CardTitle>Brak uprawnień administratora</CardTitle>
            <CardDescription>
              Konto <strong>{session.user.email}</strong> jest zalogowane, ale nie znajduje się
              jeszcze na liście <code>public.admins</code>.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="rounded-md bg-muted p-3 font-mono text-xs break-all">
              {grantSql}
            </div>
            <div className="flex flex-wrap gap-2">
              <Button onClick={copyAdminSql} variant="secondary">
                <Copy className="w-4 h-4" />
                Kopiuj SQL
              </Button>
              <Button onClick={handleLogout} variant="outline">
                <LogOut className="w-4 h-4" />
                Wyloguj
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted/30 pb-16">
      <header className="sticky top-0 z-20 border-b bg-background/95 backdrop-blur">
        <div className="container mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-lg font-semibold">Panel edycji — Dom w Piekiełku</h1>
            <p className="text-xs text-muted-foreground">{session.user.email}</p>
          </div>
          <div className="flex items-center gap-2">
            <Button asChild variant="outline" size="sm">
              <Link to="/">
                <ArrowLeft className="w-4 h-4" />
                Podgląd strony
              </Link>
            </Button>
            <Button variant="ghost" size="sm" onClick={handleLogout}>
              <LogOut className="w-4 h-4" />
              Wyloguj
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6 max-w-5xl">
        <Tabs defaultValue="content" className="space-y-6">
          <TabsList className="grid w-full max-w-md grid-cols-2">
            <TabsTrigger value="content">Treść ogłoszenia</TabsTrigger>
            <TabsTrigger value="gallery">Galeria ({allImages.length})</TabsTrigger>
          </TabsList>

          <TabsContent value="content" className="space-y-6">
            {contentLoading ? (
              <div className="flex items-center gap-2 text-muted-foreground py-8">
                <Loader2 className="w-5 h-5 animate-spin" />
                Ładowanie treści...
              </div>
            ) : (
              <>
                <Card>
                  <CardHeader>
                    <CardTitle>Sekcja główna (Hero)</CardTitle>
                  </CardHeader>
                  <CardContent className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="hero-badge">Etykieta</Label>
                      <Input
                        id="hero-badge"
                        value={draft.hero.badge}
                        onChange={(e) =>
                          setDraft((prev) => ({
                            ...prev,
                            hero: { ...prev.hero, badge: e.target.value },
                          }))
                        }
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="hero-price">Cena</Label>
                      <Input
                        id="hero-price"
                        value={draft.hero.price}
                        onChange={(e) =>
                          setDraft((prev) => ({
                            ...prev,
                            hero: { ...prev.hero, price: e.target.value },
                          }))
                        }
                      />
                    </div>
                    <div className="space-y-2 md:col-span-2">
                      <Label htmlFor="hero-title">Nagłówek</Label>
                      <Input
                        id="hero-title"
                        value={draft.hero.title}
                        onChange={(e) =>
                          setDraft((prev) => ({
                            ...prev,
                            hero: { ...prev.hero, title: e.target.value },
                          }))
                        }
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="hero-location">Lokalizacja</Label>
                      <Input
                        id="hero-location"
                        value={draft.hero.location}
                        onChange={(e) =>
                          setDraft((prev) => ({
                            ...prev,
                            hero: { ...prev.hero, location: e.target.value },
                          }))
                        }
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="hero-subtitle">Podtytuł</Label>
                      <Input
                        id="hero-subtitle"
                        value={draft.hero.subtitle}
                        onChange={(e) =>
                          setDraft((prev) => ({
                            ...prev,
                            hero: { ...prev.hero, subtitle: e.target.value },
                          }))
                        }
                      />
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Karty podsumowania</CardTitle>
                  </CardHeader>
                  <CardContent className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {draft.stats.map((stat, index) => (
                      <div key={index} className="space-y-2 rounded-md border p-3">
                        <Label>Wartość {index + 1}</Label>
                        <Input
                          value={stat.value}
                          onChange={(e) =>
                            setDraft((prev) => ({
                              ...prev,
                              stats: prev.stats.map((item, i) =>
                                i === index ? { ...item, value: e.target.value } : item
                              ),
                            }))
                          }
                        />
                        <Label>Etykieta</Label>
                        <Input
                          value={stat.label}
                          onChange={(e) =>
                            setDraft((prev) => ({
                              ...prev,
                              stats: prev.stats.map((item, i) =>
                                i === index ? { ...item, label: e.target.value } : item
                              ),
                            }))
                          }
                        />
                      </div>
                    ))}
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="flex flex-row items-center justify-between gap-2">
                    <CardTitle>Opis nieruchomości</CardTitle>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        setDraft((prev) => ({
                          ...prev,
                          description: {
                            ...prev.description,
                            paragraphs: [
                              ...prev.description.paragraphs,
                              { lead: "", body: "" },
                            ],
                          },
                        }))
                      }
                    >
                      <Plus className="w-4 h-4" />
                      Dodaj akapit
                    </Button>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <Label>Nagłówek sekcji</Label>
                      <Input
                        value={draft.description.heading}
                        onChange={(e) =>
                          setDraft((prev) => ({
                            ...prev,
                            description: { ...prev.description, heading: e.target.value },
                          }))
                        }
                      />
                    </div>
                    {draft.description.paragraphs.map((paragraph, index) => (
                      <div key={index} className="space-y-2 rounded-md border p-3">
                        <div className="flex items-center justify-between gap-2">
                          <Label>Akapit {index + 1} — pogrubiony początek (opcjonalnie)</Label>
                          {draft.description.paragraphs.length > 1 && (
                            <Button
                              type="button"
                              size="sm"
                              variant="ghost"
                              onClick={() =>
                                setDraft((prev) => ({
                                  ...prev,
                                  description: {
                                    ...prev.description,
                                    paragraphs: prev.description.paragraphs.filter(
                                      (_item, i) => i !== index
                                    ),
                                  },
                                }))
                              }
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          )}
                        </div>
                        <Input
                          value={paragraph.lead}
                          onChange={(e) =>
                            setDraft((prev) => ({
                              ...prev,
                              description: {
                                ...prev.description,
                                paragraphs: prev.description.paragraphs.map((item, i) =>
                                  i === index ? { ...item, lead: e.target.value } : item
                                ),
                              },
                            }))
                          }
                        />
                        <Label>Treść</Label>
                        <Textarea
                          rows={3}
                          value={paragraph.body}
                          onChange={(e) =>
                            setDraft((prev) => ({
                              ...prev,
                              description: {
                                ...prev.description,
                                paragraphs: prev.description.paragraphs.map((item, i) =>
                                  i === index ? { ...item, body: e.target.value } : item
                                ),
                              },
                            }))
                          }
                        />
                      </div>
                    ))}
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Układ pomieszczeń</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <Label>Nagłówek sekcji</Label>
                      <Input
                        value={draft.layout.heading}
                        onChange={(e) =>
                          setDraft((prev) => ({
                            ...prev,
                            layout: { ...prev.layout, heading: e.target.value },
                          }))
                        }
                      />
                    </div>
                    <div className="grid gap-4 md:grid-cols-2">
                      {draft.layout.items.map((item, index) => (
                        <div key={index} className="space-y-2 rounded-md border p-3">
                          <Label>Poziom {index + 1} — tytuł</Label>
                          <Input
                            value={item.title}
                            onChange={(e) =>
                              setDraft((prev) => ({
                                ...prev,
                                layout: {
                                  ...prev.layout,
                                  items: prev.layout.items.map((entry, i) =>
                                    i === index ? { ...entry, title: e.target.value } : entry
                                  ),
                                },
                              }))
                            }
                          />
                          <Label>Opis</Label>
                          <Textarea
                            rows={3}
                            value={item.description}
                            onChange={(e) =>
                              setDraft((prev) => ({
                                ...prev,
                                layout: {
                                  ...prev.layout,
                                  items: prev.layout.items.map((entry, i) =>
                                    i === index
                                      ? { ...entry, description: e.target.value }
                                      : entry
                                  ),
                                },
                              }))
                            }
                          />
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Największe atuty</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <Label>Nagłówek sekcji</Label>
                      <Input
                        value={draft.features.heading}
                        onChange={(e) =>
                          setDraft((prev) => ({
                            ...prev,
                            features: { ...prev.features, heading: e.target.value },
                          }))
                        }
                      />
                    </div>
                    <div className="grid gap-4 md:grid-cols-2">
                      {draft.features.items.map((item, index) => (
                        <div key={index} className="space-y-2 rounded-md border p-3">
                          <Label>Atut {index + 1}</Label>
                          <Input
                            value={item.title}
                            onChange={(e) =>
                              setDraft((prev) => ({
                                ...prev,
                                features: {
                                  ...prev.features,
                                  items: prev.features.items.map((entry, i) =>
                                    i === index ? { ...entry, title: e.target.value } : entry
                                  ),
                                },
                              }))
                            }
                          />
                          <Input
                            value={item.description}
                            onChange={(e) =>
                              setDraft((prev) => ({
                                ...prev,
                                features: {
                                  ...prev.features,
                                  items: prev.features.items.map((entry, i) =>
                                    i === index
                                      ? { ...entry, description: e.target.value }
                                      : entry
                                  ),
                                },
                              }))
                            }
                          />
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Dane techniczne</CardTitle>
                    <CardDescription>Każdy punkt w nowej linii.</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <Label>Nagłówek sekcji</Label>
                      <Input
                        value={draft.technical.heading}
                        onChange={(e) =>
                          setDraft((prev) => ({
                            ...prev,
                            technical: { ...prev.technical, heading: e.target.value },
                          }))
                        }
                      />
                    </div>
                    <div className="grid gap-4 md:grid-cols-2">
                      <div className="space-y-2">
                        <Label>Lewa kolumna — tytuł</Label>
                        <Input
                          value={draft.technical.leftTitle}
                          onChange={(e) =>
                            setDraft((prev) => ({
                              ...prev,
                              technical: { ...prev.technical, leftTitle: e.target.value },
                            }))
                          }
                        />
                        <Textarea
                          rows={6}
                          value={draft.technical.leftItems.join("\n")}
                          onChange={(e) =>
                            setDraft((prev) => ({
                              ...prev,
                              technical: {
                                ...prev.technical,
                                leftItems: e.target.value
                                  .split("\n")
                                  .map((line) => line.trim())
                                  .filter(Boolean),
                              },
                            }))
                          }
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Prawa kolumna — tytuł</Label>
                        <Input
                          value={draft.technical.rightTitle}
                          onChange={(e) =>
                            setDraft((prev) => ({
                              ...prev,
                              technical: { ...prev.technical, rightTitle: e.target.value },
                            }))
                          }
                        />
                        <Textarea
                          rows={6}
                          value={draft.technical.rightItems.join("\n")}
                          onChange={(e) =>
                            setDraft((prev) => ({
                              ...prev,
                              technical: {
                                ...prev.technical,
                                rightItems: e.target.value
                                  .split("\n")
                                  .map((line) => line.trim())
                                  .filter(Boolean),
                              },
                            }))
                          }
                        />
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Kontakt i stopka</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid gap-4 md:grid-cols-2">
                      <div className="space-y-2">
                        <Label>Nagłówek sekcji</Label>
                        <Input
                          value={draft.contact.heading}
                          onChange={(e) =>
                            setDraft((prev) => ({
                              ...prev,
                              contact: { ...prev.contact, heading: e.target.value },
                            }))
                          }
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>E-mail</Label>
                        <Input
                          type="email"
                          value={draft.contact.email}
                          onChange={(e) =>
                            setDraft((prev) => ({
                              ...prev,
                              contact: { ...prev.contact, email: e.target.value },
                            }))
                          }
                        />
                      </div>
                      <div className="space-y-2 md:col-span-2">
                        <Label>Podtytuł</Label>
                        <Input
                          value={draft.contact.subtitle}
                          onChange={(e) =>
                            setDraft((prev) => ({
                              ...prev,
                              contact: { ...prev.contact, subtitle: e.target.value },
                            }))
                          }
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <Label>Numery telefonów</Label>
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() =>
                            setDraft((prev) => ({
                              ...prev,
                              contact: {
                                ...prev.contact,
                                phones: [
                                  ...prev.contact.phones,
                                  { display: "", href: "tel:+48" },
                                ],
                              },
                            }))
                          }
                        >
                          <Plus className="w-4 h-4" />
                          Dodaj telefon
                        </Button>
                      </div>
                      {draft.contact.phones.map((phone, index) => (
                        <div key={index} className="grid gap-2 sm:grid-cols-[1fr_1fr_auto]">
                          <Input
                            placeholder="603 608 067"
                            value={phone.display}
                            onChange={(e) => {
                              const value = e.target.value;
                              const digits = value.replace(/\D/g, "");
                              const href = digits
                                ? `tel:${digits.startsWith("48") ? "+" : "+48"}${digits}`
                                : phone.href;
                              setDraft((prev) => ({
                                ...prev,
                                contact: {
                                  ...prev.contact,
                                  phones: prev.contact.phones.map((entry, i) =>
                                    i === index ? { display: value, href } : entry
                                  ),
                                },
                              }));
                            }}
                          />
                          <Input
                            placeholder="tel:+48603608067"
                            value={phone.href}
                            onChange={(e) =>
                              setDraft((prev) => ({
                                ...prev,
                                contact: {
                                  ...prev.contact,
                                  phones: prev.contact.phones.map((entry, i) =>
                                    i === index ? { ...entry, href: e.target.value } : entry
                                  ),
                                },
                              }))
                            }
                          />
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            onClick={() =>
                              setDraft((prev) => ({
                                ...prev,
                                contact: {
                                  ...prev.contact,
                                  phones: prev.contact.phones.filter((_, i) => i !== index),
                                },
                              }))
                            }
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      ))}
                    </div>

                    <div className="space-y-2">
                      <Label>Nagłówek sekcji galerii</Label>
                      <Input
                        value={draft.galleryHeading}
                        onChange={(e) =>
                          setDraft((prev) => ({ ...prev, galleryHeading: e.target.value }))
                        }
                      />
                    </div>

                    <div className="space-y-2">
                      <Label>Tekst stopki</Label>
                      <Input
                        value={draft.footerText}
                        onChange={(e) =>
                          setDraft((prev) => ({ ...prev, footerText: e.target.value }))
                        }
                      />
                    </div>
                  </CardContent>
                </Card>

                <div className="sticky bottom-4 flex flex-wrap items-center justify-end gap-3 rounded-lg border bg-background/95 p-3 shadow-lg backdrop-blur">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setDraft(remoteContent ?? defaultSiteContent)}
                  >
                    <RotateCcw className="w-4 h-4" />
                    Cofnij niezapisane
                  </Button>
                  <Button
                    type="button"
                    onClick={handleSaveContent}
                    disabled={savingContent}
                  >
                    {savingContent ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Zapisywanie...
                      </>
                    ) : (
                      <>
                        <Save className="w-4 h-4" />
                        Zapisz zmiany
                      </>
                    )}
                  </Button>
                </div>
              </>
            )}
          </TabsContent>

          <TabsContent value="gallery" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <ImagePlus className="w-5 h-5" />
                  Dodaj nowe zdjęcie (Supabase Storage)
                </CardTitle>
                <CardDescription>
                  Dozwolone formaty: JPG, PNG, WebP (maks. 10 MB). Zdjęcie trafi od razu na
                  stronę główną.
                </CardDescription>
              </CardHeader>
              <CardContent className="grid gap-4 md:grid-cols-3">
                <div className="space-y-2">
                  <Label>Sekcja</Label>
                  <Select value={uploadFolder} onValueChange={setUploadFolder}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {folderOrder.map((folder) => (
                        <SelectItem key={folder} value={folder}>
                          {folderDisplayNames[folder] || folder}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="upload-caption">Podpis (opcjonalnie)</Label>
                  <Input
                    id="upload-caption"
                    placeholder="np. Widok z tarasu"
                    value={uploadCaption}
                    onChange={(e) => setUploadCaption(e.target.value)}
                  />
                </div>
                <div className="flex items-end">
                  <Label
                    htmlFor="upload-files"
                    className={`inline-flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 ${
                      uploading ? "pointer-events-none opacity-60" : ""
                    }`}
                  >
                    {uploading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Wgrywanie...
                      </>
                    ) : (
                      <>
                        <Upload className="w-4 h-4" />
                        Wybierz zdjęcia
                      </>
                    )}
                  </Label>
                  <input
                    id="upload-files"
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    multiple
                    className="sr-only"
                    onChange={handleUploadFiles}
                    disabled={uploading}
                  />
                </div>
              </CardContent>
            </Card>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="w-64">
                <Select value={folderFilter} onValueChange={setFolderFilter}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Wszystkie sekcje ({allImages.length})</SelectItem>
                    {folderOrder.map((folder) => {
                      const count = allImages.filter((img) => img.folder === folder).length;
                      return (
                        <SelectItem key={folder} value={folder}>
                          {folderDisplayNames[folder] || folder} ({count})
                        </SelectItem>
                      );
                    })}
                  </SelectContent>
                </Select>
              </div>
              <p className="text-sm text-muted-foreground">
                Pokazano: {visibleImages.length} zdjęć
              </p>
            </div>

            {galleryLoading ? (
              <div className="flex items-center gap-2 text-muted-foreground py-8">
                <Loader2 className="w-5 h-5 animate-spin" />
                Ładowanie galerii...
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {visibleImages.map((image) => {
                  const edit = imageEdits[image.id] ?? {
                    caption: image.caption === "Dom Piekiełko" ? "" : image.caption,
                    folder: image.folder,
                    order: String(image.order),
                  };
                  const busy = busyImageId === image.id;

                  return (
                    <Card
                      key={image.id}
                      className={image.hidden ? "opacity-70 border-dashed" : undefined}
                    >
                      <CardContent className="p-4 space-y-3">
                        <div className="flex gap-3">
                          <img
                            src={image.src}
                            alt={image.caption}
                            loading="lazy"
                            className="w-28 h-20 rounded-md object-cover flex-shrink-0 bg-muted"
                          />
                          <div className="min-w-0 flex-1 space-y-1">
                            <div className="flex flex-wrap items-center gap-1.5">
                              {image.external && (
                                <Badge variant="secondary">Nowe (Storage)</Badge>
                              )}
                              {image.hidden && <Badge variant="outline">Ukryte</Badge>}
                            </div>
                            <p className="text-xs text-muted-foreground break-all">
                              {image.id}
                            </p>
                            <div className="flex items-center gap-2 pt-1">
                              <Switch
                                checked={!image.hidden}
                                disabled={busy}
                                onCheckedChange={() => handleToggleHidden(image)}
                              />
                              <span className="text-xs text-muted-foreground flex items-center gap-1">
                                {image.hidden ? (
                                  <>
                                    <EyeOff className="w-3.5 h-3.5" /> Ukryte
                                  </>
                                ) : (
                                  <>
                                    <Eye className="w-3.5 h-3.5" /> Widoczne
                                  </>
                                )}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="grid gap-2 sm:grid-cols-[1fr_90px]">
                          <Select
                            value={edit.folder}
                            onValueChange={(value) =>
                              setImageEdits((prev) => ({
                                ...prev,
                                [image.id]: { ...edit, folder: value },
                              }))
                            }
                          >
                            <SelectTrigger className="h-9">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {folderOrder.map((folder) => (
                                <SelectItem key={folder} value={folder}>
                                  {folderDisplayNames[folder] || folder}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <Input
                            className="h-9"
                            type="number"
                            value={edit.order}
                            title="Kolejność (mniejsza liczba = wcześniej)"
                            onChange={(e) =>
                              setImageEdits((prev) => ({
                                ...prev,
                                [image.id]: { ...edit, order: e.target.value },
                              }))
                            }
                          />
                        </div>

                        <Input
                          className="h-9"
                          placeholder="Podpis zdjęcia (opcjonalnie)"
                          value={edit.caption}
                          onChange={(e) =>
                            setImageEdits((prev) => ({
                              ...prev,
                              [image.id]: { ...edit, caption: e.target.value },
                            }))
                          }
                        />

                        <div className="flex items-center justify-between gap-2">
                          <Button
                            type="button"
                            size="sm"
                            disabled={busy}
                            onClick={() => handleSaveImageMeta(image)}
                          >
                            {busy ? (
                              <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                              <Save className="w-4 h-4" />
                            )}
                            Zapisz
                          </Button>
                          {image.external && (
                            <Button
                              type="button"
                              size="sm"
                              variant="destructive"
                              disabled={busy}
                              onClick={() => handleDeleteUploadedImage(image)}
                            >
                              <Trash2 className="w-4 h-4" />
                              Usuń
                            </Button>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
};

export default Panel;

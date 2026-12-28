import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Home,
  Bath,
  Bed,
  Square,
  MapPin,
  Phone,
  Mail,
  Mountain,
  Flame,
  DoorOpen,
  Layers,
  TreePine,
  ChevronLeft,
  ChevronRight,
  X,
} from "lucide-react";

import heroImage from "@/assets/hero-house.jpg";
import { defaultSiteContent } from "@/data/defaultContent";
import { buildGallery, folderDisplayNames, groupByFolder } from "@/lib/gallery";
import {
  fetchGalleryState,
  fetchSiteContent,
  GALLERY_STATE_QUERY_KEY,
  SITE_CONTENT_QUERY_KEY,
} from "@/lib/siteData";

const statIcons = [Bed, Bath, Square, Home];
const layoutIcons = [DoorOpen, Home, Layers, Mountain];
const featureIcons = [Mountain, Layers, Flame, TreePine];

const getImageAlt = (caption: string, folderName: string, index: number) => {
  if (caption && caption !== "Dom Piekiełko") return caption;
  return `${folderDisplayNames[folderName] || folderName} – zdjęcie ${index + 1}`;
};

const Index = () => {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  const { data: content = defaultSiteContent } = useQuery({
    queryKey: SITE_CONTENT_QUERY_KEY,
    queryFn: fetchSiteContent,
    initialData: defaultSiteContent,
    staleTime: 30_000,
  });

  const { data: galleryState } = useQuery({
    queryKey: GALLERY_STATE_QUERY_KEY,
    queryFn: fetchGalleryState,
    staleTime: 30_000,
  });

  const groupedGallery = useMemo(() => {
    const visible = buildGallery(
      galleryState?.overrides ?? {},
      galleryState?.extraImages ?? []
    ).filter((img) => !img.hidden);
    return groupByFolder(visible);
  }, [galleryState]);

  const orderedImages = useMemo(
    () =>
      groupedGallery.flatMap(([folderName, images]) =>
        images.map((image, index) => ({
          ...image,
          alt: getImageAlt(image.caption, folderName, index),
        }))
      ),
    [groupedGallery]
  );

  const selectedImage = selectedIndex !== null ? orderedImages[selectedIndex] : null;

  const showPrevImage = () => {
    setSelectedIndex((prev) =>
      prev === null ? null : (prev - 1 + orderedImages.length) % orderedImages.length
    );
  };

  const showNextImage = () => {
    setSelectedIndex((prev) =>
      prev === null ? null : (prev + 1) % orderedImages.length
    );
  };

  useEffect(() => {
    if (selectedIndex === null) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSelectedIndex(null);
      } else if (event.key === "ArrowLeft") {
        setSelectedIndex((prev) =>
          prev === null ? null : (prev - 1 + orderedImages.length) % orderedImages.length
        );
      } else if (event.key === "ArrowRight") {
        setSelectedIndex((prev) =>
          prev === null ? null : (prev + 1) % orderedImages.length
        );
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [selectedIndex, orderedImages.length]);

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="relative h-[70vh] min-h-[500px] overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${heroImage})` }}
        >
          <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/30 to-black/60" />
        </div>

        <div className="relative h-full flex items-end">
          <div className="container mx-auto px-4 pb-12 md:pb-16">
            <div className="max-w-3xl text-white">
              {content.hero.badge && (
                <div className="inline-block px-4 py-2 bg-accent rounded-full mb-4">
                  <span className="text-primary font-semibold">{content.hero.badge}</span>
                </div>
              )}
              <h1 className="text-4xl md:text-6xl font-bold mb-4">
                {content.hero.title}
              </h1>
              <p className="text-xl md:text-2xl text-white/90 mb-2 flex items-center gap-2">
                <MapPin className="w-5 h-5" />
                {content.hero.location}
              </p>
              <div className="text-2xl md:text-3xl font-bold text-accent mb-2">
                {content.hero.price}
              </div>
              <p className="text-lg text-white/90">{content.hero.subtitle}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Property Details */}
      <section className="py-12 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto">
            {content.stats.map((stat, index) => {
              const Icon = statIcons[index % statIcons.length];
              return (
                <Card key={index} className="text-center">
                  <CardContent className="pt-6">
                    <Icon className="w-8 h-8 mx-auto mb-2 text-primary" />
                    <div className="text-2xl font-bold text-foreground">{stat.value}</div>
                    <div className="text-sm text-muted-foreground">{stat.label}</div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* Description */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-6">
              {content.description.heading}
            </h2>
            <div className="prose prose-lg max-w-none text-muted-foreground prose-strong:text-foreground">
              {content.description.paragraphs.map((paragraph, index) => (
                <p
                  key={index}
                  className={
                    index < content.description.paragraphs.length - 1 ? "mb-4" : undefined
                  }
                >
                  {paragraph.lead ? <strong>{paragraph.lead} </strong> : null}
                  {paragraph.body}
                </p>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Layout Details */}
      <section className="py-16 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-8">
              {content.layout.heading}
            </h2>
            <div className="space-y-6">
              {content.layout.items.map((item, index) => {
                const Icon = layoutIcons[index % layoutIcons.length];
                return (
                  <Card key={index}>
                    <CardContent className="pt-6">
                      <div className="flex items-start gap-4">
                        <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                          <Icon className="w-6 h-6 text-primary" />
                        </div>
                        <div>
                          <h3 className="text-xl font-semibold text-foreground mb-2">
                            {item.title}
                          </h3>
                          <p className="text-muted-foreground">{item.description}</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Image Gallery */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-12 text-center">
            {content.galleryHeading}
          </h2>
          <div className="space-y-12 max-w-6xl mx-auto">
            {groupedGallery.map(([folderName, images]) => {
              const sectionOffset = orderedImages.findIndex(
                (item) => item.id === images[0]?.id
              );

              return (
                <div key={folderName} className="space-y-4">
                  <h3 className="text-2xl md:text-3xl font-semibold text-foreground mb-6">
                    {folderDisplayNames[folderName] || folderName}
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {images.map((image, index) => {
                      const alt = getImageAlt(image.caption, folderName, index);
                      const globalIndex = sectionOffset + index;

                      return (
                        <button
                          key={image.id}
                          type="button"
                          className="relative aspect-[4/3] w-full overflow-hidden rounded-lg cursor-pointer group text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                          onClick={() => setSelectedIndex(globalIndex)}
                          aria-label={`Powiększ: ${alt}`}
                        >
                          <img
                            src={image.src}
                            alt={alt}
                            loading="lazy"
                            decoding="async"
                            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
                          />
                          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors duration-300" />
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-16 bg-muted/30">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-12 text-center">
            {content.features.heading}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto">
            {content.features.items.map((feature, index) => {
              const Icon = featureIcons[index % featureIcons.length];
              return (
                <Card
                  key={index}
                  className="text-center hover:shadow-lg transition-shadow duration-300"
                >
                  <CardContent className="pt-6">
                    <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-accent/10 flex items-center justify-center">
                      <Icon className="w-8 h-8 text-accent" />
                    </div>
                    <h3 className="text-lg font-semibold text-foreground mb-2">
                      {feature.title}
                    </h3>
                    <p className="text-sm text-muted-foreground">{feature.description}</p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* Technical Details */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-8">
              {content.technical.heading}
            </h2>
            <Card>
              <CardContent className="pt-6">
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <h3 className="font-semibold text-foreground mb-3">
                      {content.technical.leftTitle}
                    </h3>
                    <ul className="space-y-2 text-muted-foreground">
                      {content.technical.leftItems.map((item, index) => (
                        <li key={index}>• {item}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground mb-3">
                      {content.technical.rightTitle}
                    </h3>
                    <ul className="space-y-2 text-muted-foreground">
                      {content.technical.rightItems.map((item, index) => (
                        <li key={index}>• {item}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section className="py-16 bg-gradient-to-br from-primary to-primary/80">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center text-primary-foreground">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              {content.contact.heading}
            </h2>
            <p className="text-lg mb-8 text-primary-foreground/90">
              {content.contact.subtitle}
            </p>
            <div className="flex flex-col sm:flex-row sm:flex-wrap gap-4 justify-center items-center">
              {content.contact.phones.map((phone, index) => (
                <Button
                  key={index}
                  asChild
                  size="lg"
                  variant="cta"
                  className="w-full sm:w-auto"
                >
                  <a href={phone.href}>
                    <Phone className="w-5 h-5" />
                    Zadzwoń: {phone.display}
                  </a>
                </Button>
              ))}
              {content.contact.email && (
                <Button
                  asChild
                  size="lg"
                  variant="secondary"
                  className="w-full sm:w-auto"
                >
                  <a href={`mailto:${content.contact.email}`}>
                    <Mail className="w-5 h-5" />
                    Wyślij e-mail: {content.contact.email}
                  </a>
                </Button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 bg-muted/30">
        <div className="container mx-auto px-4 text-center text-muted-foreground">
          <p>
            © {new Date().getFullYear()} {content.footerText}
          </p>
        </div>
      </footer>

      {/* Image Modal */}
      {selectedImage && selectedIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Podgląd zdjęcia"
          className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4"
          onClick={() => setSelectedIndex(null)}
        >
          <button
            type="button"
            aria-label="Zamknij podgląd"
            className="absolute top-4 right-4 z-10 rounded-full p-2 text-white hover:bg-white/10 hover:text-accent transition-colors"
            onClick={(e) => {
              e.stopPropagation();
              setSelectedIndex(null);
            }}
          >
            <X className="w-8 h-8" />
          </button>

          {orderedImages.length > 1 && (
            <>
              <button
                type="button"
                aria-label="Poprzednie zdjęcie"
                className="absolute left-4 top-1/2 -translate-y-1/2 z-10 rounded-full p-2 text-white hover:bg-white/10 hover:text-accent transition-colors"
                onClick={(e) => {
                  e.stopPropagation();
                  showPrevImage();
                }}
              >
                <ChevronLeft className="w-10 h-10" />
              </button>
              <button
                type="button"
                aria-label="Następne zdjęcie"
                className="absolute right-4 top-1/2 -translate-y-1/2 z-10 rounded-full p-2 text-white hover:bg-white/10 hover:text-accent transition-colors"
                onClick={(e) => {
                  e.stopPropagation();
                  showNextImage();
                }}
              >
                <ChevronRight className="w-10 h-10" />
              </button>
            </>
          )}

          <img
            src={selectedImage.src}
            alt={selectedImage.alt}
            className="max-w-full max-h-full object-contain"
            onClick={(e) => e.stopPropagation()}
          />

          <div
            className="absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full bg-black/60 px-4 py-1.5 text-sm text-white"
            onClick={(e) => e.stopPropagation()}
          >
            {selectedIndex + 1} / {orderedImages.length}
          </div>
        </div>
      )}
    </div>
  );
};

export default Index;

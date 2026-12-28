import { useEffect, useMemo, useState } from "react";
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
  X
} from "lucide-react";

import heroImage from "@/assets/hero-house.jpg";
import { buildGallery, folderDisplayNames, groupByFolder } from "@/lib/gallery";

const getImageAlt = (caption: string, folderName: string, index: number) => {
  if (caption && caption !== "Dom Piekiełko") return caption;
  return `${folderDisplayNames[folderName] || folderName} – zdjęcie ${index + 1}`;
};

const Index = () => {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  const groupedGallery = useMemo(() => {
    const visible = buildGallery().filter((img) => !img.hidden);
    return groupByFolder(visible);
  }, []);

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

  const features = [
    { icon: Mountain, title: "Baza wypadowa w góry", description: "Mogielica 20 min, Turbacz 30 min" },
    { icon: Layers, title: "Trzy kondygnacje", description: "Idealne dla dużej rodziny lub dwóch pokoleń" },
    { icon: Flame, title: "Nowy piec gazowy", description: "Ekonomiczne ogrzewanie gazowe" },
    { icon: TreePine, title: "Działka 15 arów", description: "Ogrodzona z drzewami owocowymi" },
  ];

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
              <div className="inline-block px-4 py-2 bg-accent rounded-full mb-4">
                <span className="text-primary font-semibold">Na Sprzedaż</span>
              </div>
              <h1 className="text-4xl md:text-6xl font-bold mb-4">
                Dom z potencjałem w sercu Beskidu Wyspowego
              </h1>
              <p className="text-xl md:text-2xl text-white/90 mb-2 flex items-center gap-2">
                <MapPin className="w-5 h-5" />
                Piekiełko, k. Limanowej
              </p>
              <div className="text-2xl md:text-3xl font-bold text-accent mb-2">
                650 000 zł
              </div>
              <p className="text-lg text-white/90">
                Idealne dla dużej rodziny, dwóch pokoleń lub na agroturystykę
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Property Details */}
      <section className="py-12 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto">
            <Card className="text-center">
              <CardContent className="pt-6">
                <Bed className="w-8 h-8 mx-auto mb-2 text-primary" />
                <div className="text-2xl font-bold text-foreground">6+</div>
                <div className="text-sm text-muted-foreground">Pokoi</div>
              </CardContent>
            </Card>
            
            <Card className="text-center">
              <CardContent className="pt-6">
                <Bath className="w-8 h-8 mx-auto mb-2 text-primary" />
                <div className="text-2xl font-bold text-foreground">3</div>
                <div className="text-sm text-muted-foreground">Łazienki</div>
              </CardContent>
            </Card>
            
            <Card className="text-center">
              <CardContent className="pt-6">
                <Square className="w-8 h-8 mx-auto mb-2 text-primary" />
                <div className="text-2xl font-bold text-foreground">15</div>
                <div className="text-sm text-muted-foreground">Arów działki</div>
              </CardContent>
            </Card>
            
            <Card className="text-center">
              <CardContent className="pt-6">
                <Home className="w-8 h-8 mx-auto mb-2 text-primary" />
                <div className="text-2xl font-bold text-foreground">Lata 90</div>
                <div className="text-sm text-muted-foreground">Rok budowy</div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Description */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-6">
              O nieruchomości
            </h2>
            <div className="prose prose-lg max-w-none text-muted-foreground prose-strong:text-foreground">
              <p className="mb-4">
                Marzysz o domu w otoczeniu gór, z dala od miejskiego zgiełku, a jednocześnie z doskonałym dojazdem 
                do Krakowa, Nowego Sącza i Limanowej? Ta nieruchomość to idealna propozycja dla dużej rodziny, 
                dwóch pokoleń lub osoby szukającej miejsca z potencjałem na agroturystykę. Poczuj spokój i ciesz 
                się pięknymi widokami każdego dnia!
              </p>
              <p className="mb-4">
                <strong>Wyjątkowa lokalizacja – baza wypadowa w góry:</strong> Idealne miejsce dla miłośników 
                aktywnego wypoczynku. W zasięgu krótkiej przejażdżki znajdują się najpiękniejsze pasma górskie 
                Małopolski – Mogielica (20 min), Turbacz (30 min), Jaworzyna (40 min). Jednocześnie świetna 
                komunikacja: Limanowa 5 min, Nowy Sącz 30 min, Kraków 60 min. Dodatkowym atutem jest budowana 
                trasa kolejowa, która połączy Limanową z Krakowem w około 45 minut.
              </p>
              <p className="mb-4">
                <strong>Wygodny, świeżo odnowiony dojazd:</strong> Niedawno wyremontowano drogę dojazdową 
                prowadzącą do naszej drogi wewnętrznej, a zaraz przy niej wykonano wybrukowany chodnik na całej 
                długości – to duży komfort na co dzień dla pieszych i rodzin z dziećmi.
              </p>
              <p>
                <strong>Przestronny dom po remontach:</strong> Solidny dom z lat 90-tych z nowym piecem gazowym, 
                nowymi oknami 3-szybowymi na parterze, nowym tarasem wybrukowanym i nowymi stalowymi drzwiami 
                wejściowymi. Przemyślany układ pomieszczeń na trzech kondygnacjach plus strych (~50 m²) z 
                możliwością adaptacji.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Layout Details */}
      <section className="py-16 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-8">
              Układ pomieszczeń
            </h2>
            <div className="space-y-6">
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                      <DoorOpen className="w-6 h-6 text-primary" />
                    </div>
                    <div>
                      <h3 className="text-xl font-semibold text-foreground mb-2">
                        Przyziemie (Poziom 0)
                      </h3>
                      <p className="text-muted-foreground">
                        Wyremontowana kuchnia i pokój, garaż oraz kotłownia z łazienką (do własnej aranżacji). 
                        Idealne na mieszkanie dla seniora, biuro lub wynajem.
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                      <Home className="w-6 h-6 text-primary" />
                    </div>
                    <div>
                      <h3 className="text-xl font-semibold text-foreground mb-2">
                        Piętro 1
                      </h3>
                      <p className="text-muted-foreground">
                        Dwa ustawne pokoje z balkonem, kuchnia i łazienka. Pomieszczenia odświeżone, 
                        gotowe do zamieszkania.
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                      <Layers className="w-6 h-6 text-primary" />
                    </div>
                    <div>
                      <h3 className="text-xl font-semibold text-foreground mb-2">
                        Piętro 2
                      </h3>
                      <p className="text-muted-foreground">
                        Trzy pokoje oraz nowa, w pełni wyremontowana łazienka.
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                      <Mountain className="w-6 h-6 text-primary" />
                    </div>
                    <div>
                      <h3 className="text-xl font-semibold text-foreground mb-2">
                        Poddasze (Strych)
                      </h3>
                      <p className="text-muted-foreground">
                        Ok. 50 m² dodatkowej przestrzeni do adaptacji z ocieplonym dachem i stropem.
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Image Gallery */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-12 text-center">
            Galeria zdjęć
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
            Największe atuty
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto">
            {features.map((feature, index) => (
              <Card key={index} className="text-center hover:shadow-lg transition-shadow duration-300">
                <CardContent className="pt-6">
                  <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-accent/10 flex items-center justify-center">
                    <feature.icon className="w-8 h-8 text-accent" />
                  </div>
                  <h3 className="text-lg font-semibold text-foreground mb-2">
                    {feature.title}
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    {feature.description}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Technical Details */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-8">
              Dane techniczne
            </h2>
            <Card>
              <CardContent className="pt-6">
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <h3 className="font-semibold text-foreground mb-3">Materiały i wykończenie:</h3>
                    <ul className="space-y-2 text-muted-foreground">
                      <li>• Pustak, ocieplony wełną mineralną</li>
                      <li>• Dach: blacha, ocieplony</li>
                      <li>• Nowy piec gazowy</li>
                      <li>• Nowe okna 3-szybowe (parter)</li>
                      <li>• Nowe drzwi stalowe (podwójne)</li>
                      <li>• Nowy wybrukowany taras</li>
                    </ul>
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground mb-3">Media i działka:</h3>
                    <ul className="space-y-2 text-muted-foreground">
                      <li>• Prąd (w tym siła)</li>
                      <li>• Gaz</li>
                      <li>• Wodociąg miejski</li>
                      <li>• Szambo</li>
                      <li>• Działka 15 arów</li>
                      <li>• Wyremontowany dojazd asfaltowy + 50 m utwardzony</li>
                      <li>• Wybrukowany chodnik wzdłuż całej drogi wewnętrznej</li>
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
              Zainteresowany tą nieruchomością?
            </h2>
            <p className="text-lg mb-8 text-primary-foreground/90">
              Skontaktuj się z nami, aby umówić się na oglądanie lub dowiedzieć się więcej.
            </p>
            <div className="flex flex-col sm:flex-row sm:flex-wrap gap-4 justify-center items-center">
              <Button 
                asChild
                size="lg" 
                variant="cta"
                className="w-full sm:w-auto"
              >
                <a href="tel:+48603608067">
                  <Phone className="w-5 h-5" />
                  Zadzwoń: 603 608 067
                </a>
              </Button>
              <Button 
                asChild
                size="lg" 
                variant="cta"
                className="w-full sm:w-auto"
              >
                <a href="tel:+48600442610">
                  <Phone className="w-5 h-5" />
                  Zadzwoń: 600 442 610
                </a>
              </Button>
              <Button 
                asChild
                size="lg" 
                variant="secondary"
                className="w-full sm:w-auto"
              >
                <a href="mailto:tmazurek@outlook.com">
                  <Mail className="w-5 h-5" />
                  Wyślij e-mail: tmazurek@outlook.com
                </a>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 bg-muted/30">
        <div className="container mx-auto px-4 text-center text-muted-foreground">
          <p>© {new Date().getFullYear()} Ogłoszenie nieruchomości. Wszelkie prawa zastrzeżone.</p>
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

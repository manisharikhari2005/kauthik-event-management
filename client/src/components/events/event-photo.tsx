"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { Image as ImageIcon } from "lucide-react";

type ImageVariant = "hero" | "card" | "preview";

type CategoryPhoto = {
  id: string;
  description: string;
};

const categoryPhotos: { keywords: string[]; photo: CategoryPhoto }[] = [
  {
    keywords: [
      "technology",
      "tech",
      "conference",
      "developer",
      "software",
      "startup",
      "summit",
    ],
    photo: {
      id: "photo-1475721027785-f74eccf877e2",
      description: "A speaker presenting at a modern conference",
    },
  },
  {
    keywords: ["music", "concert", "entertainment", "festival", "performance"],
    photo: {
      id: "photo-1493225457124-a3eb161ffa5f",
      description: "A performer on a concert stage",
    },
  },
  {
    keywords: ["workshop", "education", "training", "learning", "class"],
    photo: {
      id: "photo-1516321318423-f06f85e504b3",
      description: "People collaborating while learning together",
    },
  },
  {
    keywords: [
      "business",
      "networking",
      "leadership",
      "entrepreneur",
      "industry",
    ],
    photo: {
      id: "photo-1515169067868-5387ec356754",
      description: "Professionals networking at an event",
    },
  },
  {
    keywords: ["sport", "fitness", "race", "running", "athletic"],
    photo: {
      id: "photo-1552674605-db6ffd4facb5",
      description: "Runners competing in an outdoor race",
    },
  },
  {
    keywords: ["community", "celebration", "cultural", "meetup", "party"],
    photo: {
      id: "photo-1517486808906-6ca8b3f04846",
      description: "A community of friends gathered together",
    },
  },
];

const defaultPhoto = categoryPhotos[5].photo;

function photoUrl(id: string, width: number): string {
  return `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=78`;
}

function getCategoryPhoto(category: string | null | undefined): CategoryPhoto {
  const normalized = category?.toLowerCase() ?? "";
  return (
    categoryPhotos.find(({ keywords }) =>
      keywords.some((keyword) => normalized.includes(keyword)),
    )?.photo ?? defaultPhoto
  );
}

function getImageWidth(variant: ImageVariant): number {
  if (variant === "card") return 640;
  if (variant === "preview") return 800;
  return 1600;
}

export function EventPhoto({
  src,
  category,
  alt,
  className,
  cover = false,
  variant = "card",
  priority = false,
}: {
  src?: string | null;
  category?: string | null;
  alt: string;
  className?: string;
  cover?: boolean;
  variant?: ImageVariant;
  priority?: boolean;
}) {
  const categoryPhoto = getCategoryPhoto(category);
  const fallbackSrc = photoUrl(categoryPhoto.id, getImageWidth(variant));
  const [imageSrc, setImageSrc] = useState<string | null>(
    src?.trim() || fallbackSrc,
  );

  useEffect(() => {
    setImageSrc(src?.trim() || fallbackSrc);
  }, [fallbackSrc, src]);

  return (
    <div
      className={`${cover ? "absolute inset-0" : "relative"} overflow-hidden bg-gradient-to-br from-[#172B3A] via-[#243e50] to-[#172B3A] ${className ?? ""}`}
    >
      {imageSrc ? (
        <Image
          src={imageSrc}
          alt={
            imageSrc === fallbackSrc
              ? `${categoryPhoto.description} for ${alt}`
              : alt
          }
          fill
          sizes={
            variant === "hero"
              ? "(max-width: 768px) 100vw, 1152px"
              : "(max-width: 640px) 50vw, 33vw"
          }
          unoptimized
          priority={priority}
          className="object-cover"
          onError={() =>
            setImageSrc((current) =>
              current === fallbackSrc ? null : fallbackSrc,
            )
          }
        />
      ) : (
        <>
          <span className="sr-only">{alt}</span>
          <span
            aria-hidden="true"
            className="absolute inset-0 flex items-center justify-center text-white/35"
          >
            <ImageIcon size={34} strokeWidth={1.4} />
          </span>
        </>
      )}
    </div>
  );
}

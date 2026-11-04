"use client";

import { useState } from "react";
import Image, { type ImageProps } from "next/image";

/** next/image avec repli automatique si l'image est introuvable (photo absente du serveur, etc.). */
export function SafeImage({ src, fallback = "/images/jag-hero.png", alt, ...props }: ImageProps & { fallback?: string }) {
  const [failed, setFailed] = useState(false);
  return <Image {...props} alt={alt} src={failed ? fallback : src} onError={() => setFailed(true)} />;
}

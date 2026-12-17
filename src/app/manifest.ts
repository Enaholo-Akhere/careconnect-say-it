import type { MetadataRoute } from "next";
import { DESCRIPTION, PRODUCT_NAME } from "@/lib/site";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: PRODUCT_NAME,
    short_name: "Say It",
    description: DESCRIPTION,
    start_url: "/inbox",
    display: "standalone",
    orientation: "portrait",
    background_color: "#f6f2ff",
    theme_color: "#7f52f5",
    categories: ["social", "lifestyle", "health"],
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}

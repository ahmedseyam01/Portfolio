import { ImageResponse } from "next/og";
import { siteConfig } from "@/data/config";

export const alt = `${siteConfig.name}, ${siteConfig.role}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: 90,
          color: "#fff",
          backgroundColor: "#0a0a0a",
          backgroundImage: "linear-gradient(135deg, #0a0a0a 45%, #4a0a52 100%)",
        }}
      >
        <div style={{ width: 120, height: 10, borderRadius: 5, backgroundImage: "linear-gradient(90deg, #C800DF, #E60076)" }} />
        <div style={{ fontSize: 112, fontWeight: 700, letterSpacing: -4, marginTop: 40 }}>{siteConfig.name}</div>
        <div style={{ fontSize: 48, color: "#d1d5db", marginTop: 10 }}>{siteConfig.role}</div>
        <div style={{ fontSize: 32, color: "#9ca3af", marginTop: 40 }}>React · Next.js · TypeScript · Tailwind CSS</div>
      </div>
    ),
    size
  );
}

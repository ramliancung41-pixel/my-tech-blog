import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { readMedia } from "./admin-posts";

export const ogSize = { width: 1200, height: 630 };
export const ogContentType = "image/png";

export async function loadPublicImage(path?: string) {
  if (path?.startsWith("https://")) return path;
  if (path?.startsWith("/media/")) {
    const media = await readMedia(path.slice("/media/".length));
    return media ? `data:${media.type};base64,${media.bytes.toString("base64")}` : undefined;
  }
  if (!path || !path.startsWith("/")) return undefined;
  try {
    const file = await readFile(join(process.cwd(), "public", path));
    const extension = path.split(".").pop()?.toLowerCase();
    const mime = extension === "png" ? "image/png" : "image/jpeg";
    return `data:${mime};base64,${file.toString("base64")}`;
  } catch {
    return undefined;
  }
}

export function createOgImage({
  kicker,
  title,
  footer,
  image,
}: {
  kicker: string;
  title: string;
  footer: string;
  image?: string;
}) {
  return new ImageResponse(
    (
      <div
        style={{
          width: "1200px",
          height: "630px",
          display: "flex",
          position: "relative",
          backgroundColor: "#07080c",
          color: "#f4f4f5",
        }}
      >
        {image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={image}
            alt=""
            width={1200}
            height={630}
            style={{ position: "absolute", top: 0, left: 0, width: "1200px", height: "630px", objectFit: "cover" }}
          />
        ) : null}
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: "1200px",
            height: "630px",
            display: "flex",
            backgroundImage: image
              ? "linear-gradient(90deg, rgba(7,8,12,0.96) 0%, rgba(7,8,12,0.82) 48%, rgba(7,8,12,0.25) 100%)"
              : "radial-gradient(ellipse 70% 60% at 10% 0%, rgba(99,102,241,0.45), transparent 60%), radial-gradient(ellipse 50% 50% at 95% 10%, rgba(34,211,238,0.3), transparent 60%)",
          }}
        />
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: "1200px",
            height: "10px",
            display: "flex",
            backgroundImage: "linear-gradient(90deg, #a78bfa, #67e8f9)",
          }}
        />
        <div
          style={{
            position: "relative",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            width: "1200px",
            padding: "64px 72px",
          }}
        >
          <div
            style={{
              display: "flex",
              alignSelf: "flex-start",
              fontSize: 24,
              letterSpacing: 2,
              textTransform: "uppercase",
              color: "#7dd3fc",
              border: "2px solid rgba(125,211,252,0.5)",
              borderRadius: 999,
              padding: "8px 22px",
            }}
          >
            {kicker}
          </div>
          <div
            style={{
              display: "flex",
              fontSize: title.length > 60 ? 54 : 62,
              fontWeight: 700,
              lineHeight: 1.1,
              letterSpacing: -1.5,
              maxWidth: image ? "760px" : "1000px",
            }}
          >
            {title}
          </div>
          <div style={{ display: "flex", alignItems: "center", fontSize: 28, color: "#d4d4d8" }}>
            <div style={{ display: "flex", fontWeight: 700, color: "#ffffff" }}>{footer}</div>
            <div style={{ display: "flex", marginLeft: 18, color: "#a1a1aa" }}>codeandbuild.tech</div>
          </div>
        </div>
      </div>
    ),
    { ...ogSize },
  );
}

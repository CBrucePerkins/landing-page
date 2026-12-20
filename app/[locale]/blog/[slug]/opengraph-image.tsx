// The preview image when a post is shared (Facebook, Messenger, iMessage,
// Slack...), made from the post's title, so no image has to be designed per
// post. Generated once per post when the site is built.
import fs from "fs";
import path from "path";
import { ImageResponse } from "next/og";
import { formatDate, getPost, getPosts } from "@/lib/blog";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "A post from the MusiOS blog";

// Every post under every language. Next 16 builds none at all if this
// returns posts for English only and nothing for the others, so the
// English-only rule is applied when the page renders instead (englishOnly():
// /de/blog/... is a 404).
export function generateStaticParams() {
  return getPosts().map((p) => ({ slug: p.slug }));
}

// The image renderer takes .woff or .ttf, not the .woff2 the site itself uses.
const font = (weight: number) =>
  fs.readFileSync(path.join(process.cwd(), `node_modules/@fontsource/dm-sans/files/dm-sans-latin-${weight}-normal.woff`));
const logo = `data:image/png;base64,${fs.readFileSync(path.join(process.cwd(), "public/assets/logo.png")).toString("base64")}`;

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const post = getPost((await params).slug);
  const title = post?.title ?? "The MusiOS blog";
  // Long titles get a smaller size so they still fit in three lines.
  const titleSize = title.length > 80 ? 54 : title.length > 50 ? 64 : 76;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          background: "linear-gradient(180deg, #EEF2FF 0%, #FFFFFF 78%)",
          fontFamily: "DM Sans",
          color: "#0B1026",
          position: "relative",
        }}
      >
        <div
          style={{
            position: "absolute",
            right: -180,
            top: -220,
            width: 620,
            height: 620,
            borderRadius: 9999,
            background: "rgba(165, 180, 252, 0.35)",
            filter: "blur(60px)",
          }}
        />
        <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 28, fontWeight: 800 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={logo} width={48} height={48} style={{ borderRadius: 11 }} alt="" />
          <span>MusiOS</span>
          <span style={{ color: "#94A3B8", fontWeight: 500 }}>/ Blog</span>
        </div>
        <div style={{ display: "flex", fontSize: titleSize, fontWeight: 900, lineHeight: 1.06, letterSpacing: "-0.03em", maxWidth: 1000, textWrap: "balance" }}>
          {title}
        </div>
        <div style={{ display: "flex", fontSize: 26, color: "#475569", fontWeight: 500 }}>
          {post && (
            <>
              <span style={{ color: "#0B1026", fontWeight: 700 }}>{post.author.name}</span>
              <span style={{ whiteSpace: "pre" }}>{`  ·  ${formatDate(post.date)}  ·  ${post.readingMinutes} min read`}</span>
            </>
          )}
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "DM Sans", data: font(500), weight: 500, style: "normal" },
        { name: "DM Sans", data: font(700), weight: 700, style: "normal" },
        { name: "DM Sans", data: font(800), weight: 800, style: "normal" },
        { name: "DM Sans", data: font(900), weight: 900, style: "normal" },
      ],
    }
  );
}

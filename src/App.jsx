import React, { useState } from "react";

function torn(width, height, jag) {
  const top = [];
  const bottom = [];
  const steps = 7;
  for (let i = 0; i <= steps; i++) {
    const x = (width / steps) * i;
    const t = i === 0 || i === steps ? 0 : (Math.sin(i * 12.9) * 0.5 + 0.5) * jag;
    const b = i === 0 || i === steps ? 0 : (Math.sin(i * 7.3 + 2) * 0.5 + 0.5) * jag;
    top.push(`${x},${t}`);
    bottom.push(`${x},${height - b}`);
  }
  return `0,0 ${top.join(" ")} ${width},0 ${width},${height} ${bottom
    .slice()
    .reverse()
    .join(" ")} 0,${height}`;
}

function TextLines({ width, height, lineH, color }) {
  const lines = [];
  let y = lineH;
  let i = 0;
  while (y < height - lineH / 2) {
    const w = width * (0.55 + (Math.sin(i * 3.1) * 0.5 + 0.5) * 0.4);
    lines.push(
      <rect key={i} x={6} y={y} width={w} height={lineH * 0.32} fill={color} />
    );
    if (i % 5 === 4) {
      lines.push(
        <rect
          key={"h" + i}
          x={6}
          y={y + lineH * 0.55}
          width={width * 0.4}
          height={lineH * 0.55}
          fill={color}
          opacity={0.85}
        />
      );
      y += lineH * 1.7;
    }
    y += lineH;
    i++;
  }
  return <>{lines}</>;
}

function Strip({ x, y, w, h, rotate, jag, paper, ink }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate})`}>
      <polygon
        points={torn(w, h, jag)}
        fill={paper}
        stroke="rgba(28,26,22,0.15)"
        strokeWidth={1}
      />
      <g opacity={0.55} clipPath="none">
        <TextLines width={w} height={h} lineH={9} color={ink} />
      </g>
    </g>
  );
}

const STRIPS = [
  { x: 20, y: 10, w: 230, h: 480, rotate: -8, jag: 14 },
  { x: 210, y: -30, w: 210, h: 420, rotate: 6, jag: 12 },
  { x: 380, y: 60, w: 240, h: 460, rotate: -4, jag: 16 },
  { x: 0, y: 420, w: 260, h: 380, rotate: 5, jag: 14 },
  { x: 250, y: 440, w: 220, h: 360, rotate: -7, jag: 12 },
  { x: 460, y: 400, w: 250, h: 400, rotate: 4, jag: 15 },
  { x: 560, y: 30, w: 200, h: 380, rotate: -5, jag: 13 },
  { x: -40, y: 760, w: 240, h: 320, rotate: 3, jag: 12 },
  { x: 200, y: 780, w: 230, h: 300, rotate: -6, jag: 14 },
  { x: 430, y: 760, w: 260, h: 320, rotate: 6, jag: 13 },
];

function NewspaperBackground() {
  return (
    <svg
      viewBox="0 0 720 1080"
      preserveAspectRatio="xMidYMid slice"
      style={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
      }}
    >
      <rect x="0" y="0" width="720" height="1080" fill="#cdc4ac" />
      {STRIPS.map((s, i) => (
        <Strip key={i} {...s} paper="#efe8d8" ink="#3a352c" />
      ))}
    </svg>
  );
}


const BACKGROUND_IMAGE_URL = "/download.jpg";

const CATEGORIES = ["World", "Sports", "Business", "Sci/Tech"];

// Your Flask API's address. Change the port if your Flask app runs elsewhere.
const API_URL = "https://news-classifier-api-sdod.onrender.com/predict";

async function predict(text) {
  const response = await fetch(API_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text }),
  });
  if (!response.ok) {
    throw new Error("Prediction request failed");
  }
  const data = await response.json();
  return { label: data.prediction, confidence: data.confidence };
}

export default function App() {
  const [text, setText] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handlePredict = async () => {
    if (!text.trim()) return;
    setLoading(true);
    setResult(null);
    setError(null);
    try {
      const prediction = await predict(text);
      setResult(prediction);
    } catch (err) {
      setError("Couldn't reach the prediction server. Is your Flask app running?");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.page}>
      {BACKGROUND_IMAGE_URL ? (
        <div
          style={{
            ...styles.imageBackground,
            backgroundImage: `url(${"/download.jpg"})`,
          }}
        />
      ) : (
        <NewspaperBackground />
      )}
      <div style={styles.noiseOverlay} />

      <div style={styles.cardWrap}>
        <div style={styles.card}>
          <div style={styles.stamp}>EST. 2026</div>

          <div style={styles.maskheadRule} />
          <p style={styles.eyebrow}>AN AI-POWERED NEWSROOM · SPECIAL EDITION</p>
          <h1 style={styles.title}>KNOW YOUR NEWS</h1>
          <p style={styles.subtitle}>
            Paste a headline below. We'll tell you what desk it belongs on.
          </p>
          <div style={styles.maskheadRule} />

          <div style={styles.columns}>
            <div style={styles.box}>
              <div style={styles.boxLabel}>
                <span style={styles.boxNumber}>I.</span> Drop your headline here
              </div>
              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder=""
                style={styles.textarea}
                rows={7}
              />
              <button
                onClick={handlePredict}
                style={styles.button}
                disabled={!text.trim()}
              >
                {loading ? "Sorting..." : "Enter"}
              </button>
            </div>

            <div style={styles.divider} />

            <div style={styles.box}>
              <div style={styles.boxLabel}>
                <span style={styles.boxNumber}>II.</span> EDITOR'S VERDICT
              </div>
              <div style={styles.resultArea}>
                {!result && !loading && !error && (
                  <p style={styles.placeholderText}>
                    
                  </p>
                )}
                {loading && <p style={styles.placeholderText}>Compositing...</p>}
                {error && <p style={styles.placeholderText}>{error}</p>}
                {result && (
                  <div style={styles.resultBlock}>
                    <p style={styles.resultLabelTop}>Filed under</p>
                    <p style={styles.resultCategory}>{result.label}</p>
                    {result.confidence != null && (
                      <div style={styles.confidenceRow}>
                        <span style={styles.confidenceText}>
                          {result.confidence}% certainty
                        </span>
                        <div style={styles.confidenceBarBg}>
                          <div
                            style={{
                              ...styles.confidenceBarFill,
                              width: `${result.confidence}%`,
                            }}
                          />
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>

          <p style={styles.footerNote}>
             World • Sports • Business • Science & Technology
          </p>
        </div>
      </div>
    </div>
  );
}

const INK = "#1c1a16";
const PAPER = "#e8e6df";
const PAPER_DARK = "#d9d6cd";;
const FADED = "#7a7263";
const RED = "#9b2e23";

const styles = {
  page: {
    minHeight: "100vh",
    width: "100%",
    background: "#cdc4ac",
    fontFamily: "'Times New Roman', Georgia, serif",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "40px 16px",
    position: "relative",
    overflow: "hidden",
  },
  noiseOverlay: {
    position: "absolute",
    inset: 0,
    backgroundImage:
      "radial-gradient(rgba(28,26,22,0.05) 1px, transparent 1px)",
    backgroundSize: "3px 3px",
    pointerEvents: "none",
  },
  imageBackground: {
    position: "absolute",
    inset: 0,
    backgroundSize: "cover",
    backgroundPosition: "center",
    backgroundRepeat: "no-repeat",
  },
  cardWrap: {
    position: "relative",
    zIndex: 2,
    maxWidth: 880,
    width: "100%",
  },
  card: {
    background: PAPER,
    border: `2px solid ${INK}`,
    boxShadow: "0 18px 40px rgba(0,0,0,0.35)",
    padding: "36px 40px 28px",
    position: "relative",
    zIndex: 2,
    clipPath:
      "polygon(0% 1%, 2% 0%, 9% 1%, 16% 0%, 24% 1%, 31% 0%, 39% 1%, 46% 0%, 54% 1%, 61% 0%, 69% 1%, 76% 0%, 84% 1%, 91% 0%, 99% 1%, 100% 0%, 100% 98%, 97% 100%, 92% 99%, 85% 100%, 78% 99%, 70% 100%, 63% 99%, 55% 100%, 48% 99%, 40% 100%, 33% 99%, 25% 100%, 18% 99%, 10% 100%, 3% 99%, 0% 100%)",
  },
  stamp: {
    position: "absolute",
    top: 22,
    right: 32,
    border: `2px solid ${RED}`,
    color: RED,
    fontFamily: "'Courier New', monospace",
    fontSize: 11,
    letterSpacing: 2,
    padding: "4px 10px",
    transform: "rotate(6deg)",
    opacity: 0.85,
  },
  maskheadRule: {
    height: 3,
    background: INK,
    margin: "10px 0",
  },
  eyebrow: {
    textAlign: "center",
    fontFamily: "'Courier New', monospace",
    fontSize: 11,
    letterSpacing: 3,
    textTransform: "uppercase",
    color: FADED,
    margin: "0 0 6px",
  },
  title: {
    textAlign: "center",
    fontFamily: "Georgia, 'Times New Roman', serif",
    fontWeight: 900,
    fontSize: "clamp(36px, 7vw, 64px)",
    letterSpacing: 1,
    color: INK,
    margin: "0 0 6px",
    lineHeight: 1.02,
  },
  subtitle: {
    textAlign: "center",
    fontStyle: "italic",
    color: FADED,
    fontSize: 15,
    margin: "0 0 4px",
  },
  columns: {
    display: "grid",
    gridTemplateColumns: "1fr 2px 1fr",
    gap: 24,
    marginTop: 28,
    alignItems: "stretch",
  },
  divider: {
    background: `repeating-linear-gradient(to bottom, ${INK} 0, ${INK} 6px, transparent 6px, transparent 11px)`,
    width: 2,
  },
  box: {
    display: "flex",
    flexDirection: "column",
  },
  boxLabel: {
    fontFamily: "Georgia, serif",
    fontWeight: 700,
    fontSize: 16,
    color: INK,
    textTransform: "uppercase",
    letterSpacing: 1,
    borderBottom: `1px solid ${INK}`,
    paddingBottom: 8,
    marginBottom: 14,
  },
  boxNumber: {
    color: RED,
    marginRight: 6,
  },
  textarea: {
    width: "100%",
    resize: "none",
    background: PAPER_DARK,
    border: `1px solid ${FADED}`,
    fontFamily: "Georgia, serif",
    fontSize: 14,
    color: INK,
    padding: 12,
    lineHeight: 1.5,
    boxSizing: "border-box",
    outline: "none",
  },
  button: {
    marginTop: 12,
    alignSelf: "flex-start",
    background: INK,
    color: PAPER,
    border: "none",
    fontFamily: "'Courier New', monospace",
    fontSize: 13,
    letterSpacing: 1,
    textTransform: "uppercase",
    padding: "10px 18px",
    cursor: "pointer",
  },
  resultArea: {
    flex: 1,
    background: PAPER_DARK,
    border: `1px dashed ${FADED}`,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: 16,
    minHeight: 160,
  },
  placeholderText: {
    color: FADED,
    fontStyle: "italic",
    fontSize: 14,
    textAlign: "center",
  },
  resultBlock: {
    width: "100%",
    textAlign: "center",
  },
  resultLabelTop: {
    fontFamily: "'Courier New', monospace",
    fontSize: 11,
    letterSpacing: 2,
    color: FADED,
    textTransform: "uppercase",
    margin: "0 0 4px",
  },
  resultCategory: {
    fontFamily: "Georgia, serif",
    fontWeight: 900,
    fontSize: 30,
    color: RED,
    margin: "0 0 14px",
  },
  confidenceRow: {
    display: "flex",
    flexDirection: "column",
    gap: 6,
    alignItems: "center",
  },
  confidenceText: {
    fontSize: 12,
    color: FADED,
    fontFamily: "'Courier New', monospace",
  },
  confidenceBarBg: {
    width: "80%",
    height: 6,
    background: "rgba(28,26,22,0.15)",
  },
  confidenceBarFill: {
    height: "100%",
    background: INK,
  },
  footerNote: {
    textAlign: "center",
    fontSize: 11,
    color: FADED,
    fontFamily: "'Courier New', monospace",
    marginTop: 24,
    letterSpacing: 0.5,
  },
};

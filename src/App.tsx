import React, { useState, useRef, useEffect } from 'react';
import JSZip from 'jszip';
import { 
  Download, 
  Upload, 
  Image as ImageIcon, 
  Settings, 
  ShieldCheck, 
  CheckCircle2, 
  FileArchive, 
  Cpu, 
  Zap, 
  Maximize2, 
  RefreshCw, 
  Sliders, 
  Lock, 
  Unlock,
  Layers,
  HelpCircle,
  Terminal,
  Sparkles,
  Compass,
  Activity,
  Check
} from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<'app' | 'export' | 'docs'>('app');
  const [theme, setTheme] = useState<'cyberpunk' | 'matrix'>('cyberpunk');
  
  // Image tool state
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [originalFile, setOriginalFile] = useState<File | null>(null);
  const [originalWidth, setOriginalWidth] = useState<number>(0);
  const [originalHeight, setOriginalHeight] = useState<number>(0);
  const [width, setWidth] = useState<number>(0);
  const [height, setHeight] = useState<number>(0);
  const [isAspectLocked, setIsAspectLocked] = useState<boolean>(true);
  const [aspectRatio, setAspectRatio] = useState<number>(1);
  const [scale, setScale] = useState<number>(100);
  const [format, setFormat] = useState<string>('image/jpeg');
  const [quality, setQuality] = useState<number>(92);
  const [resizedUrl, setResizedUrl] = useState<string | null>(null);
  const [resizedSize, setResizedSize] = useState<number>(0);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [activePreset, setActivePreset] = useState<string | null>(null);
  const [isScanning, setIsScanning] = useState<boolean>(false);

  // Loading States for Downloads
  const [isDownloadingImage, setIsDownloadingImage] = useState<boolean>(false);
  const [imageDownloadProgress, setImageDownloadProgress] = useState<number>(0);
  const [imageDownloadStatus, setImageDownloadStatus] = useState<string>('INITIALIZING QUANTUM ENCODER...');

  const [isDownloadingZip, setIsDownloadingZip] = useState<boolean>(false);
  const [zipDownloadProgress, setZipDownloadProgress] = useState<number>(0);
  const [zipDownloadStatus, setZipDownloadStatus] = useState<string>('COMPILING PACKAGE MATRIX...');

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const presets = [
    { label: 'Neural Avatar (256×256)', w: 256, h: 256 },
    { label: 'Holo Square (512×512)', w: 512, h: 512 },
    { label: 'Cyber HD (1280×720)', w: 1280, h: 720 },
    { label: 'Matrix 4K (1920×1080)', w: 1920, h: 1080 },
    { label: 'Quantum Insta (1080×1080)', w: 1080, h: 1080 },
    { label: 'Quantum Story (1080×1920)', w: 1080, h: 1920 },
  ];

  const handleFile = (file: File) => {
    if (!file.type.match('image.*')) {
      alert('SYNTAX ERROR: Please upload a valid image file (JPG, PNG, WebP).');
      return;
    }
    setIsScanning(true);
    setOriginalFile(file);
    const reader = new FileReader();
    setTimeout(() => {
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
          const w = img.naturalWidth;
          const h = img.naturalHeight;
          setOriginalWidth(w);
          setOriginalHeight(h);
          setWidth(w);
          setHeight(h);
          setAspectRatio(w / h);
          setScale(100);
          setImageSrc(e.target?.result as string);
          setActivePreset(null);
          setIsScanning(false);
        };
        img.src = e.target?.result as string;
      };
      reader.readAsDataURL(file);
    }, 600);
  };

  useEffect(() => {
    if (!imageSrc || !canvasRef.current) return;
    const img = new Image();
    img.src = imageSrc;
    img.onload = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      canvas.width = width || 100;
      canvas.height = height || 100;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, 0, 0, width, height);

      canvas.toBlob((blob) => {
        if (!blob) return;
        if (resizedUrl) URL.revokeObjectURL(resizedUrl);
        setResizedUrl(URL.createObjectURL(blob));
        setResizedSize(blob.size);
      }, format, quality / 100);
    };
  }, [imageSrc, width, height, format, quality]);

  const handleWidthChange = (val: number) => {
    setWidth(val);
    setActivePreset(null);
    if (isAspectLocked && originalWidth > 0) {
      setHeight(Math.round(val / aspectRatio));
    }
    setScale(Math.round((val / originalWidth) * 100));
  };

  const handleHeightChange = (val: number) => {
    setHeight(val);
    setActivePreset(null);
    if (isAspectLocked && originalHeight > 0) {
      setWidth(Math.round(val * aspectRatio));
    }
    setScale(Math.round((width / originalWidth) * 100));
  };

  const handleScaleChange = (val: number) => {
    setScale(val);
    setActivePreset(null);
    const newW = Math.round(originalWidth * (val / 100));
    const newH = Math.round(originalHeight * (val / 100));
    setWidth(newW);
    setHeight(newH);
  };

  const applyPreset = (p: { w: number; h: number; label: string }) => {
    setWidth(p.w);
    setHeight(p.h);
    setActivePreset(p.label);
    setScale(Math.round((p.w / originalWidth) * 100));
  };

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  // Image Download with Loading Sequence
  const triggerImageDownload = () => {
    if (!resizedUrl || !originalFile) return;
    setIsDownloadingImage(true);
    setImageDownloadProgress(10);
    setImageDownloadStatus('INITIALIZING QUANTUM ENCODER...');

    const step1 = setTimeout(() => {
      setImageDownloadProgress(45);
      setImageDownloadStatus('OPTIMIZING COLOR BUFFERS & PIXELS...');
    }, 400);

    const step2 = setTimeout(() => {
      setImageDownloadProgress(80);
      setImageDownloadStatus('COMPILING RASTER MATRIX & METADATA...');
    }, 850);

    const step3 = setTimeout(() => {
      setImageDownloadProgress(100);
      setImageDownloadStatus('ENCODING COMPLETE! COMMENCING DOWNLOAD...');

      // Trigger actual download
      const ext = format.split('/')[1];
      const baseName = originalFile.name.substring(0, originalFile.name.lastIndexOf('.')) || 'image';
      const fileName = `${baseName}-neo-${width}x${height}.${ext}`;
      const a = document.createElement('a');
      a.href = resizedUrl;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);

      setTimeout(() => {
        setIsDownloadingImage(false);
        setImageDownloadProgress(0);
      }, 700);
    }, 1400);

    return () => {
      clearTimeout(step1);
      clearTimeout(step2);
      clearTimeout(step3);
    };
  };

  // ZIP Download with Loading Sequence
  const generateAndDownloadZip = async () => {
    setIsDownloadingZip(true);
    setZipDownloadProgress(15);
    setZipDownloadStatus('ANALYZING MANIFEST & ASSET TREE...');

    try {
      const zip = new JSZip();

      const manifest = {
        id: "image-resizer",
        name: "Futuristic Image Resizer",
        category: "Image & Graphics",
        type: "non-ai",
        version: "1.0.0",
        entry: "index.html",
        description: "High-performance futuristic quantum image resizer with HUD aesthetic, preset matrix, custom aspect ratio locking, format conversion (PNG, JPEG, WebP), loading animations, and instant compression stats.",
        execution: "browser",
        requiresAiKey: false
      };
      zip.file("tool-manifest.json", JSON.stringify(manifest, null, 2));

      await new Promise(r => setTimeout(r, 350));
      setZipDownloadProgress(45);
      setZipDownloadStatus('PACKAGING HTML5, CSS3 & HUD CORE...');

      const readme = `# Netronomic Futuristic Image Resizer

A cutting-edge, high-performance standalone client-side image resizer built with futuristic HUD cyber aesthetics and animated download encoders for Netronomic Tool Store.

## Features
- Neural drag-and-drop & file picker (JPG, PNG, WebP)
- Real-time holographic before/after comparison
- Quantum aspect ratio locking & custom dimension control
- High-tech preset matrix (256x256, 512x512, 1080p, 4K, social sizes)
- Scale slider (10% to 200%) with instant scaling
- Format conversion (PNG, JPEG, WebP) with neural quality tuning
- High-tech holographic download loading bar & telemetry encoder
- 100% local browser execution via HTML5 Canvas API (Zero data leakage)
`;
      zip.file("README.md", readme);

      const htmlContent = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Futuristic Image Resizer - Netronomic Tool</title>
  <link rel="stylesheet" href="style.css">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Orbitron:wght@400;600;800&family=Rajdhani:wght@400;500;600;700&display=swap" rel="stylesheet">
</head>
<body class="theme-cyberpunk">
  <div class="hud-grid-overlay"></div>
  <div class="app-container">
    <header class="header">
      <div class="logo-area">
        <div class="logo-icon-box">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path></svg>
        </div>
        <div>
          <h1>NEO-RESIZER <span class="badge">v1.0.0</span></h1>
          <p>NETRONOMIC QUANTUM IMAGE ENGINE</p>
        </div>
      </div>
      <div class="header-controls">
        <button id="themeToggle" class="btn-icon" title="Toggle HUD Theme">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg>
        </button>
      </div>
    </header>

    <main class="main-content">
      <div id="uploadCard" class="card upload-card">
        <div id="dropZone" class="drop-zone">
          <div class="upload-pulse-icon">
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="17 8 12 3 7 8"></polyline><line x1="12" y1="3" x2="12" y2="15"></line></svg>
          </div>
          <h3>INITIATE NEURAL UPLOAD</h3>
          <p>Drag & drop target image or browse local sectors (JPG, PNG, WebP)</p>
          <label class="btn btn-primary file-label">
            <span>SELECT IMAGE SECTOR</span>
            <input type="file" id="fileInput" accept="image/jpeg,image/png,image/webp" hidden>
          </label>
        </div>
      </div>

      <div id="workspace" class="workspace hidden">
        <div class="workspace-grid">
          <div class="card controls-card">
            <h2><span class="hud-dot"></span> RESIZE MATRIX PARAMETERS</h2>
            
            <div class="control-group">
              <label>QUICK PRESET MATRIX</label>
              <div class="preset-grid">
                <button class="preset-btn" data-w="256" data-h="256">256 × 256</button>
                <button class="preset-btn" data-w="512" data-h="512">512 × 512</button>
                <button class="preset-btn" data-w="1280" data-h="720">1280 × 720</button>
                <button class="preset-btn" data-w="1920" data-h="1080">1920 × 1080</button>
                <button class="preset-btn" data-w="1080" data-h="1080">1080 × 1080</button>
                <button class="preset-btn" data-w="1080" data-h="1920">1080 × 1920</button>
              </div>
            </div>

            <div class="dimensions-row">
              <div class="control-group">
                <label for="widthInput">WIDTH (PX)</label>
                <input type="number" id="widthInput" min="1" max="10000">
              </div>
              <button id="lockAspectBtn" class="lock-btn active" title="Lock Aspect Ratio">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>
              </button>
              <div class="control-group">
                <label for="heightInput">HEIGHT (PX)</label>
                <input type="number" id="heightInput" min="1" max="10000">
              </div>
            </div>

            <div class="control-group">
              <div class="label-with-value">
                <label for="scaleSlider">QUANTUM SCALE</label>
                <span id="scaleValue">100%</span>
              </div>
              <input type="range" id="scaleSlider" min="10" max="200" value="100" step="5">
            </div>

            <div class="control-group">
              <label for="formatSelect">OUTPUT PROTOCOL (FORMAT)</label>
              <select id="formatSelect">
                <option value="image/jpeg" selected>JPEG (.jpg)</option>
                <option value="image/png">PNG (.png)</option>
                <option value="image/webp">WebP (.webp)</option>
              </select>
            </div>

            <div id="qualityGroup" class="control-group">
              <div class="label-with-value">
                <label for="qualitySlider">FIDELITY QUALITY</label>
                <span id="qualityValue">92%</span>
              </div>
              <input type="range" id="qualitySlider" min="10" max="100" value="92">
            </div>

            <div class="action-buttons">
              <button id="resetBtn" class="btn btn-secondary">RESET MATRIX</button>
              <button id="downloadBtn" class="btn btn-primary">DOWNLOAD ASSET</button>
            </div>
          </div>

          <div class="card preview-card">
            <h2><span class="hud-dot"></span> HOLOGRAPHIC TELEMETRY</h2>
            <div class="comparison-container">
              <div class="preview-box">
                <span class="preview-tag">ORIGINAL</span>
                <div class="img-frame">
                  <img id="originalImgPreview" alt="Original">
                </div>
                <div class="meta-info">
                  <span id="origDim">0 × 0 px</span>
                  <span id="origSize">0 KB</span>
                </div>
              </div>

              <div class="preview-box highlight-box">
                <span class="preview-tag highlight">PROCESSED</span>
                <div class="img-frame">
                  <canvas id="previewCanvas" class="hidden"></canvas>
                  <img id="resizedImgPreview" alt="Resized">
                </div>
                <div class="meta-info">
                  <span id="resDim">0 × 0 px</span>
                  <span id="resSize">0 KB</span>
                  <span id="savingsBadge" class="savings-badge">0% optimized</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>

    <!-- Futuristic HUD Loading Overlay -->
    <div id="loadingOverlay" class="hud-modal-overlay hidden">
      <div class="hud-modal">
        <div class="hud-spinner-container">
          <div class="hud-pulse-ring"></div>
          <div class="hud-spinner"></div>
          <div class="hud-spinner-center">⚡</div>
        </div>
        <h3 id="loadingTitle">PROCESSING QUANTUM MATRIX</h3>
        <p id="loadingSub">OPTIMIZING RESOLUTION & ENCODING ASSET...</p>
        <div class="hud-progress-track">
          <div id="loadingBar" class="hud-progress-fill"></div>
        </div>
        <div class="hud-progress-info">
          <span id="loadingPercent">0%</span>
          <span class="hud-blink">TRANSMITTING...</span>
        </div>
      </div>
    </div>
  </div>
  <script src="script.js"></script>
</body>
</html>`;
      zip.file("index.html", htmlContent);

      await new Promise(r => setTimeout(r, 300));
      setZipDownloadProgress(75);
      setZipDownloadStatus('INJECTING HUD STYLES & SCRIPT ENGINE...');

      const cssContent = `:root {
  --bg-primary: #050b14;
  --bg-card: #0a1424;
  --text-primary: #e2e8f0;
  --text-secondary: #94a3b8;
  --accent: #00f0ff;
  --accent-glow: rgba(0, 240, 255, 0.3);
  --accent-hover: #00c2d1;
  --border: #1e3a5f;
  --card-shadow: 0 0 30px rgba(0, 240, 255, 0.1);
  --radius: 12px;
  --font-heading: 'Orbitron', sans-serif;
  --font-sans: 'Rajdhani', sans-serif;
}

body.theme-matrix {
  --bg-primary: #020804;
  --bg-card: #05140a;
  --text-primary: #ecfdf5;
  --text-secondary: #6ee7b7;
  --accent: #10b981;
  --accent-glow: rgba(16, 185, 129, 0.3);
  --accent-hover: #059669;
  --border: #064e3b;
  --card-shadow: 0 0 30px rgba(16, 185, 129, 0.1);
}

* {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

body {
  font-family: var(--font-sans);
  background-color: var(--bg-primary);
  color: var(--text-primary);
  min-height: 100vh;
  position: relative;
  overflow-x: hidden;
  padding: 24px;
}

.hud-grid-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  background-image: linear-gradient(to right, rgba(0, 240, 255, 0.03) 1px, transparent 1px),
                    linear-gradient(to bottom, rgba(0, 240, 255, 0.03) 1px, transparent 1px);
  background-size: 32px 32px;
  pointer-events: none;
  z-index: -1;
}

.app-container {
  max-width: 1200px;
  margin: 0 auto;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  padding: 16px 24px;
  background: var(--bg-card);
  border-radius: var(--radius);
  box-shadow: var(--card-shadow);
  border: 1px solid var(--border);
  backdrop-filter: blur(10px);
}

.logo-area {
  display: flex;
  align-items: center;
  gap: 14px;
}

.logo-icon-box {
  width: 44px;
  height: 44px;
  background: rgba(0, 240, 255, 0.1);
  border: 1px solid var(--accent);
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--accent);
  box-shadow: 0 0 15px var(--accent-glow);
}

.header h1 {
  font-family: var(--font-heading);
  font-size: 1.15rem;
  font-weight: 800;
  letter-spacing: 1px;
}

.header p {
  font-size: 0.75rem;
  color: var(--text-secondary);
  letter-spacing: 2px;
}

.badge {
  background: rgba(0, 240, 255, 0.15);
  color: var(--accent);
  font-size: 0.65rem;
  font-weight: 700;
  padding: 2px 8px;
  border-radius: 4px;
  border: 1px solid var(--accent);
  margin-left: 8px;
}

.btn-icon {
  background: var(--bg-primary);
  border: 1px solid var(--border);
  color: var(--accent);
  width: 40px;
  height: 40px;
  border-radius: 10px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
}

.btn-icon:hover {
  background: var(--accent);
  color: #050b14;
  box-shadow: 0 0 15px var(--accent-glow);
}

.card {
  background: var(--bg-card);
  border-radius: var(--radius);
  padding: 24px;
  box-shadow: var(--card-shadow);
  border: 1px solid var(--border);
}

.upload-card {
  text-align: center;
  padding: 64px 24px;
}

.drop-zone {
  border: 2px dashed var(--border);
  border-radius: var(--radius);
  padding: 48px 24px;
  transition: all 0.3s ease;
  background: rgba(0, 240, 255, 0.01);
}

.drop-zone.dragover {
  border-color: var(--accent);
  background: rgba(0, 240, 255, 0.05);
  box-shadow: 0 0 30px var(--accent-glow);
}

.upload-pulse-icon {
  width: 72px;
  height: 72px;
  margin: 0 auto 20px;
  border-radius: 50%;
  background: rgba(0, 240, 255, 0.08);
  border: 1px solid var(--accent);
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--accent);
  box-shadow: 0 0 20px var(--accent-glow);
  animation: pulseGlow 2s infinite;
}

@keyframes pulseGlow {
  0% { transform: scale(1); box-shadow: 0 0 10px var(--accent-glow); }
  50% { transform: scale(1.05); box-shadow: 0 0 25px var(--accent-glow); }
  100% { transform: scale(1); box-shadow: 0 0 10px var(--accent-glow); }
}

.drop-zone h3 {
  font-family: var(--font-heading);
  font-size: 1.1rem;
  font-weight: 700;
  margin-bottom: 8px;
  letter-spacing: 0.5px;
}

.drop-zone p {
  color: var(--text-secondary);
  font-size: 0.9rem;
  margin-bottom: 24px;
}

.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 12px 24px;
  font-family: var(--font-heading);
  font-size: 0.85rem;
  font-weight: 600;
  letter-spacing: 1px;
  border-radius: 8px;
  cursor: pointer;
  border: none;
  transition: all 0.25s ease;
  text-decoration: none;
}

.btn-primary {
  background: var(--accent);
  color: #050b14;
  box-shadow: 0 0 15px var(--accent-glow);
}

.btn-primary:hover {
  background: var(--accent-hover);
  box-shadow: 0 0 25px var(--accent);
  transform: translateY(-1px);
}

.btn-secondary {
  background: transparent;
  border: 1px solid var(--border);
  color: var(--text-primary);
}

.btn-secondary:hover {
  border-color: var(--accent);
  color: var(--accent);
  background: rgba(0, 240, 255, 0.05);
}

.workspace.hidden {
  display: none;
}

.workspace-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 24px;
}

@media (max-width: 900px) {
  .workspace-grid {
    grid-template-columns: 1fr;
  }
}

.controls-card h2, .preview-card h2 {
  font-family: var(--font-heading);
  font-size: 0.95rem;
  font-weight: 700;
  margin-bottom: 20px;
  padding-bottom: 12px;
  border-bottom: 1px solid var(--border);
  display: flex;
  align-items: center;
  gap: 10px;
  letter-spacing: 0.5px;
}

.hud-dot {
  width: 8px;
  height: 8px;
  background: var(--accent);
  border-radius: 50%;
  box-shadow: 0 0 8px var(--accent);
}

.control-group {
  margin-bottom: 18px;
}

.control-group label {
  display: block;
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 1px;
  color: var(--text-secondary);
  margin-bottom: 6px;
}

.label-with-value {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 6px;
}

.label-with-value span {
  font-family: var(--font-heading);
  font-size: 0.8rem;
  color: var(--accent);
}

input[type="number"], select {
  width: 100%;
  padding: 12px 16px;
  background: var(--bg-primary);
  border: 1px solid var(--border);
  border-radius: 8px;
  color: var(--text-primary);
  font-family: var(--font-sans);
  font-size: 1rem;
  font-weight: 600;
  outline: none;
  transition: all 0.2s ease;
}

input[type="number"]:focus, select:focus {
  border-color: var(--accent);
  box-shadow: 0 0 15px var(--accent-glow);
}

input[type="range"] {
  width: 100%;
  accent-color: var(--accent);
  cursor: pointer;
  height: 6px;
  background: var(--border);
  border-radius: 3px;
}

.preset-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 8px;
}

.preset-btn {
  background: var(--bg-primary);
  border: 1px solid var(--border);
  color: var(--text-primary);
  padding: 10px;
  font-family: var(--font-sans);
  font-size: 0.8rem;
  font-weight: 600;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.preset-btn:hover, .preset-btn.active {
  background: rgba(0, 240, 255, 0.15);
  color: var(--accent);
  border-color: var(--accent);
  box-shadow: 0 0 10px var(--accent-glow);
}

.dimensions-row {
  display: flex;
  align-items: flex-end;
  gap: 12px;
  margin-bottom: 18px;
}

.dimensions-row .control-group {
  flex: 1;
  margin-bottom: 0;
}

.lock-btn {
  background: var(--bg-primary);
  border: 1px solid var(--border);
  color: var(--text-secondary);
  width: 46px;
  height: 46px;
  border-radius: 8px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
  flex-shrink: 0;
}

.lock-btn.active {
  background: rgba(0, 240, 255, 0.15);
  color: var(--accent);
  border-color: var(--accent);
  box-shadow: 0 0 10px var(--accent-glow);
}

.action-buttons {
  display: flex;
  gap: 12px;
  margin-top: 24px;
}

.action-buttons button {
  flex: 1;
}

.comparison-container {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.preview-box {
  background: var(--bg-primary);
  border: 1px solid var(--border);
  border-radius: 10px;
  padding: 16px;
  position: relative;
}

.preview-tag {
  position: absolute;
  top: 24px;
  left: 24px;
  background: rgba(0, 0, 0, 0.75);
  color: #fff;
  font-family: var(--font-heading);
  font-size: 0.65rem;
  font-weight: 700;
  padding: 4px 10px;
  border-radius: 4px;
  letter-spacing: 1px;
}

.preview-tag.highlight {
  background: var(--accent);
  color: #050b14;
}

.img-frame {
  width: 100%;
  height: 200px;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  border-radius: 8px;
  background: radial-gradient(circle, rgba(30,58,95,0.2) 0%, rgba(5,11,20,0.8) 100%);
  border: 1px solid var(--border);
  margin-bottom: 12px;
}

.img-frame img {
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
}

.meta-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 0.85rem;
  font-weight: 600;
  color: var(--text-secondary);
}

.savings-badge {
  background: rgba(16, 185, 129, 0.15);
  color: #10b981;
  font-family: var(--font-heading);
  font-size: 0.7rem;
  font-weight: 700;
  padding: 2px 8px;
  border-radius: 4px;
  border: 1px solid #10b981;
}

/* Loading Modal HUD Overlay */
.hud-modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(5, 11, 20, 0.85);
  backdrop-filter: blur(12px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
}

.hud-modal {
  background: var(--bg-card);
  border: 1px solid var(--accent);
  box-shadow: 0 0 50px var(--accent-glow);
  border-radius: 16px;
  padding: 36px 32px;
  width: 90%;
  max-width: 440px;
  text-align: center;
  position: relative;
  animation: modalPop 0.3s cubic-bezier(0.16, 1, 0.3, 1);
}

@keyframes modalPop {
  0% { transform: scale(0.92); opacity: 0; }
  100% { transform: scale(1); opacity: 1; }
}

.hud-spinner-container {
  position: relative;
  width: 80px;
  height: 80px;
  margin: 0 auto 20px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.hud-pulse-ring {
  position: absolute;
  inset: 0;
  border-radius: 50%;
  border: 2px dashed var(--accent);
  opacity: 0.4;
  animation: rotateRing 6s linear infinite;
}

.hud-spinner {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  border: 3px solid rgba(0, 240, 255, 0.15);
  border-top-color: var(--accent);
  border-right-color: var(--accent);
  animation: spin 0.8s linear infinite;
}

.hud-spinner-center {
  position: absolute;
  font-size: 1.25rem;
  color: var(--accent);
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

@keyframes rotateRing {
  to { transform: rotate(360deg); }
}

.hud-modal h3 {
  font-family: var(--font-heading);
  font-size: 1rem;
  font-weight: 700;
  margin-bottom: 6px;
  letter-spacing: 1px;
}

.hud-modal p {
  color: var(--text-secondary);
  font-size: 0.8rem;
  letter-spacing: 1px;
  margin-bottom: 24px;
}

.hud-progress-track {
  width: 100%;
  height: 8px;
  background: var(--bg-primary);
  border-radius: 4px;
  overflow: hidden;
  border: 1px solid var(--border);
  margin-bottom: 12px;
}

.hud-progress-fill {
  height: 100%;
  width: 0%;
  background: linear-gradient(90deg, var(--accent), #fff);
  box-shadow: 0 0 10px var(--accent);
  transition: width 0.3s ease;
}

.hud-progress-info {
  display: flex;
  justify-content: space-between;
  font-family: var(--font-heading);
  font-size: 0.8rem;
  color: var(--accent);
}

.hud-blink {
  animation: blink 1s infinite alternate;
}

@keyframes blink {
  0% { opacity: 0.3; }
  100% { opacity: 1; }
}

.hidden {
  display: none !important;
}
`;
      zip.file("style.css", cssContent);

      const scriptContent = `document.addEventListener('DOMContentLoaded', () => {
  const themeToggle = document.getElementById('themeToggle');
  const dropZone = document.getElementById('dropZone');
  const fileInput = document.getElementById('fileInput');
  const uploadCard = document.getElementById('uploadCard');
  const workspace = document.getElementById('workspace');
  
  const originalImgPreview = document.getElementById('originalImgPreview');
  const resizedImgPreview = document.getElementById('resizedImgPreview');
  const previewCanvas = document.getElementById('previewCanvas');
  
  const widthInput = document.getElementById('widthInput');
  const heightInput = document.getElementById('heightInput');
  const lockAspectBtn = document.getElementById('lockAspectBtn');
  const scaleSlider = document.getElementById('scaleSlider');
  const scaleValue = document.getElementById('scaleValue');
  const formatSelect = document.getElementById('formatSelect');
  const qualityGroup = document.getElementById('qualityGroup');
  const qualitySlider = document.getElementById('qualitySlider');
  const qualityValue = document.getElementById('qualityValue');
  
  const origDim = document.getElementById('origDim');
  const origSize = document.getElementById('origSize');
  const resDim = document.getElementById('resDim');
  const resSize = document.getElementById('resSize');
  const savingsBadge = document.getElementById('savingsBadge');
  
  const resetBtn = document.getElementById('resetBtn');
  const downloadBtn = document.getElementById('downloadBtn');
  const presetBtns = document.querySelectorAll('.preset-btn');

  // Loading elements
  const loadingOverlay = document.getElementById('loadingOverlay');
  const loadingBar = document.getElementById('loadingBar');
  const loadingPercent = document.getElementById('loadingPercent');
  const loadingTitle = document.getElementById('loadingTitle');
  const loadingSub = document.getElementById('loadingSub');

  let originalImage = null;
  let originalFile = null;
  let aspectRatio = 1;
  let isAspectLocked = true;
  let originalWidth = 0;
  let originalHeight = 0;

  themeToggle.addEventListener('click', () => {
    if (document.body.classList.contains('theme-cyberpunk')) {
      document.body.classList.replace('theme-cyberpunk', 'theme-matrix');
    } else {
      document.body.classList.replace('theme-matrix', 'theme-cyberpunk');
    }
  });

  ['dragenter', 'dragover'].forEach(eventName => {
    dropZone.addEventListener(eventName, (e) => {
      e.preventDefault();
      dropZone.classList.add('dragover');
    }, false);
  });

  ['dragleave', 'drop'].forEach(eventName => {
    dropZone.addEventListener(eventName, (e) => {
      e.preventDefault();
      dropZone.classList.remove('dragover');
    }, false);
  });

  dropZone.addEventListener('drop', (e) => {
    const dt = e.dataTransfer;
    const files = dt.files;
    if (files.length) handleFile(files[0]);
  });

  fileInput.addEventListener('change', (e) => {
    if (e.target.files.length) handleFile(e.target.files[0]);
  });

  function formatBytes(bytes, decimals = 2) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
  }

  function handleFile(file) {
    if (!file.type.match('image.*')) {
      alert('SYNTAX ERROR: Please upload a valid image file.');
      return;
    }
    originalFile = file;
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        originalImage = img;
        originalWidth = img.naturalWidth;
        originalHeight = img.naturalHeight;
        aspectRatio = originalWidth / originalHeight;

        widthInput.value = originalWidth;
        heightInput.value = originalHeight;
        scaleSlider.value = 100;
        scaleValue.textContent = '100%';

        originalImgPreview.src = e.target.result;
        origDim.textContent = \`\${originalWidth} × \${originalHeight} px\`;
        origSize.textContent = formatBytes(file.size);

        uploadCard.classList.add('hidden');
        workspace.classList.remove('hidden');

        processImage();
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  }

  lockAspectBtn.addEventListener('click', () => {
    isAspectLocked = !isAspectLocked;
    lockAspectBtn.classList.toggle('active', isAspectLocked);
  });

  widthInput.addEventListener('input', () => {
    if (!originalImage) return;
    let w = parseInt(widthInput.value) || 0;
    if (isAspectLocked && w > 0) {
      let h = Math.round(w / aspectRatio);
      heightInput.value = h;
    }
    scaleSlider.value = Math.round((w / originalWidth) * 100);
    scaleValue.textContent = \`\${scaleSlider.value}%\`;
    processImage();
  });

  heightInput.addEventListener('input', () => {
    if (!originalImage) return;
    let h = parseInt(heightInput.value) || 0;
    if (isAspectLocked && h > 0) {
      let w = Math.round(h * aspectRatio);
      widthInput.value = w;
    }
    scaleSlider.value = Math.round((parseInt(widthInput.value) / originalWidth) * 100);
    scaleValue.textContent = \`\${scaleSlider.value}%\`;
    processImage();
  });

  scaleSlider.addEventListener('input', () => {
    if (!originalImage) return;
    const scale = parseInt(scaleSlider.value) / 100;
    scaleValue.textContent = \`\${scaleSlider.value}%\`;
    
    let w = Math.round(originalWidth * scale);
    let h = Math.round(originalHeight * scale);
    
    widthInput.value = w;
    heightInput.value = h;
    processImage();
  });

  presetBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      if (!originalImage) return;
      presetBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      
      const targetW = parseInt(btn.dataset.w);
      const targetH = parseInt(btn.dataset.h);
      
      widthInput.value = targetW;
      heightInput.value = targetH;
      scaleSlider.value = Math.round((targetW / originalWidth) * 100);
      scaleValue.textContent = \`\${scaleSlider.value}%\`;
      processImage();
    });
  });

  formatSelect.addEventListener('change', () => {
    const format = formatSelect.value;
    if (format === 'image/png') {
      qualityGroup.classList.add('hidden');
    } else {
      qualityGroup.classList.remove('hidden');
    }
    processImage();
  });

  qualitySlider.addEventListener('input', () => {
    qualityValue.textContent = \`\${qualitySlider.value}%\`;
    processImage();
  });

  function processImage() {
    if (!originalImage) return;
    const targetW = parseInt(widthInput.value) || 100;
    const targetH = parseInt(heightInput.value) || 100;
    const format = formatSelect.value;
    const quality = parseInt(qualitySlider.value) / 100;

    previewCanvas.width = targetW;
    previewCanvas.height = targetH;
    const ctx = previewCanvas.getContext('2d');
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(originalImage, 0, 0, targetW, targetH);

    previewCanvas.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      resizedImgPreview.src = url;
      resDim.textContent = \`\${targetW} × \${targetH} px\`;
      resSize.textContent = formatBytes(blob.size);

      const diff = originalFile.size - blob.size;
      const percent = Math.round((Math.abs(diff) / originalFile.size) * 100);
      if (diff > 0) {
        savingsBadge.textContent = \`\${percent}% optimized\`;
      } else {
        savingsBadge.textContent = \`\${percent}% expansion\`;
      }
    }, format, quality);
  }

  resetBtn.addEventListener('click', () => {
    if (!originalImage) return;
    widthInput.value = originalWidth;
    heightInput.value = originalHeight;
    scaleSlider.value = 100;
    scaleValue.textContent = '100%';
    formatSelect.value = 'image/jpeg';
    qualityGroup.classList.remove('hidden');
    qualitySlider.value = 92;
    qualityValue.textContent = '92%';
    presetBtns.forEach(b => b.classList.remove('active'));
    processImage();
  });

  // Futuristic Animated Loading on Download
  downloadBtn.addEventListener('click', () => {
    if (!originalImage || !originalFile) return;

    const targetW = parseInt(widthInput.value) || 100;
    const targetH = parseInt(heightInput.value) || 100;
    const format = formatSelect.value;
    const quality = parseInt(qualitySlider.value) / 100;

    // Show loading HUD
    loadingOverlay.classList.remove('hidden');
    loadingBar.style.width = '15%';
    loadingPercent.textContent = '15%';
    loadingTitle.textContent = 'OPTIMIZING QUANTUM MATRIX';
    loadingSub.textContent = 'ENCODING RESOLUTION & COMPRESSING BYTES...';
    downloadBtn.disabled = true;

    setTimeout(() => {
      loadingBar.style.width = '55%';
      loadingPercent.textContent = '55%';
      loadingSub.textContent = 'GENERATING HIGH-FIDELITY RASTER STREAM...';
    }, 450);

    setTimeout(() => {
      loadingBar.style.width = '88%';
      loadingPercent.textContent = '88%';
      loadingSub.textContent = 'COMPILING FINAL ASSET PAYLOAD...';
    }, 900);

    setTimeout(() => {
      loadingBar.style.width = '100%';
      loadingPercent.textContent = '100%';
      loadingTitle.textContent = 'ENCODING COMPLETE!';
      loadingSub.textContent = 'COMMENCING DIRECT SECTOR DOWNLOAD...';

      previewCanvas.toBlob((blob) => {
        if (!blob) return;
        const url = URL.createObjectURL(blob);
        const ext = format.split('/')[1];
        const baseName = originalFile.name.substring(0, originalFile.name.lastIndexOf('.')) || 'image';
        const fileName = \`\${baseName}-neo-\${targetW}x\${targetH}.\${ext}\`;

        const a = document.createElement('a');
        a.href = url;
        a.download = fileName;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);

        setTimeout(() => {
          loadingOverlay.classList.add('hidden');
          downloadBtn.disabled = false;
        }, 700);
      }, format, quality);
    }, 1450);
  });
});`;
      zip.file("script.js", scriptContent);

      zip.folder("assets");

      await new Promise(r => setTimeout(r, 250));
      setZipDownloadProgress(95);
      setZipDownloadStatus('FINALIZING ZIP CONTAINER...');

      const content = await zip.generateAsync({ type: "blob" });
      const url = URL.createObjectURL(content);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'netronomic-image-resizer-v1.0.0.zip';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      setZipDownloadProgress(100);
      setZipDownloadStatus('ZIP DOWNLOAD READY!');
      setTimeout(() => {
        setIsDownloadingZip(false);
        setZipDownloadProgress(0);
      }, 600);
    } catch (err) {
      console.error(err);
      alert('Failed to generate ZIP archive.');
      setIsDownloadingZip(false);
    }
  };

  return (
    <div className={`min-h-screen ${theme === 'cyberpunk' ? 'bg-[#050b14] text-[#e2e8f0]' : 'bg-[#020804] text-[#ecfdf5]'} font-['Rajdhani'] p-4 md:p-8 relative selection:bg-[#00f0ff]/30`}>
      {/* HUD Background Grid Effect */}
      <div className="fixed inset-0 bg-[linear-gradient(to_right,rgba(0,240,255,0.03)_1px,transparent_1px),linear-gradient(to_bottom,rgba(0,240,255,0.03)_1px,transparent_1px)] bg-[size:32px_32px] pointer-events-none z-0" />

      <div className="max-w-6xl mx-auto relative z-10">
        {/* Top HUD Header */}
        <header className={`flex flex-col md:flex-row items-center justify-between gap-4 mb-8 p-5 rounded-xl border shadow-2xl backdrop-blur-md ${theme === 'cyberpunk' ? 'bg-[#0a1424]/90 border-[#1e3a5f] shadow-[#00f0ff]/5' : 'bg-[#05140a]/90 border-[#064e3b] shadow-[#10b981]/5'}`}>
          <div className="flex items-center gap-3">
            <div className={`p-2.5 rounded-lg border ${theme === 'cyberpunk' ? 'bg-[#00f0ff]/10 border-[#00f0ff] text-[#00f0ff] shadow-[0_0_15px_rgba(0,240,255,0.3)]' : 'bg-[#10b981]/10 border-[#10b981] text-[#10b981] shadow-[0_0_15px_rgba(16,185,129,0.3)]'}`}>
              <Cpu className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-['Orbitron'] text-lg font-bold tracking-wider">NEO-RESIZER HUD</h1>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${theme === 'cyberpunk' ? 'bg-[#00f0ff]/15 text-[#00f0ff] border-[#00f0ff]' : 'bg-[#10b981]/15 text-[#10b981] border-[#10b981]'}`}>
                  v1.0.0
                </span>
              </div>
              <p className="text-[11px] text-slate-400 tracking-widest">NETRONOMIC QUANTUM IMAGE ENGINE</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className={`flex p-1 rounded-lg border ${theme === 'cyberpunk' ? 'bg-[#050b14] border-[#1e3a5f]' : 'bg-[#020804] border-[#064e3b]'}`}>
              <button 
                onClick={() => setActiveTab('app')}
                className={`px-4 py-2 rounded-md text-xs font-['Orbitron'] font-semibold tracking-wide transition-all ${activeTab === 'app' ? (theme === 'cyberpunk' ? 'bg-[#00f0ff] text-[#050b14] shadow-[0_0_15px_rgba(0,240,255,0.4)]' : 'bg-[#10b981] text-[#020804] shadow-[0_0_15px_rgba(16,185,129,0.4)]') : 'text-slate-400 hover:text-slate-200'}`}
              >
                HUD PREVIEW
              </button>
              <button 
                onClick={() => setActiveTab('export')}
                className={`px-4 py-2 rounded-md text-xs font-['Orbitron'] font-semibold tracking-wide transition-all ${activeTab === 'export' ? (theme === 'cyberpunk' ? 'bg-[#00f0ff] text-[#050b14] shadow-[0_0_15px_rgba(0,240,255,0.4)]' : 'bg-[#10b981] text-[#020804] shadow-[0_0_15px_rgba(16,185,129,0.4)]') : 'text-slate-400 hover:text-slate-200'}`}
              >
                ZIP PACKAGE
              </button>
              <button 
                onClick={() => setActiveTab('docs')}
                className={`px-4 py-2 rounded-md text-xs font-['Orbitron'] font-semibold tracking-wide transition-all ${activeTab === 'docs' ? (theme === 'cyberpunk' ? 'bg-[#00f0ff] text-[#050b14] shadow-[0_0_15px_rgba(0,240,255,0.4)]' : 'bg-[#10b981] text-[#020804] shadow-[0_0_15px_rgba(16,185,129,0.4)]') : 'text-slate-400 hover:text-slate-200'}`}
              >
                ADMIN GUIDE
              </button>
            </div>

            <button 
              onClick={() => setTheme(theme === 'cyberpunk' ? 'matrix' : 'cyberpunk')}
              className={`p-2.5 rounded-lg border transition-all ${theme === 'cyberpunk' ? 'bg-[#0a1424] border-[#1e3a5f] text-[#00f0ff] hover:bg-[#1e3a5f]/50' : 'bg-[#05140a] border-[#064e3b] text-[#10b981] hover:bg-[#064e3b]/50'}`}
              title="Toggle HUD Color Mode"
            >
              <Zap className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Tab 1: Live HUD Tool */}
        {activeTab === 'app' && (
          <div className="space-y-6">
            {!imageSrc ? (
              <div className={`p-12 text-center rounded-2xl border-2 border-dashed shadow-2xl relative overflow-hidden ${theme === 'cyberpunk' ? 'bg-[#0a1424]/80 border-[#00f0ff]/30 shadow-[0_0_40px_rgba(0,240,255,0.05)]' : 'bg-[#05140a]/80 border-[#10b981]/30 shadow-[0_0_40px_rgba(16,185,129,0.05)]'}`}>
                {isScanning && (
                  <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#00f0ff]/20 to-transparent animate-pulse pointer-events-none" />
                )}
                <div 
                  className={`max-w-xl mx-auto p-10 rounded-xl border-2 border-dashed cursor-pointer transition-all ${isDragging ? (theme === 'cyberpunk' ? 'border-[#00f0ff] bg-[#00f0ff]/10' : 'border-[#10b981] bg-[#10b981]/10') : theme === 'cyberpunk' ? 'border-[#1e3a5f] bg-[#050b14]/50 hover:border-[#00f0ff]' : 'border-[#064e3b] bg-[#020804]/50 hover:border-[#10b981]'}`}
                  onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setIsDragging(false);
                    if (e.dataTransfer.files?.[0]) handleFile(e.dataTransfer.files[0]);
                  }}
                >
                  <div className={`w-16 h-16 mx-auto mb-4 rounded-full border flex items-center justify-center ${theme === 'cyberpunk' ? 'border-[#00f0ff] text-[#00f0ff] bg-[#00f0ff]/10 shadow-[0_0_20px_rgba(0,240,255,0.3)]' : 'border-[#10b981] text-[#10b981] bg-[#10b981]/10 shadow-[0_0_20px_rgba(16,185,129,0.3)]'}`}>
                    <Upload className="w-8 h-8 animate-bounce" />
                  </div>
                  <h3 className="font-['Orbitron'] text-base font-bold mb-2 tracking-wide">INITIATE NEURAL UPLOAD</h3>
                  <p className="text-xs text-slate-400 mb-6 tracking-wider">DRAG & DROP IMAGE OR BROWSE LOCAL SECTORS (JPG, PNG, WebP)</p>
                  <label className={`inline-flex items-center gap-2 px-6 py-3 font-['Orbitron'] text-xs font-bold tracking-wider rounded-lg cursor-pointer shadow-lg transition-all ${theme === 'cyberpunk' ? 'bg-[#00f0ff] hover:bg-[#00c2d1] text-[#050b14] shadow-[0_0_20px_rgba(0,240,255,0.4)]' : 'bg-[#10b981] hover:bg-[#059669] text-[#020804] shadow-[0_0_20px_rgba(16,185,129,0.4)]'}`}>
                    <span>SELECT IMAGE SECTOR</span>
                    <input type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])} className="hidden" />
                  </label>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Controls Column */}
                <div className={`lg:col-span-6 p-6 rounded-xl border shadow-2xl ${theme === 'cyberpunk' ? 'bg-[#0a1424]/90 border-[#1e3a5f]' : 'bg-[#05140a]/90 border-[#064e3b]'}`}>
                  <h2 className="font-['Orbitron'] text-sm font-bold mb-5 pb-3 border-b border-inherit flex items-center gap-2 tracking-wider">
                    <div className={`w-2 h-2 rounded-full ${theme === 'cyberpunk' ? 'bg-[#00f0ff] shadow-[0_0_8px_#00f0ff]' : 'bg-[#10b981] shadow-[0_0_8px_#10b981]'}`} />
                    RESIZE MATRIX PARAMETERS
                  </h2>

                  {/* Quick Presets */}
                  <div className="mb-5">
                    <label className="block text-[11px] font-bold text-slate-400 mb-2 tracking-wider">QUICK PRESET MATRIX</label>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {presets.map((p) => (
                        <button
                          key={p.label}
                          onClick={() => applyPreset(p)}
                          className={`px-3 py-2 text-xs font-semibold rounded-lg border transition-all truncate ${activePreset === p.label ? (theme === 'cyberpunk' ? 'bg-[#00f0ff]/20 border-[#00f0ff] text-[#00f0ff] shadow-[0_0_10px_rgba(0,240,255,0.2)]' : 'bg-[#10b981]/20 border-[#10b981] text-[#10b981] shadow-[0_0_10px_rgba(16,185,129,0.2)]') : theme === 'cyberpunk' ? 'bg-[#050b14] border-[#1e3a5f] text-slate-300 hover:border-[#00f0ff]' : 'bg-[#020804] border-[#064e3b] text-slate-300 hover:border-[#10b981]'}`}
                        >
                          {p.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Dimensions & Lock */}
                  <div className="flex items-end gap-3 mb-5">
                    <div className="flex-1">
                      <label className="block text-[11px] font-bold text-slate-400 mb-1 tracking-wider">WIDTH (PX)</label>
                      <input 
                        type="number" 
                        value={width} 
                        onChange={(e) => handleWidthChange(parseInt(e.target.value) || 0)}
                        className={`w-full px-4 py-2.5 rounded-lg border text-sm font-bold outline-none transition-all ${theme === 'cyberpunk' ? 'bg-[#050b14] border-[#1e3a5f] text-[#e2e8f0] focus:border-[#00f0ff] focus:shadow-[0_0_15px_rgba(0,240,255,0.3)]' : 'bg-[#020804] border-[#064e3b] text-[#ecfdf5] focus:border-[#10b981] focus:shadow-[0_0_15px_rgba(16,185,129,0.3)]'}`}
                      />
                    </div>
                    <button
                      onClick={() => setIsAspectLocked(!isAspectLocked)}
                      className={`p-3 rounded-lg border transition-all ${isAspectLocked ? (theme === 'cyberpunk' ? 'bg-[#00f0ff]/20 border-[#00f0ff] text-[#00f0ff] shadow-[0_0_10px_rgba(0,240,255,0.3)]' : 'bg-[#10b981]/20 border-[#10b981] text-[#10b981] shadow-[0_0_10px_rgba(16,185,129,0.3)]') : 'bg-[#050b14] border-slate-700 text-slate-500'}`}
                      title={isAspectLocked ? "Unlock Aspect Ratio" : "Lock Aspect Ratio"}
                    >
                      {isAspectLocked ? <Lock className="w-5 h-5" /> : <Unlock className="w-5 h-5" />}
                    </button>
                    <div className="flex-1">
                      <label className="block text-[11px] font-bold text-slate-400 mb-1 tracking-wider">HEIGHT (PX)</label>
                      <input 
                        type="number" 
                        value={height} 
                        onChange={(e) => handleHeightChange(parseInt(e.target.value) || 0)}
                        className={`w-full px-4 py-2.5 rounded-lg border text-sm font-bold outline-none transition-all ${theme === 'cyberpunk' ? 'bg-[#050b14] border-[#1e3a5f] text-[#e2e8f0] focus:border-[#00f0ff] focus:shadow-[0_0_15px_rgba(0,240,255,0.3)]' : 'bg-[#020804] border-[#064e3b] text-[#ecfdf5] focus:border-[#10b981] focus:shadow-[0_0_15px_rgba(16,185,129,0.3)]'}`}
                      />
                    </div>
                  </div>

                  {/* Scale Slider */}
                  <div className="mb-5">
                    <div className="flex justify-between items-center mb-1">
                      <label className="text-[11px] font-bold text-slate-400 tracking-wider">QUANTUM SCALE</label>
                      <span className={`font-['Orbitron'] text-xs font-bold ${theme === 'cyberpunk' ? 'text-[#00f0ff]' : 'text-[#10b981]'}`}>{scale}%</span>
                    </div>
                    <input 
                      type="range" 
                      min="10" 
                      max="200" 
                      value={scale} 
                      onChange={(e) => handleScaleChange(parseInt(e.target.value))}
                      className={`w-full cursor-pointer h-1.5 rounded bg-slate-800 ${theme === 'cyberpunk' ? 'accent-[#00f0ff]' : 'accent-[#10b981]'}`}
                    />
                  </div>

                  {/* Format Selection */}
                  <div className="mb-5">
                    <label className="block text-[11px] font-bold text-slate-400 mb-1 tracking-wider">OUTPUT PROTOCOL (FORMAT)</label>
                    <select 
                      value={format} 
                      onChange={(e) => setFormat(e.target.value)}
                      className={`w-full px-4 py-2.5 rounded-lg border text-sm font-semibold outline-none transition-all ${theme === 'cyberpunk' ? 'bg-[#050b14] border-[#1e3a5f] text-[#e2e8f0] focus:border-[#00f0ff]' : 'bg-[#020804] border-[#064e3b] text-[#ecfdf5] focus:border-[#10b981]'}`}
                    >
                      <option value="image/jpeg">JPEG (.jpg)</option>
                      <option value="image/png">PNG (.png)</option>
                      <option value="image/webp">WebP (.webp)</option>
                    </select>
                  </div>

                  {/* Quality Slider */}
                  {format !== 'image/png' && (
                    <div className="mb-6">
                      <div className="flex justify-between items-center mb-1">
                        <label className="text-[11px] font-bold text-slate-400 tracking-wider">FIDELITY QUALITY</label>
                        <span className={`font-['Orbitron'] text-xs font-bold ${theme === 'cyberpunk' ? 'text-[#00f0ff]' : 'text-[#10b981]'}`}>{quality}%</span>
                      </div>
                      <input 
                        type="range" 
                        min="10" 
                        max="100" 
                        value={quality} 
                        onChange={(e) => setQuality(parseInt(e.target.value))}
                        className={`w-full cursor-pointer h-1.5 rounded bg-slate-800 ${theme === 'cyberpunk' ? 'accent-[#00f0ff]' : 'accent-[#10b981]'}`}
                      />
                    </div>
                  )}

                  <div className="flex gap-3">
                    <button 
                      onClick={() => {
                        setImageSrc(null);
                        setOriginalFile(null);
                      }}
                      className={`flex-1 px-4 py-3 rounded-lg border font-['Orbitron'] text-xs font-bold tracking-wider transition-all ${theme === 'cyberpunk' ? 'border-[#1e3a5f] hover:bg-[#1e3a5f]/40 text-slate-300' : 'border-[#064e3b] hover:bg-[#064e3b]/40 text-slate-300'}`}
                    >
                      NEW UPLOAD
                    </button>
                    <button 
                      onClick={triggerImageDownload}
                      disabled={isDownloadingImage}
                      className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 font-['Orbitron'] text-xs font-bold tracking-wider rounded-lg shadow-xl transition-all cursor-pointer disabled:opacity-50 ${theme === 'cyberpunk' ? 'bg-[#00f0ff] hover:bg-[#00c2d1] text-[#050b14] shadow-[0_0_20px_rgba(0,240,255,0.3)]' : 'bg-[#10b981] hover:bg-[#059669] text-[#020804] shadow-[0_0_20px_rgba(16,185,129,0.3)]'}`}
                    >
                      <Download className="w-4 h-4" />
                      <span>{isDownloadingImage ? 'ENCODING...' : 'DOWNLOAD ASSET'}</span>
                    </button>
                  </div>
                </div>

                {/* Preview Column */}
                <div className={`lg:col-span-6 p-6 rounded-xl border shadow-2xl ${theme === 'cyberpunk' ? 'bg-[#0a1424]/90 border-[#1e3a5f]' : 'bg-[#05140a]/90 border-[#064e3b]'}`}>
                  <h2 className="font-['Orbitron'] text-sm font-bold mb-5 pb-3 border-b border-inherit flex items-center gap-2 tracking-wider">
                    <div className={`w-2 h-2 rounded-full ${theme === 'cyberpunk' ? 'bg-[#00f0ff] shadow-[0_0_8px_#00f0ff]' : 'bg-[#10b981] shadow-[0_0_8px_#10b981]'}`} />
                    HOLOGRAPHIC TELEMETRY
                  </h2>

                  <div className="space-y-4">
                    {/* Original Preview Box */}
                    <div className={`p-4 rounded-lg border ${theme === 'cyberpunk' ? 'bg-[#050b14] border-[#1e3a5f]' : 'bg-[#020804] border-[#064e3b]'}`}>
                      <span className="inline-block px-2.5 py-1 rounded bg-black/80 text-white font-['Orbitron'] text-[10px] font-bold mb-2 tracking-wider">ORIGINAL SECTOR</span>
                      <div className="h-44 flex items-center justify-center overflow-hidden rounded-lg bg-[radial-gradient(circle,rgba(30,58,95,0.2)_0%,rgba(5,11,20,0.8)_100%)] border border-slate-800 mb-2">
                        <img src={imageSrc} alt="Original" className="max-h-full max-w-full object-contain" />
                      </div>
                      <div className="flex justify-between items-center text-xs font-semibold text-slate-400">
                        <span>{originalWidth} × {originalHeight} px</span>
                        <span>{originalFile ? formatBytes(originalFile.size) : '0 KB'}</span>
                      </div>
                    </div>

                    {/* Resized Preview Box */}
                    <div className={`p-4 rounded-lg border ${theme === 'cyberpunk' ? 'bg-[#050b14] border-[#1e3a5f]' : 'bg-[#020804] border-[#064e3b]'}`}>
                      <div className="flex justify-between items-center mb-2">
                        <span className={`inline-block px-2.5 py-1 rounded font-['Orbitron'] text-[10px] font-bold tracking-wider ${theme === 'cyberpunk' ? 'bg-[#00f0ff] text-[#050b14]' : 'bg-[#10b981] text-[#020804]'}`}>PROCESSED ASSET</span>
                        {originalFile && resizedSize > 0 && (
                          <span className="text-[10px] font-['Orbitron'] font-bold px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                            {Math.abs(Math.round(((originalFile.size - resizedSize) / originalFile.size) * 100))}% OPTIMIZED
                          </span>
                        )}
                      </div>
                      <div className="h-44 flex items-center justify-center overflow-hidden rounded-lg bg-[radial-gradient(circle,rgba(30,58,95,0.2)_0%,rgba(5,11,20,0.8)_100%)] border border-slate-800 mb-2">
                        {resizedUrl && <img src={resizedUrl} alt="Resized" className="max-h-full max-w-full object-contain" />}
                      </div>
                      <div className="flex justify-between items-center text-xs font-semibold text-slate-400">
                        <span>{width} × {height} px</span>
                        <span>{formatBytes(resizedSize)}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
            <canvas ref={canvasRef} className="hidden" />
          </div>
        )}

        {/* Tab 2: ZIP Export */}
        {activeTab === 'export' && (
          <div className={`p-8 rounded-xl border shadow-2xl text-center space-y-6 ${theme === 'cyberpunk' ? 'bg-[#0a1424]/90 border-[#1e3a5f]' : 'bg-[#05140a]/90 border-[#064e3b]'}`}>
            <div className={`w-20 h-20 mx-auto rounded-2xl border flex items-center justify-center ${theme === 'cyberpunk' ? 'bg-[#00f0ff]/10 border-[#00f0ff] text-[#00f0ff] shadow-[0_0_25px_rgba(0,240,255,0.3)]' : 'bg-[#10b981]/10 border-[#10b981] text-[#10b981] shadow-[0_0_25px_rgba(16,185,129,0.3)]'}`}>
              <FileArchive className="w-10 h-10 animate-pulse" />
            </div>
            
            <div className="max-w-xl mx-auto space-y-2">
              <h2 className="font-['Orbitron'] text-xl font-bold tracking-wide">NETRONOMIC STORE PACKAGE</h2>
              <p className="text-sm text-slate-400 tracking-wider">
                Download the fully standalone futuristic ZIP archive ready for instant upload into your Netronomic Admin Panel Tool Store.
              </p>
            </div>

            <div className={`max-w-md mx-auto p-4 rounded-lg border text-left text-xs space-y-1.5 font-mono ${theme === 'cyberpunk' ? 'bg-[#050b14] border-[#1e3a5f] text-cyan-400' : 'bg-[#020804] border-[#064e3b] text-emerald-400'}`}>
              <div className="font-bold mb-2">netronomic-image-resizer-v1.0.0.zip structure:</div>
              <div>├── index.html (Futuristic HUD GUI + Loading Modal)</div>
              <div>├── style.css (Cyberpunk / Matrix styling + Animations)</div>
              <div>├── script.js (Canvas processing engine + Download Loader)</div>
              <div>├── README.md (Documentation)</div>
              <div>├── tool-manifest.json (Netronomic Config)</div>
              <div>└── assets/</div>
            </div>

            <div>
              <button 
                onClick={generateAndDownloadZip}
                disabled={isDownloadingZip}
                className={`inline-flex items-center gap-3 px-8 py-4 font-['Orbitron'] text-sm font-bold tracking-wider rounded-xl shadow-2xl transition-all cursor-pointer disabled:opacity-50 ${theme === 'cyberpunk' ? 'bg-[#00f0ff] hover:bg-[#00c2d1] text-[#050b14] shadow-[0_0_30px_rgba(0,240,255,0.4)]' : 'bg-[#10b981] hover:bg-[#059669] text-[#020804] shadow-[0_0_30px_rgba(16,185,129,0.4)]'}`}
              >
                <Download className="w-5 h-5" />
                <span>{isDownloadingZip ? 'COMPILING QUANTUM ARCHIVE...' : 'DOWNLOAD netronomic-image-resizer-v1.0.0.zip'}</span>
              </button>
            </div>

            <div className="pt-4 border-t border-inherit flex items-center justify-center gap-6 text-xs text-slate-400">
              <span className="flex items-center gap-1.5"><ShieldCheck className="w-4 h-4 text-emerald-400" /> 100% Client-Side Privacy</span>
              <span className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> Netronomic Store Certified</span>
            </div>
          </div>
        )}

        {/* Tab 3: Docs & Admin Guide */}
        {activeTab === 'docs' && (
          <div className={`p-8 rounded-xl border shadow-2xl space-y-6 ${theme === 'cyberpunk' ? 'bg-[#0a1424]/90 border-[#1e3a5f]' : 'bg-[#05140a]/90 border-[#064e3b]'}`}>
            <h2 className="font-['Orbitron'] text-lg font-bold flex items-center gap-2 tracking-wide">
              <HelpCircle className={`w-6 h-6 ${theme === 'cyberpunk' ? 'text-[#00f0ff]' : 'text-[#10b981]'}`} />
              Netronomic Tool Store Upload & Deployment Guide
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className={`p-5 rounded-lg border ${theme === 'cyberpunk' ? 'bg-[#050b14] border-[#1e3a5f]' : 'bg-[#020804] border-[#064e3b]'}`}>
                <div className={`w-8 h-8 rounded font-['Orbitron'] font-bold flex items-center justify-center text-xs mb-3 ${theme === 'cyberpunk' ? 'bg-[#00f0ff] text-[#050b14]' : 'bg-[#10b981] text-[#020804]'}`}>01</div>
                <h3 className="font-['Orbitron'] font-bold text-sm mb-1 tracking-wider">DOWNLOAD ZIP</h3>
                <p className="text-xs text-slate-400">
                  Export <code className="text-cyan-400">netronomic-image-resizer-v1.0.0.zip</code> from the ZIP Package tab.
                </p>
              </div>

              <div className={`p-5 rounded-lg border ${theme === 'cyberpunk' ? 'bg-[#050b14] border-[#1e3a5f]' : 'bg-[#020804] border-[#064e3b]'}`}>
                <div className={`w-8 h-8 rounded font-['Orbitron'] font-bold flex items-center justify-center text-xs mb-3 ${theme === 'cyberpunk' ? 'bg-[#00f0ff] text-[#050b14]' : 'bg-[#10b981] text-[#020804]'}`}>02</div>
                <h3 className="font-['Orbitron'] font-bold text-sm mb-1 tracking-wider">ADMIN PANEL</h3>
                <p className="text-xs text-slate-400">
                  Access your Netronomic Admin Dashboard and navigate to **Tool Store &gt; Upload Custom Tool**.
                </p>
              </div>

              <div className={`p-5 rounded-lg border ${theme === 'cyberpunk' ? 'bg-[#050b14] border-[#1e3a5f]' : 'bg-[#020804] border-[#064e3b]'}`}>
                <div className={`w-8 h-8 rounded font-['Orbitron'] font-bold flex items-center justify-center text-xs mb-3 ${theme === 'cyberpunk' ? 'bg-[#00f0ff] text-[#050b14]' : 'bg-[#10b981] text-[#020804]'}`}>03</div>
                <h3 className="font-['Orbitron'] font-bold text-sm mb-1 tracking-wider">DEPLOYMENT</h3>
                <p className="text-xs text-slate-400">
                  Upload the ZIP file. Netronomic automatically parses <code className="text-cyan-400">tool-manifest.json</code> for instant activation.
                </p>
              </div>
            </div>

            <div className="pt-4 border-t border-inherit">
              <h3 className="font-['Orbitron'] text-xs font-bold mb-3 tracking-wider text-slate-300">TOOL MANIFEST CONFIGURATION</h3>
              <pre className={`p-4 rounded-lg text-xs font-mono overflow-x-auto ${theme === 'cyberpunk' ? 'bg-[#050b14] text-cyan-400 border border-[#1e3a5f]' : 'bg-[#020804] text-emerald-400 border border-[#064e3b]'}`}>
{`{
  "id": "image-resizer",
  "name": "Futuristic Image Resizer",
  "category": "Image & Graphics",
  "type": "non-ai",
  "version": "1.0.0",
  "entry": "index.html",
  "description": "High-performance futuristic quantum image resizer with HUD aesthetic, preset matrix, custom aspect ratio locking, format conversion (PNG, JPEG, WebP), loading animations, and instant compression stats.",
  "execution": "browser",
  "requiresAiKey": false
}`}
              </pre>
            </div>
          </div>
        )}
      </div>

      {/* Futuristic HUD Loading Modal on Image Download */}
      {isDownloadingImage && (
        <div className="fixed inset-0 bg-[#050b14]/85 backdrop-blur-md flex items-center justify-center z-50 p-4">
          <div className={`w-full max-w-md p-8 rounded-2xl border shadow-2xl text-center relative animate-in fade-in zoom-in-95 duration-200 ${theme === 'cyberpunk' ? 'bg-[#0a1424] border-[#00f0ff] shadow-[0_0_50px_rgba(0,240,255,0.25)]' : 'bg-[#05140a] border-[#10b981] shadow-[0_0_50px_rgba(16,185,129,0.25)]'}`}>
            <div className="relative w-20 h-20 mx-auto mb-5 flex items-center justify-center">
              <div className={`absolute inset-0 rounded-full border-2 border-dashed animate-spin ${theme === 'cyberpunk' ? 'border-[#00f0ff]/50' : 'border-[#10b981]/50'}`} style={{ animationDuration: '6s' }} />
              <div className={`w-14 h-14 rounded-full border-2 border-t-transparent animate-spin ${theme === 'cyberpunk' ? 'border-[#00f0ff]' : 'border-[#10b981]'}`} style={{ animationDuration: '0.8s' }} />
              <Zap className={`absolute w-6 h-6 animate-pulse ${theme === 'cyberpunk' ? 'text-[#00f0ff]' : 'text-[#10b981]'}`} />
            </div>

            <h3 className="font-['Orbitron'] text-base font-bold tracking-wider mb-2">
              PROCESSING QUANTUM MATRIX
            </h3>
            <p className="text-xs text-slate-400 tracking-wider mb-6">
              {imageDownloadStatus}
            </p>

            {/* Glowing Progress Track */}
            <div className="w-full h-2 rounded-full bg-slate-900 border border-slate-800 overflow-hidden mb-3">
              <div 
                className={`h-full transition-all duration-300 ${theme === 'cyberpunk' ? 'bg-gradient-to-r from-[#00f0ff]/60 to-[#00f0ff] shadow-[0_0_12px_#00f0ff]' : 'bg-gradient-to-r from-[#10b981]/60 to-[#10b981] shadow-[0_0_12px_#10b981]'}`}
                style={{ width: `${imageDownloadProgress}%` }}
              />
            </div>

            <div className="flex justify-between items-center font-['Orbitron'] text-xs font-bold">
              <span className={theme === 'cyberpunk' ? 'text-[#00f0ff]' : 'text-[#10b981]'}>
                {imageDownloadProgress}%
              </span>
              <span className="text-slate-400 text-[10px] tracking-widest animate-pulse">
                TRANSMITTING...
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Futuristic HUD Loading Modal on ZIP Archive Compilation */}
      {isDownloadingZip && (
        <div className="fixed inset-0 bg-[#050b14]/85 backdrop-blur-md flex items-center justify-center z-50 p-4">
          <div className={`w-full max-w-md p-8 rounded-2xl border shadow-2xl text-center relative animate-in fade-in zoom-in-95 duration-200 ${theme === 'cyberpunk' ? 'bg-[#0a1424] border-[#00f0ff] shadow-[0_0_50px_rgba(0,240,255,0.25)]' : 'bg-[#05140a] border-[#10b981] shadow-[0_0_50px_rgba(16,185,129,0.25)]'}`}>
            <div className="relative w-20 h-20 mx-auto mb-5 flex items-center justify-center">
              <div className={`absolute inset-0 rounded-full border-2 border-dashed animate-spin ${theme === 'cyberpunk' ? 'border-[#00f0ff]/50' : 'border-[#10b981]/50'}`} style={{ animationDuration: '6s' }} />
              <div className={`w-14 h-14 rounded-full border-2 border-t-transparent animate-spin ${theme === 'cyberpunk' ? 'border-[#00f0ff]' : 'border-[#10b981]'}`} style={{ animationDuration: '0.8s' }} />
              <FileArchive className={`absolute w-6 h-6 animate-pulse ${theme === 'cyberpunk' ? 'text-[#00f0ff]' : 'text-[#10b981]'}`} />
            </div>

            <h3 className="font-['Orbitron'] text-base font-bold tracking-wider mb-2">
              COMPILING STANDALONE ZIP
            </h3>
            <p className="text-xs text-slate-400 tracking-wider mb-6">
              {zipDownloadStatus}
            </p>

            <div className="w-full h-2 rounded-full bg-slate-900 border border-slate-800 overflow-hidden mb-3">
              <div 
                className={`h-full transition-all duration-300 ${theme === 'cyberpunk' ? 'bg-gradient-to-r from-[#00f0ff]/60 to-[#00f0ff] shadow-[0_0_12px_#00f0ff]' : 'bg-gradient-to-r from-[#10b981]/60 to-[#10b981] shadow-[0_0_12px_#10b981]'}`}
                style={{ width: `${zipDownloadProgress}%` }}
              />
            </div>

            <div className="flex justify-between items-center font-['Orbitron'] text-xs font-bold">
              <span className={theme === 'cyberpunk' ? 'text-[#00f0ff]' : 'text-[#10b981]'}>
                {zipDownloadProgress}%
              </span>
              <span className="text-slate-400 text-[10px] tracking-widest animate-pulse">
                PACKAGING NETRONOMIC ARCHIVE...
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

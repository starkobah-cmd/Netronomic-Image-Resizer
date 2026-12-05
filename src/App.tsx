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
  Moon, 
  Sun, 
  Maximize2, 
  RefreshCw, 
  Sliders, 
  Lock, 
  Unlock,
  Layers,
  HelpCircle,
  Terminal,
  ExternalLink
} from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<'app' | 'export' | 'docs'>('app');
  const [theme, setTheme] = useState<'skyblue' | 'darkcyber'>('skyblue');
  
  // Image tool state for live preview in App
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
  const [quality, setQuality] = useState<number>(90);
  const [resizedUrl, setResizedUrl] = useState<string | null>(null);
  const [resizedSize, setResizedSize] = useState<number>(0);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [activePreset, setActivePreset] = useState<string | null>(null);
  const [isDownloadingZip, setIsDownloadingZip] = useState<boolean>(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const presets = [
    { label: '256 × 256', w: 256, h: 256 },
    { label: '512 × 512', w: 512, h: 512 },
    { label: '1024 × 1024', w: 1024, h: 1024 },
    { label: '1280 × 720', w: 1280, h: 720 },
    { label: '1920 × 1080', w: 1920, h: 1080 },
    { label: '1080 × 1080', w: 1080, h: 1080 },
    { label: '1080 × 1920', w: 1080, h: 1920 },
  ];

  const handleFile = (file: File) => {
    if (!file.type.match('image.*')) {
      alert('Please upload a valid image file (JPG, PNG, WebP).');
      return;
    }
    setOriginalFile(file);
    const reader = new FileReader();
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
      };
      img.src = e.target?.result as string;
    };
    reader.readAsDataURL(file);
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

  const generateAndDownloadZip = async () => {
    setIsDownloadingZip(true);
    try {
      const zip = new JSZip();

      // tool-manifest.json
      const manifest = {
        id: "image-resizer",
        name: "Image Resizer",
        category: "Image & Graphics",
        type: "non-ai",
        version: "1.0.0",
        entry: "index.html",
        description: "Professional standalone image resizer with preset dimensions, aspect ratio locking, format conversion (PNG, JPEG, WebP), quality adjustment, and instant compression statistics.",
        execution: "browser",
        requiresAiKey: false
      };
      zip.file("tool-manifest.json", JSON.stringify(manifest, null, 2));

      // README.md
      const readme = `# Netronomic Image Resizer

A professional, fully standalone client-side Image Resizer tool designed for the Netronomic Tool Store.

## Features
- Drag-and-drop or file picker upload (JPG, JPEG, PNG, WebP)
- Real-time before/after image preview and comparison
- Custom width and height with aspect ratio lock/unlock
- Quick preset dimensions (256x256, 512x512, 1024x1024, 1920x1080, 1280x720, 1080x1080, 1080x1920)
- Resize percentage slider (10% to 200%)
- Output format conversion: PNG, JPEG, WebP
- Adjustable quality slider for JPEG and WebP
- Live file size comparison and size reduction percentage
- 100% client-side processing using HTML5 Canvas API (complete privacy)
- Dual theme support (Sky Blue + White & Dark Cyber)

## Installation & Netronomic Upload
1. Download \`netronomic-image-resizer-v1.0.0.zip\`.
2. Log in to your Netronomic Admin Panel.
3. Navigate to **Tool Store > Upload Custom Tool**.
4. Upload the ZIP package.
5. The tool will be instantly available for users.
`;
      zip.file("README.md", readme);

      // index.html
      const htmlContent = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Image Resizer - Netronomic Tool</title>
  <link rel="stylesheet" href="style.css">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet">
</head>
<body class="theme-skyblue">
  <div class="app-container">
    <header class="header">
      <div class="logo-area">
        <svg class="logo-icon" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><circle cx="8.5" cy="8.5" r="1.5"></circle><polyline points="21 15 16 10 5 21"></polyline></svg>
        <h1>Image Resizer</h1>
        <span class="badge">Netronomic Tool</span>
      </div>
      <div class="header-controls">
        <button id="themeToggle" class="btn-icon" title="Toggle Theme">
          <svg class="sun-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line></svg>
        </button>
      </div>
    </header>

    <main class="main-content">
      <div id="uploadCard" class="card upload-card">
        <div id="dropZone" class="drop-zone">
          <svg class="upload-icon" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="17 8 12 3 7 8"></polyline><line x1="12" y1="3" x2="12" y2="15"></line></svg>
          <h3>Drag and drop your image here</h3>
          <p>Supports JPG, JPEG, PNG, and WebP up to 50MB</p>
          <label class="btn btn-primary file-label">
            Browse Files
            <input type="file" id="fileInput" accept="image/jpeg,image/png,image/webp" hidden>
          </label>
        </div>
      </div>

      <div id="workspace" class="workspace hidden">
        <div class="workspace-grid">
          <div class="card controls-card">
            <h2>Resize Settings</h2>
            <div class="control-group">
              <label>Quick Presets</label>
              <div class="preset-grid">
                <button class="preset-btn" data-w="256" data-h="256">256 × 256</button>
                <button class="preset-btn" data-w="512" data-h="512">512 × 512</button>
                <button class="preset-btn" data-w="1024" data-h="1024">1024 × 1024</button>
                <button class="preset-btn" data-w="1280" data-h="720">1280 × 720</button>
                <button class="preset-btn" data-w="1920" data-h="1080">1920 × 1080</button>
                <button class="preset-btn" data-w="1080" data-h="1080">1080 × 1080</button>
                <button class="preset-btn" data-w="1080" data-h="1920">1080 × 1920</button>
              </div>
            </div>

            <div class="dimensions-row">
              <div class="control-group">
                <label for="widthInput">Width (px)</label>
                <input type="number" id="widthInput" min="1" max="10000">
              </div>
              <button id="lockAspectBtn" class="lock-btn active" title="Toggle Aspect Ratio Lock">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>
              </button>
              <div class="control-group">
                <label for="heightInput">Height (px)</label>
                <input type="number" id="heightInput" min="1" max="10000">
              </div>
            </div>

            <div class="control-group">
              <div class="label-with-value">
                <label for="scaleSlider">Scale Percentage</label>
                <span id="scaleValue">100%</span>
              </div>
              <input type="range" id="scaleSlider" min="10" max="200" value="100" step="5">
            </div>

            <div class="control-group">
              <label for="formatSelect">Output Format</label>
              <select id="formatSelect">
                <option value="image/png">PNG (.png)</option>
                <option value="image/jpeg" selected>JPEG (.jpg)</option>
                <option value="image/webp">WebP (.webp)</option>
              </select>
            </div>

            <div id="qualityGroup" class="control-group">
              <div class="label-with-value">
                <label for="qualitySlider">Image Quality</label>
                <span id="qualityValue">90%</span>
              </div>
              <input type="range" id="qualitySlider" min="10" max="100" value="90">
            </div>

            <div class="action-buttons">
              <button id="resetBtn" class="btn btn-secondary">Reset</button>
              <button id="downloadBtn" class="btn btn-primary">Download Resized Image</button>
            </div>
          </div>

          <div class="card preview-card">
            <h2>Live Preview & Comparison</h2>
            <div class="comparison-container">
              <div class="preview-box">
                <span class="preview-tag">Original</span>
                <div class="img-frame">
                  <img id="originalImgPreview" alt="Original Preview">
                </div>
                <div class="meta-info">
                  <span id="origDim">0 × 0 px</span>
                  <span id="origSize">0 KB</span>
                </div>
              </div>

              <div class="preview-box">
                <span class="preview-tag highlight">Resized</span>
                <div class="img-frame">
                  <canvas id="previewCanvas" class="hidden"></canvas>
                  <img id="resizedImgPreview" alt="Resized Preview">
                </div>
                <div class="meta-info">
                  <span id="resDim">0 × 0 px</span>
                  <span id="resSize">0 KB</span>
                  <span id="savingsBadge" class="savings-badge">0% smaller</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  </div>
  <script src="script.js"></script>
</body>
</html>`;
      zip.file("index.html", htmlContent);

      // style.css
      const cssContent = `:root {
  --bg-primary: #f0f7ff;
  --bg-card: #ffffff;
  --text-primary: #1e293b;
  --text-secondary: #64748b;
  --accent: #0284c7;
  --accent-hover: #0369a1;
  --border: #bae6fd;
  --card-shadow: 0 10px 25px -5px rgba(2, 132, 199, 0.1), 0 8px 10px -6px rgba(2, 132, 199, 0.1);
  --radius: 16px;
  --transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
}

body.theme-darkcyber {
  --bg-primary: #090d16;
  --bg-card: #131c31;
  --text-primary: #f8fafc;
  --text-secondary: #94a3b8;
  --accent: #38bdf8;
  --accent-hover: #0ea5e9;
  --border: #1e293b;
  --card-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.5);
}

* {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

body {
  font-family: 'Inter', system-ui, -apple-system, sans-serif;
  background-color: var(--bg-primary);
  color: var(--text-primary);
  min-height: 100vh;
  transition: var(--transition);
  padding: 24px;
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
}

.logo-area {
  display: flex;
  align-items: center;
  gap: 12px;
}

.logo-icon {
  color: var(--accent);
}

.header h1 {
  font-size: 1.25rem;
  font-weight: 700;
}

.badge {
  background: rgba(2, 132, 199, 0.12);
  color: var(--accent);
  font-size: 0.75rem;
  font-weight: 600;
  padding: 4px 10px;
  border-radius: 20px;
}

.btn-icon {
  background: transparent;
  border: 1px solid var(--border);
  color: var(--text-primary);
  width: 40px;
  height: 40px;
  border-radius: 10px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: var(--transition);
}

.btn-icon:hover {
  background: var(--border);
}

.card {
  background: var(--bg-card);
  border-radius: var(--radius);
  padding: 24px;
  box-shadow: var(--card-shadow);
  border: 1px solid var(--border);
  transition: var(--transition);
}

.upload-card {
  text-align: center;
  padding: 64px 24px;
}

.drop-zone {
  border: 2px dashed var(--border);
  border-radius: var(--radius);
  padding: 48px 24px;
  transition: var(--transition);
  background: rgba(2, 132, 199, 0.02);
}

.drop-zone.dragover {
  border-color: var(--accent);
  background: rgba(2, 132, 199, 0.08);
}

.upload-icon {
  color: var(--accent);
  margin-bottom: 16px;
}

.drop-zone h3 {
  font-size: 1.15rem;
  font-weight: 600;
  margin-bottom: 8px;
}

.drop-zone p {
  color: var(--text-secondary);
  font-size: 0.875rem;
  margin-bottom: 24px;
}

.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 10px 20px;
  font-size: 0.9375rem;
  font-weight: 600;
  border-radius: 10px;
  cursor: pointer;
  border: none;
  transition: var(--transition);
  text-decoration: none;
}

.btn-primary {
  background: var(--accent);
  color: #ffffff;
}

.btn-primary:hover {
  background: var(--accent-hover);
  transform: translateY(-1px);
}

.btn-secondary {
  background: transparent;
  border: 1px solid var(--border);
  color: var(--text-primary);
}

.btn-secondary:hover {
  background: var(--border);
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
  font-size: 1.1rem;
  font-weight: 600;
  margin-bottom: 20px;
  padding-bottom: 10px;
  border-bottom: 1px solid var(--border);
}

.control-group {
  margin-bottom: 18px;
}

.control-group label {
  display: block;
  font-size: 0.8125rem;
  font-weight: 500;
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
  font-size: 0.8125rem;
  font-weight: 600;
  color: var(--accent);
}

input[type="number"], select {
  width: 100%;
  padding: 10px 14px;
  background: var(--bg-primary);
  border: 1px solid var(--border);
  border-radius: 10px;
  color: var(--text-primary);
  font-size: 0.9375rem;
  outline: none;
  transition: var(--transition);
}

input[type="number"]:focus, select:focus {
  border-color: var(--accent);
  box-shadow: 0 0 0 3px rgba(2, 132, 199, 0.15);
}

input[type="range"] {
  width: 100%;
  accent-color: var(--accent);
  cursor: pointer;
}

.preset-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
}

.preset-btn {
  background: var(--bg-primary);
  border: 1px solid var(--border);
  color: var(--text-primary);
  padding: 8px;
  font-size: 0.75rem;
  font-weight: 500;
  border-radius: 8px;
  cursor: pointer;
  transition: var(--transition);
}

.preset-btn:hover, .preset-btn.active {
  background: var(--accent);
  color: #fff;
  border-color: var(--accent);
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
  width: 42px;
  height: 42px;
  border-radius: 10px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: var(--transition);
  flex-shrink: 0;
}

.lock-btn.active {
  background: rgba(2, 132, 199, 0.12);
  color: var(--accent);
  border-color: var(--accent);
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
  border-radius: 12px;
  padding: 16px;
  position: relative;
}

.preview-tag {
  position: absolute;
  top: 24px;
  left: 24px;
  background: rgba(0, 0, 0, 0.6);
  color: #fff;
  font-size: 0.7rem;
  font-weight: 600;
  padding: 4px 10px;
  border-radius: 6px;
  backdrop-filter: blur(4px);
}

.preview-tag.highlight {
  background: var(--accent);
}

.img-frame {
  width: 100%;
  height: 200px;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  border-radius: 8px;
  background: repeating-conic-gradient(#80808020 0% 25%, transparent 0% 50%);
  background-size: 16px 16px;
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
  font-size: 0.8125rem;
  color: var(--text-secondary);
}

.savings-badge {
  background: #10b98120;
  color: #10b981;
  font-weight: 600;
  padding: 2px 8px;
  border-radius: 6px;
}

.hidden {
  display: none !important;
}
`;
      zip.file("style.css", cssContent);

      // script.js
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

  let originalImage = null;
  let originalFile = null;
  let aspectRatio = 1;
  let isAspectLocked = true;
  let originalWidth = 0;
  let originalHeight = 0;

  themeToggle.addEventListener('click', () => {
    if (document.body.classList.contains('theme-skyblue')) {
      document.body.classList.replace('theme-skyblue', 'theme-darkcyber');
    } else {
      document.body.classList.replace('theme-darkcyber', 'theme-skyblue');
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
      alert('Please upload a valid image file (JPG, PNG, WebP).');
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
        savingsBadge.textContent = \`\${percent}% smaller\`;
        savingsBadge.style.color = '#10b981';
        savingsBadge.style.background = '#10b98120';
      } else {
        savingsBadge.textContent = \`\${percent}% larger\`;
        savingsBadge.style.color = '#f59e0b';
        savingsBadge.style.background = '#f59e0b20';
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
    qualitySlider.value = 90;
    qualityValue.textContent = '90%';
    presetBtns.forEach(b => b.classList.remove('active'));
    processImage();
  });

  downloadBtn.addEventListener('click', () => {
    const targetW = parseInt(widthInput.value) || 100;
    const targetH = parseInt(heightInput.value) || 100;
    const format = formatSelect.value;
    const quality = parseInt(qualitySlider.value) / 100;

    previewCanvas.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const ext = format.split('/')[1];
      const baseName = originalFile.name.substring(0, originalFile.name.lastIndexOf('.')) || 'image';
      const fileName = \`\${baseName}-\${targetW}x\${targetH}.\${ext}\`;

      const a = document.createElement('a');
      a.href = url;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }, format, quality);
  });
});`;
      zip.file("script.js", scriptContent);

      // assets/ folder
      zip.folder("assets");

      const content = await zip.generateAsync({ type: "blob" });
      const url = URL.createObjectURL(content);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'netronomic-image-resizer-v1.0.0.zip';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error(err);
      alert('Failed to generate ZIP archive.');
    } finally {
      setIsDownloadingZip(false);
    }
  };

  return (
    <div className={`min-h-screen ${theme === 'skyblue' ? 'bg-[#f0f7ff] text-[#1e293b]' : 'bg-[#090d16] text-[#f8fafc]'} transition-colors duration-300 font-sans p-4 md:p-8`}>
      <div className="max-w-6xl mx-auto">
        {/* Top Navbar */}
        <header className={`flex flex-col md:flex-row items-center justify-between gap-4 mb-8 p-5 rounded-2xl border shadow-lg ${theme === 'skyblue' ? 'bg-white border-[#bae6fd]' : 'bg-[#131c31] border-[#1e293b]'}`}>
          <div className="flex items-center gap-3">
            <div className={`p-2.5 rounded-xl ${theme === 'skyblue' ? 'bg-[#0284c7]/10 text-[#0284c7]' : 'bg-[#38bdf8]/10 text-[#38bdf8]'}`}>
              <ImageIcon className="w-7 h-7" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold tracking-tight">Netronomic Image Resizer</h1>
                <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${theme === 'skyblue' ? 'bg-[#0284c7]/10 text-[#0284c7]' : 'bg-[#38bdf8]/10 text-[#38bdf8]'}`}>
                  v1.0.0
                </span>
              </div>
              <p className={`text-xs ${theme === 'skyblue' ? 'text-slate-500' : 'text-slate-400'}`}>
                Standalone Client-Side Tool for Netronomic Tool Store
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className={`flex p-1 rounded-xl border ${theme === 'skyblue' ? 'bg-slate-50 border-slate-200' : 'bg-slate-900 border-slate-800'}`}>
              <button 
                onClick={() => setActiveTab('app')}
                className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all ${activeTab === 'app' ? 'bg-[#0284c7] text-white shadow' : 'text-slate-500 hover:text-slate-700'}`}
              >
                Live Tool Preview
              </button>
              <button 
                onClick={() => setActiveTab('export')}
                className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all ${activeTab === 'export' ? 'bg-[#0284c7] text-white shadow' : 'text-slate-500 hover:text-slate-700'}`}
              >
                ZIP Package & Export
              </button>
              <button 
                onClick={() => setActiveTab('docs')}
                className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all ${activeTab === 'docs' ? 'bg-[#0284c7] text-white shadow' : 'text-slate-500 hover:text-slate-700'}`}
              >
                Docs & Admin Guide
              </button>
            </div>

            <button 
              onClick={() => setTheme(theme === 'skyblue' ? 'darkcyber' : 'skyblue')}
              className={`p-2.5 rounded-xl border transition-all ${theme === 'skyblue' ? 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100' : 'bg-slate-800 border-slate-700 text-slate-200 hover:bg-slate-700'}`}
              title="Toggle Theme"
            >
              {theme === 'skyblue' ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
            </button>
          </div>
        </header>

        {/* Tab 1: Live Tool Preview */}
        {activeTab === 'app' && (
          <div className="space-y-6">
            {!imageSrc ? (
              <div className={`p-12 text-center rounded-3xl border-2 border-dashed shadow-xl transition-all ${theme === 'skyblue' ? 'bg-white border-[#0284c7]/30' : 'bg-[#131c31] border-[#38bdf8]/30'}`}>
                <div 
                  className={`max-w-xl mx-auto p-10 rounded-2xl border-2 border-dashed cursor-pointer transition-all ${isDragging ? 'border-[#0284c7] bg-[#0284c7]/5' : theme === 'skyblue' ? 'border-sky-200 bg-sky-50/50 hover:bg-sky-50' : 'border-slate-800 bg-slate-900/50 hover:bg-slate-900'}`}
                  onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setIsDragging(false);
                    if (e.dataTransfer.files?.[0]) handleFile(e.dataTransfer.files[0]);
                  }}
                >
                  <Upload className={`w-12 h-12 mx-auto mb-4 ${theme === 'skyblue' ? 'text-[#0284c7]' : 'text-[#38bdf8]'}`} />
                  <h3 className="text-lg font-semibold mb-2">Drag and drop your image here</h3>
                  <p className={`text-sm mb-6 ${theme === 'skyblue' ? 'text-slate-500' : 'text-slate-400'}`}>
                    Supports JPG, JPEG, PNG, and WebP up to 50MB
                  </p>
                  <label className="inline-flex items-center gap-2 px-6 py-3 bg-[#0284c7] hover:bg-[#0369a1] text-white font-semibold rounded-xl cursor-pointer shadow-lg shadow-sky-500/20 transition-all">
                    <span>Browse Files</span>
                    <input type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])} className="hidden" />
                  </label>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Controls Column */}
                <div className={`lg:col-span-6 p-6 rounded-3xl border shadow-xl ${theme === 'skyblue' ? 'bg-white border-[#bae6fd]' : 'bg-[#131c31] border-[#1e293b]'}`}>
                  <h2 className="text-lg font-semibold mb-4 pb-3 border-b border-inherit flex items-center gap-2">
                    <Sliders className="w-5 h-5 text-[#0284c7]" />
                    Resize Settings
                  </h2>

                  {/* Quick Presets */}
                  <div className="mb-5">
                    <label className="block text-xs font-medium text-slate-400 mb-2">Quick Presets</label>
                    <div className="grid grid-cols-3 gap-2">
                      {presets.map((p) => (
                        <button
                          key={p.label}
                          onClick={() => applyPreset(p)}
                          className={`px-3 py-2 text-xs font-semibold rounded-xl border transition-all ${activePreset === p.label ? 'bg-[#0284c7] text-white border-[#0284c7]' : theme === 'skyblue' ? 'bg-sky-50/50 border-sky-100 hover:bg-sky-100/50 text-slate-700' : 'bg-slate-900 border-slate-800 hover:bg-slate-800 text-slate-200'}`}
                        >
                          {p.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Dimensions & Lock */}
                  <div className="flex items-end gap-3 mb-5">
                    <div className="flex-1">
                      <label className="block text-xs font-medium text-slate-400 mb-1">Width (px)</label>
                      <input 
                        type="number" 
                        value={width} 
                        onChange={(e) => handleWidthChange(parseInt(e.target.value) || 0)}
                        className={`w-full px-4 py-2.5 rounded-xl border text-sm font-medium outline-none focus:ring-2 focus:ring-[#0284c7] ${theme === 'skyblue' ? 'bg-sky-50/30 border-sky-200 text-slate-800' : 'bg-slate-900 border-slate-800 text-slate-100'}`}
                      />
                    </div>
                    <button
                      onClick={() => setIsAspectLocked(!isAspectLocked)}
                      className={`p-3 rounded-xl border transition-all ${isAspectLocked ? 'bg-[#0284c7]/10 border-[#0284c7] text-[#0284c7]' : theme === 'skyblue' ? 'bg-slate-100 border-slate-200 text-slate-400' : 'bg-slate-800 border-slate-700 text-slate-400'}`}
                      title={isAspectLocked ? "Unlock Aspect Ratio" : "Lock Aspect Ratio"}
                    >
                      {isAspectLocked ? <Lock className="w-5 h-5" /> : <Unlock className="w-5 h-5" />}
                    </button>
                    <div className="flex-1">
                      <label className="block text-xs font-medium text-slate-400 mb-1">Height (px)</label>
                      <input 
                        type="number" 
                        value={height} 
                        onChange={(e) => handleHeightChange(parseInt(e.target.value) || 0)}
                        className={`w-full px-4 py-2.5 rounded-xl border text-sm font-medium outline-none focus:ring-2 focus:ring-[#0284c7] ${theme === 'skyblue' ? 'bg-sky-50/30 border-sky-200 text-slate-800' : 'bg-slate-900 border-slate-800 text-slate-100'}`}
                      />
                    </div>
                  </div>

                  {/* Scale Slider */}
                  <div className="mb-5">
                    <div className="flex justify-between items-center mb-1">
                      <label className="text-xs font-medium text-slate-400">Scale Percentage</label>
                      <span className="text-xs font-bold text-[#0284c7]">{scale}%</span>
                    </div>
                    <input 
                      type="range" 
                      min="10" 
                      max="200" 
                      value={scale} 
                      onChange={(e) => handleScaleChange(parseInt(e.target.value))}
                      className="w-full accent-[#0284c7] cursor-pointer"
                    />
                  </div>

                  {/* Format Selection */}
                  <div className="mb-5">
                    <label className="block text-xs font-medium text-slate-400 mb-1">Output Format</label>
                    <select 
                      value={format} 
                      onChange={(e) => setFormat(e.target.value)}
                      className={`w-full px-4 py-2.5 rounded-xl border text-sm font-medium outline-none focus:ring-2 focus:ring-[#0284c7] ${theme === 'skyblue' ? 'bg-sky-50/30 border-sky-200 text-slate-800' : 'bg-slate-900 border-slate-800 text-slate-100'}`}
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
                        <label className="text-xs font-medium text-slate-400">Image Quality</label>
                        <span className="text-xs font-bold text-[#0284c7]">{quality}%</span>
                      </div>
                      <input 
                        type="range" 
                        min="10" 
                        max="100" 
                        value={quality} 
                        onChange={(e) => setQuality(parseInt(e.target.value))}
                        className="w-full accent-[#0284c7] cursor-pointer"
                      />
                    </div>
                  )}

                  <div className="flex gap-3">
                    <button 
                      onClick={() => {
                        setImageSrc(null);
                        setOriginalFile(null);
                      }}
                      className={`flex-1 px-4 py-3 rounded-xl border font-semibold text-sm transition-all ${theme === 'skyblue' ? 'border-slate-200 hover:bg-slate-100 text-slate-700' : 'border-slate-700 hover:bg-slate-800 text-slate-200'}`}
                    >
                      Upload New Image
                    </button>
                    <a 
                      href={resizedUrl || '#'} 
                      download={`resized-${width}x${height}.${format.split('/')[1]}`}
                      className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-[#0284c7] hover:bg-[#0369a1] text-white font-semibold rounded-xl shadow-lg shadow-sky-500/20 transition-all text-sm"
                    >
                      <Download className="w-4 h-4" />
                      <span>Download</span>
                    </a>
                  </div>
                </div>

                {/* Preview Column */}
                <div className={`lg:col-span-6 p-6 rounded-3xl border shadow-xl ${theme === 'skyblue' ? 'bg-white border-[#bae6fd]' : 'bg-[#131c31] border-[#1e293b]'}`}>
                  <h2 className="text-lg font-semibold mb-4 pb-3 border-b border-inherit flex items-center gap-2">
                    <Maximize2 className="w-5 h-5 text-[#0284c7]" />
                    Before & After Comparison
                  </h2>

                  <div className="space-y-4">
                    {/* Original Preview Box */}
                    <div className={`p-4 rounded-2xl border ${theme === 'skyblue' ? 'bg-sky-50/40 border-sky-100' : 'bg-slate-900 border-slate-800'}`}>
                      <span className="inline-block px-2.5 py-1 rounded bg-black/60 text-white text-[10px] font-bold mb-2">ORIGINAL</span>
                      <div className="h-44 flex items-center justify-center overflow-hidden rounded-xl bg-checkerboard mb-2">
                        <img src={imageSrc} alt="Original" className="max-h-full max-w-full object-contain" />
                      </div>
                      <div className="flex justify-between items-center text-xs font-medium text-slate-400">
                        <span>{originalWidth} × {originalHeight} px</span>
                        <span>{originalFile ? formatBytes(originalFile.size) : '0 KB'}</span>
                      </div>
                    </div>

                    {/* Resized Preview Box */}
                    <div className={`p-4 rounded-2xl border ${theme === 'skyblue' ? 'bg-sky-50/40 border-sky-100' : 'bg-slate-900 border-slate-800'}`}>
                      <div className="flex justify-between items-center mb-2">
                        <span className="inline-block px-2.5 py-1 rounded bg-[#0284c7] text-white text-[10px] font-bold">RESIZED</span>
                        {originalFile && resizedSize > 0 && (
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${originalFile.size > resizedSize ? 'bg-emerald-500/10 text-emerald-500' : 'bg-amber-500/10 text-amber-500'}`}>
                            {Math.abs(Math.round(((originalFile.size - resizedSize) / originalFile.size) * 100))}% {originalFile.size > resizedSize ? 'smaller' : 'larger'}
                          </span>
                        )}
                      </div>
                      <div className="h-44 flex items-center justify-center overflow-hidden rounded-xl bg-checkerboard mb-2">
                        {resizedUrl && <img src={resizedUrl} alt="Resized" className="max-h-full max-w-full object-contain" />}
                      </div>
                      <div className="flex justify-between items-center text-xs font-medium text-slate-400">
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

        {/* Tab 2: ZIP Package & Export */}
        {activeTab === 'export' && (
          <div className={`p-8 rounded-3xl border shadow-xl text-center space-y-6 ${theme === 'skyblue' ? 'bg-white border-[#bae6fd]' : 'bg-[#131c31] border-[#1e293b]'}`}>
            <div className="w-20 h-20 mx-auto rounded-3xl bg-[#0284c7]/10 flex items-center justify-center text-[#0284c7]">
              <FileArchive className="w-10 h-10" />
            </div>
            
            <div className="max-w-xl mx-auto space-y-2">
              <h2 className="text-2xl font-bold">Download Netronomic Tool Package</h2>
              <p className={`text-sm ${theme === 'skyblue' ? 'text-slate-500' : 'text-slate-400'}`}>
                Get the complete standalone ZIP package ready for upload into your Netronomic Admin Panel Tool Store. Contains all HTML5, CSS3, Vanilla JS, and manifest files.
              </p>
            </div>

            <div className={`max-w-md mx-auto p-4 rounded-2xl border text-left text-xs space-y-2 font-mono ${theme === 'skyblue' ? 'bg-sky-50/50 border-sky-100 text-slate-700' : 'bg-slate-900 border-slate-800 text-slate-300'}`}>
              <div className="font-bold text-[#0284c7] mb-1">netronomic-image-resizer-v1.0.0.zip structure:</div>
              <div>├── index.html</div>
              <div>├── style.css</div>
              <div>├── script.js</div>
              <div>├── README.md</div>
              <div>├── tool-manifest.json</div>
              <div>└── assets/</div>
            </div>

            <div>
              <button 
                onClick={generateAndDownloadZip}
                disabled={isDownloadingZip}
                className="inline-flex items-center gap-3 px-8 py-4 bg-[#0284c7] hover:bg-[#0369a1] text-white font-bold rounded-2xl shadow-xl shadow-sky-500/25 transition-all text-base cursor-pointer disabled:opacity-50"
              >
                <Download className="w-5 h-5" />
                <span>{isDownloadingZip ? 'Generating ZIP Archive...' : 'Download netronomic-image-resizer-v1.0.0.zip'}</span>
              </button>
            </div>

            <div className="pt-4 border-t border-inherit flex items-center justify-center gap-6 text-xs text-slate-400">
              <span className="flex items-center gap-1.5"><ShieldCheck className="w-4 h-4 text-emerald-500" /> 100% Client-Side Privacy</span>
              <span className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-emerald-500" /> Netronomic Tool Store Compatible</span>
            </div>
          </div>
        )}

        {/* Tab 3: Docs & Admin Guide */}
        {activeTab === 'docs' && (
          <div className={`p-8 rounded-3xl border shadow-xl space-y-6 ${theme === 'skyblue' ? 'bg-white border-[#bae6fd]' : 'bg-[#131c31] border-[#1e293b]'}`}>
            <h2 className="text-xl font-bold flex items-center gap-2">
              <HelpCircle className="w-6 h-6 text-[#0284c7]" />
              Netronomic Tool Store Upload & Integration Guide
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className={`p-5 rounded-2xl border ${theme === 'skyblue' ? 'bg-sky-50/30 border-sky-100' : 'bg-slate-900 border-slate-800'}`}>
                <div className="w-8 h-8 rounded-xl bg-[#0284c7] text-white font-bold flex items-center justify-center text-sm mb-3">1</div>
                <h3 className="font-semibold text-sm mb-1">Download ZIP</h3>
                <p className={`text-xs ${theme === 'skyblue' ? 'text-slate-500' : 'text-slate-400'}`}>
                  Click the export tab to download the exact <code className="text-[#0284c7]">netronomic-image-resizer-v1.0.0.zip</code> package.
                </p>
              </div>

              <div className={`p-5 rounded-2xl border ${theme === 'skyblue' ? 'bg-sky-50/30 border-sky-100' : 'bg-slate-900 border-slate-800'}`}>
                <div className="w-8 h-8 rounded-xl bg-[#0284c7] text-white font-bold flex items-center justify-center text-sm mb-3">2</div>
                <h3 className="font-semibold text-sm mb-1">Open Admin Panel</h3>
                <p className={`text-xs ${theme === 'skyblue' ? 'text-slate-500' : 'text-slate-400'}`}>
                  Log in to your Netronomic Admin Dashboard and navigate to the **Tool Store** management section.
                </p>
              </div>

              <div className={`p-5 rounded-2xl border ${theme === 'skyblue' ? 'bg-sky-50/30 border-sky-100' : 'bg-slate-900 border-slate-800'}`}>
                <div className="w-8 h-8 rounded-xl bg-[#0284c7] text-white font-bold flex items-center justify-center text-sm mb-3">3</div>
                <h3 className="font-semibold text-sm mb-1">Upload & Deploy</h3>
                <p className={`text-xs ${theme === 'skyblue' ? 'text-slate-500' : 'text-slate-400'}`}>
                  Upload the ZIP file. Netronomic will read <code className="text-[#0284c7]">tool-manifest.json</code> and make the tool live instantly.
                </p>
              </div>
            </div>

            <div className="pt-4 border-t border-inherit">
              <h3 className="font-semibold text-sm mb-3">Tool Manifest Configuration (<code className="text-[#0284c7]">tool-manifest.json</code>)</h3>
              <pre className={`p-4 rounded-xl text-xs font-mono overflow-x-auto ${theme === 'skyblue' ? 'bg-sky-50/80 text-slate-800' : 'bg-slate-900 text-slate-200'}`}>
{`{
  "id": "image-resizer",
  "name": "Image Resizer",
  "category": "Image & Graphics",
  "type": "non-ai",
  "version": "1.0.0",
  "entry": "index.html",
  "description": "Professional standalone image resizer with preset dimensions, aspect ratio locking, format conversion (PNG, JPEG, WebP), quality adjustment, and instant compression statistics.",
  "execution": "browser",
  "requiresAiKey": false
}`}
              </pre>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

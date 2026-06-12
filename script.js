const imageCanvas = document.querySelector("#image-canvas");
const filterContainer = document.querySelector(".filters");
const imgInput = document.querySelector("#image-input");
const placeholder = document.querySelector("#placeholder");
const canvasCtx = imageCanvas.getContext("2d");

const DeleteBtn = document.querySelector("#delete-btn");
const ResetBtn = document.querySelector("#reset-btn");
const DownloadBtn = document.querySelector("#download-btn");
const presetContainer = document.querySelector(".presets");

const spanG = document.querySelector("#pan");

let img = null;

DownloadBtn.disabled = true;
ResetBtn.disabled = true;
DeleteBtn.disabled = true;

const defaultFilters = {
  brightness: { value: 100, min: 0, max: 200, unit: "%" },
  contrast: { value: 100, min: 0, max: 200, unit: "%" },
  saturation: { value: 100, min: 0, max: 200, unit: "%" },
  hueRotation: { value: 0, min: 0, max: 360, unit: "°" },
  blur: { value: 0, min: 0, max: 20, unit: "px" },
  grayscale: { value: 0, min: 0, max: 100, unit: "%" },
  sepia: { value: 0, min: 0, max: 100, unit: "%" },
  opacity: { value: 100, min: 0, max: 100, unit: "%" },
  invert: { value: 0, min: 0, max: 100, unit: "%" },
};

let filters = structuredClone(defaultFilters);

const presets = {
  drama: {
    brightness: 95,
    contrast: 170,
    saturation: 130,
    hueRotation: 0,
    blur: 0,
    grayscale: 0,
    sepia: 0,
    opacity: 100,
    invert: 0,
  },
  pencilSketch: {
    brightness: 132,
    contrast: 17,
    saturation: 148,
    hueRotation: 254,
    blur: 1,
    grayscale: 100,
    sepia: 24,
    opacity: 100,
    invert: 7,
  },
  vintage: {
    brightness: 110,
    contrast: 120,
    saturation: 80,
    hueRotation: 0,
    blur: 0,
    grayscale: 10,
    sepia: 60,
    opacity: 100,
    invert: 0,
  },
  oldSchool: {
    brightness: 105,
    contrast: 115,
    saturation: 75,
    hueRotation: -10,
    blur: 0,
    grayscale: 15,
    sepia: 45,
    opacity: 100,
    invert: 0,
  },
  cyberpunk: {
    brightness: 120,
    contrast: 150,
    saturation: 180,
    hueRotation: 60,
    blur: 0,
    grayscale: 0,
    sepia: 0,
    opacity: 100,
    invert: 0,
  },
  softGlow: {
    brightness: 115,
    contrast: 90,
    saturation: 120,
    hueRotation: 10,
    blur: 3,
    grayscale: 0,
    sepia: 5,
    opacity: 100,
    invert: 0,
  },
  noir: {
    brightness: 90,
    contrast: 180,
    saturation: 0,
    hueRotation: 0,
    blur: 0,
    grayscale: 100,
    sepia: 0,
    opacity: 100,
    invert: 0,
  },
  warmSunset: {
    brightness: 115,
    contrast: 110,
    saturation: 140,
    hueRotation: -20,
    blur: 0,
    grayscale: 0,
    sepia: 25,
    opacity: 100,
    invert: 0,
  },
  coolTone: {
    brightness: 105,
    contrast: 110,
    saturation: 120,
    hueRotation: 20,
    blur: 0,
    grayscale: 0,
    sepia: 0,
    opacity: 100,
    invert: 0,
  },
  faded: {
    brightness: 110,
    contrast: 70,
    saturation: 70,
    hueRotation: 0,
    blur: 1,
    grayscale: 10,
    sepia: 10,
    opacity: 100,
    invert: 0,
  },
  retroPop: {
    brightness: 120,
    contrast: 130,
    saturation: 160,
    hueRotation: -5,
    blur: 0,
    grayscale: 0,
    sepia: 20,
    opacity: 100,
    invert: 0,
  },
};

imgInput.addEventListener("change", (event) => {
  const file = event.target.files[0];
  if (!file) return;

  img = new Image();
  img.src = URL.createObjectURL(file);

  img.onload = () => {
    imageCanvas.width = img.width;
    imageCanvas.height = img.height;

    imageCanvas.style.display = "block";
    placeholder.style.display = "none";

    DownloadBtn.disabled = false;
    ResetBtn.disabled = false;
    DeleteBtn.disabled = false;

    applyFilters();
  };
});

DeleteBtn.addEventListener("click", () => {
  img = null;

  imageCanvas.width = 0;
  imageCanvas.height = 0;

  imageCanvas.style.display = "none";
  placeholder.style.display = "flex";

  filters = structuredClone(defaultFilters);
  filterContainer.innerHTML = "";
  addFilters();

  document
    .querySelectorAll(".presets .btn")
    .forEach((btn) => btn.classList.remove("active"));

  DownloadBtn.disabled = true;
  ResetBtn.disabled = true;
  DeleteBtn.disabled = true;
});

ResetBtn.addEventListener("click", () => {
  filters = structuredClone(defaultFilters);

  filterContainer.innerHTML = "";
  addFilters();

  document
    .querySelectorAll(".presets .btn")
    .forEach((btn) => btn.classList.remove("active"));

  applyFilters();
});

DownloadBtn.addEventListener("click", () => {
  if (!img) return;

  imageCanvas.toBlob((blob) => {
    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = "edited-image.png";

    link.click();

    URL.revokeObjectURL(url);
  });
});

function createFilterElement(name, unit, value, min, max) {
  const filter = document.createElement("div");
  filter.classList.add("filter");

  filter.innerHTML = `
    <div class="filter-header">
      <label for="${name}">${name}</label>
      <span>${value}${unit}</span>
    </div>
    <input type="range" min="${min}" max="${max}" value="${value}">
  `;

  const input = filter.querySelector("input");
  const span = filter.querySelector("span");

  input.addEventListener("input", (event) => {
    if (!img) {
      alert("Please upload an image");
      event.target.value = filters[name].value;
      return;
    }

    filters[name].value = Number(event.target.value);
    spanG.textContent="";
    applyFilters();
  });

  return filter;
}

function addFilters() {
  Object.keys(filters).forEach((key) => {
    const { value, min, max, unit } = filters[key];
    const filterEl = createFilterElement(key, unit, value, min, max);
    filterContainer.appendChild(filterEl);
  });
}

function applyFilters() {
  if (!img) return;

  canvasCtx.clearRect(0, 0, imageCanvas.width, imageCanvas.height);

  canvasCtx.filter = `
    brightness(${filters.brightness.value}%)
    contrast(${filters.contrast.value}%)
    saturate(${filters.saturation.value}%)
    hue-rotate(${filters.hueRotation.value}deg)
    blur(${filters.blur.value}px)
    grayscale(${filters.grayscale.value}%)
    sepia(${filters.sepia.value}%)
    opacity(${filters.opacity.value}%)
    invert(${filters.invert.value}%)
  `;

  canvasCtx.drawImage(img, 0, 0, imageCanvas.width, imageCanvas.height);
}

Object.keys(presets).forEach((presetName) => {
  const presetBtn = document.createElement("button");

  presetBtn.classList.add("btn");
  presetBtn.textContent = presetName;

  presetContainer.appendChild(presetBtn);

  presetBtn.addEventListener("click", () => {
    if (!img) {
      alert("Please upload an image");
      return;
    }

    spanG.textContent = `Selected Preset: ${presetName}`;

    document
      .querySelectorAll(".presets .btn")
      .forEach((btn) => btn.classList.remove("active"));

    presetBtn.classList.add("active");

    const preset = presets[presetName];
    Object.keys(preset).forEach((key) => {
      filters[key].value = preset[key];
    });

    filterContainer.innerHTML = "";
    addFilters();
    applyFilters();
  });
});

addFilters();

// Shared copy and metadata for the chip explorer. Used by the server render (the
// HTML part list that crawlers read) and by the lazily loaded three.js scene, so
// the words on the page and the parts in the model never drift apart.
//
// Numbers here are only ones checked against a primary source (nvidia.com,
// cloud.google.com, blog.google). Sources are listed in SOURCES below.

export const POSTER_BASE = "/newsletters/web/hf-28";

// Background of the stage. Posters are rendered on the same colour so the canvas
// can fade in over them without a visible seam.
export const STAGE_BG = "#F3F6FB";

export const MODELS = {
  gpu: {
    id: "gpu",
    label: "GPU",
    styleNote: "Nvidia Blackwell style",
    longLabel: "GPU (Nvidia Blackwell style)",
    poster: `${POSTER_BASE}/gpu-package.webp`,
    posterAlt:
      "Exploded 3D illustration of a Blackwell style GPU package: a laminate substrate at the bottom, a silicon interposer above it with a bridge between two die footprints, then two large compute dies tiled with many small identical cores, flanked by eight stacked memory (HBM) towers, and a metal lid lifted off the top.",
    summary:
      "A general purpose accelerator. Two very large dies covered in many small, identical cores, joined so tightly that software sees one GPU, surrounded by stacked memory.",
    parts: [
      {
        id: "lid",
        name: "Heat spreader (lid)",
        description:
          "A metal cap that spreads heat from the silicon into the cooler pressed on top. Shown lifted off so the chips underneath are visible.",
      },
      {
        id: "sm",
        name: "Streaming multiprocessors",
        description:
          "The die surface is tiled with many small, identical cores, each running its own threads. That flexibility is the GPU's strength: graphics, simulation and AI all map onto the same grid, programmed through CUDA.",
      },
      {
        id: "compute",
        name: "Compute dies (two)",
        description:
          "Each die is about as large as a chipmaker can print in one exposure (the reticle limit), so Blackwell places two side by side. Together they hold 208 billion transistors.",
      },
      {
        id: "hbm",
        name: "High bandwidth memory (HBM)",
        description:
          "Towers of memory chips stacked vertically and placed millimetres from the compute dies, because AI models spend much of their time waiting for data. In Nvidia's DGX B200 server, eight Blackwell GPUs share 1,440 GB of HBM3e with 64 TB/s of combined bandwidth.",
      },
      {
        id: "link",
        name: "Die to die link",
        description:
          "A 10 TB/s connection between the two dies, fast enough that they behave as one unified GPU rather than two chips talking over a slow bus.",
      },
      {
        id: "interposer",
        name: "Silicon interposer",
        description:
          "A thin slab of silicon with wiring far finer than any circuit board, carrying the thousands of connections between dies and memory. This style of advanced packaging is often called CoWoS (chip on wafer on substrate).",
      },
      {
        id: "substrate",
        name: "Package substrate",
        description:
          "The layered circuit board everything sits on. It fans power and signals out to a grid of solder balls underneath, which connect the package to the server board.",
      },
    ],
  },
  asic: {
    id: "asic",
    label: "Custom ASIC",
    styleNote: "Google TPU style",
    longLabel: "Custom ASIC (Google TPU style)",
    poster: `${POSTER_BASE}/asic-package.webp`,
    posterAlt:
      "Exploded 3D illustration of a TPU style custom AI chip: a laminate substrate with link ports along its edges, a silicon interposer, and one compute die whose surface is dominated by four large square matrix multiply units with narrower vector and scalar blocks beside them, flanked by eight stacked memory (HBM) towers.",
    summary:
      "A purpose built accelerator. Most of the die is given to a few very large matrix units, the chip links directly to its neighbours, and little area is spent on anything an AI model does not need.",
    parts: [
      {
        id: "mxu",
        name: "Matrix multiply units (MXUs)",
        description:
          "Large square grids of multiply accumulate cells wired as systolic arrays: data passes from cell to cell instead of returning to memory after every step. Google's v6e (Trillium) and TPU7x (Ironwood) use 256 x 256 grids; earlier generations used 128 x 128.",
      },
      {
        id: "vector",
        name: "Vector unit",
        description:
          "Handles the maths that is not matrix multiplication, such as activation functions and softmax, on whole rows of numbers at once.",
      },
      {
        id: "scalar",
        name: "Scalar unit",
        description:
          "A small control core that runs control flow and calculates memory addresses, keeping the matrix and vector units fed.",
      },
      {
        id: "die",
        name: "Compute die",
        description:
          "One die built for one job: the matrix maths inside neural networks. Shown here as a single die; Ironwood (TPU7x) splits the same design across two chiplets with two TensorCores per chip.",
      },
      {
        id: "ici",
        name: "Inter chip interconnect (ICI)",
        description:
          "Dedicated links that wire each TPU straight to its neighbours, so thousands of chips can work as one machine. Ironwood offers 1.2 TB/s of bidirectional ICI bandwidth per chip and pods of up to 9,216 chips.",
      },
      {
        id: "hbm",
        name: "High bandwidth memory (HBM)",
        description:
          "Stacked memory next to the die, as on the GPU. Ironwood carries 192 GB of HBM per chip at 7.37 TB/s.",
      },
      {
        id: "interposer",
        name: "Silicon interposer",
        description:
          "Fine pitch silicon wiring that connects the die to its memory stacks, the same packaging idea the GPU uses.",
      },
      {
        id: "substrate",
        name: "Package substrate",
        description:
          "The laminate board that carries power in and the chip's signals out, including the high speed lanes that feed the inter chip links.",
      },
    ],
  },
};

export const MODEL_ORDER = ["gpu", "asic"];

// Every specific number above, with where it was checked.
export const SOURCES = [
  {
    claim: "Blackwell: 208 billion transistors, two reticle limited dies, 10 TB/s chip to chip link, unified single GPU",
    url: "https://www.nvidia.com/en-us/data-center/technologies/blackwell-architecture/",
  },
  {
    claim: "DGX B200: 8 Blackwell GPUs, 1,440 GB total GPU memory, 64 TB/s HBM3e bandwidth",
    url: "https://www.nvidia.com/en-us/data-center/dgx-b200/",
  },
  {
    claim: "MXU is 256 x 256 (v6e, TPU7x) or 128 x 128 (earlier); vector unit for activations and softmax; scalar unit for control flow and memory addresses",
    url: "https://cloud.google.com/tpu/docs/system-architecture-tpu-vm",
  },
  {
    claim: "Ironwood: 192 GB HBM per chip, 7.37 TB/s, 1.2 TBps bidirectional ICI, pods up to 9,216 chips",
    url: "https://blog.google/products/google-cloud/ironwood-tpu-age-of-inference/",
  },
  {
    claim: "TPU7x: two TensorCores per chip, dual chiplet architecture, 9,216 chips per pod, 1,200 GBps ICI",
    url: "https://cloud.google.com/tpu/docs/tpu7x",
  },
];

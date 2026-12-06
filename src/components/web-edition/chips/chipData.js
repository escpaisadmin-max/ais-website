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
      "Exploded 3D illustration of a Blackwell style GPU package: a circuit substrate at the bottom, a silicon interposer above it connecting two large compute dies, flanked by eight stacked high bandwidth memory (HBM) towers, with a metal heat spreader lifted off the top.",
    summary:
      "A general purpose chip built to handle almost any AI workload. Two large compute dies sit next to eight stacks of fast memory, all bound together by Nvidia's CUDA software.",
    parts: [
      {
        id: "lid",
        name: "Heat spreader (lid)",
        description:
          "A metal cap that pulls heat out of the silicon and into the server's cooling plate. Lifted off here to show the chips beneath.",
      },
      {
        id: "sm",
        name: "Parallel compute cores",
        description:
          "Thousands of small, identical cores tiled across the silicon. Because they are programmable through CUDA, the same chip can run graphics, physics simulations, or any new AI architecture.",
      },
      {
        id: "compute",
        name: "Compute dies (two)",
        description:
          "Nvidia pairs two maximum-sized silicon dies side by side to pack 208 billion transistors into a single package. Software treats the pair as one chip.",
      },
      {
        id: "hbm",
        name: "High bandwidth memory (HBM)",
        description:
          "Vertical stacks of memory placed millimetres from the compute dies. Moving model weights is often the main bottleneck in AI, and HBM is one of the costliest parts of the package; an eight-GPU DGX B200 server carries 1,440 GB of HBM3e.",
      },
      {
        id: "link",
        name: "Die to die link",
        description:
          "A 10 TB/s bridge joining the two compute dies so tightly that they operate as one unified processor rather than two separate chips.",
      },
      {
        id: "interposer",
        name: "Silicon interposer",
        description:
          "A thin silicon base carrying thousands of microscopic connections between the compute dies and the memory stacks. TSMC's CoWoS packaging capacity for these interposers has been one of the tightest supply bottlenecks in the AI boom.",
      },
      {
        id: "substrate",
        name: "Package substrate",
        description:
          "The layered base board that delivers power into the chip and connects the whole package to the data center server.",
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
      "Exploded 3D illustration of a TPU style custom AI chip: a circuit substrate with direct chip-to-chip link ports, a silicon interposer, and a compute die dominated by four large matrix math blocks flanked by eight stacked memory (HBM) towers.",
    summary:
      "A single-purpose AI chip. Most of the silicon is dedicated to the matrix multiplication inside neural networks, trading general flexibility for lower cost per query.",
    parts: [
      {
        id: "mxu",
        name: "Matrix math engines (MXUs)",
        description:
          "Large dedicated blocks built solely for multiplying big grids of numbers. Data flows directly from one cell to the next rather than making repeated trips to memory, cutting both power use and cost per token.",
      },
      {
        id: "vector",
        name: "Vector unit",
        description:
          "Handles the supporting math around a neural network that is not pure matrix multiplication, processing whole rows of numbers in parallel.",
      },
      {
        id: "scalar",
        name: "Control unit",
        description:
          "A compact controller that schedules instructions and fetches data so the large matrix engines stay fed without the overhead of a general-purpose processor.",
      },
      {
        id: "die",
        name: "Compute die",
        description:
          "Silicon stripped down to what neural networks actually require. Less area spent on general-purpose scheduling leaves more room for raw AI math, and the hyperscaler pays manufacturing cost rather than Nvidia's ~75% gross margin.",
      },
      {
        id: "ici",
        name: "Chip to chip interconnect",
        description:
          "Built-in links that wire each TPU directly to its neighbours, allowing Google to string up to 9,216 Ironwood chips together into a single pod without external networking switches.",
      },
      {
        id: "hbm",
        name: "High bandwidth memory (HBM)",
        description:
          "The same stacked memory technology used on Nvidia's GPUs, sitting right next to the die. Each Ironwood TPU carries 192 GB of HBM.",
      },
      {
        id: "interposer",
        name: "Silicon interposer",
        description:
          "Fine silicon wiring linking the compute die to its memory stacks. Custom chips compete with Nvidia for the same advanced packaging lines at TSMC.",
      },
      {
        id: "substrate",
        name: "Package substrate",
        description:
          "The base board feeding power into the package and routing high-speed signals out to neighbouring chips in the rack.",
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

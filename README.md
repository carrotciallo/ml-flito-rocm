# FLiTo on AMD GPUs (ROCm)

A fork of [apple-aiml-research/ml-flito](https://github.com/apple-aiml-research/ml-flito) that runs the FLiTo FastAPI
demo (image -> 3D Gaussians, plus SDF meshes) on an AMD GPU with ROCm PyTorch, without pixi and without the CUDA-only
extensions. The original README (paper, models, CUDA and macOS setup, training) is in
[README_UPSTREAM.md](README_UPSTREAM.md).

Branches:

- `rocm` (default): the ROCm changes; the demo page is in English.
- `rocm-zh`: `rocm` plus a Simplified-Chinese demo page (see [Chinese UI](#chinese-ui)).

![Input images and the SDF meshes generated from them](docs/rocm/results.jpg)

*Top: input images (TRELLIS examples). Bottom: the SDF mesh (GLB) the demo exported for each, rendered offscreen with
vertex colours. Generator `flito_4step_dmdinit`, RX 7900 XT.*

## Tested environment

| | |
|---|---|
| GPU | Radeon RX 7900 XT (gfx1100, 20 GB) |
| OS | Arch Linux (CachyOS), kernel 7.3 |
| Python | 3.12 (uv venv) |
| PyTorch | torch 2.15.0+rocm10.2.0, torchvision 0.29.2, torchaudio 2.11.1, triton 3.9.0 (AMD TheRock stable wheels, gfx1100) |
| System ROCm | 10.2.0 (HIP 7.17), used only to compile pytorch3d |
| Generator | `flito_4step_dmdinit` |

An earlier setup with torch 2.12.0+rocm7.14.1 also ran the demo, but only with `torch.compile` disabled (see Known
issues). Other RDNA3 / CDNA GPUs supported by your ROCm PyTorch build should work but are untested.

## What changes compared to the CUDA setup

| CUDA setup | This branch |
|---|---|
| pixi environment, Python 3.11, torch 2.9.1+cu128 | plain venv, Python 3.12, a ROCm PyTorch build |
| xformers / flash-attn | not installed; PyTorch SDPA is used (the demo already falls back to it) |
| spconv, TRELLIS sparse modules | not installed; the tokenizer's mesh decoder falls back to `sparse_impl="lito"` |
| kaolin | not installed; the existing macOS stub for `kaolin.utils.testing.check_tensor` now applies on any platform |
| pytorch3d with CUDA | built with HIP against the system ROCm (needs `-std=c++20` with torch 2.15) |
| onnxruntime-gpu | CPU onnxruntime; background removal runs on the CPU (`--rembg_device cpu`) |
| `torch.compile` | works with torch 2.15 / ROCm 10.2; returned NaN with torch 2.12 / ROCm 7.14 |

Not supported here: training, `--enable_pbr_mesh` (needs FlexGEMM, whose ROCm build is untested), gsplat,
nvdiffrast, torchsparse.

## Setup

```bash
git clone --recurse-submodules --single-branch --branch rocm https://github.com/carrotciallo/ml-flito-rocm.git
# or --branch rocm-zh for the Chinese demo page
cd ml-flito-rocm
uv venv --python 3.12 .venv
```

Install a ROCm PyTorch build for your GPU. The tested one is AMD's TheRock stable wheel with the gfx1100 device
extras (pick the extra for your GPU; see https://github.com/ROCm/TheRock). The AMD index goes in
`--extra-index-url` so that uv takes torch from AMD and everything else from PyPI:

```bash
uv pip install --python .venv/bin/python \
    --index-url https://pypi.org/simple --extra-index-url https://stable.repo.amd.com/rocm/whl-next/ \
    "torch[device-gfx1100]==2.15.0" "torchvision[device-gfx1100]" torchaudio
```

Check it sees the GPU:

```bash
.venv/bin/python -c "import torch; print(torch.__version__, torch.cuda.is_available(), torch.cuda.get_device_name(0))"
```

Install the demo's dependencies without letting the resolver replace that torch:

```bash
uv pip list --python .venv/bin/python | awk 'NR>2{print $1}' \
    | grep -iE '^(torch|torchvision|torchaudio|triton|rocm|amd-)' > /tmp/rocm-torch-excludes.txt
uv pip install --python .venv/bin/python --excludes /tmp/rocm-torch-excludes.txt \
    -e ".[infer,trellis]" -e libraries/plibs \
    onnxruntime open3d pip wheel ninja "setuptools<82" \
    "git+https://github.com/nianticlabs/spz.git@affd0ecea7fbb4c265ee119475af7ee5b2997482"
```

pytorch3d is compiled with HIP against the installed torch and needs a system ROCm (`/opt/rocm`, ideally the same
version as the wheel) for the headers and device libraries; rebuild it after changing torch. torch 2.15 headers need
C++20, and without `ROCM_HOME=/opt/rocm` torch points the build at the pip ROCm SDK, which lacks `hipsparse.h` and the
device bitcode:

```bash
git clone https://github.com/facebookresearch/pytorch3d.git /tmp/pytorch3d
git -C /tmp/pytorch3d checkout 590f1630a5c83e053d7f34af2b2c0b4cb3794282
sed -i 's/-std=c++17/-std=c++20/g' /tmp/pytorch3d/setup.py
ROCM_HOME=/opt/rocm ROCM_PATH=/opt/rocm PYTORCH_ROCM_ARCH=gfx1100 MAX_JOBS=16 \
    uv pip install --python .venv/bin/python --no-build-isolation --excludes /tmp/rocm-torch-excludes.txt /tmp/pytorch3d
```

Download a generator (the other weights the demo needs, several GB, download on first start):

```bash
uvx --from huggingface_hub hf download apple/FLiTo flito_4step_dmdinit.ckpt --local-dir checkpoints
```

## Run

```bash
.venv/bin/python demos/flito/fastapi_flito_demo.py \
    --port 8000 --checkpoint_url checkpoints/flito_4step_dmdinit.ckpt --rembg_device cpu
```

The server listens on `0.0.0.0:8000`; open it from another machine on the LAN after allowing the port in your
firewall. The demo has no authentication.

The demo compiles the generator with `torch.compile` on start (about a minute with a warm Inductor cache; the first
start takes longer). Prefix the command with `TORCHDYNAMO_DISABLE=1` to run eagerly instead, e.g. on an older ROCm
PyTorch (see Known issues).

## Benchmark

![Benchmark: generation and SDF mesh times, torch.compile vs eager](docs/rocm/benchmark.png)

Three TRELLIS example images, one generator (`flito_4step_dmdinit`), images already preprocessed (background removed),
SDF mesh requested once after each image's runs. Generation times are end-to-end at the client: request sent until the
PLY result is ready. SDF mesh times are the demo's own total, which ends with writing the GLB and so includes the GPU
work.

| | `torch.compile` | eager (`TORCHDYNAMO_DISABLE=1`) |
|---|---|---|
| Image -> Gaussians, median of 15 runs | 2.90 s (2.81-3.38) | 3.07 s (2.99-3.28) |
| elephant / lantern / mech, median of 5 | 2.83 / 2.88 / 2.99 s | 3.02 / 3.07 / 3.25 s |
| Gaussians -> SDF mesh, elephant / lantern / mech (one run) | 1.36 / 1.70 / 2.07 s | 1.75 / 1.31 / 1.99 s |
| GLB size, elephant / lantern / mech | 20.1 / 20.3 / 32.2 MB | same |
| Server start until ready | 60 s (warm Inductor cache) | 56 s |
| VRAM in use afterwards (driver counter, includes PyTorch's cache) | 18.3 GiB | 17.6 GiB |

The per-stage times the demo page shows (sampling, decoding, saving) are not GPU-synchronized: "sampling" only covers
kernel launches, and the GPU work is waited for later. Its "total" (about 0.5 s) therefore understates the real time;
use the end-to-end numbers above. `torch.compile` saves about 6 % per generation here; SDF mesh times vary more from
run to run than between the two modes.

## Known issues

- **`torch.compile` returns NaN on torch 2.12 / ROCm 7.14.** There the generator's first call is correct and every
  later call returns NaN latents (Inductor/Triton). Fixed in torch 2.15 / ROCm 10.2. On an affected build, run with
  `TORCHDYNAMO_DISABLE=1`.
- **Two generators on one 20 GB GPU.** `--checkpoint_url ckpt1 ckpt2` works for Gaussians, but about 18.5 GB is then
  allocated and the SDF mesh runs out of memory. Load one generator if you need meshes.
- **Opacity ±inf in exported PLYs.** A small share of Gaussians (0.1-7 %) have an opacity of exactly 0 or 1, whose
  logit is written as ±inf. Viewers apply a sigmoid and show them correctly. Not verified whether CUDA runs do the same.

## Chinese UI

The `rocm-zh` branch adds `demos/flito/static/i18n_zh.js`, an overlay that translates the demo page to Simplified
Chinese and adds a short usage guide. The template keeps its English text; a MutationObserver replaces text,
tooltips and alerts as the page creates them.

## License

Code, models and data keep their original licenses (`LICENSE`, `LICENSE_MODEL`, `LICENSE_DATA`). This fork is not
affiliated with or endorsed by Apple. Model weights are not included; download them from Hugging Face.

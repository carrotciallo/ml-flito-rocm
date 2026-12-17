# FLiTo on AMD GPUs (ROCm)

A fork of [apple-aiml-research/ml-flito](https://github.com/apple-aiml-research/ml-flito) that runs the FLiTo FastAPI
demo (image -> 3D Gaussians, plus SDF meshes) on an AMD GPU with ROCm PyTorch, without pixi and without the CUDA-only
extensions. The original README (paper, models, CUDA and macOS setup, training) is in
[README_UPSTREAM.md](README_UPSTREAM.md).

Branches:

- `rocm` (default): the ROCm changes; the demo page is in English.
- `rocm-zh`: `rocm` plus a Simplified-Chinese demo page (see [Chinese UI](#chinese-ui)).

Tested on: Radeon RX 7900 XT (gfx1100, 20 GB), Arch Linux, Python 3.12, torch 2.12.0+rocm7.14.1 (AMD TheRock
wheels), `flito_1step` and `flito_4step_dmdinit`. Other RDNA3 / CDNA GPUs supported by your ROCm PyTorch build
should work but are untested.

## What changes compared to the CUDA setup

| CUDA setup | This branch |
|---|---|
| pixi environment, Python 3.11, torch 2.9.1+cu128 | plain venv, Python 3.12, a ROCm PyTorch build |
| xformers / flash-attn | not installed; PyTorch SDPA is used (the demo already falls back to it) |
| spconv, TRELLIS sparse modules | not installed; the tokenizer's mesh decoder falls back to `sparse_impl="lito"` |
| kaolin | not installed; the existing macOS stub for `kaolin.utils.testing.check_tensor` now applies on any platform |
| pytorch3d with CUDA | built CPU-only (`FORCE_CUDA=0`); the demo's inference path does not hit its GPU ops |
| onnxruntime-gpu | CPU onnxruntime; background removal runs on the CPU (`--rembg_device cpu`) |
| `torch.compile` | must be disabled (see Known issues) |

Not supported here: training, `--enable_pbr_mesh` (needs FlexGEMM, whose ROCm build is untested), gsplat,
nvdiffrast, torchsparse.

## Setup

```bash
git clone --recurse-submodules --single-branch --branch rocm https://github.com/carrotciallo/ml-flito-rocm.git
# or --branch rocm-zh for the Chinese demo page
cd ml-flito-rocm
uv venv --python 3.12 .venv
```

Install a ROCm PyTorch build for your GPU (torch, torchvision, torchaudio, triton), e.g. AMD's TheRock wheels
(https://github.com/ROCm/TheRock) or the ROCm wheels on download.pytorch.org. Check it sees the GPU:

```bash
.venv/bin/python -c "import torch; print(torch.__version__, torch.cuda.is_available(), torch.cuda.get_device_name(0))"
```

Install the demo's dependencies without letting the resolver replace that torch:

```bash
printf 'torch\ntorchvision\ntorchaudio\ntriton\n' > /tmp/rocm-torch-excludes.txt
uv pip install --python .venv/bin/python --excludes /tmp/rocm-torch-excludes.txt \
    -e ".[infer,trellis]" -e libraries/plibs \
    onnxruntime open3d pip wheel ninja "setuptools<82" \
    "git+https://github.com/nianticlabs/spz.git@affd0ecea7fbb4c265ee119475af7ee5b2997482"

# pytorch3d, CPU-only, built against the installed torch
FORCE_CUDA=0 uv pip install --python .venv/bin/python --no-build-isolation --excludes /tmp/rocm-torch-excludes.txt \
    "git+https://github.com/facebookresearch/pytorch3d.git@590f1630a5c83e053d7f34af2b2c0b4cb3794282"
```

pytorch3d is compiled against the installed torch: rebuild it after changing torch.

Download a generator (the other weights the demo needs, several GB, download on first start):

```bash
uvx --from huggingface_hub hf download apple/FLiTo flito_4step_dmdinit.ckpt --local-dir checkpoints
```

## Run

```bash
TORCHDYNAMO_DISABLE=1 .venv/bin/python demos/flito/fastapi_flito_demo.py \
    --port 8000 --checkpoint_url checkpoints/flito_4step_dmdinit.ckpt --rembg_device cpu
```

The server listens on `0.0.0.0:8000`; open it from another machine on the LAN after allowing the port in your
firewall. The demo has no authentication.

Timings on the RX 7900 XT (eager, image already preprocessed): 1-step about 0.2 s, 4-step DMD init about 0.25-0.4 s
per generation, SDF mesh about 1.5 s. One generator plus the SDF mesh decoders use about 10 GB of VRAM.

## Known issues

- **`torch.compile` returns NaN.** With the demo's default `torch.compile`, the generator's first call is correct and
  every later call returns NaN latents (ROCm 7.14 Inductor/Triton). `TORCHDYNAMO_DISABLE=1` turns compilation into a
  no-op; eager runs about as fast here and starts in about a minute instead of six.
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

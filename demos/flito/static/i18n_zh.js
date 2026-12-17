// Simplified-Chinese overlay for the FLiTo demo page.
// Loaded from <head>: a MutationObserver translates the page's text nodes and tooltip attributes as the parser and the
// page scripts create them, so the template and its scripts stay as upstream wrote them. Strings not listed stay English.
(() => {
    "use strict";

    const EXACT = {
        // header
        "Toggle theme": "切换亮色 / 暗色主题",
        "Theme": "主题",
        "Image to 3D Generation": "单张图片生成 3D 模型",

        // input panel
        "Input": "① 输入图片",
        "Upload Image": "上传图片（jpg / png / webp）",
        "Original": "原图",
        "Drop image here": "把图片拖到这里",
        "or use file picker above": "或点击这里 / 用上方按钮选择文件",
        "Processed": "预处理结果（送入模型的图）",
        "No image": "暂无图片",
        "Advanced Settings": "预处理设置（改动后会自动重新预处理）",
        "Remove background": "自动去除背景",
        "Exponent on the background-removal alpha: >1 tightens soft edges, <1 widens them":
            "对抠图透明度取幂：大于 1 让边缘更收紧，小于 1 让边缘更宽松",
        "Alpha power": "边缘松紧",
        "Logit scale k on the alpha, a <- sigmoid(k * logit(a)): 1 = unchanged, larger pushes the mask toward binary (threshold 0.5)":
            "让半透明边缘变硬：1 = 不变，越大越接近非黑即白的硬边（阈值 0.5）",
        "Alpha sharpness": "边缘锐利度",
        "Re-estimate edge colors so they carry no background color (slower)": "重新估计边缘像素颜色，去掉背景色渗入（较慢）",
        "Decontaminate edge colors": "去除边缘背景色",
        "Fuse the mask with one from the 180-degree-rotated image to cancel the matting model's top-left bias (2x background-removal time)":
            "把原图旋转 180° 再抠一次并与原结果融合，抵消抠图模型的左上偏差（抠图耗时翻倍）",
        "Rotation mask fusion": "旋转融合抠图",
        "None (single pass)": "不融合（只抠一次）",
        "Average (keeps thin strands)": "取平均（保留发丝等细节）",
        "Min (tighter edges, erodes strands)": "取最小（边缘更干净，细丝会被吃掉）",
        "Crop image": "自动裁剪到物体",
        "Keep optical axis when cropping": "裁剪时保持画面中心（光轴）不变",
        "Generate 3D Model": "② 生成 3D 模型",

        // column bar
        "Show or hide the per-column controls": "展开 / 收起各列的开关",
        "Columns": "结果列（加载多个模型时用于对比）",
        "Show or hide this column (hiding widens the rest)": "显示 / 隐藏这一列（隐藏后其余列会变宽）",
        "Show": "显示",
        "Include this model in the next Generate run": "下次点「生成」时是否运行这个模型",
        "Generate": "生成",
        "This column has nothing to generate": "这一列不参与生成",

        // mesh lighting bar
        "Show or hide the mesh view and lighting": "展开 / 收起网格显示与光照设置",
        "Mesh lighting": "网格显示与光照（仅对网格生效）",
        "How every mesh is drawn": "所有网格的显示方式",
        "View": "显示方式",
        "Applies to every viewer showing a mesh. Gaussians carry baked radiance: lighting changes meshes only.":
            "对所有正在显示网格的窗口生效。高斯点云的光照已经烘焙在颜色里，这里的光照只影响网格。",
        "Preset": "预设",
        "Lights ×": "灯光强度 ×",
        "Light size": "灯光大小",
        "Sky ×": "天空亮度 ×",
        "Exposure": "曝光",
        "Rotate": "旋转",
        "Remove all lights": "移除所有灯光",
        "environment as background": "用环境图作背景",
        "Scale each mesh's light per colour channel so that, in the current view, its mean colour matches its Gaussians' (white balance and exposure)":
            "按颜色通道调整网格的光照，让当前视角下网格的平均颜色与高斯点云一致（白平衡 + 曝光）",
        "match white balance": "匹配白平衡",
        "Remove the meshes' white-balance gains": "取消网格的白平衡校正",
        "reset": "重置",
        "The map is the environment seen from the object: 64 × 32 cells, LiTo's axes on the horizon, up is +Z; the square is the camera. Click a cell to add a light, click a light to remove it, drag a light to move it. Lights are angular Gaussians on a sky gradient, which light the meshes through three.js's split-sum image-based lighting. The \"photo\" preset replaces the sky with the input photo, its object removed: the photo faces the camera, a mirrored copy covers the back, and its brightness is normalized (Sky × scales it), so the meshes take the photo's colours, as the Gaussians do.":
            "左边这张图是从物体位置向四周看到的环境（64 × 32 格，地平线上是 LiTo 坐标轴，+Z 朝上，方框是相机）。点击空格添加灯光，点击灯光删除，拖动灯光移动位置。「照片」预设会用去掉物体后的输入照片代替天空：照片朝向相机，背面用镜像补全，亮度自动归一（可用「天空亮度」调节），这样网格的配色会和高斯点云一样取自照片。",
        "studio": "影棚",
        "single": "单灯",
        "top": "顶光",
        "overcast": "阴天",
        "sunset": "日落",
        "uniform": "均匀光",
        "photo": "照片",
        "Light the meshes with the input photo, its object removed": "用去掉物体后的输入照片照亮网格",
        "Needs an input photo with its background (not a transparent image)": "需要带背景的输入照片（透明底图片不行）",
        "PBR, environment light": "PBR 材质 + 环境光",
        "diffuse, fixed lights": "漫反射 + 固定灯光",
        "base colour": "基础色",
        "metallic": "金属度",
        "roughness": "粗糙度",
        "alpha": "透明度",
        "normal": "法线",
        "wireframe": "线框",
        "wait for the generation to end": "请等生成结束",
        "custom lights": "自定义灯光",
        "the input photo": "输入照片",
        "matching…": "匹配中…",
        "needs a viewer showing both the Gaussians and a mesh": "需要有窗口同时显示过高斯点云和网格",

        // reference column
        "Masked Input": "抠图后的输入（对照用）",
        "Hide this column": "隐藏这一列",
        "Masked input preview": "抠图后的输入预览",
        "Processed input image will appear here": "预处理后的图片会显示在这里",
        "for side-by-side comparison": "方便和 3D 结果并排对照",
        "Error processing image": "图片预处理失败",
        "Error": "出错",
        "Removing image background with rembg...": "正在用 rembg 去除背景…",
        "Cropping and resizing image...": "正在裁剪和缩放图片…",

        // output column
        "3D Output": "3D 结果",
        "Generated 3D model will appear here": "生成的 3D 模型会显示在这里",
        "or drop a .ply/.spz/.glb file to view": "也可以直接拖入 .ply / .spz / .glb 文件查看",
        "Fullscreen": "全屏",
        "Reset View": "重置视角",
        "3DGS PLY": "高斯点云 PLY",
        "Compress the Gaussians to SPZ (about 10x smaller)": "把高斯点云压缩成 SPZ（体积约小 10 倍）",
        "3DGS SPZ": "高斯点云 SPZ",
        "SDF mesh": "SDF 网格",
        "PBR mesh": "PBR 网格",
        "Download PLY": "下载 PLY",
        "Sampling and mesh settings of this model": "这个模型的采样和网格设置",
        "Settings": "模型设置（一般保持默认）",
        "Sampling": "采样",
        "Sampling Steps": "采样步数",
        "CFG Scale": "CFG 强度",
        "Inference Mode": "推理模式",
        "ODE Sampling Method": "ODE 求解器",
        "The 64^3 cells the tokenizer's mesh decoder refines to a 256^3 SDF": "网格解码器从哪组 64³ 体素细化出 256³ 的 SDF",
        "Cells": "体素来源",
        "Fine-tuned voxel decoder": "微调过的体素解码器（推荐）",
        "The tokenizer's voxel decoder (the Gaussians' cells)": "原始体素解码器（与高斯点云相同）",
        "The mesh decoder's own colour channels were not trained, so each vertex takes the colour of its nearest Gaussians":
            "网格解码器自身不输出颜色，每个顶点取最近高斯点的颜色",
        "Colour": "颜色",
        "From the Gaussians": "取自高斯点云",
        "None: geometry only": "无颜色（只要几何）",
        "PBR mesh (work in progress)": "PBR 网格（实验功能）",
        "The 64^3 cells the O-Voxel head decodes": "O-Voxel 头解码的 64³ 体素来源",
        "The decode is full resolution (millions of faces); a simplification keeps fewer": "完整解码有上百万个面，简化后面数更少",
        "Simplify": "简化",
        "The full mesh, after filling holes: millions of faces, a GLB of 80-190 MB": "补洞后的完整网格：上百万个面，GLB 约 80–190 MB",
        "None: the full mesh": "不简化（完整网格）",
        "Quadric decimation (fast-simplification: seconds; open3d without it: slower)": "二次误差简化（装了 fast-simplification 只要几秒，否则用 open3d 较慢）",
        "Simplification": "简化",
        "Faces kept by a simplification: a target, which the simplification can stop above on the triangle soups":
            "简化后保留的目标面数（遇到破碎网格时可能停在比目标多的面数）",
        "Faces": "面数",
        "Also decode the material latent (off: geometry only, faster)": "同时解码材质（关闭则只要几何，更快）",
        "Material": "材质",
        "Fill holes up to about 31 voxels around, before and after simplification (as TRELLIS.2's GLB export)":
            "简化前后各补一次约 31 体素以内的洞（与 TRELLIS.2 导出一致）",
        "Fill holes": "补洞",
        "Decode this model's tokens with its tokenizer's FlexiCubes mesh decoder": "用 FlexiCubes 网格解码器把这次结果转成网格",
        "Decoding. It shows here when done, unless another format is picked meanwhile.": "解码中，完成后会显示在这里（期间切换到别的格式则不会自动显示）",
        "Show the decoded SDF mesh": "显示已解码的 SDF 网格",
        "Show the decoded PBR mesh": "显示已解码的 PBR 网格",
        "Decode this model's tokens into a PBR mesh (O-Voxel head + TRELLIS.2's decoders)": "把这次结果解码成 PBR 网格（O-Voxel 头 + TRELLIS.2 解码器）",
        "SDF meshing…": "SDF 网格生成中…",
        "PBR meshing…": "PBR 网格生成中…",
        "3DGS SPZ (compressing…)": "高斯点云 SPZ（压缩中…）",
        "3DGS SPZ (failed; press to retry)": "高斯点云 SPZ（失败，点击重试）",
        "3DGS PLY (preparing...)": "高斯点云 PLY（准备中…）",
        "3DGS PLY (failed)": "高斯点云 PLY（失败）",

        // progress
        "Preprocessing": "预处理",
        "Decoding": "解码",
        "Saving PLY": "保存 PLY",
        "Saving SPZ": "保存 SPZ",
        "stored": "已缓存",
        "skipped": "已跳过",
        "Total:": "总耗时：",
        "SDF mesh:": "SDF 网格：",
        "PBR mesh:": "PBR 网格：",
        "Cells (voxel decoder)": "体素（体素解码器）",
        "Mesh decoder (64³ → 256³ SDF)": "网格解码器（64³ → 256³ SDF）",
        "FlexiCubes": "FlexiCubes 提取网格",
        "Gaussians (for the colours)": "高斯点云（用于取色）",
        "Vertex colours": "顶点着色",
        "Normals + GLB": "法线 + 导出 GLB",
        "O-Voxel head": "O-Voxel 头",
        "Shape decoder (64³ → 1024³)": "形状解码器（64³ → 1024³）",
        "Material decoder": "材质解码器",
        "Dual-grid mesh": "对偶网格提取",
        "Fill holes + simplify": "补洞 + 简化",
        "Attributes + GLB": "属性 + 导出 GLB",

        // alerts
        "Please upload and process an image first": "请先上传图片，并等它预处理完成",
        "The 3D viewer has not loaded (three.js / Spark from cdn.jsdelivr.net). Check the network, then reload the page.":
            "3D 查看器没加载出来（需要从 cdn.jsdelivr.net 加载 three.js / Spark）。请检查网络后刷新页面。",
        "No models loaded on the server yet": "服务器上还没有加载好模型",
        "No models are enabled for generation. Tick \"Generate\" on at least one column.": "没有勾选任何要生成的模型，请在「结果列」里至少勾选一个「生成」。",
    };

    const PATTERNS = [
        [/^Download (PLY|SPZ|GLB) \((.+)\)$/, "下载 $1（$2）"],
        [/^3DGS PLY \((.+)\)$/, "高斯点云 PLY（$1）"],
        [/^3DGS SPZ \((.+)\)$/, "高斯点云 SPZ（$1）"],
        [/^SDF mesh \((.+)\)$/, "SDF 网格（$1）"],
        [/^PBR mesh \((.+)\)$/, "PBR 网格（$1）"],
        [/^SDF mesh ↻$/, "SDF 网格 ↻"],
        [/^PBR mesh ↻$/, "PBR 网格 ↻"],
        [/^(\d+)\/(\d+) shown · (\d+)\/(\d+) generating$/, "显示 $1/$2 列 · 生成 $3/$4 个模型"],
        [/^(SDF|PBR) mesh error: (.*)$/, "$1 网格出错：$2"],
        [/^(SDF|PBR) mesh: the GLB did not load \(see the console\)$/, "$1 网格：GLB 加载失败（详见浏览器控制台）"],
        [/^Could not set up the model panels: (.*) \(see the browser console\)$/, "模型面板初始化失败：$1（详见浏览器控制台）"],
        [/^Model (.+) error: (.*)$/, "模型 $1 出错：$2"],
        [/^Error: (.*)$/, "出错：$1"],
    ];

    // Parts of the settings / mesh-bar summaries ("Mean Flow · 1 steps · SDF: fine-tuned cells, geometry only").
    const FRAGMENTS = [
        ["fine-tuned cells", "微调体素"],
        ["original cells", "原始体素"],
        ["geometry only", "仅几何"],
        [" faces", " 面"],
        ["full", "完整"],
        ["white balance matched", "已匹配白平衡"],
        [", edited", "，已修改"],
    ];

    const norm = (s) => s.replace(/\s+/g, " ").trim();

    function translate(raw) {
        const key = norm(raw);
        if (!key || !/[A-Za-z]/.test(key)) return null;
        if (Object.hasOwn(EXACT, key)) return EXACT[key];
        for (const [re, rep] of PATTERNS) {
            if (re.test(key)) return key.replace(re, rep);
        }
        if (key.includes(" · ")) {  // a folded bar's summary: translate each part
            const parts = key.split(" · ").map((p) => {
                if (Object.hasOwn(EXACT, p)) return EXACT[p];
                let out = p.replace(/^(\d+) steps$/, "$1 步").replace(/^(\w+) lights/, (m, n) => (EXACT[n] || n) + "灯光");
                for (const [en, zh] of FRAGMENTS) out = out.split(en).join(zh);
                return out;
            });
            const joined = parts.join(" · ");
            return joined === key ? null : joined;
        }
        return null;
    }

    function translateTextNode(node) {
        const value = node.nodeValue;
        const zh = translate(value);
        if (zh === null) return;
        const lead = value.match(/^\s*/)[0];
        const trail = value.match(/\s*$/)[0];
        node.nodeValue = lead + zh + trail;
    }

    const ATTRS = ["title", "data-tooltip", "alt", "placeholder"];
    const SKIP = new Set(["SCRIPT", "STYLE", "CANVAS", "TEXTAREA"]);

    function translateElement(el) {
        for (const name of ATTRS) {
            const value = el.getAttribute(name);
            if (!value) continue;
            const zh = translate(value);
            if (zh !== null) el.setAttribute(name, zh);
        }
    }

    function walk(root) {
        if (root.nodeType === Node.TEXT_NODE) {
            if (!SKIP.has(root.parentNode?.nodeName)) translateTextNode(root);
            return;
        }
        if (root.nodeType !== Node.ELEMENT_NODE && root.nodeType !== Node.DOCUMENT_FRAGMENT_NODE) return;
        if (SKIP.has(root.nodeName)) return;
        if (root.nodeType === Node.ELEMENT_NODE) translateElement(root);
        if (root.nodeName === "TEMPLATE") walk(root.content);
        for (const child of root.childNodes) walk(child);
    }

    new MutationObserver((records) => {
        for (const r of records) {
            if (r.type === "childList") r.addedNodes.forEach(walk);
            else if (r.type === "characterData") walk(r.target);
            else if (r.type === "attributes") translateElement(r.target);
        }
    }).observe(document.documentElement, {
        childList: true, characterData: true, attributes: true, attributeFilter: ATTRS, subtree: true,
    });

    const nativeAlert = window.alert.bind(window);
    window.alert = (message) => nativeAlert(translate(String(message)) ?? String(message));

    document.documentElement.lang = "zh-CN";
    document.title = "FLiTo - 单图生成 3D";

    const GUIDE_HTML = `
<details class="zh-guide" open>
  <summary>使用说明（点击收起）</summary>
  <ol>
    <li><b>上传图片</b>：点「选择文件」或把图片拖进「原图」框。上传后会<b>自动</b>去背景、裁剪，结果显示在「预处理结果」里，
      完成前「生成」按钮是灰的。主体清晰、背景简单的单个物体照片效果最好。</li>
    <li><b>点「② 生成 3D 模型」</b>：大约 1 秒左右，页面下方右侧的「3D 结果」窗口会出现模型。鼠标左键拖动旋转，右键拖动平移，滚轮缩放；
      窗口右上角可以全屏、重置视角。</li>
    <li><b>切换 / 下载格式</b>（3D 窗口下方的按钮）：
      <ul>
        <li><b>高斯点云 PLY</b>：默认结果，就是窗口里看到的效果，可用 SuperSplat 等 3DGS 查看器打开。</li>
        <li><b>高斯点云 SPZ</b>：同一结果的压缩版，体积约小 10 倍。</li>
        <li><b>SDF 网格</b>：点一下才开始转换，几秒后得到普通三角网格（GLB），可导入 Blender 等软件。
          网格的显示方式和打光在页面中部的「网格显示与光照」栏里调。</li>
      </ul>
      按钮下方的「下载」链接会下载当前选中的格式。</li>
  </ol>
  <p><b>可以不用管的部分</b>：「预处理设置」只在抠图效果不好时才需要调；「模型设置」保持默认即可（这个模型是 1 步的 Mean Flow 模型，
    改成 Flow Matching 或调高步数不会更好）；「结果列」用于同时加载多个模型做对比，现在只加载了一个模型。
    左边「抠图后的输入」那一列只是方便对照，不需要可以点右上角隐藏。</p>
</details>`;

    const GUIDE_CSS = `
.zh-guide { max-width: 1100px; margin: -24px auto 28px; padding: 14px 20px; border-radius: 12px;
  background: var(--bg-secondary); border: 1px solid var(--border-color); color: var(--text-primary);
  font-size: 0.92em; line-height: 1.7; }
.zh-guide summary { cursor: pointer; font-weight: 600; color: var(--accent); }
.zh-guide ol { margin: 8px 0 4px 1.4em; padding: 0; }
.zh-guide ul { margin: 2px 0 2px 1.2em; padding: 0; }
.zh-guide p { margin: 6px 0 0; color: var(--text-secondary); }`;

    document.addEventListener("DOMContentLoaded", () => {
        walk(document.body);
        const style = document.createElement("style");
        style.textContent = GUIDE_CSS;
        document.head.appendChild(style);
        document.querySelector(".subtitle")?.insertAdjacentHTML("afterend", GUIDE_HTML.replace(/\n\s*/g, ""));  // no stray spaces between CJK lines
    });
})();

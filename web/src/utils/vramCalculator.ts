import type { Language, LlmModel, LocalModel } from '../types/radar';

export type FitStatus = 'smooth' | 'playable' | 'overloaded';

export interface ModelFitAssessment {
  model: LocalModel;
  status: FitStatus;
  recommendedQuant: 'Q8_0' | 'Q4_K_M';
  headline: string;
  detail: string;
  speedEstimate: string;
  fallbackModel: LlmModel | null;
}

export const RAM_OPTIONS = [8, 16, 32, 64] as const;

export const VRAM_VALUES = [0, 4, 6, 8, 12, 16] as const;

export function getVramOptions(lang: Language = 'en') {
  return [
    { value: 0, label: lang === 'vi' ? 'Không có GPU rời' : 'No discrete GPU' },
    { value: 4, label: '4 GB VRAM' },
    { value: 6, label: '6 GB VRAM' },
    { value: 8, label: '8 GB VRAM' },
    { value: 12, label: '12 GB VRAM' },
    { value: 16, label: '16 GB+ VRAM' },
  ] as const;
}

/**
 * Evaluate whether an Ollama local model runs smoothly on GPU, runs with CPU/RAM offload,
 * or overloads the laptop hardware.
 */
export function evaluateLocalModelFit(
  model: LocalModel,
  ramGb: number,
  vramGb: number,
  cloudModels: LlmModel[],
  lang: Language = 'en',
): ModelFitAssessment {
  const q8VramRequired = Number((model.min_vram_gb * 1.65).toFixed(1));
  const fallbackModel = findCloudFallback(model.cloud_fallback_model_id, cloudModels);

  if (vramGb > 0 && vramGb >= model.min_vram_gb) {
    const canRunQ8 = vramGb >= q8VramRequired;
    const recommendedQuant: 'Q8_0' | 'Q4_K_M' = canRunQ8 ? 'Q8_0' : 'Q4_K_M';
    return {
      model,
      status: 'smooth',
      recommendedQuant,
      headline: lang === 'vi' ? 'Chạy mượt (Full GPU)' : 'Smooth (Full GPU)',
      detail:
        lang === 'vi'
          ? canRunQ8
            ? `Dư VRAM để chạy bản ${recommendedQuant} chất lượng cao (~${q8VramRequired}GB VRAM; mặc định ${model.quantization} chỉ ~${model.min_vram_gb}GB).`
            : `Nạp trọn model vào GPU với lượng tử hóa ${recommendedQuant} (~${model.min_vram_gb}GB VRAM).`
          : canRunQ8
            ? `Ample VRAM headroom for higher-precision ${recommendedQuant} (~${q8VramRequired}GB VRAM; default ${model.quantization} needs ~${model.min_vram_gb}GB).`
            : `Fits cleanly inside GPU memory at ${recommendedQuant} quantization (~${model.min_vram_gb}GB VRAM).`,
      speedEstimate: model.params_b <= 8 ? '35–75 tokens/s' : '18–40 tokens/s',
      fallbackModel,
    };
  }

  if (ramGb >= model.min_ram_gb) {
    const isHybrid = vramGb > 0;
    return {
      model,
      status: 'playable',
      recommendedQuant: 'Q4_K_M',
      headline:
        lang === 'vi'
          ? isHybrid
            ? 'Chạy được (GPU + RAM Offload)'
            : 'Chạy được (CPU / RAM)'
          : isHybrid
            ? 'Playable (GPU + RAM Offload)'
            : 'Playable (CPU / RAM)',
      detail:
        lang === 'vi'
          ? isHybrid
            ? `VRAM (${vramGb}GB) nhỏ hơn mức tối ưu (${model.min_vram_gb}GB), Ollama sẽ tự chia một phần layer sang RAM (${ramGb}GB).`
            : `Chạy trên CPU với ${ramGb}GB RAM (yêu cầu tối thiểu ${model.min_ram_gb}GB). Đóng bớt tab trình duyệt để ổn định.`
          : isHybrid
            ? `VRAM (${vramGb}GB) is below the full-GPU requirement (${model.min_vram_gb}GB); Ollama will offload remaining layers to system RAM (${ramGb}GB).`
            : `Runs on CPU with ${ramGb}GB RAM (minimum ${model.min_ram_gb}GB). Close heavy apps for smoother generation.`,
      speedEstimate: model.params_b <= 4 ? '12–25 tokens/s' : model.params_b <= 9 ? '6–14 tokens/s' : '2–7 tokens/s',
      fallbackModel,
    };
  }

  return {
    model,
    status: 'overloaded',
    recommendedQuant: 'Q4_K_M',
    headline: lang === 'vi' ? 'Quá tải phần cứng' : 'Hardware Overloaded',
    detail:
      lang === 'vi'
        ? `Cần tối thiểu ${model.min_vram_gb}GB VRAM hoặc ${model.min_ram_gb}GB RAM. Máy hiện tại (${ramGb}GB RAM / ${vramGb}GB VRAM) dễ bị treo hoặc swap ổ cứng.`
        : `Requires at least ${model.min_vram_gb}GB VRAM or ${model.min_ram_gb}GB RAM. Your current spec (${ramGb}GB RAM / ${vramGb}GB VRAM) will swap heavily.`,
    speedEstimate: lang === 'vi' ? '< 1 token/s (không khuyến nghị)' : '< 1 token/s (not recommended)',
    fallbackModel,
  };
}

function findCloudFallback(fallbackId: string, cloudModels: LlmModel[]): LlmModel | null {
  if (!cloudModels.length) return null;
  const exact = cloudModels.find(
    (m) => m.model_id.toLowerCase() === fallbackId.toLowerCase() || m.id.toLowerCase().includes(fallbackId.toLowerCase()),
  );
  if (exact) return exact;

  const familyToken = fallbackId.split(/[:/\-_]/)[0]?.toLowerCase() || '';
  if (familyToken) {
    const partial = cloudModels.find((m) => m.name.toLowerCase().includes(familyToken) || m.model_id.toLowerCase().includes(familyToken));
    if (partial) return partial;
  }

  return cloudModels[0] ?? null;
}

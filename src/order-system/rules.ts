import type {
  BindingAssignment,
  BlindBoxItem,
  Campaign,
  CharacterConfig,
  Claim,
  PaymentMethod,
  Product,
  QueueTier,
  ReleaseStage,
  RoleTier,
} from "./types";

const tierPriority: Record<QueueTier, number> = {
  OPEN: 0,
  FIXED_1: 1,
  FIXED_2: 2,
  FIXED_3: 3,
  LEAK_PICK: 4,
};

export interface AccessResolution {
  ok: boolean;
  tier: QueueTier | null;
  reason: string;
  gateCharacterId: string | null;
}

export function releaseStageAllows(stage: ReleaseStage, tier: RoleTier): boolean {
  if (stage === "ALL_OPEN") return true;
  if (stage === "FIXED_1_ONLY") return tier === "FIXED_1";
  if (stage === "FIXED_1_2") return tier === "FIXED_1" || tier === "FIXED_2";
  return tier === "FIXED_1" || tier === "FIXED_2" || tier === "FIXED_3";
}

export function resolveAccess(args: {
  campaign: Campaign;
  product: Product;
  blindItem?: BlindBoxItem;
  memberTier: RoleTier | null;
}): AccessResolution {
  const { campaign, product, blindItem, memberTier } = args;

  if (!product.slotRestrictionEnabled) {
    return { ok: true, tier: "OPEN", reason: "", gateCharacterId: null };
  }

  const gateCharacterId = product.slotRestrictedCharacterId ?? blindItem?.characterId ?? null;
  if (!gateCharacterId) {
    return { ok: true, tier: "OPEN", reason: "", gateCharacterId: null };
  }

  if (memberTier) {
    if (!releaseStageAllows(campaign.releaseStage, memberTier)) {
      return {
        ok: false,
        tier: memberTier,
        reason: "目前釋出階段尚未開放你的固位。",
        gateCharacterId,
      };
    }

    return { ok: true, tier: memberTier, reason: "", gateCharacterId };
  }

  if (campaign.releaseStage === "ALL_OPEN") {
    return { ok: true, tier: "LEAK_PICK", reason: "", gateCharacterId };
  }

  return {
    ok: false,
    tier: null,
    reason: "你在這個角色尚未分配固位，暫時不能喊單。",
    gateCharacterId,
  };
}

export function sortClaimsByTier<T extends { createdAt: string }>(
  items: T[],
  getTier: (item: T) => QueueTier,
) {
  return [...items].sort((left, right) => {
    const tierDiff = tierPriority[getTier(left)] - tierPriority[getTier(right)];
    if (tierDiff !== 0) return tierDiff;
    return new Date(left.createdAt).getTime() - new Date(right.createdAt).getTime();
  });
}

export function availablePaymentMethods(pickupRate: number, totalAmount: number): PaymentMethod[] {
  const methods: PaymentMethod[] = ["BANK_TRANSFER", "CARDLESS_DEPOSIT", "EMPTY_PACKAGE"];
  if (pickupRate >= 90 && totalAmount <= 300) {
    methods.push("CASH_ON_DELIVERY");
  }
  return methods;
}

export function buildBindingAssignments(args: {
  campaign: Campaign;
  products: Product[];
  claims: Claim[];
  characters: CharacterConfig[];
  getClaimCharacterId: (claim: Claim) => string | null;
  existingAssignments: BindingAssignment[];
}): BindingAssignment[] {
  const { campaign, products, claims, characters, getClaimCharacterId, existingAssignments } = args;
  if (campaign.pricingMode !== "AVERAGE_WITH_BINDING") return [];

  const charactersById = new Map(characters.map((character) => [character.id, character]));
  const productsById = new Map(products.map((product) => [product.id, product]));

  const confirmedHotClaims = claims.filter((claim) => {
    if (claim.status !== "CONFIRMED") return false;
    const product = productsById.get(claim.productId);
    return Boolean(product?.isHotItem);
  });

  const userWeights = new Map<string, number>();
  confirmedHotClaims.forEach((claim) => {
    const characterId = getClaimCharacterId(claim);
    if (!characterId) return;
    const weight = charactersById.get(characterId)?.bindingWeight ?? 0;
    userWeights.set(claim.userId, Math.max(weight, userWeights.get(claim.userId) ?? 0));
  });

  const remainingColdProducts = products
    .filter((product) => !product.isHotItem && product.type === "STANDARD" && (product.stock ?? 0) > 0)
    .flatMap((product) => {
      const used = claims.filter(
        (claim) => claim.productId === product.id && claim.status !== "CANCELLED_BY_ADMIN",
      ).length;
      const reserved = existingAssignments.filter((item) => item.bindProductId === product.id).length;
      const remain = Math.max(0, (product.stock ?? 0) - used - reserved);
      return Array.from({ length: remain }, () => product.id);
    });

  if (remainingColdProducts.length === 0) return [];

  return [...userWeights.entries()]
    .sort((left, right) => right[1] - left[1])
    .slice(0, remainingColdProducts.length)
    .map(([buyerUserId, weight], index) => ({
      id: crypto.randomUUID(),
      campaignId: campaign.id,
      buyerUserId,
      bindProductId: remainingColdProducts[index],
      reason: `均價模式綁物，依角色權重 ${weight} 分配冷門商品`,
      createdAt: new Date().toISOString(),
    }));
}

export function formatQueueTier(tier: QueueTier) {
  if (tier === "OPEN") return "無限制";
  if (tier === "FIXED_1") return "固一";
  if (tier === "FIXED_2") return "固二";
  if (tier === "FIXED_3") return "固三";
  return "撿漏";
}

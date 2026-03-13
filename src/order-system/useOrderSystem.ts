import { useEffect, useMemo, useState } from "react";
import { UNCATEGORIZED_ID } from "./seed";
import { loadSessionUserId, loadState, resetState, saveSessionUserId, saveState } from "./storage";
import {
  availablePaymentMethods,
  buildBindingAssignments,
  formatQueueTier,
  resolveAccess,
  sortClaimsByTier,
} from "./rules";
import type {
  BlindBoxItem,
  BindingAssignment,
  Campaign,
  CartLine,
  CharacterConfig,
  CharacterSlotAssignment,
  Claim,
  Order,
  OrderItem,
  OrderStatus,
  OrderSystemState,
  PaymentMethod,
  Product,
  ProductCategory,
  QueueTier,
  ReleaseStage,
  RoleTier,
  ShipmentRecord,
  UserProfile,
} from "./types";

interface ActionResult {
  ok: boolean;
  message: string;
}

interface ProductAccessResult extends ActionResult {
  tier: QueueTier | null;
  remaining: number | null;
}

interface ProductInput {
  campaignId: string;
  categoryId: string | null;
  name: string;
  description: string;
  type: Product["type"];
  price: number;
  imageUrl: string | null;
  stock: number | null;
  maxPerUser: number | null;
  slotRestrictionEnabled: boolean;
  slotRestrictedCharacterId: string | null;
  isHotItem: boolean;
}

interface BlindItemInput {
  productId: string;
  name: string;
  characterId: string;
  imageUrl: string | null;
  stock: number | null;
  maxPerUser: number | null;
}

interface ShipmentInput {
  orderId: string;
  receiverName: string;
  receiverPhone: string;
  receiverStoreCode: string;
  note: string;
}

function createTimestamp() {
  return new Date().toISOString();
}

function normalizeEmail(value: string) {
  return value.trim().toLowerCase();
}

function normalizeNickname(value: string) {
  return value.trim();
}

function normalizeNullableNumber(value: number | null) {
  return value !== null && Number.isFinite(value) ? value : null;
}

function stageLabel(stage: ReleaseStage) {
  if (stage === "FIXED_1_ONLY") return "僅固一";
  if (stage === "FIXED_1_2") return "固一 + 固二";
  if (stage === "FIXED_1_2_3") return "固一 + 固二 + 固三";
  return "全面開放";
}

export interface UseOrderSystemReturn {
  state: OrderSystemState;
  currentUser: UserProfile | null;
  login: (identifier: string) => ActionResult;
  register: (args: { email: string; fbNickname: string }) => ActionResult;
  logout: () => void;
  resetAll: () => void;
  stageLabel: (stage: ReleaseStage) => string;
  formatQueueTier: (tier: QueueTier) => string;
  getCampaigns: () => Campaign[];
  getCampaignById: (campaignId: string) => Campaign | undefined;
  getCategoriesForCampaign: (campaignId: string) => ProductCategory[];
  getProductsByCampaign: (campaignId: string) => Product[];
  getBlindItemsByProduct: (productId: string) => BlindBoxItem[];
  getCharacterById: (characterId: string | null) => CharacterConfig | undefined;
  getCategoryById: (categoryId: string | null) => ProductCategory | undefined;
  getOrderItems: (orderId: string) => OrderItem[];
  getClaimsForOrder: (orderId: string) => Claim[];
  getMemberOrders: () => Order[];
  getMemberCart: () => CartLine[];
  getMemberClaims: () => Claim[];
  getMemberShipments: () => ShipmentRecord[];
  getClaimQueue: (campaignId: string, productId: string, blindBoxItemId?: string) => Claim[];
  getClaimQueueTier: (claim: Claim) => QueueTier;
  getQueuePosition: (claim: Claim) => number;
  getProductAccess: (campaignId: string, productId: string, blindBoxItemId?: string) => ProductAccessResult;
  addToCart: (campaignId: string, productId: string, blindBoxItemId?: string) => ActionResult;
  updateCartLineQty: (cartLineId: string, qty: number) => ActionResult;
  removeFromCart: (cartLineId: string) => ActionResult;
  placeOrder: (campaignId: string) => ActionResult;
  submitPayment: (
    orderId: string,
    method: PaymentMethod,
    lastFiveCode: string,
    proofImageUrl: string,
  ) => ActionResult;
  reconcilePayment: (paymentId: string) => ActionResult;
  createShipment: (input: ShipmentInput) => ActionResult;
  adminConfirmClaim: (claimId: string) => ActionResult;
  adminCancelClaim: (claimId: string) => ActionResult;
  adminSetCampaignStage: (campaignId: string, stage: ReleaseStage) => ActionResult;
  adminCreateCampaign: (input: Omit<Campaign, "id" | "createdAt" | "status">) => ActionResult;
  adminDeleteCampaign: (campaignId: string) => ActionResult;
  adminCreateCategory: (name: string) => ActionResult;
  adminRenameCategory: (categoryId: string, name: string) => ActionResult;
  adminDeleteCategory: (categoryId: string) => ActionResult;
  adminMoveCategory: (categoryId: string, direction: -1 | 1) => ActionResult;
  adminCreateCharacter: (name: string, bindingWeight: number) => ActionResult;
  adminUpdateCharacter: (characterId: string, name: string, bindingWeight: number) => ActionResult;
  adminDeleteCharacter: (characterId: string) => ActionResult;
  adminAssignSlot: (userId: string, characterId: string, tier: RoleTier | null) => ActionResult;
  adminCreateProduct: (input: ProductInput) => ActionResult;
  adminUpdateProduct: (productId: string, patch: Partial<ProductInput>) => ActionResult;
  adminCreateBlindItem: (input: BlindItemInput) => ActionResult;
  adminUpdateBlindItem: (blindBoxItemId: string, patch: Partial<BlindItemInput>) => ActionResult;
  adminSetUserAdmin: (userId: string, isAdmin: boolean) => ActionResult;
  adminUpdatePickupRate: (userId: string, pickupRate: number) => ActionResult;
  adminDeleteUser: (userId: string) => ActionResult;
  adminUpdateOrderStatus: (orderId: string, status: OrderStatus) => ActionResult;
  adminTriggerBinding: (campaignId: string) => ActionResult;
}

export function useOrderSystem(): UseOrderSystemReturn {
  const [state, setState] = useState<OrderSystemState>(() => loadState());
  const [sessionUserId, setSessionUserId] = useState<string | null>(() => loadSessionUserId());

  useEffect(() => {
    saveState(state);
  }, [state]);

  useEffect(() => {
    saveSessionUserId(sessionUserId);
  }, [sessionUserId]);

  const currentUser = useMemo(
    () => state.users.find((user) => user.id === sessionUserId) ?? null,
    [sessionUserId, state.users],
  );

  const isAdmin = (user: UserProfile | null) => Boolean(user?.isAdmin);

  const getCampaignById = (campaignId: string) => state.campaigns.find((campaign) => campaign.id === campaignId);
  const getProductById = (productId: string) => state.products.find((product) => product.id === productId);
  const getBlindItemById = (blindBoxItemId: string) =>
    state.blindBoxItems.find((item) => item.id === blindBoxItemId);
  const getCharacterById = (characterId: string | null) =>
    state.characters.find((character) => character.id === characterId);
  const getCategoryById = (categoryId: string | null) =>
    state.categories.find((category) => category.id === categoryId);

  const getMemberTierForCharacter = (userId: string, characterId: string): RoleTier | null =>
    state.characterSlots.find((slot) => slot.userId === userId && slot.characterId === characterId)?.tier ?? null;

  const getCategoriesForCampaign = (campaignId: string) => {
    const products = state.products.filter((product) => product.campaignId === campaignId);
    const usedIds = new Set(products.map((product) => product.categoryId ?? UNCATEGORIZED_ID));

    return [...state.categories]
      .sort((left, right) => left.sortOrder - right.sortOrder)
      .filter((category) => usedIds.has(category.id));
  };

  const getProductsByCampaign = (campaignId: string) =>
    state.products.filter((product) => product.campaignId === campaignId);

  const getBlindItemsByProduct = (productId: string) =>
    state.blindBoxItems.filter((item) => item.productId === productId);

  const getTargetReservationCount = (campaignId: string, productId: string, blindBoxItemId: string | null) => {
    const cartCount = state.cartLines
      .filter(
        (line) =>
          line.campaignId === campaignId &&
          line.productId === productId &&
          line.blindBoxItemId === blindBoxItemId,
      )
      .reduce((sum, line) => sum + line.qty, 0);

    const claimCount = state.claims.filter(
      (claim) =>
        claim.campaignId === campaignId &&
        claim.productId === productId &&
        claim.blindBoxItemId === blindBoxItemId &&
        claim.status !== "CANCELLED_BY_ADMIN",
    ).length;

    return cartCount + claimCount;
  };

  const getUserCommittedQty = (
    userId: string,
    campaignId: string,
    productId: string,
    blindBoxItemId: string | null,
  ) => {
    const cartCount = state.cartLines
      .filter(
        (line) =>
          line.userId === userId &&
          line.campaignId === campaignId &&
          line.productId === productId &&
          line.blindBoxItemId === blindBoxItemId,
      )
      .reduce((sum, line) => sum + line.qty, 0);

    const claimCount = state.claims.filter(
      (claim) =>
        claim.userId === userId &&
        claim.campaignId === campaignId &&
        claim.productId === productId &&
        claim.blindBoxItemId === blindBoxItemId &&
        claim.status !== "CANCELLED_BY_ADMIN",
    ).length;

    return cartCount + claimCount;
  };

  const getClaimQueueTier = (claim: Claim): QueueTier => {
    const campaign = getCampaignById(claim.campaignId);
    const product = getProductById(claim.productId);
    const user = state.users.find((member) => member.id === claim.userId);
    const blindItem = claim.blindBoxItemId ? getBlindItemById(claim.blindBoxItemId) : undefined;

    if (!campaign || !product || !user) return "OPEN";

    const gateCharacterId =
      product.slotRestrictedCharacterId ?? blindItem?.characterId ?? null;
    const memberTier = gateCharacterId ? getMemberTierForCharacter(user.id, gateCharacterId) : null;
    return resolveAccess({ campaign, product, blindItem, memberTier }).tier ?? "OPEN";
  };

  const getClaimQueue = (campaignId: string, productId: string, blindBoxItemId?: string) => {
    const targetId = blindBoxItemId ?? null;
    const queue = state.claims.filter(
      (claim) =>
        claim.campaignId === campaignId &&
        claim.productId === productId &&
        claim.blindBoxItemId === targetId &&
        claim.status !== "CANCELLED_BY_ADMIN",
    );

    return sortClaimsByTier(queue, getClaimQueueTier);
  };

  const getQueuePosition = (claim: Claim) => {
    const queue = getClaimQueue(claim.campaignId, claim.productId, claim.blindBoxItemId ?? undefined);
    return queue.findIndex((item) => item.id === claim.id) + 1;
  };

  const getProductAccess = (
    campaignId: string,
    productId: string,
    blindBoxItemId?: string,
  ): ProductAccessResult => {
    if (!currentUser) return { ok: false, message: "請先登入。", tier: null, remaining: 0 };

    const campaign = getCampaignById(campaignId);
    const product = getProductById(productId);
    const blindItem = blindBoxItemId ? getBlindItemById(blindBoxItemId) : undefined;

    if (!campaign || !product) {
      return { ok: false, message: "找不到活動或商品。", tier: null, remaining: 0 };
    }

    if (campaign.status !== "OPEN" || new Date(campaign.deadlineAt).getTime() <= Date.now()) {
      return { ok: false, message: "活動已截止。", tier: null, remaining: 0 };
    }

    if (product.type === "BLIND_BOX" && !blindItem) {
      return { ok: false, message: "請先選擇盲盒角色子項。", tier: null, remaining: 0 };
    }

    const gateCharacterId =
      product.slotRestrictedCharacterId ?? blindItem?.characterId ?? null;
    const memberTier = gateCharacterId ? getMemberTierForCharacter(currentUser.id, gateCharacterId) : null;
    const access = resolveAccess({ campaign, product, blindItem, memberTier });

    if (!access.ok) {
      return { ok: false, message: access.reason, tier: access.tier, remaining: 0 };
    }

    const targetStock = blindItem?.stock ?? product.stock;
    const targetLimit = blindItem?.maxPerUser ?? product.maxPerUser;
    const targetId = blindItem?.id ?? null;
    const reserved = getTargetReservationCount(campaignId, productId, targetId);
    const currentQty = getUserCommittedQty(currentUser.id, campaignId, productId, targetId);

    if (targetStock !== null && reserved >= targetStock) {
      return { ok: false, message: "名額已滿，目前無法再加入。", tier: access.tier, remaining: 0 };
    }

    if (targetLimit !== null && currentQty >= targetLimit) {
      return { ok: false, message: "你已達到此商品的個人上限。", tier: access.tier, remaining: 0 };
    }

    return {
      ok: true,
      message: "",
      tier: access.tier,
      remaining: targetLimit === null ? null : Math.max(0, targetLimit - currentQty),
    };
  };

  const getOrderItems = (orderId: string) => state.orderItems.filter((item) => item.orderId === orderId);
  const getClaimsForOrder = (orderId: string) => state.claims.filter((claim) => claim.orderId === orderId);
  const getMemberOrders = () => (currentUser ? state.orders.filter((order) => order.userId === currentUser.id) : []);
  const getMemberCart = () => (currentUser ? state.cartLines.filter((line) => line.userId === currentUser.id) : []);
  const getMemberClaims = () => (currentUser ? state.claims.filter((claim) => claim.userId === currentUser.id) : []);
  const getMemberShipments = () =>
    currentUser ? state.shipments.filter((shipment) => shipment.userId === currentUser.id) : [];

  const recalculateOrderStatus = (draftState: OrderSystemState, orderId: string) => {
    const claims = draftState.claims.filter((claim) => claim.orderId === orderId);
    if (claims.length === 0) return "PLACED" as OrderStatus;
    const confirmed = claims.filter((claim) => claim.status === "CONFIRMED").length;
    const active = claims.filter((claim) => claim.status !== "CANCELLED_BY_ADMIN").length;

    if (active === 0) return "CANCELLED";
    if (confirmed === 0) return "PLACED";
    if (confirmed < active) return "PARTIAL";
    return "CONFIRMED";
  };

  const login = (identifier: string): ActionResult => {
    const normalized = identifier.trim().toLowerCase();
    if (!normalized) return { ok: false, message: "請輸入 Email 或 FB 暱稱。" };

    const user = state.users.find((member) => {
      return normalizeEmail(member.email) === normalized || member.fbNickname.trim().toLowerCase() === normalized;
    });

    if (!user) return { ok: false, message: "找不到對應帳號。" };

    setSessionUserId(user.id);
    return { ok: true, message: "登入成功。" };
  };

  const register = (args: { email: string; fbNickname: string }): ActionResult => {
    const email = normalizeEmail(args.email);
    const nickname = normalizeNickname(args.fbNickname);
    if (!email || !nickname) return { ok: false, message: "請完整填寫 Email 和 FB 暱稱。" };
    if (state.users.some((user) => normalizeEmail(user.email) === email)) {
      return { ok: false, message: "此 Email 已存在。" };
    }

    const nextUser: UserProfile = {
      id: crypto.randomUUID(),
      email,
      fbNickname: nickname,
      pickupRate: 100,
      isAdmin: false,
      createdAt: createTimestamp(),
    };

    setState((prev) => ({ ...prev, users: [...prev.users, nextUser] }));
    setSessionUserId(nextUser.id);
    return { ok: true, message: "註冊成功，已自動登入。" };
  };

  const logout = () => setSessionUserId(null);

  const resetAll = () => {
    setState(resetState());
    setSessionUserId(null);
  };

  const addToCart = (campaignId: string, productId: string, blindBoxItemId?: string): ActionResult => {
    if (!currentUser) return { ok: false, message: "請先登入。" };

    const access = getProductAccess(campaignId, productId, blindBoxItemId);
    if (!access.ok) return { ok: false, message: access.message };

    const targetId = blindBoxItemId ?? null;
    const existing = state.cartLines.find(
      (line) =>
        line.userId === currentUser.id &&
        line.campaignId === campaignId &&
        line.productId === productId &&
        line.blindBoxItemId === targetId,
    );

    if (existing) {
      return updateCartLineQty(existing.id, existing.qty + 1);
    }

    const nextLine: CartLine = {
      id: crypto.randomUUID(),
      campaignId,
      productId,
      blindBoxItemId: targetId,
      userId: currentUser.id,
      qty: 1,
      createdAt: createTimestamp(),
    };

    setState((prev) => ({ ...prev, cartLines: [...prev.cartLines, nextLine] }));
    return { ok: true, message: "已加入購物車並保留名額。" };
  };

  const updateCartLineQty = (cartLineId: string, qty: number): ActionResult => {
    if (!currentUser) return { ok: false, message: "請先登入。" };
    const line = state.cartLines.find((item) => item.id === cartLineId && item.userId === currentUser.id);
    if (!line) return { ok: false, message: "找不到購物車項目。" };
    if (qty <= 0) return removeFromCart(cartLineId);

    const product = getProductById(line.productId);
    const blindItem = line.blindBoxItemId ? getBlindItemById(line.blindBoxItemId) : undefined;
    const campaign = getCampaignById(line.campaignId);
    if (!product || !campaign) return { ok: false, message: "商品或活動不存在。" };

    const targetStock = blindItem?.stock ?? product.stock;
    const targetLimit = blindItem?.maxPerUser ?? product.maxPerUser;
    const reservedWithoutCurrent =
      getTargetReservationCount(line.campaignId, line.productId, line.blindBoxItemId) - line.qty;
    const otherCommitted =
      getUserCommittedQty(currentUser.id, line.campaignId, line.productId, line.blindBoxItemId) - line.qty;

    if (targetStock !== null && reservedWithoutCurrent + qty > targetStock) {
      return { ok: false, message: "超出目前可保留庫存。" };
    }

    if (targetLimit !== null && otherCommitted + qty > targetLimit) {
      return { ok: false, message: "超出個人上限。" };
    }

    setState((prev) => ({
      ...prev,
      cartLines: prev.cartLines.map((item) => (item.id === cartLineId ? { ...item, qty } : item)),
    }));
    return { ok: true, message: "已更新數量。" };
  };

  const removeFromCart = (cartLineId: string): ActionResult => {
    if (!currentUser) return { ok: false, message: "請先登入。" };
    setState((prev) => ({
      ...prev,
      cartLines: prev.cartLines.filter((item) => !(item.id === cartLineId && item.userId === currentUser.id)),
    }));
    return { ok: true, message: "已從購物車移除。" };
  };

  const placeOrder = (campaignId: string): ActionResult => {
    if (!currentUser) return { ok: false, message: "請先登入。" };
    const campaign = getCampaignById(campaignId);
    if (!campaign) return { ok: false, message: "找不到活動。" };

    const cartLines = state.cartLines.filter((line) => line.userId === currentUser.id && line.campaignId === campaignId);
    if (cartLines.length === 0) return { ok: false, message: "購物車內沒有此活動商品。" };

    const invalidLine = cartLines.find((line) => !getProductAccess(line.campaignId, line.productId, line.blindBoxItemId ?? undefined).ok);
    if (invalidLine) return { ok: false, message: "購物車內有商品已不符合資格或超出庫存。" };

    const orderId = crypto.randomUUID();
    const createdAt = createTimestamp();
    const nextOrderItems: OrderItem[] = cartLines.map((line) => {
      const product = getProductById(line.productId)!;
      return {
        id: crypto.randomUUID(),
        orderId,
        campaignId,
        productId: line.productId,
        blindBoxItemId: line.blindBoxItemId,
        userId: currentUser.id,
        unitPrice: product.price,
        qty: line.qty,
        createdAt,
      };
    });

    const nextClaims: Claim[] = nextOrderItems.flatMap((item) =>
      Array.from({ length: item.qty }, () => ({
        id: crypto.randomUUID(),
        orderId,
        orderItemId: item.id,
        campaignId,
        productId: item.productId,
        blindBoxItemId: item.blindBoxItemId,
        userId: currentUser.id,
        status: "LOCKED" as const,
        createdAt,
      })),
    );

    const totalAmount = nextOrderItems.reduce((sum, item) => sum + item.unitPrice * item.qty, 0);

    const nextOrder: Order = {
      id: orderId,
      campaignId,
      userId: currentUser.id,
      status: "PLACED",
      totalAmount,
      createdAt,
    };

    setState((prev) => ({
      ...prev,
      orders: [...prev.orders, nextOrder],
      orderItems: [...prev.orderItems, ...nextOrderItems],
      claims: [...prev.claims, ...nextClaims],
      cartLines: prev.cartLines.filter((line) => !(line.userId === currentUser.id && line.campaignId === campaignId)),
    }));

    return { ok: true, message: "訂單已送出，喊單記錄已鎖定，請等待管理員確認。" };
  };

  const submitPayment = (
    orderId: string,
    method: PaymentMethod,
    lastFiveCode: string,
    proofImageUrl: string,
  ): ActionResult => {
    if (!currentUser) return { ok: false, message: "請先登入。" };
    const order = state.orders.find((item) => item.id === orderId && item.userId === currentUser.id);
    if (!order) return { ok: false, message: "找不到訂單。" };

    const allowedMethods = availablePaymentMethods(currentUser.pickupRate, order.totalAmount);
    if (!allowedMethods.includes(method)) {
      return { ok: false, message: "目前不允許這個付款方式。" };
    }

    if ((method === "BANK_TRANSFER" || method === "CARDLESS_DEPOSIT") && !/^\d{5}$/.test(lastFiveCode)) {
      return { ok: false, message: "匯款或無卡存款需要填寫末五碼。" };
    }

    const payment = {
      id: crypto.randomUUID(),
      orderId,
      campaignId: order.campaignId,
      userId: currentUser.id,
      amount: order.totalAmount,
      method,
      lastFiveCode: lastFiveCode || "-----",
      proofImageUrl: proofImageUrl.trim() || null,
      reconciled: false,
      createdAt: createTimestamp(),
    };

    setState((prev) => ({ ...prev, payments: [...prev.payments, payment] }));
    return { ok: true, message: "付款資訊已送出，等待管理員對帳。" };
  };

  const reconcilePayment = (paymentId: string): ActionResult => {
    if (!isAdmin(currentUser)) return { ok: false, message: "只有管理員能對帳。" };
    const payment = state.payments.find((item) => item.id === paymentId);
    if (!payment) return { ok: false, message: "找不到付款紀錄。" };

    setState((prev) => ({
      ...prev,
      payments: prev.payments.map((item) =>
        item.id === paymentId ? { ...item, reconciled: true } : item,
      ),
      orders: prev.orders.map((order) =>
        order.id === payment.orderId ? { ...order, status: "PAID" } : order,
      ),
    }));
    return { ok: true, message: "已標記為完成對帳。" };
  };

  const createShipment = (input: ShipmentInput): ActionResult => {
    if (!currentUser) return { ok: false, message: "請先登入。" };
    const order = state.orders.find((item) => item.id === input.orderId && item.userId === currentUser.id);
    if (!order) return { ok: false, message: "找不到訂單。" };

    const shipment: ShipmentRecord = {
      id: crypto.randomUUID(),
      orderId: input.orderId,
      campaignId: order.campaignId,
      userId: currentUser.id,
      receiverName: input.receiverName.trim(),
      receiverPhone: input.receiverPhone.trim(),
      receiverStoreCode: input.receiverStoreCode.trim(),
      note: input.note.trim(),
      createdAt: createTimestamp(),
    };

    if (!shipment.receiverName || !shipment.receiverPhone || !shipment.receiverStoreCode) {
      return { ok: false, message: "請完整填寫收件資料。" };
    }

    setState((prev) => ({ ...prev, shipments: [...prev.shipments, shipment] }));
    return { ok: true, message: "物流資料已建立。" };
  };

  const adminConfirmClaim = (claimId: string): ActionResult => {
    if (!isAdmin(currentUser)) return { ok: false, message: "只有管理員能確認分配。" };
    const claim = state.claims.find((item) => item.id === claimId);
    if (!claim) return { ok: false, message: "找不到喊單。" };

    const product = getProductById(claim.productId);
    if (!product) return { ok: false, message: "找不到商品。" };
    const blindItem = claim.blindBoxItemId ? getBlindItemById(claim.blindBoxItemId) : undefined;
    const stock = blindItem?.stock ?? product.stock;
    const queue = getClaimQueue(claim.campaignId, claim.productId, claim.blindBoxItemId ?? undefined);
    const position = queue.findIndex((item) => item.id === claimId) + 1;

    if (stock !== null && position > stock) {
      return { ok: false, message: "此喊單目前仍在候補，不能直接確認。" };
    }

    setState((prev) => {
      const nextState: OrderSystemState = {
        ...prev,
        claims: prev.claims.map((item) =>
          item.id === claimId ? { ...item, status: "CONFIRMED" } : item,
        ),
        orders: [...prev.orders],
      };

      nextState.orders = nextState.orders.map((order) =>
        order.id === claim.orderId ? { ...order, status: recalculateOrderStatus(nextState, order.id) } : order,
      );

      return nextState;
    });

    return { ok: true, message: "已確認此筆喊單分配。" };
  };

  const adminCancelClaim = (claimId: string): ActionResult => {
    if (!isAdmin(currentUser)) return { ok: false, message: "只有管理員能取消喊單。" };
    const claim = state.claims.find((item) => item.id === claimId);
    if (!claim) return { ok: false, message: "找不到喊單。" };

    setState((prev) => {
      const nextState: OrderSystemState = {
        ...prev,
        claims: prev.claims.map((item) =>
          item.id === claimId ? { ...item, status: "CANCELLED_BY_ADMIN" } : item,
        ),
        orders: [...prev.orders],
      };

      nextState.orders = nextState.orders.map((order) =>
        order.id === claim.orderId ? { ...order, status: recalculateOrderStatus(nextState, order.id) } : order,
      );

      return nextState;
    });

    return { ok: true, message: "已取消這筆喊單。" };
  };

  const adminSetCampaignStage = (campaignId: string, stage: ReleaseStage): ActionResult => {
    if (!isAdmin(currentUser)) return { ok: false, message: "只有管理員能調整活動階段。" };
    setState((prev) => ({
      ...prev,
      campaigns: prev.campaigns.map((campaign) => (campaign.id === campaignId ? { ...campaign, releaseStage: stage } : campaign)),
    }));
    return { ok: true, message: "活動釋出階段已更新。" };
  };

  const adminCreateCampaign = (
    input: Omit<Campaign, "id" | "createdAt" | "status">,
  ): ActionResult => {
    if (!isAdmin(currentUser)) return { ok: false, message: "只有管理員能新增活動。" };
    if (!input.title.trim()) return { ok: false, message: "請輸入活動名稱。" };

    const nextCampaign: Campaign = {
      ...input,
      id: crypto.randomUUID(),
      status: "OPEN",
      createdAt: createTimestamp(),
    };

    setState((prev) => ({ ...prev, campaigns: [...prev.campaigns, nextCampaign] }));
    return { ok: true, message: "活動已新增。" };
  };

  const adminDeleteCampaign = (campaignId: string): ActionResult => {
    if (!isAdmin(currentUser)) return { ok: false, message: "只有管理員能刪除活動。" };
    setState((prev) => ({
      ...prev,
      campaigns: prev.campaigns.filter((campaign) => campaign.id !== campaignId),
      products: prev.products.filter((product) => product.campaignId !== campaignId),
      cartLines: prev.cartLines.filter((line) => line.campaignId !== campaignId),
      orders: prev.orders.filter((order) => order.campaignId !== campaignId),
      orderItems: prev.orderItems.filter((item) => item.campaignId !== campaignId),
      claims: prev.claims.filter((claim) => claim.campaignId !== campaignId),
      payments: prev.payments.filter((payment) => payment.campaignId !== campaignId),
      shipments: prev.shipments.filter((shipment) => shipment.campaignId !== campaignId),
      bindings: prev.bindings.filter((binding) => binding.campaignId !== campaignId),
    }));
    return { ok: true, message: "活動及其相關資料已移除。" };
  };

  const adminCreateCategory = (name: string): ActionResult => {
    if (!isAdmin(currentUser)) return { ok: false, message: "只有管理員能新增分類。" };
    const normalized = name.trim();
    if (!normalized) return { ok: false, message: "請輸入分類名稱。" };
    if (state.categories.some((category) => category.name === normalized)) {
      return { ok: false, message: "分類名稱已存在。" };
    }

    const maxSort = Math.max(...state.categories.map((category) => category.sortOrder), 0);
    const nextCategory: ProductCategory = {
      id: crypto.randomUUID(),
      name: normalized,
      sortOrder: maxSort + 1,
    };

    setState((prev) => ({ ...prev, categories: [...prev.categories, nextCategory] }));
    return { ok: true, message: "分類已新增。" };
  };

  const adminRenameCategory = (categoryId: string, name: string): ActionResult => {
    if (!isAdmin(currentUser)) return { ok: false, message: "只有管理員能修改分類。" };
    const normalized = name.trim();
    if (!normalized) return { ok: false, message: "分類名稱不能空白。" };
    setState((prev) => ({
      ...prev,
      categories: prev.categories.map((category) =>
        category.id === categoryId ? { ...category, name: normalized } : category,
      ),
    }));
    return { ok: true, message: "分類名稱已更新。" };
  };

  const adminDeleteCategory = (categoryId: string): ActionResult => {
    if (!isAdmin(currentUser)) return { ok: false, message: "只有管理員能刪除分類。" };
    if (categoryId === UNCATEGORIZED_ID) return { ok: false, message: "未分類不能刪除。" };

    setState((prev) => ({
      ...prev,
      categories: prev.categories.filter((category) => category.id !== categoryId),
      products: prev.products.map((product) =>
        product.categoryId === categoryId ? { ...product, categoryId: UNCATEGORIZED_ID } : product,
      ),
    }));
    return { ok: true, message: "分類已刪除，原商品已移至未分類。" };
  };

  const adminMoveCategory = (categoryId: string, direction: -1 | 1): ActionResult => {
    if (!isAdmin(currentUser)) return { ok: false, message: "只有管理員能排序分類。" };
    const categories = [...state.categories].sort((left, right) => left.sortOrder - right.sortOrder);
    const index = categories.findIndex((category) => category.id === categoryId);
    if (index < 0) return { ok: false, message: "找不到分類。" };
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= categories.length) return { ok: false, message: "已到邊界。" };
    const current = categories[index];
    const target = categories[targetIndex];

    setState((prev) => ({
      ...prev,
      categories: prev.categories.map((category) => {
        if (category.id === current.id) return { ...category, sortOrder: target.sortOrder };
        if (category.id === target.id) return { ...category, sortOrder: current.sortOrder };
        return category;
      }),
    }));
    return { ok: true, message: "分類順序已更新。" };
  };

  const adminCreateCharacter = (name: string, bindingWeight: number): ActionResult => {
    if (!isAdmin(currentUser)) return { ok: false, message: "只有管理員能新增角色。" };
    const normalized = name.trim();
    if (!normalized) return { ok: false, message: "請輸入角色名稱。" };
    const maxSort = Math.max(...state.characters.map((character) => character.sortOrder), 0);
    setState((prev) => ({
      ...prev,
      characters: [
        ...prev.characters,
        {
          id: crypto.randomUUID(),
          name: normalized,
          bindingWeight: Number.isFinite(bindingWeight) ? bindingWeight : 0,
          sortOrder: maxSort + 1,
        },
      ],
    }));
    return { ok: true, message: "角色已新增。" };
  };

  const adminUpdateCharacter = (characterId: string, name: string, bindingWeight: number): ActionResult => {
    if (!isAdmin(currentUser)) return { ok: false, message: "只有管理員能修改角色。" };
    const normalized = name.trim();
    if (!normalized) return { ok: false, message: "角色名稱不能空白。" };
    setState((prev) => ({
      ...prev,
      characters: prev.characters.map((character) =>
        character.id === characterId
          ? { ...character, name: normalized, bindingWeight: Number.isFinite(bindingWeight) ? bindingWeight : 0 }
          : character,
      ),
    }));
    return { ok: true, message: "角色設定已更新。" };
  };

  const adminDeleteCharacter = (characterId: string): ActionResult => {
    if (!isAdmin(currentUser)) return { ok: false, message: "只有管理員能刪除角色。" };
    const referenced = state.characterSlots.some((slot) => slot.characterId === characterId)
      || state.products.some((product) => product.slotRestrictedCharacterId === characterId)
      || state.blindBoxItems.some((item) => item.characterId === characterId);

    if (referenced) {
      return { ok: false, message: "此角色仍被固位、商品或盲盒子項使用，請先解除引用。" };
    }

    setState((prev) => ({
      ...prev,
      characters: prev.characters.filter((character) => character.id !== characterId),
    }));
    return { ok: true, message: "角色已刪除。" };
  };

  const adminAssignSlot = (userId: string, characterId: string, tier: RoleTier | null): ActionResult => {
    if (!isAdmin(currentUser)) return { ok: false, message: "只有管理員能設定固位。" };

    if (tier === null) {
      setState((prev) => ({
        ...prev,
        characterSlots: prev.characterSlots.filter(
          (slot) => !(slot.userId === userId && slot.characterId === characterId),
        ),
      }));
      return { ok: true, message: "已移除此角色固位。" };
    }

    const existing = state.characterSlots.find(
      (slot) => slot.userId === userId && slot.characterId === characterId,
    );

    if (existing) {
      setState((prev) => ({
        ...prev,
        characterSlots: prev.characterSlots.map((slot) =>
          slot.id === existing.id ? { ...slot, tier, updatedAt: createTimestamp() } : slot,
        ),
      }));
      return { ok: true, message: "角色固位已更新。" };
    }

    const nextSlot: CharacterSlotAssignment = {
      id: crypto.randomUUID(),
      userId,
      characterId,
      tier,
      createdAt: createTimestamp(),
      updatedAt: createTimestamp(),
    };

    setState((prev) => ({ ...prev, characterSlots: [...prev.characterSlots, nextSlot] }));
    return { ok: true, message: "角色固位已建立。" };
  };

  const generateNextSku = (prefix: string, values: string[]) => {
    const nextValue = values.reduce((max, current) => {
      const match = current.match(new RegExp(`^${prefix}-(\\d+)$`));
      return Math.max(max, match ? Number(match[1]) : 0);
    }, 0) + 1;
    return `${prefix}-${String(nextValue).padStart(4, "0")}`;
  };

  const adminCreateProduct = (input: ProductInput): ActionResult => {
    if (!isAdmin(currentUser)) return { ok: false, message: "只有管理員能新增商品。" };
    if (!input.name.trim()) return { ok: false, message: "請輸入商品名稱。" };

    const nextProduct: Product = {
      id: crypto.randomUUID(),
      campaignId: input.campaignId,
      categoryId: input.categoryId ?? UNCATEGORIZED_ID,
      sku: generateNextSku(input.type === "BLIND_BOX" ? "BOX" : "PRD", state.products.map((item) => item.sku)),
      name: input.name.trim(),
      description: input.description.trim(),
      type: input.type,
      price: Math.max(0, input.price),
      imageUrl: input.imageUrl?.trim() || null,
      stock: normalizeNullableNumber(input.stock),
      maxPerUser: normalizeNullableNumber(input.maxPerUser),
      slotRestrictionEnabled: input.slotRestrictionEnabled,
      slotRestrictedCharacterId: input.slotRestrictionEnabled ? input.slotRestrictedCharacterId : null,
      isHotItem: input.isHotItem,
      createdAt: createTimestamp(),
    };

    setState((prev) => ({ ...prev, products: [...prev.products, nextProduct] }));
    return { ok: true, message: "商品已建立。" };
  };

  const adminUpdateProduct = (productId: string, patch: Partial<ProductInput>): ActionResult => {
    if (!isAdmin(currentUser)) return { ok: false, message: "只有管理員能更新商品。" };
    setState((prev) => ({
      ...prev,
      products: prev.products.map((product) =>
        product.id === productId
          ? {
              ...product,
              categoryId: patch.categoryId === undefined ? product.categoryId : patch.categoryId ?? UNCATEGORIZED_ID,
              name: patch.name === undefined ? product.name : patch.name.trim(),
              description: patch.description === undefined ? product.description : patch.description.trim(),
              type: patch.type ?? product.type,
              price: patch.price === undefined ? product.price : Math.max(0, patch.price),
              imageUrl: patch.imageUrl === undefined ? product.imageUrl : patch.imageUrl?.trim() || null,
              stock: patch.stock === undefined ? product.stock : normalizeNullableNumber(patch.stock),
              maxPerUser:
                patch.maxPerUser === undefined ? product.maxPerUser : normalizeNullableNumber(patch.maxPerUser),
              slotRestrictionEnabled:
                patch.slotRestrictionEnabled === undefined ? product.slotRestrictionEnabled : patch.slotRestrictionEnabled,
              slotRestrictedCharacterId:
                patch.slotRestrictionEnabled === false
                  ? null
                  : patch.slotRestrictedCharacterId === undefined
                    ? product.slotRestrictedCharacterId
                    : patch.slotRestrictedCharacterId,
              isHotItem: patch.isHotItem ?? product.isHotItem,
            }
          : product,
      ),
    }));
    return { ok: true, message: "商品設定已更新。" };
  };

  const adminCreateBlindItem = (input: BlindItemInput): ActionResult => {
    if (!isAdmin(currentUser)) return { ok: false, message: "只有管理員能新增盲盒子項。" };
    if (!input.name.trim()) return { ok: false, message: "請輸入子項名稱。" };

    const nextItem: BlindBoxItem = {
      id: crypto.randomUUID(),
      productId: input.productId,
      sku: generateNextSku("BOXITEM", state.blindBoxItems.map((item) => item.sku)),
      name: input.name.trim(),
      characterId: input.characterId,
      imageUrl: input.imageUrl?.trim() || null,
      stock: normalizeNullableNumber(input.stock),
      maxPerUser: normalizeNullableNumber(input.maxPerUser),
      createdAt: createTimestamp(),
    };

    setState((prev) => ({ ...prev, blindBoxItems: [...prev.blindBoxItems, nextItem] }));
    return { ok: true, message: "盲盒子項已新增。" };
  };

  const adminUpdateBlindItem = (blindBoxItemId: string, patch: Partial<BlindItemInput>): ActionResult => {
    if (!isAdmin(currentUser)) return { ok: false, message: "只有管理員能更新盲盒子項。" };
    setState((prev) => ({
      ...prev,
      blindBoxItems: prev.blindBoxItems.map((item) =>
        item.id === blindBoxItemId
          ? {
              ...item,
              name: patch.name === undefined ? item.name : patch.name.trim(),
              characterId: patch.characterId ?? item.characterId,
              imageUrl: patch.imageUrl === undefined ? item.imageUrl : patch.imageUrl?.trim() || null,
              stock: patch.stock === undefined ? item.stock : normalizeNullableNumber(patch.stock),
              maxPerUser:
                patch.maxPerUser === undefined ? item.maxPerUser : normalizeNullableNumber(patch.maxPerUser),
            }
          : item,
      ),
    }));
    return { ok: true, message: "盲盒子項已更新。" };
  };

  const adminSetUserAdmin = (userId: string, nextIsAdmin: boolean): ActionResult => {
    if (!isAdmin(currentUser)) return { ok: false, message: "只有管理員能調整管理權限。" };
    setState((prev) => ({
      ...prev,
      users: prev.users.map((user) => (user.id === userId ? { ...user, isAdmin: nextIsAdmin } : user)),
    }));
    return { ok: true, message: "帳號權限已更新。" };
  };

  const adminUpdatePickupRate = (userId: string, pickupRate: number): ActionResult => {
    if (!isAdmin(currentUser)) return { ok: false, message: "只有管理員能修改取貨率。" };
    setState((prev) => ({
      ...prev,
      users: prev.users.map((user) =>
        user.id === userId ? { ...user, pickupRate: Math.min(100, Math.max(0, pickupRate)) } : user,
      ),
    }));
    return { ok: true, message: "取貨率已更新。" };
  };

  const adminDeleteUser = (userId: string): ActionResult => {
    if (!isAdmin(currentUser)) return { ok: false, message: "只有管理員能刪除帳號。" };
    if (currentUser?.id === userId) return { ok: false, message: "不能刪除目前登入中的管理員。" };
    setState((prev) => ({
      ...prev,
      users: prev.users.filter((user) => user.id !== userId),
      characterSlots: prev.characterSlots.filter((slot) => slot.userId !== userId),
      cartLines: prev.cartLines.filter((line) => line.userId !== userId),
      orders: prev.orders.filter((order) => order.userId !== userId),
      orderItems: prev.orderItems.filter((item) => item.userId !== userId),
      claims: prev.claims.filter((claim) => claim.userId !== userId),
      payments: prev.payments.filter((payment) => payment.userId !== userId),
      shipments: prev.shipments.filter((shipment) => shipment.userId !== userId),
      bindings: prev.bindings.filter((binding) => binding.buyerUserId !== userId),
    }));
    return { ok: true, message: "帳號及其資料已刪除。" };
  };

  const adminUpdateOrderStatus = (orderId: string, status: OrderStatus): ActionResult => {
    if (!isAdmin(currentUser)) return { ok: false, message: "只有管理員能更新訂單狀態。" };
    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((order) => (order.id === orderId ? { ...order, status } : order)),
    }));
    return { ok: true, message: "訂單狀態已更新。" };
  };

  const adminTriggerBinding = (campaignId: string): ActionResult => {
    if (!isAdmin(currentUser)) return { ok: false, message: "只有管理員能執行綁物。" };
    const campaign = getCampaignById(campaignId);
    if (!campaign) return { ok: false, message: "找不到活動。" };

    const products = getProductsByCampaign(campaignId);
    const campaignClaims = state.claims.filter((claim) => claim.campaignId === campaignId);
    const existing = state.bindings.filter((binding) => binding.campaignId === campaignId);

    const nextAssignments = buildBindingAssignments({
      campaign,
      products,
      claims: campaignClaims,
      characters: state.characters,
      existingAssignments: existing,
      getClaimCharacterId: (claim) => {
        const product = getProductById(claim.productId);
        const blindItem = claim.blindBoxItemId ? getBlindItemById(claim.blindBoxItemId) : undefined;
        return product?.slotRestrictedCharacterId ?? blindItem?.characterId ?? null;
      },
    });

    if (nextAssignments.length === 0) {
      return { ok: false, message: "目前沒有可用的綁物名額或符合條件的熱門角買家。" };
    }

    setState((prev) => ({
      ...prev,
      bindings: [...prev.bindings, ...nextAssignments],
    }));
    return { ok: true, message: `已建立 ${nextAssignments.length} 筆綁物分配。` };
  };

  return {
    state,
    currentUser,
    login,
    register,
    logout,
    resetAll,
    stageLabel,
    formatQueueTier,
    getCampaigns: () => [...state.campaigns].sort((left, right) => new Date(left.deadlineAt).getTime() - new Date(right.deadlineAt).getTime()),
    getCampaignById,
    getCategoriesForCampaign,
    getProductsByCampaign,
    getBlindItemsByProduct,
    getCharacterById,
    getCategoryById,
    getOrderItems,
    getClaimsForOrder,
    getMemberOrders,
    getMemberCart,
    getMemberClaims,
    getMemberShipments,
    getClaimQueue,
    getClaimQueueTier,
    getQueuePosition,
    getProductAccess,
    addToCart,
    updateCartLineQty,
    removeFromCart,
    placeOrder,
    submitPayment,
    reconcilePayment,
    createShipment,
    adminConfirmClaim,
    adminCancelClaim,
    adminSetCampaignStage,
    adminCreateCampaign,
    adminDeleteCampaign,
    adminCreateCategory,
    adminRenameCategory,
    adminDeleteCategory,
    adminMoveCategory,
    adminCreateCharacter,
    adminUpdateCharacter,
    adminDeleteCharacter,
    adminAssignSlot,
    adminCreateProduct,
    adminUpdateProduct,
    adminCreateBlindItem,
    adminUpdateBlindItem,
    adminSetUserAdmin,
    adminUpdatePickupRate,
    adminDeleteUser,
    adminUpdateOrderStatus,
    adminTriggerBinding,
  };
}

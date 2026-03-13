export type RoleTier = "FIXED_1" | "FIXED_2" | "FIXED_3" | "LEAK_PICK";
export type QueueTier = RoleTier | "OPEN";
export type ReleaseStage = "FIXED_1_ONLY" | "FIXED_1_2" | "FIXED_1_2_3" | "ALL_OPEN";
export type CampaignStatus = "OPEN" | "CLOSED";
export type ProductType = "STANDARD" | "BLIND_BOX";
export type PricingMode = "STANDARD" | "AVERAGE_WITH_BINDING";
export type ClaimStatus = "LOCKED" | "CONFIRMED" | "CANCELLED_BY_ADMIN";
export type OrderStatus = "PLACED" | "PARTIAL" | "CONFIRMED" | "PAID" | "CANCELLED";
export type PaymentMethod =
  | "BANK_TRANSFER"
  | "CARDLESS_DEPOSIT"
  | "EMPTY_PACKAGE"
  | "CASH_ON_DELIVERY";

export interface CharacterConfig {
  id: string;
  name: string;
  bindingWeight: number;
  sortOrder: number;
}

export interface ProductCategory {
  id: string;
  name: string;
  sortOrder: number;
}

export interface UserProfile {
  id: string;
  email: string;
  fbNickname: string;
  pickupRate: number;
  isAdmin: boolean;
  createdAt: string;
}

export interface CharacterSlotAssignment {
  id: string;
  userId: string;
  characterId: string;
  tier: RoleTier;
  createdAt: string;
  updatedAt: string;
}

export interface Campaign {
  id: string;
  title: string;
  description: string;
  deadlineAt: string;
  status: CampaignStatus;
  releaseStage: ReleaseStage;
  pricingMode: PricingMode;
  createdAt: string;
}

export interface Product {
  id: string;
  campaignId: string;
  categoryId: string | null;
  sku: string;
  name: string;
  description: string;
  type: ProductType;
  price: number;
  imageUrl: string | null;
  stock: number | null;
  maxPerUser: number | null;
  slotRestrictionEnabled: boolean;
  slotRestrictedCharacterId: string | null;
  isHotItem: boolean;
  createdAt: string;
}

export interface BlindBoxItem {
  id: string;
  productId: string;
  sku: string;
  name: string;
  characterId: string;
  imageUrl: string | null;
  stock: number | null;
  maxPerUser: number | null;
  createdAt: string;
}

export interface CartLine {
  id: string;
  campaignId: string;
  productId: string;
  blindBoxItemId: string | null;
  userId: string;
  qty: number;
  createdAt: string;
}

export interface Order {
  id: string;
  campaignId: string;
  userId: string;
  status: OrderStatus;
  totalAmount: number;
  createdAt: string;
}

export interface OrderItem {
  id: string;
  orderId: string;
  campaignId: string;
  productId: string;
  blindBoxItemId: string | null;
  userId: string;
  unitPrice: number;
  qty: number;
  createdAt: string;
}

export interface Claim {
  id: string;
  orderId: string;
  orderItemId: string;
  campaignId: string;
  productId: string;
  blindBoxItemId: string | null;
  userId: string;
  status: ClaimStatus;
  createdAt: string;
}

export interface PaymentRecord {
  id: string;
  orderId: string;
  campaignId: string;
  userId: string;
  amount: number;
  method: PaymentMethod;
  lastFiveCode: string;
  proofImageUrl: string | null;
  reconciled: boolean;
  createdAt: string;
}

export interface ShipmentRecord {
  id: string;
  orderId: string;
  campaignId: string;
  userId: string;
  receiverName: string;
  receiverPhone: string;
  receiverStoreCode: string;
  note: string;
  createdAt: string;
}

export interface BindingAssignment {
  id: string;
  campaignId: string;
  buyerUserId: string;
  bindProductId: string;
  reason: string;
  createdAt: string;
}

export interface OrderSystemState {
  communityName: string;
  categories: ProductCategory[];
  characters: CharacterConfig[];
  users: UserProfile[];
  characterSlots: CharacterSlotAssignment[];
  campaigns: Campaign[];
  products: Product[];
  blindBoxItems: BlindBoxItem[];
  cartLines: CartLine[];
  orders: Order[];
  orderItems: OrderItem[];
  claims: Claim[];
  payments: PaymentRecord[];
  shipments: ShipmentRecord[];
  bindings: BindingAssignment[];
}

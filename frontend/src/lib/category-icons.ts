import {
  BaggageClaim,
  BookOpen,
  BriefcaseBusiness,
  CarFront,
  Dumbbell,
  Gift,
  HeartPulse,
  Home,
  type LucideIcon,
  Mailbox,
  PawPrint,
  PiggyBank,
  ReceiptText,
  ShoppingBag,
  ShoppingCart,
  Tag,
  Ticket,
  Utensils,
} from "lucide-react";
import { getTagColorFromHex, type TagColor } from "@/components/ui/tag";

export const CATEGORY_ICON_MAP: Record<string, LucideIcon> = {
  "briefcase-business": BriefcaseBusiness,
  briefcase: BriefcaseBusiness,
  "car-front": CarFront,
  car: CarFront,
  "heart-pulse": HeartPulse,
  heart: HeartPulse,
  "piggy-bank": PiggyBank,
  "shopping-cart": ShoppingCart,
  cart: ShoppingCart,
  ticket: Ticket,
  "shopping-bag": ShoppingBag,
  utensils: Utensils,
  "paw-print": PawPrint,
  home: Home,
  gift: Gift,
  dumbbell: Dumbbell,
  "book-open": BookOpen,
  book: BookOpen,
  "baggage-claim": BaggageClaim,
  mailbox: Mailbox,
  "receipt-text": ReceiptText,
  tag: Tag,
};

export const CATEGORY_ICON_OPTIONS = [
  { value: "briefcase-business", label: "Trabalho / Salário", icon: BriefcaseBusiness },
  { value: "car-front", label: "Transporte", icon: CarFront },
  { value: "heart-pulse", label: "Saúde", icon: HeartPulse },
  { value: "piggy-bank", label: "Investimento", icon: PiggyBank },
  { value: "shopping-cart", label: "Mercado", icon: ShoppingCart },
  { value: "ticket", label: "Entretenimento", icon: Ticket },
  { value: "shopping-bag", label: "Compras", icon: ShoppingBag },
  { value: "utensils", label: "Alimentação", icon: Utensils },
  { value: "paw-print", label: "Pets", icon: PawPrint },
  { value: "home", label: "Casa", icon: Home },
  { value: "gift", label: "Presentes", icon: Gift },
  { value: "dumbbell", label: "Academia", icon: Dumbbell },
  { value: "book-open", label: "Educação", icon: BookOpen },
  { value: "baggage-claim", label: "Viagem", icon: BaggageClaim },
  { value: "mailbox", label: "Utilidades", icon: Mailbox },
  { value: "receipt-text", label: "Contas", icon: ReceiptText },
] as const;

export function getCategoryIcon(iconName?: string | null): LucideIcon {
  if (!iconName) return Tag;
  return CATEGORY_ICON_MAP[iconName.trim().toLowerCase()] ?? Tag;
}

export interface CategoryColorStyle {
  tagColor: TagColor;
  bgLightClass: string;
  textBaseClass: string;
  textDarkClass: string;
}

const COLOR_STYLES_BY_TAG: Record<TagColor, CategoryColorStyle> = {
  green: {
    tagColor: "green",
    bgLightClass: "bg-green-light",
    textBaseClass: "text-green-base",
    textDarkClass: "text-green-dark",
  },
  blue: {
    tagColor: "blue",
    bgLightClass: "bg-blue-light",
    textBaseClass: "text-blue-base",
    textDarkClass: "text-blue-dark",
  },
  purple: {
    tagColor: "purple",
    bgLightClass: "bg-purple-light",
    textBaseClass: "text-purple-base",
    textDarkClass: "text-purple-dark",
  },
  pink: {
    tagColor: "pink",
    bgLightClass: "bg-pink-light",
    textBaseClass: "text-pink-base",
    textDarkClass: "text-pink-dark",
  },
  red: {
    tagColor: "red",
    bgLightClass: "bg-red-light",
    textBaseClass: "text-red-base",
    textDarkClass: "text-red-dark",
  },
  orange: {
    tagColor: "orange",
    bgLightClass: "bg-orange-light",
    textBaseClass: "text-orange-base",
    textDarkClass: "text-orange-dark",
  },
  yellow: {
    tagColor: "yellow",
    bgLightClass: "bg-yellow-light",
    textBaseClass: "text-yellow-base",
    textDarkClass: "text-yellow-dark",
  },
  gray: {
    tagColor: "gray",
    bgLightClass: "bg-gray-200",
    textBaseClass: "text-gray-600",
    textDarkClass: "text-gray-700",
  },
};

export function getCategoryColorStyle(hex?: string | null): CategoryColorStyle {
  const tagColor = getTagColorFromHex(hex);
  return COLOR_STYLES_BY_TAG[tagColor];
}

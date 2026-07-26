import {
  Baby,
  Candy,
  Cigarette,
  Cookie,
  Croissant,
  CupSoda,
  Milk,
  Package,
  PenTool,
  Popcorn,
  ShowerHead,
  Snowflake,
  Soup,
  SprayCan,
  UtensilsCrossed,
  type LucideIcon,
} from 'lucide-react'

export interface CategoryIconOption {
  key: string
  label: string
  Icon: LucideIcon
}

export const CATEGORY_ICON_OPTIONS: CategoryIconOption[] = [
  { key: 'food', label: 'Makanan', Icon: Soup },
  { key: 'drink', label: 'Minuman', Icon: CupSoda },
  { key: 'snack', label: 'Snack', Icon: Popcorn },
  { key: 'biscuit', label: 'Biskuit', Icon: Cookie },
  { key: 'candy', label: 'Permen', Icon: Candy },
  { key: 'milk', label: 'Susu', Icon: Milk },
  { key: 'bakery', label: 'Roti', Icon: Croissant },
  { key: 'frozen', label: 'Frozen Food', Icon: Snowflake },
  { key: 'spice', label: 'Bumbu Dapur', Icon: UtensilsCrossed },
  { key: 'cleaning', label: 'Kebersihan', Icon: SprayCan },
  { key: 'personal-care', label: 'Perawatan Tubuh', Icon: ShowerHead },
  { key: 'baby', label: 'Bayi', Icon: Baby },
  { key: 'tobacco', label: 'Rokok', Icon: Cigarette },
  { key: 'stationery', label: 'ATK', Icon: PenTool },
]

const ICON_MAP = new Map(CATEGORY_ICON_OPTIONS.map((option) => [option.key, option.Icon]))

export function getCategoryIcon(key?: string | null): LucideIcon {
  if (!key) return Package
  return ICON_MAP.get(key) ?? Package
}

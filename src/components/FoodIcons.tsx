import { memo, type ReactNode } from 'react';

export type FoodIconKey =
  | 'roti'
  | 'paratha'
  | 'bread'
  | 'rice_white'
  | 'rice_brown'
  | 'oats'
  | 'poha'
  | 'idli'
  | 'dosa'
  | 'khichdi'
  | 'chilla'
  | 'potato_boiled'
  | 'potato_raw'
  | 'aloo_sabzi'
  | 'sweet_potato'
  | 'carrot_beet'
  | 'chana_dry'
  | 'moong_dry'
  | 'sprouts'
  | 'dal_bowl'
  | 'rajma_bowl'
  | 'chole_bowl'
  | 'paneer'
  | 'tofu'
  | 'soya_chunks'
  | 'sattu_glass'
  | 'whey_scoop'
  | 'milk_glass'
  | 'curd_bowl'
  | 'buttermilk'
  | 'cheese'
  | 'egg_boiled'
  | 'egg_white'
  | 'omelette'
  | 'egg_bhurji'
  | 'chicken'
  | 'fish'
  | 'sabzi_dry'
  | 'sabzi_gravy'
  | 'greens_spinach'
  | 'cucumber_salad'
  | 'banana'
  | 'apple'
  | 'guava'
  | 'orange'
  | 'mango'
  | 'papaya'
  | 'watermelon'
  | 'pomegranate'
  | 'nuts_almonds'
  | 'peanuts'
  | 'peanut_butter'
  | 'dates_raisins'
  | 'ghee_oil'
  | 'honey_gud'
  | 'seeds'
  | 'makhana_murmura'
  | 'corn'
  | 'biscuit_glucose'
  | 'biscuit_round'
  | 'biscuit_cream'
  | 'rusk'
  | 'chai_cup'
  | 'coffee_cup'
  | 'cold_drink_glass'
  | 'juice_glass'
  | 'coconut_water'
  | 'lemon_drink'
  | 'milkshake_glass'
  | 'cold_coffee'
  | 'custom_plate';

const ICON_ART: Record<FoodIconKey, ReactNode> = {
  // Grains
  roti: (
    <>
      <circle cx="20" cy="20" r="14" fill="#E8BE82" stroke="#B68242" strokeWidth="1.8" />
      <circle cx="15" cy="15" r="2" fill="#A46B31" />
      <circle cx="25" cy="18" r="2.2" fill="#A46B31" />
      <circle cx="18" cy="26" r="1.8" fill="#A46B31" />
      <circle cx="24" cy="25" r="1.3" fill="#B68242" />
    </>
  ),
  paratha: (
    <>
      <polygon points="20,6 34,30 6,30" fill="#E2A856" stroke="#A66A24" strokeWidth="2" strokeLinejoin="round" />
      <line x1="15" y1="22" x2="25" y2="22" stroke="#9A5B1F" strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="20" cy="16" r="1.8" fill="#8E521A" />
      <circle cx="14" cy="26" r="1.4" fill="#8E521A" />
      <circle cx="26" cy="26" r="1.5" fill="#8E521A" />
    </>
  ),
  bread: (
    <>
      <path d="M10 17C10 11 14 8 20 8C26 8 30 11 30 17V30C30 32 28.5 33 26.5 33H13.5C11.5 33 10 32 10 30V17Z" fill="#C98D50" stroke="#8C5928" strokeWidth="1.8" />
      <path d="M13 18C13 13.5 16 11.5 20 11.5C24 11.5 27 13.5 27 18V29.5H13V18Z" fill="#F2E2C4" />
      <circle cx="18" cy="22" r="1" fill="#D5BD93" />
      <circle cx="23" cy="20" r="1" fill="#D5BD93" />
    </>
  ),
  rice_white: (
    <>
      <path d="M10 21C10 14 14.5 11 20 11C25.5 11 30 14 30 21Z" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.5" />
      <circle cx="16" cy="17" r="1.4" fill="#E2E8F0" />
      <circle cx="22" cy="15" r="1.4" fill="#E2E8F0" />
      <circle cx="25" cy="18.5" r="1.2" fill="#E2E8F0" />
      <path d="M7 20H33C33 28.5 27.5 33 20 33C12.5 33 7 28.5 7 20Z" fill="#3B82F6" stroke="#1D4ED8" strokeWidth="1.6" />
      <rect x="13" y="23" width="14" height="2.4" rx="1.2" fill="#93C5FD" />
    </>
  ),
  rice_brown: (
    <>
      <path d="M10 21C10 14 14.5 11 20 11C25.5 11 30 14 30 21Z" fill="#C9A27C" stroke="#9B724E" strokeWidth="1.5" />
      <circle cx="16" cy="17" r="1.4" fill="#A67C52" />
      <circle cx="22" cy="15" r="1.4" fill="#E3C4A3" />
      <circle cx="24" cy="18.5" r="1.2" fill="#8E6540" />
      <path d="M7 20H33C33 28.5 27.5 33 20 33C12.5 33 7 28.5 7 20Z" fill="#15803D" stroke="#14532D" strokeWidth="1.6" />
      <rect x="13" y="23" width="14" height="2.4" rx="1.2" fill="#86EFAC" />
    </>
  ),
  oats: (
    <>
      <ellipse cx="20" cy="18" rx="11" ry="6" fill="#E9D8B4" stroke="#B69963" strokeWidth="1.4" />
      <ellipse cx="16" cy="17" rx="2.5" ry="1.3" fill="#C9AD76" />
      <ellipse cx="23" cy="16.5" rx="2.6" ry="1.3" fill="#C9AD76" />
      <circle cx="20" cy="15" r="1.6" fill="#E5484D" />
      <path d="M7 19H33C33 28 27.5 33 20 33C12.5 33 7 28 7 19Z" fill="#92400E" stroke="#78350F" strokeWidth="1.6" />
    </>
  ),
  poha: (
    <>
      <path d="M7 20H33C33 28.5 27.5 33 20 33C12.5 33 7 28.5 7 20Z" fill="#64748B" stroke="#334155" strokeWidth="1.6" />
      <ellipse cx="20" cy="19" rx="12" ry="6" fill="#FACC15" stroke="#CA8A04" strokeWidth="1.4" />
      <circle cx="15" cy="18" r="1.8" fill="#B45309" />
      <circle cx="22" cy="17" r="1.6" fill="#16A34A" />
      <circle cx="26" cy="19.5" r="1.5" fill="#B45309" />
    </>
  ),
  idli: (
    <>
      <ellipse cx="20" cy="28" rx="14" ry="5" fill="#22C55E" stroke="#15803D" strokeWidth="1.4" />
      <ellipse cx="15" cy="22" rx="7.5" ry="5" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.5" />
      <ellipse cx="25" cy="22" rx="7.5" ry="5" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.5" />
      <ellipse cx="20" cy="16" rx="7" ry="4.5" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5" />
    </>
  ),
  dosa: (
    <>
      <polygon points="7,29 31,11 35,21 11,33" fill="#D99B4E" stroke="#9A6021" strokeWidth="1.8" strokeLinejoin="round" />
      <line x1="12" y1="28" x2="29" y2="16" stroke="#B6762C" strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="29" cy="29" r="4.5" fill="#F59E0B" stroke="#B45309" strokeWidth="1.4" />
    </>
  ),
  khichdi: (
    <>
      <ellipse cx="20" cy="19" rx="12" ry="6" fill="#FDE047" stroke="#CA8A04" strokeWidth="1.4" />
      <circle cx="15" cy="18" r="1.5" fill="#65A30D" />
      <circle cx="24" cy="17.5" r="1.6" fill="#EA580C" />
      <circle cx="20" cy="20" r="1.4" fill="#FFFFFF" />
      <path d="M7 20H33C33 28.5 27.5 33 20 33C12.5 33 7 28.5 7 20Z" fill="#0EA5E9" stroke="#0369A1" strokeWidth="1.6" />
    </>
  ),
  chilla: (
    <>
      <circle cx="20" cy="21" r="13" fill="#EAB308" stroke="#A16207" strokeWidth="1.8" />
      <circle cx="15" cy="18" r="1.7" fill="#16A34A" />
      <circle cx="24" cy="17" r="1.5" fill="#DC2626" />
      <circle cx="20" cy="25" r="1.8" fill="#B45309" />
      <circle cx="25" cy="24" r="1.3" fill="#16A34A" />
    </>
  ),

  // Potatoes & Roots
  potato_boiled: (
    <>
      <path d="M16 11C16 8.5 14 8 14 6" stroke="#94A3B8" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M23 11C23 8.5 25 8 25 6" stroke="#94A3B8" strokeWidth="1.6" strokeLinecap="round" />
      <ellipse cx="20" cy="22" rx="12.5" ry="9.5" fill="#F5DFB0" stroke="#C69D58" strokeWidth="1.8" />
      <ellipse cx="16" cy="19" rx="4" ry="2.2" fill="#FDF1D4" />
      <circle cx="25" cy="25" r="1.1" fill="#C69D58" />
      <circle cx="19" cy="26" r="0.9" fill="#C69D58" />
    </>
  ),
  potato_raw: (
    <>
      <ellipse cx="20" cy="21" rx="13.5" ry="10" transform="rotate(-10 20 21)" fill="#B88652" stroke="#7A512A" strokeWidth="1.8" />
      <circle cx="14" cy="18" r="1.3" fill="#6B4423" />
      <circle cx="24" cy="16" r="1.1" fill="#6B4423" />
      <circle cx="26" cy="24" r="1.4" fill="#6B4423" />
      <circle cx="16" cy="26" r="1" fill="#6B4423" />
      <ellipse cx="19" cy="17" rx="4.5" ry="1.8" transform="rotate(-10 19 17)" fill="#CFA06E" />
    </>
  ),
  aloo_sabzi: (
    <>
      <path d="M7 21H33C33 29 27.5 33 20 33C12.5 33 7 29 7 21Z" fill="#DC2626" stroke="#991B1B" strokeWidth="1.6" />
      <rect x="11" y="14" width="9" height="8" rx="2.5" fill="#FACC15" stroke="#B45309" strokeWidth="1.4" />
      <rect x="21" y="13" width="8.5" height="8.5" rx="2.5" fill="#FDE047" stroke="#B45309" strokeWidth="1.4" />
      <rect x="16" y="16" width="8" height="7" rx="2" fill="#EAB308" stroke="#A16207" strokeWidth="1.2" />
      <circle cx="22" cy="17" r="1.3" fill="#15803D" />
      <circle cx="15" cy="18" r="1.1" fill="#15803D" />
    </>
  ),
  sweet_potato: (
    <>
      <path d="M8 25C10 16 20 10 31 14C34 15 33 21 29 25C24 30 12 31 8 25Z" fill="#B84B5B" stroke="#7A2635" strokeWidth="1.8" />
      <ellipse cx="22" cy="19" rx="6" ry="2.5" transform="rotate(-18 22 19)" fill="#F97316" />
      <circle cx="14" cy="24" r="1.2" fill="#7A2635" />
    </>
  ),
  carrot_beet: (
    <>
      <path d="M11 29L25 13L29 17L15 31C12.5 32 10 31 11 29Z" fill="#F97316" stroke="#C2410C" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M26 12C27 8 30 7 32 8" stroke="#16A34A" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M27 14C30 12 33 13 33 15" stroke="#22C55E" strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="27" cy="27" r="6" fill="#BE185D" stroke="#831843" strokeWidth="1.6" />
    </>
  ),

  // Protein & Pulses
  chana_dry: (
    <>
      <circle cx="14" cy="22" r="5" fill="#78350F" stroke="#451A03" strokeWidth="1.5" />
      <circle cx="25" cy="23" r="5.2" fill="#92400E" stroke="#451A03" strokeWidth="1.5" />
      <circle cx="20" cy="14" r="5" fill="#854D0E" stroke="#451A03" strokeWidth="1.5" />
      <circle cx="20" cy="26" r="4.8" fill="#6D3411" stroke="#451A03" strokeWidth="1.5" />
      <circle cx="19" cy="12.5" r="1.2" fill="#B45309" />
    </>
  ),
  moong_dry: (
    <>
      <ellipse cx="14" cy="23" rx="4.5" ry="3.8" fill="#4D7C0F" stroke="#365314" strokeWidth="1.4" />
      <ellipse cx="26" cy="22" rx="4.8" ry="3.8" fill="#65A30D" stroke="#365314" strokeWidth="1.4" />
      <ellipse cx="20" cy="14" rx="4.6" ry="3.8" fill="#4D7C0F" stroke="#365314" strokeWidth="1.4" />
      <ellipse cx="20" cy="27" rx="4.5" ry="3.6" fill="#3F6212" stroke="#365314" strokeWidth="1.4" />
    </>
  ),
  sprouts: (
    <>
      <path d="M7 22H33C33 29 27.5 33 20 33C12.5 33 7 29 7 22Z" fill="#0F766E" stroke="#115E59" strokeWidth="1.6" />
      <ellipse cx="15" cy="19" rx="3.8" ry="2.8" fill="#84CC16" stroke="#4D7C0F" strokeWidth="1.2" />
      <path d="M15 16C14 12 11 11 11 9" stroke="#FEF9C3" strokeWidth="1.8" strokeLinecap="round" />
      <ellipse cx="24" cy="19" rx="3.8" ry="2.8" fill="#65A30D" stroke="#3F6212" strokeWidth="1.2" />
      <path d="M24 16C25 11 28 11 29 8" stroke="#FEF9C3" strokeWidth="1.8" strokeLinecap="round" />
    </>
  ),
  dal_bowl: (
    <>
      <path d="M7 19H33C33 28 27.5 33 20 33C12.5 33 7 28 7 19Z" fill="#334155" stroke="#1E293B" strokeWidth="1.6" />
      <ellipse cx="20" cy="18.5" rx="12" ry="5" fill="#F59E0B" stroke="#D97706" strokeWidth="1.4" />
      <circle cx="16" cy="18" r="1.4" fill="#DC2626" />
      <circle cx="24" cy="18.5" r="1.4" fill="#16A34A" />
      <line x1="18" y1="17" x2="22" y2="17" stroke="#FEF08A" strokeWidth="1.4" strokeLinecap="round" />
    </>
  ),
  rajma_bowl: (
    <>
      <path d="M7 19H33C33 28 27.5 33 20 33C12.5 33 7 28 7 19Z" fill="#E2E8F0" stroke="#94A3B8" strokeWidth="1.6" />
      <ellipse cx="20" cy="18.5" rx="12" ry="5" fill="#B91C1C" stroke="#7F1D1D" strokeWidth="1.4" />
      <ellipse cx="16" cy="18" rx="3" ry="1.8" transform="rotate(-15 16 18)" fill="#7F1D1D" />
      <ellipse cx="24" cy="18.5" rx="3" ry="1.8" transform="rotate(15 24 18.5)" fill="#7F1D1D" />
    </>
  ),
  chole_bowl: (
    <>
      <path d="M7 19H33C33 28 27.5 33 20 33C12.5 33 7 28 7 19Z" fill="#475569" stroke="#1E293B" strokeWidth="1.6" />
      <ellipse cx="20" cy="18.5" rx="12" ry="5" fill="#B45309" stroke="#78350F" strokeWidth="1.4" />
      <circle cx="15" cy="18" r="2.2" fill="#FDE68A" />
      <circle cx="21" cy="17.5" r="2.2" fill="#FCD34D" />
      <circle cx="25.5" cy="19" r="2" fill="#FDE68A" />
    </>
  ),
  paneer: (
    <>
      <rect x="8" y="18" width="12" height="12" rx="2.5" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.8" />
      <rect x="20" y="11" width="12" height="12" rx="2.5" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.8" />
      <rect x="17" y="21" width="11" height="10" rx="2" fill="#FFFBEB" stroke="#D1D5DB" strokeWidth="1.6" />
    </>
  ),
  tofu: (
    <>
      <polygon points="10,16 22,10 31,15 19,21" fill="#FEF9C3" stroke="#CA8A04" strokeWidth="1.5" strokeLinejoin="round" />
      <polygon points="10,16 19,21 19,31 10,26" fill="#FDE68A" stroke="#CA8A04" strokeWidth="1.5" strokeLinejoin="round" />
      <polygon points="19,21 31,15 31,25 19,31" fill="#FCD34D" stroke="#B45309" strokeWidth="1.5" strokeLinejoin="round" />
    </>
  ),
  soya_chunks: (
    <>
      <circle cx="14" cy="23" r="6" fill="#D4A373" stroke="#9C6644" strokeWidth="1.6" />
      <circle cx="25" cy="22" r="6.5" fill="#DDB892" stroke="#9C6644" strokeWidth="1.6" />
      <circle cx="20" cy="14" r="5.5" fill="#C99768" stroke="#8D5A36" strokeWidth="1.6" />
      <circle cx="13" cy="22" r="1.1" fill="#9C6644" />
      <circle cx="26" cy="21" r="1.1" fill="#9C6644" />
      <circle cx="20" cy="13" r="1" fill="#8D5A36" />
    </>
  ),
  sattu_glass: (
    <>
      <polygon points="12,10 28,10 26,32 14,32" fill="#C29B61" stroke="#855F2B" strokeWidth="1.8" strokeLinejoin="round" />
      <rect x="13" y="10" width="14" height="5" rx="1.5" fill="#E8D2A6" />
      <line x1="22" y1="6" x2="20" y2="20" stroke="#22C55E" strokeWidth="2.2" strokeLinecap="round" />
    </>
  ),
  whey_scoop: (
    <>
      <path d="M9 17H25L23 28C23 29.5 21.5 31 19.5 31H14.5C12.5 31 11 29.5 11 28L9 17Z" fill="#6366F1" stroke="#4338CA" strokeWidth="1.8" />
      <ellipse cx="17" cy="17" rx="8" ry="3.5" fill="#FDE68A" stroke="#CA8A04" strokeWidth="1.4" />
      <rect x="24" y="18" width="10" height="4" rx="2" fill="#818CF8" stroke="#4338CA" strokeWidth="1.5" />
    </>
  ),

  // Dairy
  milk_glass: (
    <>
      <polygon points="12,8 28,8 26,33 14,33" fill="#E2E8F0" stroke="#64748B" strokeWidth="1.8" strokeLinejoin="round" />
      <polygon points="13.5,14 26.5,14 25,31.5 15,31.5" fill="#FFFFFF" />
      <ellipse cx="20" cy="14" rx="6.5" ry="1.8" fill="#F8FAFC" />
    </>
  ),
  curd_bowl: (
    <>
      <path d="M7 20H33C33 28.5 27.5 33 20 33C12.5 33 7 28.5 7 20Z" fill="#38BDF8" stroke="#0284C7" strokeWidth="1.6" />
      <path d="M10 20C10 15 14 13 20 13C26 13 30 15 30 20Z" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5" />
      <circle cx="20" cy="15.5" r="1.4" fill="#E2E8F0" />
    </>
  ),
  buttermilk: (
    <>
      <polygon points="12,9 28,9 26,33 14,33" fill="#F8FAFC" stroke="#0EA5E9" strokeWidth="1.8" strokeLinejoin="round" />
      <rect x="13.5" y="12" width="13" height="3.5" rx="1.5" fill="#E0F2FE" />
      <circle cx="17" cy="20" r="1.2" fill="#16A34A" />
      <circle cx="22" cy="24" r="1" fill="#16A34A" />
      <circle cx="18" cy="27" r="0.9" fill="#92400E" />
    </>
  ),
  cheese: (
    <>
      <polygon points="7,26 24,11 33,19 33,29 7,29" fill="#FACC15" stroke="#B45309" strokeWidth="1.8" strokeLinejoin="round" />
      <circle cx="19" cy="23" r="2.2" fill="#EAB308" />
      <circle cx="27" cy="24" r="1.8" fill="#CA8A04" />
      <circle cx="25" cy="18" r="1.4" fill="#EAB308" />
    </>
  ),

  // Eggs / Meat / Fish
  egg_boiled: (
    <>
      <ellipse cx="20" cy="20" rx="11" ry="13.5" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.8" />
      <circle cx="20" cy="22" r="5.8" fill="#F59E0B" />
      <circle cx="18.2" cy="20.2" r="1.5" fill="#FDE68A" />
    </>
  ),
  egg_white: (
    <>
      <ellipse cx="20" cy="20" rx="11" ry="13.5" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="1.8" />
      <ellipse cx="20" cy="21" rx="5" ry="6" fill="#E2E8F0" />
    </>
  ),
  omelette: (
    <>
      <path d="M7 22C7 14 14 11 22 11C28 11 33 15 33 21C33 27 27 30 20 30C12 30 7 27 7 22Z" fill="#FACC15" stroke="#CA8A04" strokeWidth="1.8" />
      <circle cx="16" cy="19" r="1.6" fill="#16A34A" />
      <circle cx="24" cy="18" r="1.5" fill="#DC2626" />
      <circle cx="20" cy="24" r="1.4" fill="#92400E" />
    </>
  ),
  egg_bhurji: (
    <>
      <path d="M7 21H33C33 29 27.5 33 20 33C12.5 33 7 29 7 21Z" fill="#475569" stroke="#1E293B" strokeWidth="1.6" />
      <circle cx="14" cy="18" r="4" fill="#FDE047" />
      <circle cx="21" cy="16" r="4.5" fill="#FACC15" />
      <circle cx="26" cy="19" r="3.8" fill="#FDE047" />
      <circle cx="19" cy="19" r="1.2" fill="#DC2626" />
      <circle cx="25" cy="17" r="1.1" fill="#16A34A" />
    </>
  ),
  chicken: (
    <>
      <path d="M12 16C12 10 20 8 27 12C33 16 32 24 25 26C20 27 16 25 14 23L9 28C7.5 29.5 5.5 27.5 7 26L12 21C11.5 19.5 12 17.5 12 16Z" fill="#D97706" stroke="#92400E" strokeWidth="1.8" strokeLinejoin="round" />
      <ellipse cx="22" cy="16" rx="4.5" ry="2.5" fill="#F59E0B" />
    </>
  ),
  fish: (
    <>
      <path d="M6 20C10 12 22 10 29 18L35 13V27L29 22C22 30 10 28 6 20Z" fill="#38BDF8" stroke="#0369A1" strokeWidth="1.8" strokeLinejoin="round" />
      <circle cx="12" cy="19" r="1.6" fill="#0B0D12" />
      <path d="M18 15C20 18 20 22 18 25" stroke="#0284C7" strokeWidth="1.5" strokeLinecap="round" />
    </>
  ),

  // Sabzi & Fruits
  sabzi_dry: (
    <>
      <path d="M7 21H33C33 29 27.5 33 20 33C12.5 33 7 29 7 21Z" fill="#64748B" stroke="#334155" strokeWidth="1.6" />
      <circle cx="14" cy="18" r="4.5" fill="#22C55E" stroke="#15803D" strokeWidth="1.3" />
      <circle cx="22" cy="16" r="4.5" fill="#F97316" stroke="#C2410C" strokeWidth="1.3" />
      <circle cx="26" cy="19" r="4" fill="#16A34A" stroke="#14532D" strokeWidth="1.3" />
    </>
  ),
  sabzi_gravy: (
    <>
      <path d="M7 19H33C33 28 27.5 33 20 33C12.5 33 7 28 7 19Z" fill="#1E293B" stroke="#0F172A" strokeWidth="1.6" />
      <ellipse cx="20" cy="18.5" rx="12" ry="5" fill="#EA580C" stroke="#9A3412" strokeWidth="1.4" />
      <circle cx="16" cy="18" r="2.2" fill="#FDE047" />
      <circle cx="24" cy="18.5" r="2" fill="#22C55E" />
    </>
  ),
  greens_spinach: (
    <>
      <path d="M12 28C8 19 14 8 28 9C30 21 23 30 12 28Z" fill="#16A34A" stroke="#14532D" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M11 29L23 15" stroke="#86EFAC" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M17 22H23" stroke="#86EFAC" strokeWidth="1.4" strokeLinecap="round" />
    </>
  ),
  cucumber_salad: (
    <>
      <circle cx="16" cy="22" r="9" fill="#15803D" stroke="#14532D" strokeWidth="1.5" />
      <circle cx="16" cy="22" r="6.5" fill="#BBF7D0" />
      <circle cx="26" cy="18" r="8" fill="#EF4444" stroke="#B91C1C" strokeWidth="1.5" />
      <circle cx="26" cy="18" r="5" fill="#FCA5A5" />
    </>
  ),
  banana: (
    <>
      <path d="M11 28C15 29 26 24 29 11L32 13C30 27 19 34 9 31L11 28Z" fill="#FACC15" stroke="#CA8A04" strokeWidth="1.8" strokeLinejoin="round" />
      <rect x="28" y="9" width="4" height="4" rx="1" fill="#78350F" />
    </>
  ),
  apple: (
    <>
      <path d="M20 13C15 10 8 13 9 22C10 29 15 33 20 31C25 33 30 29 31 22C32 13 25 10 20 13Z" fill="#EF4444" stroke="#B91C1C" strokeWidth="1.8" />
      <path d="M20 12V7" stroke="#78350F" strokeWidth="2.2" strokeLinecap="round" />
      <ellipse cx="24" cy="9" rx="4" ry="2.2" transform="rotate(-25 24 9)" fill="#22C55E" />
      <ellipse cx="14" cy="19" rx="2" ry="3.5" fill="#FCA5A5" />
    </>
  ),
  guava: (
    <>
      <circle cx="20" cy="21" r="11.5" fill="#84CC16" stroke="#4D7C0F" strokeWidth="1.8" />
      <circle cx="20" cy="21" r="6.5" fill="#FDA4AF" />
      <circle cx="18" cy="20" r="1" fill="#FEF9C3" />
      <circle cx="22" cy="22" r="1" fill="#FEF9C3" />
      <path d="M20 9.5V6.5" stroke="#78350F" strokeWidth="2" strokeLinecap="round" />
    </>
  ),
  orange: (
    <>
      <circle cx="20" cy="21" r="12" fill="#F97316" stroke="#C2410C" strokeWidth="1.8" />
      <circle cx="15" cy="16" r="2.2" fill="#FDBA74" />
      <ellipse cx="23" cy="9" rx="4" ry="2" transform="rotate(-20 23 9)" fill="#16A34A" />
    </>
  ),
  mango: (
    <>
      <path d="M13 28C8 23 11 11 22 10C29 9 32 16 29 24C26 31 18 33 13 28Z" fill="#F59E0B" stroke="#B45309" strokeWidth="1.8" />
      <ellipse cx="19" cy="16" rx="4.5" ry="2.3" transform="rotate(-20 19 16)" fill="#FDE047" />
      <ellipse cx="24" cy="8.5" rx="3.5" ry="1.8" fill="#16A34A" />
    </>
  ),
  papaya: (
    <>
      <ellipse cx="20" cy="21" rx="12" ry="9" transform="rotate(-25 20 21)" fill="#16A34A" stroke="#14532D" strokeWidth="1.6" />
      <ellipse cx="20" cy="21" rx="9" ry="6" transform="rotate(-25 20 21)" fill="#FB923C" />
      <circle cx="18" cy="21" r="1.2" fill="#1E293B" />
      <circle cx="22" cy="19" r="1.2" fill="#1E293B" />
      <circle cx="21" cy="23" r="1.1" fill="#1E293B" />
    </>
  ),
  watermelon: (
    <>
      <path d="M7 18C7 28 13 33 20 33C27 33 33 28 33 18Z" fill="#16A34A" stroke="#14532D" strokeWidth="1.6" />
      <path d="M10 18C10 25 14.5 29.5 20 29.5C25.5 29.5 30 25 30 18Z" fill="#EF4444" />
      <circle cx="16" cy="22" r="1.2" fill="#111827" />
      <circle cx="20" cy="25" r="1.2" fill="#111827" />
      <circle cx="24" cy="22" r="1.2" fill="#111827" />
    </>
  ),
  pomegranate: (
    <>
      <circle cx="20" cy="22" r="11" fill="#BE123C" stroke="#881337" strokeWidth="1.8" />
      <polygon points="16,12 18,7 20,11 22,7 24,12" fill="#9F1239" />
      <circle cx="16" cy="22" r="1.6" fill="#FDA4AF" />
      <circle cx="21" cy="25" r="1.6" fill="#FB7185" />
      <circle cx="24" cy="20" r="1.5" fill="#FDA4AF" />
    </>
  ),

  // Fats / Nuts / Seeds
  nuts_almonds: (
    <>
      <path d="M15 9C9 15 9 25 15 30C21 25 21 15 15 9Z" fill="#B45309" stroke="#78350F" strokeWidth="1.6" />
      <path d="M26 11C20 17 20 26 26 31C31 26 31 17 26 11Z" fill="#D97706" stroke="#78350F" strokeWidth="1.6" />
    </>
  ),
  peanuts: (
    <>
      <path d="M11 22C8 19 9 13 14 12C17 11 19 13 21 13C23 13 26 10 30 13C33 16 32 23 27 25C24 26 22 25 20 25C17 25 14 26 11 22Z" fill="#D4A373" stroke="#9C6644" strokeWidth="1.8" />
      <circle cx="15" cy="18" r="1.2" fill="#9C6644" />
      <circle cx="26" cy="18" r="1.2" fill="#9C6644" />
    </>
  ),
  peanut_butter: (
    <>
      <rect x="11" y="12" width="18" height="21" rx="4" fill="#D97706" stroke="#92400E" strokeWidth="1.8" />
      <rect x="13" y="7" width="14" height="6" rx="2" fill="#EF4444" stroke="#991B1B" strokeWidth="1.6" />
      <rect x="12.5" y="19" width="15" height="8" rx="1.5" fill="#FEF3C7" />
    </>
  ),
  dates_raisins: (
    <>
      <ellipse cx="14" cy="22" rx="5.5" ry="7.5" transform="rotate(-15 14 22)" fill="#78350F" stroke="#451A03" strokeWidth="1.6" />
      <ellipse cx="25" cy="19" rx="5.5" ry="7.5" transform="rotate(15 25 19)" fill="#581C87" stroke="#3B0764" strokeWidth="1.6" />
      <ellipse cx="22" cy="27" rx="4" ry="3" fill="#92400E" />
    </>
  ),
  ghee_oil: (
    <>
      <path d="M20 7C20 7 10 18 10 24.5C10 30 14.5 34 20 34C25.5 34 30 30 30 24.5C30 18 20 7 20 7Z" fill="#FACC15" stroke="#B45309" strokeWidth="1.8" />
      <ellipse cx="16" cy="24" rx="2.2" ry="4" fill="#FEF9C3" />
    </>
  ),
  honey_gud: (
    <>
      <rect x="11" y="13" width="18" height="19" rx="6" fill="#F59E0B" stroke="#92400E" strokeWidth="1.8" />
      <rect x="13" y="8" width="14" height="6" rx="2" fill="#78350F" />
      <rect x="14" y="19" width="12" height="7" rx="2" fill="#FDE68A" />
    </>
  ),
  seeds: (
    <>
      <ellipse cx="14" cy="16" rx="3" ry="1.8" transform="rotate(-25 14 16)" fill="#475569" />
      <ellipse cx="24" cy="14" rx="3.2" ry="1.9" transform="rotate(20 24 14)" fill="#78350F" />
      <ellipse cx="20" cy="22" rx="3.2" ry="2" transform="rotate(-10 20 22)" fill="#334155" />
      <ellipse cx="13" cy="27" rx="3" ry="1.8" transform="rotate(15 13 27)" fill="#92400E" />
      <ellipse cx="26" cy="26" rx="3.2" ry="1.9" transform="rotate(-20 26 26)" fill="#475569" />
    </>
  ),

  // Snacks & Biscuits
  makhana_murmura: (
    <>
      <path d="M7 21H33C33 29 27.5 33 20 33C12.5 33 7 29 7 21Z" fill="#E5484D" stroke="#991B1B" strokeWidth="1.6" />
      <circle cx="14" cy="18" r="4" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.4" />
      <circle cx="20" cy="14" r="4.3" fill="#FEF9C3" stroke="#CBD5E1" strokeWidth="1.4" />
      <circle cx="26" cy="18" r="4" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.4" />
    </>
  ),
  corn: (
    <>
      <ellipse cx="20" cy="19" rx="7" ry="12" fill="#FACC15" stroke="#CA8A04" strokeWidth="1.6" />
      <line x1="15" y1="15" x2="25" y2="15" stroke="#EAB308" strokeWidth="1.5" />
      <line x1="14" y1="20" x2="26" y2="20" stroke="#EAB308" strokeWidth="1.5" />
      <line x1="15" y1="25" x2="25" y2="25" stroke="#EAB308" strokeWidth="1.5" />
      <path d="M10 22C10 29 14 33 20 33C18 28 15 24 10 22Z" fill="#16A34A" />
      <path d="M30 22C30 29 26 33 20 33C22 28 25 24 30 22Z" fill="#22C55E" />
    </>
  ),
  biscuit_glucose: (
    <>
      <rect x="6" y="12" width="28" height="16" rx="3.5" fill="#E5B060" stroke="#A16A28" strokeWidth="1.8" />
      <rect x="9" y="15" width="22" height="10" rx="2" fill="#F0C67E" stroke="#C58B3F" strokeWidth="1.2" />
      <circle cx="13" cy="18" r="1.1" fill="#8C5920" />
      <circle cx="20" cy="18" r="1.1" fill="#8C5920" />
      <circle cx="27" cy="18" r="1.1" fill="#8C5920" />
      <circle cx="13" cy="22.5" r="1.1" fill="#8C5920" />
      <circle cx="20" cy="22.5" r="1.1" fill="#8C5920" />
      <circle cx="27" cy="22.5" r="1.1" fill="#8C5920" />
    </>
  ),
  biscuit_round: (
    <>
      <circle cx="20" cy="20" r="13.5" fill="#DDA658" stroke="#9C6624" strokeWidth="1.8" />
      <circle cx="20" cy="20" r="10.2" fill="#ECC07B" stroke="#C0883C" strokeWidth="1.1" />
      <circle cx="16" cy="16" r="1.2" fill="#8A571F" />
      <circle cx="24" cy="16" r="1.2" fill="#8A571F" />
      <circle cx="20" cy="20" r="1.2" fill="#8A571F" />
      <circle cx="16" cy="24" r="1.2" fill="#8A571F" />
      <circle cx="24" cy="24" r="1.2" fill="#8A571F" />
    </>
  ),
  biscuit_cream: (
    <>
      <rect x="7" y="11" width="26" height="7" rx="3" fill="#3B241E" stroke="#1E110E" strokeWidth="1.4" />
      <rect x="8.5" y="18" width="23" height="5" rx="1.5" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.2" />
      <rect x="7" y="23" width="26" height="7" rx="3" fill="#4A2E26" stroke="#1E110E" strokeWidth="1.4" />
    </>
  ),
  rusk: (
    <>
      <rect x="8" y="10" width="24" height="20" rx="5" fill="#D98A3A" stroke="#9A541A" strokeWidth="1.8" />
      <rect x="11" y="13" width="18" height="14" rx="3" fill="#EBB46B" />
      <circle cx="16" cy="18" r="1.3" fill="#B87028" />
      <circle cx="23" cy="22" r="1.5" fill="#B87028" />
      <circle cx="22" cy="17" r="1" fill="#B87028" />
    </>
  ),

  // Drinks / Liquids (ml)
  chai_cup: (
    <>
      <path d="M15 9C15 7 13.5 6.5 13.5 5" stroke="#94A3B8" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M21 9C21 7 22.5 6.5 22.5 5" stroke="#94A3B8" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M27 16H30C32.2 16 34 17.8 34 20C34 22.2 32.2 24 30 24H27" stroke="#64748B" strokeWidth="2.2" fill="none" />
      <path d="M9 13H28V22C28 27.5 23.8 31 18.5 31C13.2 31 9 27.5 9 22V13Z" fill="#FFFFFF" stroke="#64748B" strokeWidth="1.8" />
      <rect x="10.5" y="14.5" width="16" height="4.5" rx="1" fill="#B86B35" />
    </>
  ),
  coffee_cup: (
    <>
      <path d="M16 9C16 7 14.5 6.5 14.5 5" stroke="#94A3B8" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M22 9C22 7 23.5 6.5 23.5 5" stroke="#94A3B8" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M27 16H30C32.2 16 34 17.8 34 20C34 22.2 32.2 24 30 24H27" stroke="#475569" strokeWidth="2.2" fill="none" />
      <path d="M9 13H28V22C28 27.5 23.8 31 18.5 31C13.2 31 9 27.5 9 22V13Z" fill="#5C3A21" stroke="#331E0F" strokeWidth="1.8" />
      <rect x="10.5" y="14.5" width="16" height="3.5" rx="1" fill="#3E2311" />
    </>
  ),
  cold_drink_glass: (
    <>
      <line x1="23" y1="6" x2="20" y2="16" stroke="#E5484D" strokeWidth="2.4" strokeLinecap="round" />
      <polygon points="12,11 28,11 26,33 14,33" fill="#3B1D14" stroke="#64748B" strokeWidth="1.8" strokeLinejoin="round" />
      <rect x="13.5" y="13" width="13" height="3" rx="1" fill="#92400E" />
      <circle cx="17" cy="22" r="1.4" fill="#FDE68A" />
      <circle cx="22" cy="19" r="1.1" fill="#FDE68A" />
      <circle cx="21" cy="27" r="1.3" fill="#FDE68A" />
    </>
  ),
  juice_glass: (
    <>
      <line x1="24" y1="6" x2="21" y2="16" stroke="#16A34A" strokeWidth="2.3" strokeLinecap="round" />
      <polygon points="12,12 28,12 26,33 14,33" fill="#F97316" stroke="#C2410C" strokeWidth="1.8" strokeLinejoin="round" />
      <rect x="13.5" y="12.5" width="13" height="3.2" rx="1" fill="#FDBA74" />
      <circle cx="14" cy="12" r="3.5" fill="#FACC15" stroke="#CA8A04" strokeWidth="1.2" />
    </>
  ),
  coconut_water: (
    <>
      <line x1="23" y1="6" x2="21" y2="17" stroke="#E5484D" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M10 21C10 13 14.5 10 20 10C25.5 10 30 13 30 21C30 28 25.5 32 20 32C14.5 32 10 28 10 21Z" fill="#22C55E" stroke="#15803D" strokeWidth="1.8" />
      <ellipse cx="20" cy="14" rx="5.5" ry="2.5" fill="#ECFCCB" stroke="#65A30D" strokeWidth="1.2" />
    </>
  ),
  lemon_drink: (
    <>
      <polygon points="12,11 28,11 26,33 14,33" fill="#E0F2FE" stroke="#0EA5E9" strokeWidth="1.8" strokeLinejoin="round" />
      <polygon points="13.5,16 26.5,16 25,31.5 15,31.5" fill="#FEF08A" />
      <circle cx="26" cy="12" r="4.5" fill="#FACC15" stroke="#CA8A04" strokeWidth="1.4" />
      <circle cx="26" cy="12" r="2.2" fill="#FEF9C3" />
    </>
  ),
  milkshake_glass: (
    <>
      <line x1="23" y1="5" x2="20" y2="15" stroke="#EC4899" strokeWidth="2.3" strokeLinecap="round" />
      <path d="M13 14C13 10.5 16 9 20 9C24 9 27 10.5 27 14Z" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.4" />
      <polygon points="12,14 28,14 25.5,33 14.5,33" fill="#FDE68A" stroke="#CA8A04" strokeWidth="1.8" strokeLinejoin="round" />
    </>
  ),
  cold_coffee: (
    <>
      <line x1="23" y1="5" x2="20" y2="15" stroke="#F8FAFC" strokeWidth="2.3" strokeLinecap="round" />
      <polygon points="12,11 28,11 26,33 14,33" fill="#925E3A" stroke="#5C3A21" strokeWidth="1.8" strokeLinejoin="round" />
      <rect x="13.5" y="12" width="13" height="3.5" rx="1" fill="#E7D6C4" />
      <rect x="15" y="19" width="4.5" height="4.5" rx="1" fill="#F1F5F9" />
      <rect x="21" y="23" width="4" height="4" rx="1" fill="#F1F5F9" />
    </>
  ),

  // Custom fallback
  custom_plate: (
    <>
      <circle cx="20" cy="20" r="13.5" fill="#E2E8F0" stroke="#64748B" strokeWidth="1.8" />
      <circle cx="20" cy="20" r="8.5" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.4" />
      <circle cx="18" cy="19" r="2.2" fill="#22C55E" />
      <circle cx="23" cy="21" r="2" fill="#F59E0B" />
    </>
  ),
};

export const FOOD_ICON_KEYS = Object.keys(ICON_ART) as FoodIconKey[];

interface FoodIconProps {
  iconKey?: FoodIconKey | string;
  size?: number;
  className?: string;
}

/**
 * Memoized matte flat 2D cartoon inline SVG food icon (viewBox 0 0 40 40).
 * Zero <filter>, zero blur, zero drop-shadow, zero gradients, zero CSS animations.
 */
export const FoodIcon = memo(function FoodIcon({
  iconKey = 'custom_plate',
  size = 38,
  className,
}: FoodIconProps) {
  const art = ICON_ART[iconKey as FoodIconKey] ?? ICON_ART.custom_plate;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      aria-hidden="true"
      className={className ? `shrink-0 ${className}` : 'shrink-0'}
    >
      {art}
    </svg>
  );
});

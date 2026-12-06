// Cartoon food drawings from the FridgeRescue design.
// foodKind() picks a drawing by the food's name first, then by its category.

const NAME_RULES = [
  [/eggplant|spinach|lettuce|kale|salad|cabbage|broccoli|herb|cilantro|parsley|leaf|celery|cucumber|zucchini/, 'leaf'],
  [/milk|cream|yogurt|yoghurt/, 'milk'],
  [/egg/, 'egg'],
  [/strawberr|berry|cherr|apple|tomato/, 'strawberry'],
  [/rice|leftover|pasta|noodle|soup/, 'rice'],
  [/butter|cheese|margarine/, 'butter'],
  [/chicken|beef|pork|steak|meat|ham|turkey|bacon|sausage|lamb/, 'meat'],
  [/fish|salmon|tuna|shrimp|cod|tilapia|prawn|seafood/, 'fish'],
  [/juice|soda|drink|water|coffee|tea|beer|wine|smoothie/, 'juice'],
  [/jam|sauce|ketchup|mayo|honey|mustard|jar|pickle|salsa|dressing/, 'jar'],
]

const CATEGORY_KIND = {
  Dairy: 'milk',
  Fruits: 'strawberry',
  Vegetables: 'leaf',
  Meat: 'meat',
  Seafood: 'fish',
  'Grains & Bread': 'rice',
  Beverages: 'juice',
  'Condiments & Sauces': 'jar',
  Snacks: 'jar',
  Frozen: 'jar',
  Leftovers: 'rice',
  Other: 'jar',
}

// eslint-disable-next-line react-refresh/only-export-components
export function foodKind(name = '', category = '') {
  const text = String(name).toLowerCase()
  for (const [pattern, kind] of NAME_RULES) {
    if (pattern.test(text)) return kind
  }
  return CATEGORY_KIND[category] || 'jar'
}

const ink = { stroke: '#1B1B1B', strokeWidth: 2.5 }

const SHAPES = {
  milk: (
    <>
      <path d="M28 30 L50 12 L72 30 Z" fill="#5B8DEF" />
      <rect x="44" y="6" width="12" height="8" rx="2" fill="#3D6FD8" />
      <rect x="28" y="30" width="44" height="62" rx="5" fill="#FFFFFF" {...ink} />
      <path d="M34 40 q6 -6 12 0 q-2 8 -10 6 z" fill="#1B1B1B" />
      <path d="M58 70 q8 -4 10 4 q-6 8 -12 2 z" fill="#1B1B1B" />
      <circle cx="44" cy="60" r="2.6" fill="#1B1B1B" />
      <circle cx="56" cy="60" r="2.6" fill="#1B1B1B" />
      <path d="M45 67 q5 4 10 0" stroke="#1B1B1B" strokeWidth="2" fill="none" strokeLinecap="round" />
      <circle cx="40" cy="65" r="3" fill="#F8B4C0" />
      <circle cx="60" cy="65" r="3" fill="#F8B4C0" />
    </>
  ),
  egg: (
    <>
      <path d="M12 60 h76 l-6 26 h-64 z" fill="#C9A77C" {...ink} strokeLinejoin="round" />
      <ellipse cx="30" cy="52" rx="13" ry="16" fill="#FFF8EC" {...ink} />
      <ellipse cx="50" cy="48" rx="13" ry="16" fill="#FFF8EC" {...ink} />
      <ellipse cx="70" cy="52" rx="13" ry="16" fill="#FFF8EC" {...ink} />
      <circle cx="46" cy="48" r="2" fill="#1B1B1B" />
      <circle cx="54" cy="48" r="2" fill="#1B1B1B" />
      <path d="M47 54 q3 3 6 0" stroke="#1B1B1B" strokeWidth="1.8" fill="none" strokeLinecap="round" />
    </>
  ),
  strawberry: (
    <>
      <path d="M50 92 C22 74 14 46 30 34 C40 27 46 32 50 34 C54 32 60 27 70 34 C86 46 78 74 50 92 Z" fill="#E5383B" {...ink} />
      <path d="M50 34 L38 22 L46 26 L50 14 L54 26 L62 22 Z" fill="#3E8E41" {...ink} strokeLinejoin="round" />
      <g fill="#FFE08A">
        <circle cx="36" cy="50" r="1.8" />
        <circle cx="64" cy="50" r="1.8" />
        <circle cx="40" cy="70" r="1.8" />
        <circle cx="60" cy="70" r="1.8" />
        <circle cx="50" cy="80" r="1.8" />
      </g>
      <circle cx="44" cy="56" r="2.4" fill="#1B1B1B" />
      <circle cx="56" cy="56" r="2.4" fill="#1B1B1B" />
      <path d="M45 63 q5 4 10 0" stroke="#1B1B1B" strokeWidth="2" fill="none" strokeLinecap="round" />
    </>
  ),
  leaf: (
    <>
      <path d="M50 90 C20 74 16 34 50 10 C84 34 80 74 50 90 Z" fill="#5FAE4E" {...ink} />
      <path d="M50 88 V22 M50 44 L36 34 M50 58 L64 46 M50 70 L38 62" stroke="#2E6B24" strokeWidth="2.5" fill="none" strokeLinecap="round" />
    </>
  ),
  rice: (
    <>
      <path d="M22 48 Q50 18 78 48 Z" fill="#FFFDF5" {...ink} />
      <path d="M14 48 h72 q-4 34 -36 38 q-32 -4 -36 -38 z" fill="#E5735F" {...ink} />
      <path d="M26 60 h48" stroke="#FFFDF5" strokeWidth="3" strokeDasharray="4 5" />
    </>
  ),
  butter: (
    <>
      <path d="M10 66 L30 54 H90 L70 66 Z" fill="#E8E2D6" {...ink} strokeLinejoin="round" />
      <path d="M22 62 V40 L36 32 H82 V54 L68 62 Z" fill="#FFD95A" {...ink} strokeLinejoin="round" />
      <path d="M22 40 H68 L82 32 M68 40 V62" {...ink} fill="none" />
    </>
  ),
  meat: (
    <>
      <path d="M30 70 C10 60 16 28 44 24 C70 20 80 44 64 58 L52 66 Z" fill="#E7A16B" {...ink} />
      <path d="M52 66 L72 84" stroke="#FFF8EC" strokeWidth="9" strokeLinecap="round" />
      <circle cx="76" cy="86" r="6" fill="#FFF8EC" {...ink} />
      <circle cx="80" cy="80" r="6" fill="#FFF8EC" {...ink} />
    </>
  ),
  fish: (
    <>
      <path d="M14 50 C28 26 62 24 76 50 C62 76 28 74 14 50 Z" fill="#7FB8D6" {...ink} />
      <path d="M76 50 L92 34 V66 Z" fill="#5A9BBF" {...ink} strokeLinejoin="round" />
      <circle cx="30" cy="46" r="3" fill="#1B1B1B" />
      <path d="M44 38 q6 12 0 24 M54 38 q6 12 0 24" stroke="#4E8BAD" strokeWidth="2.5" fill="none" strokeLinecap="round" />
    </>
  ),
  juice: (
    <>
      <rect x="42" y="8" width="16" height="10" rx="2" fill="#3E8E41" {...ink} />
      <path d="M42 18 h16 l6 14 v52 a6 6 0 0 1 -6 6 h-16 a6 6 0 0 1 -6 -6 v-52 z" fill="#F7A531" {...ink} />
      <rect x="36" y="46" width="28" height="22" fill="#FFF8EC" stroke="#1B1B1B" strokeWidth="2" />
      <circle cx="50" cy="57" r="6" fill="#F28C1E" />
    </>
  ),
  jar: (
    <>
      <rect x="32" y="12" width="36" height="12" rx="3" fill="#8A6A00" {...ink} />
      <rect x="24" y="22" width="52" height="68" rx="12" fill="#F7E27C" {...ink} />
      <rect x="32" y="44" width="36" height="22" rx="5" fill="#FFFDF7" stroke="#1B1B1B" strokeWidth="2" />
    </>
  ),
}

function FoodArt({ kind = 'jar', size = 80, label }) {
  return (
    <svg className="fr-food" viewBox="0 0 100 100" width={size} height={size} role="img" aria-label={label || kind}>
      {SHAPES[kind] || SHAPES.jar}
    </svg>
  )
}

export default FoodArt

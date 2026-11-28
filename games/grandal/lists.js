// Grandal : tri et réorganisation des listes de l'inventaire (armes, équipement, objets, sous-sections ajoutées).
// - Trier ne change que l'affichage (choix local à chaque personne) : l'ordre enregistré reste intact, on y revient avec « Mon ordre ».
// - Réorganiser (glisser-déposer ou ▲ / ▼) change l'ordre enregistré, partagé avec tout le monde.
// Fonctions pures, sans DOM. Auto-test : node games/grandal/lists.js

export const SORTS = [
  { key: 'manual', label: 'Mon ordre' },
  { key: 'az', label: 'Nom A → Z' },
  { key: 'za', label: 'Nom Z → A' },
  { key: 'damage', label: 'Dégâts moyens', weaponsOnly: true }, // du plus fort au plus faible
]

/** Moyenne d'un jet « NdF » + valeur ajoutée (2d6 + 3 → 10) */
export const averageRoll = (count, faces, bonus) => (count * (faces + 1)) / 2 + bonus

const byName = (a, b) => a.localeCompare(b, 'fr', { numeric: true, sensitivity: 'base' })

/**
 * Ordre d'affichage d'une liste : renvoie [{ item, i }], où `i` reste le rang dans la liste enregistrée.
 * keyOf(item, i) → { name, damage } (damage : nombre, ou null si aucun jet). Les lignes sans nom (tri par nom) ou sans jet
 * (tri par dégâts) restent à la fin, quel que soit le sens ; à égalité, l'ordre enregistré est conservé.
 */
export function sortView(list, mode, keyOf) {
  const entries = list.map((item, i) => ({ item, i }))
  if (mode !== 'az' && mode !== 'za' && mode !== 'damage') return entries
  const keys = new Map(entries.map((e) => [e, keyOf(e.item, e.i)]))
  const value = (e) => (mode === 'damage' ? keys.get(e).damage ?? null : (keys.get(e).name ?? '').trim() || null)
  return [...entries].sort((a, b) => {
    const va = value(a)
    const vb = value(b)
    if (va === null || vb === null) return va === vb ? a.i - b.i : va === null ? 1 : -1
    const cmp = mode === 'damage' ? vb - va : byName(va, vb) * (mode === 'za' ? -1 : 1)
    return cmp || a.i - b.i
  })
}

/** Copie de la liste où l'élément de rang `from` est placé au rang `to` ; la liste d'origine si le déplacement est impossible */
export function moveItem(list, from, to) {
  if (from === to || from < 0 || to < 0 || from >= list.length || to >= list.length) return list
  const next = [...list]
  next.splice(to, 0, ...next.splice(from, 1))
  return next
}

// ---------- Auto-test ----------
if (typeof process !== 'undefined' && process.argv?.[1]?.replace(/\\/g, '/').endsWith('games/grandal/lists.js')) {
  const eq = (a, b) => { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error(`${JSON.stringify(a)} ≠ ${JSON.stringify(b)}`) }
  const list = [{ n: 'Épée', d: 5 }, { n: '', d: null }, { n: 'arc', d: 9 }, { n: 'Dague 10', d: 5 }, { n: 'Dague 2', d: 1 }]
  const keyOf = (x) => ({ name: x.n, damage: x.d })
  const names = (mode) => sortView(list, mode, keyOf).map((e) => e.item.n)
  eq(names('manual'), ['Épée', '', 'arc', 'Dague 10', 'Dague 2'])
  eq(names('az'), ['arc', 'Dague 2', 'Dague 10', 'Épée', ''])
  eq(names('za'), ['Épée', 'Dague 10', 'Dague 2', 'arc', ''])
  eq(names('damage'), ['arc', 'Épée', 'Dague 10', 'Dague 2', ''])
  eq(sortView(list, 'az', keyOf).map((e) => e.i), [2, 4, 3, 0, 1])
  eq(moveItem([1, 2, 3, 4], 0, 2), [2, 3, 1, 4])
  eq(moveItem([1, 2, 3, 4], 3, 0), [4, 1, 2, 3])
  eq(moveItem([1, 2], 1, 2), [1, 2])
  eq(averageRoll(2, 6, 3), 10)
  console.log('grandal/lists.js : ok')
}

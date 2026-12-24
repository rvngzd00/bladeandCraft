import { styles } from '../data/business.js'
export function recommend(p) {
  return styles
    .map((s) => ({
      ...s,
      score:
        (s.length === p.length ? 3 : 0) +
        (s.texture.includes(p.texture) ? 3 : 0) +
        (s.effort === p.effort ? 3 : 0) +
        (s.face.includes(p.face) ? 1 : 0) +
        ((p.look === 'classic' && ['taper', 'classic'].includes(s.id)) ||
        (p.look === 'bold' && ['fade', 'buzz', 'quiff'].includes(s.id)) ||
        (p.look === 'natural' && ['crop', 'classic'].includes(s.id))
          ? 2
          : 0),
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
}

import type { Kind, Mix } from './keepsake.ts'
import { starters } from './keepsake.ts'

// One tap sets a flower, a seal, a background and words to start from.
export type Occasion = { id: string; name: string; flower: string; mix?: Mix; seal: string; place: string; words: Record<Kind, string> }
export const occasions: Occasion[] = [
  {
    id: 'birthday', name: 'Birthday', flower: 'mixed', mix: { peony: 5, sunflower: 3, tulip: 4, daisy: 3, dahlia: 3 }, seal: 'gift', place: 'meadow',
    words: { letter: 'Happy birthday!\n\nI hope today is full of\nthe things you love,\nand the year ahead even more so.', wrapped: 'Happy birthday!' },
  },
  {
    id: 'thanks', name: 'Thank you', flower: 'hydrangea', seal: 'leaf', place: 'forest',
    words: { letter: 'Thank you.\n\nWhat you did meant more\nthan I managed to say\nat the time.', wrapped: 'Thank you, truly' },
  },
  {
    id: 'well', name: 'Get well', flower: 'daisy', seal: 'sun', place: 'rain',
    words: { letter: 'Get well soon.\n\nTake all the time you need.\nI’m thinking of you\nand cheering you on.', wrapped: 'Get well soon' },
  },
  {
    id: 'anniversary', name: 'Anniversary', flower: 'rose', seal: 'heart', place: 'evening',
    words: { letter: 'Happy anniversary.\n\nOf all the days I’ve had,\nmy favorites\nare the ones with you.', wrapped: 'Happy anniversary, my love' },
  },
  {
    id: 'congrats', name: 'Congratulations', flower: 'lily', seal: 'star', place: 'sunset',
    words: { letter: 'Congratulations!\n\nYou worked so hard for this.\nI’m proud of you.', wrapped: 'Congratulations!' },
  },
  {
    id: 'sympathy', name: 'Sympathy', flower: 'calla', seal: 'feather', place: 'midnight',
    words: { letter: 'I’m so sorry for your loss.\n\nThere are no right words,\nbut I’m here,\ntoday and after.', wrapped: 'With love and sympathy' },
  },
]
// Words nobody wrote themselves may be replaced by the next occasion's.
export const unwritten = (text: string) => {
  const t = text.trim()
  return !t || [starters, ...occasions.map((o) => o.words)].some((s) => Object.values(s).some((w) => (typeof w === 'string' ? w : w.text) === t))
}

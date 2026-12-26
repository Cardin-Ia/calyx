// One wording for every subject, shared by the site and the Worker. The
// description stays first and unaltered.
export function picturePrompt(text: string) {
  return (
    text.trim().replace(/\s+/g, ' ').replace(/[.\s]+$/, '').slice(0, 1200) +
    '. Show everything described, complete and uncropped, centered with a wide empty margin on all sides, from a three-quarter front view at eye level. Clearly separated parts with their natural proportions. Rich true-to-life colors, matte surfaces, flat even diffuse lighting from all sides, no strong highlights or reflections. Plain light gray studio background with no floor line, no cast shadow, no pedestal, no text and no other objects. Sharp, detailed, photorealistic.'
  )
}
// The second picture model draws things it is told to leave out, so this only
// says what should be there. Long descriptions go without it, never cut short.
const plainly =
  '. Only this, in an empty studio, whole and centered, filling two thirds of the frame, seen from the front and slightly to one side at eye level. Natural proportions, true-to-life colors, matte surfaces, soft even light. The background is a smooth, blank, light gray wall. Sharp, detailed, photorealistic'
export function plainPrompt(text: string) {
  const own = text.trim(),
    all = own.replace(/[.\s]+$/, '') + plainly
  return all.length > 1200 ? own.slice(0, 1200) : all
}

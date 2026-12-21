// One wording for every subject, shared by the site and the Worker. The
// description stays first and unaltered.
export function picturePrompt(text: string) {
  return (
    text.trim().replace(/\s+/g, ' ').replace(/[.\s]+$/, '').slice(0, 1200) +
    '. Show everything described, complete and uncropped, centered with a wide empty margin on all sides, from a three-quarter front view at eye level. Clearly separated parts with their natural proportions. Rich true-to-life colors, matte surfaces, flat even diffuse lighting from all sides, no strong highlights or reflections. Plain light gray studio background with no floor line, no cast shadow, no pedestal, no text and no other objects. Sharp, detailed, photorealistic.'
  )
}

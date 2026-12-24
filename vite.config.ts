import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { front, previews, sharePage } from './src/share.ts'

// After a build, write one page per kind of gift so each link has its own preview.
export default {
  plugins: [
    {
      name: 'gift-pages',
      apply: 'build' as const,
      writeBundle(options: { dir?: string }, bundle: Record<string, unknown>) {
        if (!options.dir || !bundle['index.html']) return
        const file = join(options.dir, 'index.html')
        const html = readFileSync(file, 'utf8')
        for (const p of previews) {
          const folder = join(options.dir, p.path)
          mkdirSync(folder, { recursive: true })
          writeFileSync(join(folder, 'index.html'), sharePage(html, p))
        }
        writeFileSync(file, sharePage(html, front))
      },
    },
  ],
}

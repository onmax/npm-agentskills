import type { ParsedArgs } from 'citty'
import type { SkillsManifest } from '../types'
import { existsSync, promises as fsp } from 'node:fs'
import process from 'node:process'
import { consola } from 'consola'
import { join, resolve } from 'pathe'

export const manifestArgs = {
  cwd: { type: 'string', description: 'Project root directory', default: '.' },
  dir: { type: 'string', alias: 'd', description: 'Skills directory', default: 'node_modules/.cache/agentskills' },
} as const

export async function readManifest(args: ParsedArgs<typeof manifestArgs>): Promise<{ cwd: string, skillsDir: string, manifest: SkillsManifest }> {
  const cwd = resolve(args.cwd)
  const skillsDir = resolve(cwd, args.dir)
  const manifestPath = join(skillsDir, 'manifest.json')

  if (!existsSync(manifestPath)) {
    consola.warn(`No skills manifest found at ${manifestPath}`)
    consola.info('Run your build tool first (e.g., `nuxi prepare` for Nuxt)')
    process.exit(1)
  }

  try {
    const manifest: SkillsManifest = JSON.parse(await fsp.readFile(manifestPath, 'utf-8'))
    return { cwd, skillsDir, manifest }
  }
  catch {
    consola.error(`Failed to parse manifest at ${manifestPath}`)
    process.exit(1)
  }
}

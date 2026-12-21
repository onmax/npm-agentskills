import { defineCommand } from 'citty'
import { consola } from 'consola'
import { manifestArgs, readManifest } from '../manifest'

export default defineCommand({
  meta: {
    name: 'list',
    description: 'List all bundled skills',
  },
  args: {
    ...manifestArgs,
    json: { type: 'boolean', alias: 'j', description: 'Output as JSON', default: false },
  },
  async run({ args }) {
    const { manifest } = await readManifest(args)

    if (args.json) {
      console.log(JSON.stringify(manifest, null, 2))
      return
    }

    if (manifest.skills.length === 0) {
      consola.info('No bundled skills found')
      return
    }

    consola.log('')
    consola.log('Bundled Skills:')
    consola.log('')

    const bySource = new Map<string, typeof manifest.skills>()
    for (const skill of manifest.skills) {
      const list = bySource.get(skill.source) || []
      list.push(skill)
      bySource.set(skill.source, list)
    }

    for (const [source, skills] of bySource) {
      consola.log(`  ${source}`)
      for (const skill of skills) {
        const desc = skill.description.length > 60 ? `${skill.description.slice(0, 60)}...` : skill.description
        consola.log(`    - ${skill.name}: ${desc}`)
      }
      consola.log('')
    }

    consola.log(`Total: ${manifest.skills.length} skill(s) from ${bySource.size} package(s)`)
  },
})

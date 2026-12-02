import { readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'

export function containerVersion(version) {
  if (typeof version !== 'string' || !/^[\w][\w.-]{0,127}(?![\s\S])/.test(version)) {
    throw new Error('Package version cannot be used unchanged as a Docker tag')
  }
  return version
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { version } = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'))
  console.log(containerVersion(version))
}

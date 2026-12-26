const fs = require('node:fs')
const path = require('node:path')
function check(file) {
  if (/^(tree\.html|memory-tree|lib\/vendor\/three-r180)(\/|$)/i.test(file))
    throw Error('Private project in deployment: ' + file)
  if (/\.(html|js)$/i.test(file) && /tree\.html|memory-tree/i.test(fs.readFileSync(file, 'utf8')))
    throw Error('Private project link in ' + file)
}
function walk(dir) {
  for (const entry of fs.readdirSync(dir, {withFileTypes:true})) {
    if (entry.name.startsWith('.') || entry.name === 'node_modules') continue
    const file = path.join(dir, entry.name)
    check(file)
    if (entry.isDirectory()) walk(file)
  }
}
walk('.')
console.log('Public portfolio only')

import {installerUrl} from './installer.mjs'
import release from './windows.mjs'

if (release) {
  const {tag, beta, sha256} = release
  const label = `Windows x64 · ${tag}${beta ? ' beta · Unsigned' : ''}`
  for (const button of document.querySelectorAll('[data-open="download"]')) {
    const link = document.createElement('a')
    link.className = button.className
    link.href = installerUrl(tag)
    link.setAttribute('aria-label', button.textContent + ' · ' + label)
    link.append(...button.childNodes)
    const note = document.createElement('small')
    note.className = 'release-note'
    const help = document.createElement('a')
    help.href = '#install'
    help.textContent = 'Setup'
    note.append(label + ' · ', help)
    button.parentNode.after(note)
    button.replaceWith(link)
  }
  document.getElementById('availability').textContent =
    label + '. ' + (beta ? 'Windows may warn or block installation. ' : '') +
    'Before opening the file, compare its SHA-256 with ' + sha256
}

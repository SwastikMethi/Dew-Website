import {installerUrl} from './installer.mjs'
import release from './windows.mjs'

if (release) {
  const {tag, beta, sha256} = release
  const label = `Windows x64 · ${tag}${beta ? ' beta · Unsigned' : ''}`
  for (const button of document.querySelectorAll('[data-open="download"]')) {
    const link = document.createElement('a')
    link.className = button.className
    link.href = installerUrl(tag)
    // Use the MSI's numeric version so click and setup totals group under the same release.
    const payload = JSON.stringify({event:'download_click', version:tag.slice(1), button:button.dataset.button})
    function count() {
      try {
        // Queue the click without holding up navigation or treating it as a completed download.
        navigator.sendBeacon('/metrics', new Blob([payload], {type:'application/json'}))
      } catch {
        // Downloads must still work when the browser blocks reporting.
      }
    }
    link.addEventListener('click', count)
    // Middle-click opens the link. Right-click only opens a menu.
    link.addEventListener('auxclick', event => { if (event.button === 1) count() })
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

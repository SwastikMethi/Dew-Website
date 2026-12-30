export const installer = 'Dew-windows-x64.msi'

export function installerUrl(tag) {
  if (!/^v(0|[1-9]\d*)(\.(0|[1-9]\d*)){2}$/.test(tag)) throw Error('Invalid version')
  return `https://github.com/SwastikMethi/Dew/releases/download/${tag}/${installer}`
}

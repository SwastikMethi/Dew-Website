import release from '../../../public/windows.mjs'
import {download} from '../../../lib/release.mjs'

export function onRequestGet({params}) {
  return download(release, params.version)
}

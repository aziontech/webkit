import areas from 'virtual:docs-areas'

import { type AreaId, areaOf } from './areas'

const website = new Set(areas.websiteComponents)

export const activeArea = (path: string): AreaId | '' => areaOf(path, (name) => website.has(name))

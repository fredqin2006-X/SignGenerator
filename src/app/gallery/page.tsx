import {
  GalleryView,
} from '@/gallery/GalleryView'

import type {
  Metadata,
} from 'next'

export const metadata: Metadata = {
  title: '模板图库',
}

export default function GalleryPage() {
  return <GalleryView />
}

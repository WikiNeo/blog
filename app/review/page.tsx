import { allBlogs } from 'contentlayer/generated'
import { genPageMetadata } from 'app/seo'
import ReviewClient from './ReviewClient'

export const metadata = genPageMetadata({ title: 'Review' })

export default function Page() {
  const posts = allBlogs
    .filter((p) => process.env.NODE_ENV !== 'production' || !p.draft)
    .map((p) => ({ path: p.path, title: p.title, tags: p.tags ?? [] }))
  return <ReviewClient posts={posts} />
}

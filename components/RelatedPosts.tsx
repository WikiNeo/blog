import Link from '@/components/Link'

export default function RelatedPosts({ posts }: { posts: { path: string; title: string }[] }) {
  if (!posts.length) return null
  return (
    <div className="py-6">
      <h2 className="text-xs tracking-wide text-gray-500 uppercase dark:text-gray-400">
        Related posts
      </h2>
      <ul className="mt-2 list-disc pl-5">
        {posts.map((p) => (
          <li key={p.path}>
            <Link href={`/${p.path}`} className="text-primary-500 hover:text-primary-600">
              {p.title}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}

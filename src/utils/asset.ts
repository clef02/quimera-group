const modules = import.meta.glob(
  ['../assets/**/*', '!../assets/**/*.original.*'],
  {
    eager: true,
    import: 'default',
    query: '?url',
  },
) as Record<string, string>

const assetMap: Record<string, string> = {}
for (const [key, url] of Object.entries(modules)) {
  assetMap[key.replace(/^\.\.\//, 'src/')] = url
}

export function asset(path: string): string {
  const url = assetMap[path]
  if (!url) {
    console.warn('[asset] Not found:', path)
    return path
  }
  return url
}

const servedByKetal = [
  '/mcp',
  '/oauth/',
  '/.well-known/oauth-protected-resource',
  '/.well-known/oauth-authorization-server',
]

const isServedByKetal = (path: string): boolean =>
  servedByKetal.some(
    (prefix) =>
      path === prefix ||
      path.startsWith(prefix.endsWith('/') ? prefix : `${prefix}/`) ||
      path.startsWith(`${prefix}?`),
  )

export default defineEventHandler((event) => {
  if (!isServedByKetal(event.path)) {
    return
  }

  const config = useRuntimeConfig(event)
  const ketal = (config.public.ketalUrl as string).replace(/\/rpc\/?$/, '')
  const accept = getRequestHeader(event, 'accept')

  return proxyRequest(event, `${ketal}${event.path}`, {
    headers: accept ? { accept } : {},
    fetchOptions: { redirect: 'manual' },
  })
})

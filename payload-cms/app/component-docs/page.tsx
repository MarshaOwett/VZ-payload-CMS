import { redirect } from 'next/navigation'
import { headers } from 'next/headers'

async function getFirstComponentSlug() {
  try {
    const headersList = await headers()
    const origin = headersList.get('x-forwarded-proto') === 'https' 
      ? `https://${headersList.get('x-forwarded-host')}` 
      : `http://${headersList.get('host')}`
    const res = await fetch(`${origin}/api/component-docs`, { cache: 'no-store' })
    if (!res.ok) return null
    
    const data = await res.json()
    // Grab the slug of the very first page in the database
    return data?.docs?.[0]?.slug || null
  } catch (error) {
    return null
  }
}

export default async function ComponentDocsRootPage() {
  const firstSlug = await getFirstComponentSlug()

  // If a slug exists, immediately bounce them to that dynamic URL
  if (firstSlug) {
    redirect(`/component-docs/${firstSlug}`)
  }

  // Fallback if the database is completely empty
  return (
    <div style={{ padding: '40px', fontFamily: 'Arial, sans-serif' }}>
      <h1>Component Documentation</h1>
      <p>Please log into the admin panel and create your first documentation page.</p>
    </div>
  )
}
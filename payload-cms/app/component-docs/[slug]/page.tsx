
import { headers } from 'next/headers'
import TabManager from './TabManager'

// Fetches ALL documentation pages so we can build the menu dynamically
async function getAllDocs() {
  const headersList = await headers()
  const origin = headersList.get('x-forwarded-proto') === 'https' 
    ? `https://${headersList.get('x-forwarded-host')}` 
    : `http://${headersList.get('host')}`
  const res = await fetch(`${origin}/api/component-docs`, { cache: 'no-store' })
  if (!res.ok) throw new Error('Failed to fetch documentation data')
  return res.json()
}

export default async function DynamicComponentPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const data = await getAllDocs()
  
  const allDocs = data?.docs || []
  // Finds the single document that matches the current browser URL bar
  const doc = allDocs.find((d: any) => d.slug === slug)

  if (!doc) {
    return (
      <div style={{ padding: '20px', fontFamily: '"Verizon NHG DS", Arial, sans-serif' }}>
        No component documentation page found for "{slug}".
      </div>
    )
  }

  return (
    <div className="vds-root">
      <style dangerouslySetInnerHTML={{ __html: `
        * { box-sizing: border-box; }
        body, html, .vds-root { 
          margin: 0; padding: 0; color: #000000;
          font-family: "Verizon NHG DS", Arial, sans-serif;
          -webkit-font-smoothing: antialiased;
        }
        .vds-header { display: flex; align-items: center; width: 100%; height: 88px; background-color: #ffffff; border-bottom: 1px solid #e0e0e0; padding: 0 24px; }
        .vds-container { display: flex; width: 100%; min-height: calc(100vh - 88px); }
        
       /* Left Sidebar Layout Frame - Frozen State */
.vds-sidebar { 
  width: 280px; 
  flex-shrink: 0; 
  border-right: 1px solid #e0e0e0; 
  padding: 40px 24px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  
  /* Pin to the window frame right below the 88px white header */
  position: sticky;
  top: 88px;
  height: calc(100vh - 88px);
  
  /* Enable independent scrolling if the link list gets too long */
  overflow-y: auto;
}

        /* Clean typography styling for navigation links */
        .vds-nav-link {
          text-decoration: none;
          font-size: 16px;
          line-height: 1.4;
          transition: color 0.15s ease;
        }
        .vds-nav-link:hover {
          color: #000000 !important;
        }

        .vds-main-stage { flex: 1; display: flex; flex-direction: column; min-width: 0; background-color: #ffffff; }
        .vds-body-split { display: flex; flex: 1; width: 100%; padding: 48px 40px; gap: 40px; }
        .vds-content-constrained { flex: 1; max-width: 700px; min-width: 0; display: flex; flex-direction: column; gap: 0px; }
        .vds-toc { width: 200px; flex-shrink: 0; align-self: flex-start; border-left: 1px solid #e0e0e0; min-height: 200px; }
        
        /* ==================================================
           VDS AUTOMATED SPACING ENGINE (24px / 48px Clean Grid)
           ================================================== */
        
        /* 1. Reset container layout gap */
        .vds-content-constrained { gap: 0; }

        /* 2. Strict Core Spacing Rules */
        .vds-headline-wrapper { margin-bottom: 16px; }    /* 24px "Visual Glue" below all headlines */
        .vds-headline-wrapper:has(h1) { margin-bottom: 32px; }
        .vds-richtext-wrapper { margin-bottom: 48px; }    /* 48px standard jump below content */
        .vds-split-row-container { margin-bottom: 48px; } /* 48px standard jump below card rows */

        /* 3. Ruler / Padding Block Weights */
        .vds-ruler-wrapper.vds-ruler-rulerLine {
          margin-top: 12px;
          margin-bottom: 36px; /* Perfectly balances vertical alignment around the line */
        }
        .vds-ruler-wrapper.vds-ruler-sectionBreak {
          height: 24px; /* Standardized Padding Block height */
        }

        /* 4. Automatic Snap Rule (Headline -> Ruler Line) */
        /* Squeezes the ruler line tightly under a headline so it hits exactly 24px */
        .vds-headline-wrapper + .vds-ruler-wrapper.vds-ruler-rulerLine {
          margin-top: 0px;
          margin-bottom: 24px; 
        }
          /* 5. Prevent Inner Margin Bleeding */
        .vds-richtext-wrapper div > *:last-child,
        .vds-richtext-wrapper p:last-child,
        .vds-richtext-wrapper ul:last-child,
        .vds-richtext-wrapper ol:last-child {
          margin-bottom: 0 !important;
        }
        @media (max-width: 1024px) { .vds-sidebar { display: none; } }
        @media (max-width: 768px) {
          .vds-body-split { flex-direction: column; padding: 32px 16px; }
          .vds-toc { display: none; }
          .vds-split-row-container { flex-direction: column !important; gap: 24px !important; }
        }
      `}} />

      <header className="vds-header"></header>

      <div className="vds-container">
        
        {/* COLUMN 1: LEFT SIDEBAR DYNAMIC NAVIGATION */}
        <aside className="vds-sidebar" style={{ padding: '40px 0px', display: 'flex', flexDirection: 'column', gap: '0px' }}>
          {allDocs.map((item: any) => {
            const isActive = item.slug === slug
            return (
              <a
                key={item.id}
                href={`/component-docs/${item.slug}`}
                className="vds-nav-link"
                style={{
                  position: 'relative',
                  padding: '0px 24px',
                  height: '44px',
                  fontWeight: 'normal',
                  color: isActive ? '#000000' : '#666666',
                  display: 'flex',
                  alignItems: 'center',
                }}
              >
                {isActive && (
                  <div
                    style={{
                      position: 'absolute',
                      left: '0px',
                      top: '6px',
                      bottom: '6px',
                      width: '4px',
                      backgroundColor: '#999999',
                      borderRadius: '2px',
                    }}
                  />
                )}
                {item.pageTitle}
              </a>
            )
          })}
        </aside>

        {/* COLUMN 2: MAIN PERFORMANCE STAGE */}
        <main className="vds-main-stage">
          
          {/* FULL-BLEED BANNER RUNNING AT ROOT LEVEL */}
          {doc.pageLayout?.filter((b: any) => b.blockType === 'topMainBlock').map((block: any) => (
            <div 
              key={block.id} 
              style={{
                backgroundColor: '#F8F7F5',
                padding: '48px 40px',
                display: 'flex',
                flexDirection: 'column',
                gap: '24px',
                borderBottom: 'none',
                width: '100%'
              }}
            >
              <h1 style={{ margin: 0, fontSize: '48px', fontWeight: 'bold' }}>
                {block.componentName}
              </h1>
              <p style={{ margin: 0, fontSize: '16px', lineHeight: '1.5', maxWidth: '700px' }}>
                {block.description}
              </p>
              <div style={{ margin: 0, color: '#666', fontSize: '14px' }}>
                Last Updated: {block.lastUpdated}
              </div>
            </div>
          ))}

          {/* THE HANDOFF: Inject our new interactive Tab Manager System directly beneath the banner */}
          <TabManager pageLayout={doc.pageLayout || []} />

        </main>
      </div>
    </div>
  )
}
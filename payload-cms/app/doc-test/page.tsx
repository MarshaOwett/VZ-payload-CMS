import React from 'react'
import { getPayload } from 'payload'
import config from '../../payload.config'
import localFont from 'next/font/local'

// 1. Load the official Verizon Bold Font Asset
const verizonBold = localFont({
  src: '../fonts/VerizonNHGeDS-Bold.otf',
  weight: '700',
  style: 'normal',
})

// 2. Load the official Verizon Regular Font Asset
const verizonRegular = localFont({
  src: '../fonts/VerizonNHGeDS-Regular.otf',
  weight: '400',
  style: 'normal',
})

// Official Verizon Design System typography tokens with compressed tracking overrides
const VDS_TOKENS = {
  fontFamily: verizonRegular.style.fontFamily,
  color: '#000',
  
  h1: {
    fontFamily: verizonBold.style.fontFamily,
    fontSize: 'var(--vds-typography-title-xlarge-fontsize, 32px)', // Changed from 48px to 32px
    lineHeight: 'var(--vds-typography-title-xlarge-lineheight, 32px)', // Adjusted to 32px to keep the 100% tight VDS tracking
    fontWeight: 700,
    letterSpacing: '-0.03em',
  },
  
h2: {
    fontFamily: verizonBold.style.fontFamily,
    fontSize: 'var(--vds-typography-title-medium-fontsize, 24px)', // Changed from 32px to 24px
    lineHeight: 'var(--vds-typography-title-medium-lineheight, 28px)', // Adjusted fallback to 28px for clean text wrapping
    fontWeight: 700,
    letterSpacing: '-0.02em',
  },
  
  body: {
    fontFamily: verizonRegular.style.fontFamily,
    fontSize: 'var(--vds-typography-body-large-fontsize, 16px)',
    lineHeight: 'var(--vds-typography-body-large-lineheight, 20px)',
    fontWeight: 400,
    letterSpacing: 'var(--vds-typography-body-large-letterspacing-regular, 0.5px)', // Keeps the clean readability room for small text
  }
}

function renderRichText(node: any): React.ReactNode {
  if (!node) return null
  
  if (node.type === 'text') {
    return node.text
  }

  const children = node.children?.map((child: any, index: number) => (
    <React.Fragment key={index}>{renderRichText(child)}</React.Fragment>
  )) || []

  switch (node.type) {
    case 'root':
      return <>{children}</>
    case 'paragraph':
      return (
        <p style={{ 
          ...VDS_TOKENS.body,
          color: VDS_TOKENS.color,
          margin: '0 0 16px 0' 
        }}>
          {children}
        </p>
      )
    case 'list':
      return (
        <ul style={{ 
          ...VDS_TOKENS.body,
          color: VDS_TOKENS.color,
          margin: '0 0 24px 0', 
          paddingLeft: '24px'
        }}>
          {children}
        </ul>
      )
    case 'listitem':
      return <li style={{ marginBottom: '12px' }}>{children}</li>
    default:
      return children
  }
}

export default async function Page() {
  const payload = await getPayload({ config })

  const result = await payload.find({
    collection: 'component-docs',
    where: {
      pageTitle: {
        equals: 'Button test',
      },
    },
  })

  const pageData = result.docs[0]
  const blocks = pageData?.pageLayout || []

  return (
    <main style={{ 
      maxWidth: '700px', 
      margin: '0 auto', 
      padding: '80px 24px', 
      fontFamily: VDS_TOKENS.fontFamily,
      color: VDS_TOKENS.color,
      backgroundColor: '#fff',
      WebkitFontSmoothing: 'antialiased',
      MozOsxFontSmoothing: 'grayscale'
    }}>
      
      {blocks.map((block: any) => {
        switch (block.blockType) {
          
          case 'headlineBlock':
            if (block.level === 'h1') {
              return (
                <h1 key={block.id} style={{ 
                  ...VDS_TOKENS.h1, 
                  color: VDS_TOKENS.color,
                  margin: '0 0 48px 0'
                }}>
                  {block.text}
                </h1>
              )
            }
            return (
              <h2 key={block.id} style={{ 
                ...VDS_TOKENS.h2, 
                color: VDS_TOKENS.color,
                margin: '64px 0 24px 0'
              }}>
                {block.text}
              </h2>
            )

          case 'splitCardBlock':
            return (
              <section key={block.id} style={{ 
                display: 'flex', 
                gap: '48px', 
                alignItems: 'flex-start', 
                margin: '40px 0' 
              }}>
                <div style={{ 
                  flex: 1.2, 
                  backgroundColor: '#f6f6f6', 
                  borderRadius: '4px', 
                  padding: '32px', 
                  display: 'flex', 
                  justifyContent: 'center', 
                  alignItems: 'center' 
                }}>
                  {block.cardImage?.url && (
                    <img 
                      src={block.cardImage.url} 
                      alt={block.cardImage.alt || 'Component spec graphic'} 
                      style={{ maxWidth: '100%', height: 'auto', display: 'block' }}
                    />
                  )}
                </div>
                
                <div style={{ flex: 1, paddingTop: '4px' }}>
                  <h3 style={{ 
                    ...VDS_TOKENS.h2, 
                    color: VDS_TOKENS.color,
                    margin: '0 0 16px 0'
                  }}>
                    {block.cardHeadline}
                  </h3>
                  {renderRichText(block.cardBody?.root)}
                </div>
              </section>
            )

          case 'richTextBlock':
            return (
              <div key={block.id} style={{ margin: '32px 0' }}>
                {renderRichText(block.content?.root)}
              </div>
            )

          default:
            return null
        }
      })}

    </main>
  )
}
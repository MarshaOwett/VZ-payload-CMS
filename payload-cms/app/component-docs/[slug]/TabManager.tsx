'use client'

import React, { useState, useEffect } from 'react'

interface TabManagerProps {
  pageLayout: any[]
}

// Helper function to convert headline text strings into clean URL anchor slugs
function convertToSlug(text: string): string {
  if (!text) return ''
  return text
    .toLowerCase()
    .replace(/[^a-z0-9 ]/g, '')
    .replace(/\s+/g, '-')
}

function renderRichText(node: any, index: number): React.ReactNode {
  if (!node) return null

  if (node.type === 'text') {
    return node.format === 1 ? <strong key={index}>{node.text}</strong> : node.text
  }

  if (node.children) {
    const childrenHTML = node.children.map((child: any, i: number) => renderRichText(child, i))

    switch (node.type) {
      case 'root': 
        return <div key={index}>{childrenHTML}</div>
      case 'paragraph': 
        return <p key={index} style={{ margin: '0 0 16px 0', fontSize: '16px', lineHeight: '1.6' }}>{childrenHTML}</p>
      case 'list':
        const Tag = node.listType === 'ol' ? 'ol' : 'ul'
        return <Tag key={index} style={{ margin: '0 0 24px 0', paddingLeft: '20px', fontSize: '16px', lineHeight: '1.6' }}>{childrenHTML}</Tag>
      case 'listitem': 
        return <li key={index} style={{ marginBottom: '8px' }}>{childrenHTML}</li>
      default: 
        return <span key={index}>{childrenHTML}</span>
    }
  }
  return null
}

export default function TabManager({ pageLayout }: TabManagerProps) {
  // Define all possible standard layout tabs
  const allTabs = [
    { value: 'overview', label: 'Overview' },
    { value: 'design', label: 'Design' },
    { value: 'content', label: 'Content' },
    { value: 'react', label: 'React' },
    { value: 'accessibility', label: 'Accessibility' }
  ]

  // STEP 2: The Smart Tab Scanner Logic
  const assignedTabs = new Set(
    pageLayout
      ?.filter((block) => block.blockType !== 'topMainBlock')
      ?.map((block) => block.tabLocation || 'overview')
  )

  const visibleTabs = allTabs.filter(
    (tab) => assignedTabs.has(tab.value) || tab.value === 'overview'
  )

  // STEP 3: Interactive Memory Engines
  const [activeTab, setActiveTab] = useState('overview')
  const [activeSection, setActiveSection] = useState<string>('')

  // Find all headline blocks belonging ONLY to the currently selected active tab
  const activeTabHeadlines = pageLayout?.filter((block) => {
    if (block.blockType !== 'headlineBlock') return false
    const blockTab = block.tabLocation || 'overview'
    return blockTab === activeTab
  })

  // VDS SCROLL TRACKER: Updates the highlighted sidebar item as you scroll down the page
  useEffect(() => {
    if (activeTabHeadlines.length === 0) return

    const observerOptions = {
      root: null,
      rootMargin: '-160px 0px -60% 0px', 
      threshold: 0
    }

    const headingElements = activeTabHeadlines.map(block => 
      document.getElementById(convertToSlug(block.text))
    ).filter(Boolean)

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          setActiveSection(entry.target.id)
        }
      })
    }, observerOptions)

    headingElements.forEach(el => observer.observe(el!))

    if (!activeSection && activeTabHeadlines[0]) {
      setActiveSection(convertToSlug(activeTabHeadlines[0].text))
    }

    return () => observer.disconnect()
  }, [activeTab, activeTabHeadlines, activeSection])

  return (
    <>
      {/* STEP 4 & 5: Styled Tab Bar UI with Sticky Lock Pinning */}
      <div 
        style={{
          position: 'sticky',
          top: '88px',             
          backgroundColor: '#F8F7F5',
          borderBottom: '1px solid #e0e0e0',
          zIndex: 90,              
          width: '100%',
          padding: '0 40px'
        }}
      >
        <div 
          style={{ 
            display: 'flex', 
            gap: '32px',
            maxWidth: '700px',    
            width: '100%'
          }}
        >
          {visibleTabs.map((tab) => {
            const isActive = activeTab === tab.value
            return (
              <button
                key={tab.value}
                onClick={() => {
                  setActiveTab(tab.value)
                  setActiveSection('') 
                }}
                style={{
                  background: 'none',
                  border: 'none',
                  padding: '12px 0',
                  margin: 0,
                  fontFamily: 'inherit',
                  fontSize: '16px',
                  fontWeight: 'bold',
                  color: isActive ? '#e10014' : '#000000', 
                  cursor: 'pointer',
                  position: 'relative',
                  outline: 'none',
                  transition: 'color 0.15s ease',
                  borderBottom: isActive ? '4px solid #e10014' : '4px solid transparent', 
                  marginBottom: '-1px'                     
                }}
              >
                {tab.label}
              </button>
            )
          })}
        </div>
      </div>

      {/* RENDER CANVAS: Only outputs layout blocks that match our short-term active memory state */}
      <div className="vds-body-split">
        <div className="vds-content-constrained">
          {pageLayout
            ?.filter((block) => {
              if (block.blockType === 'topMainBlock') return false
              const blockTab = block.tabLocation || 'overview'
              return blockTab === activeTab
            })
            ?.map((block: any) => {
              if (block.blockType === 'headlineBlock') {
                let fontSize = '32px'
                if (block.level === 'h1') fontSize = '48px'
                if (block.level === 'h2') fontSize = '32px'
                if (block.level === 'h3') fontSize = '24px'

                const Tag = (block.level || 'h2') as 'h1' | 'h2' | 'h3'
                const anchorId = convertToSlug(block.text)

                return (
                  <div key={block.id} id={anchorId} className="vds-headline-wrapper" style={{ scrollMarginTop: '160px' }}>
                    <Tag style={{ fontSize, fontWeight: 'bold', margin: '0' }}>
                      {block.text}
                    </Tag>
                  </div>
                )
              }

              if (block.blockType === 'splitCardBlock') {
                return (
                  <div key={block.id} className="vds-split-row-container" style={{ display: 'flex', gap: '40px', alignItems: 'flex-start', width: '100%' }}>
                    <div style={{ flex: '1', display: 'flex', justifyContent: 'center', backgroundColor: '#f5f5f5', borderRadius: '24px', border: '1px solid #b3b3b3', padding: '24px' }}>
                      {block.cardImage?.url && (
                        <img src={`${block.cardImage.url}`} alt={block.cardImage.alt || ''} style={{ maxWidth: '100%', height: 'auto', borderRadius: '12px' }} />
                      )}
                    </div>
                    <div style={{ flex: '1', minWidth: '0' }}>
                      <h3 style={{ fontSize: '24px', fontWeight: 'bold', margin: '0 0 12px 0' }}>{block.cardHeadline}</h3>
                      {renderRichText(block.cardBody?.root, 0)}
                    </div>
                  </div>
                )
              }

              if (block.blockType === 'richTextBlock') {
                return (
                  <div key={block.id} className="vds-richtext-wrapper" style={{ width: '100%' }}>
                    {renderRichText(block.content?.root, 0)}
                  </div>
                )
              }

              if (block.blockType === 'rulerBlock') {
                return (
                  <div key={block.id} className={`vds-ruler-wrapper vds-ruler-${block.blockVariant}`}>
                    {block.blockVariant === 'rulerLine' && (
                      <hr style={{ border: 'none', borderTop: '1px solid #e0e0e0', margin: '0' }} />
                    )}
                    {block.blockVariant === 'sectionBreak' && (
                      <div style={{ height: '2px', width: '100%' }} />
                    )}
                  </div>
                )
              }

              return null
            })}
        </div>
        
        {/* TRUE SPEC VERIZON VDS TABLE OF CONTENTS */}
        <aside 
          className="vds-toc"
          style={{
            position: 'sticky',
            top: '152px',          
            height: 'fit-content',
            display: 'flex',
            flexDirection: 'column',
            borderLeft: '2px solid #D8D8D8', // Stable background rail track line
            padding: 0,
            margin: 0,
            width: '220px'
          }}
        >
          {activeTabHeadlines?.map((block: any) => {
            const slug = convertToSlug(block.text)
            const isSelected = activeSection === slug

            return (
              <a
                key={block.id}
                href={`#${slug}`}
                style={{
                  textDecoration: 'none',
                  fontFamily: 'inherit',
                  fontSize: '12px',           // Strict 14px text scale
                  lineHeight: '1.4',
                  padding: '8px 16px 8px 16px', // Clear padding layout box
                  color: isSelected ? '#000000' : '#666666',
                  fontWeight: 'bold',         // Headers bold by default per specification hierarchy
                  display: 'block',
                  position: 'relative',
                  transition: 'color 0.15s ease',
                  outline: 'none'
                }}
                onClick={() => setActiveSection(slug)}
              >
                {/* THE PILL CAPSULE: Absolute overlay pins cleanly on top of the left rail line */}
                {isSelected && (
                  <div 
                    style={{
                      position: 'absolute',
                      left: '-1px',           // Centers directly over the 2px rail track line
                      top: '0px',
                      bottom: '0px',
                      width: '3px',
                      backgroundColor: '#000000',
                      borderRadius: '2px'     // Rounded top and bottom pill edge capsule shape
                    }}
                  />
                )}
                {block.text}
              </a>
            )
          })}
        </aside>
      </div>
    </>
  )
}
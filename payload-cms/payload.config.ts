import sharp from 'sharp'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
// 1. Import the local SQLite adapter
import { sqliteAdapter } from '@payloadcms/db-sqlite'
import { buildConfig } from 'payload'
import path from 'path'
import { fileURLToPath } from 'url'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

export default buildConfig({
  admin: {
    importMap: {
      baseDir: path.resolve(dirname),
    },
  },
  editor: lexicalEditor(),
  collections: [
    {
      slug: 'users',
      auth: true,
      fields: [],
    },
    {
      slug: 'media',
      upload: true,
      // Allow anyone to view media files on the frontend
      access: {
        read: () => true,
      },
      fields: [
        {
          name: 'alt',
          type: 'text',
          required: true,
          label: 'Alt Text (For accessibility)',
        },
      ],
    },
    {
      slug: 'component-docs',
      admin: {
        useAsTitle: 'pageTitle',
      },
      // Allow our frontend server to read this data without a login cookie
      access: {
        read: () => true,
      },
      fields: [
        {
          name: 'slug',
          type: 'text',
          label: 'URL Slug (e.g., checkbox, button-width)',
        },
        {
          name: 'pageTitle',
          type: 'text',
          required: true,
          label: 'Page Title (e.g., Button Width)',
        },
        {
          name: 'pageLayout',
          type: 'blocks',
          label: 'Page Content Layout',
          blocks: [
            {
      slug: 'rulerBlock',
      labels: {
        singular: 'Ruler / Spacer',
        plural: 'Rulers / Spacers',
      },
      fields: [
        {
          name: 'tabLocation',
          type: 'select',
          label: 'Tab Location',
          required: true,
          defaultValue: 'overview',
          options: [
            { label: 'Overview', value: 'overview' },
            { label: 'Design', value: 'design' },
            { label: 'Content', value: 'content' },
            { label: 'React', value: 'react' },
            { label: 'Accessibility', value: 'accessibility' },
          ],
        },
        {
          name: 'blockVariant',
          type: 'select',
          label: 'Space Type',
          defaultValue: 'rulerLine',
          options: [
            { label: 'Visible Ruler Line (24px Space)', value: 'rulerLine' },
            { label: 'Spacer (24px)', value: 'sectionBreak' },
          ],
        },
      ],
    },
    {
      slug: 'topMainBlock',
      interfaceName: 'TopMainBlock',
      labels: { singular: 'Top Main Block', plural: 'Top Main Blocks' },
      fields: [
        {
          name: 'componentName',
          type: 'text',
          label: 'Component Name (Headline)',
          required: true,
        },
        {
          name: 'description',
          type: 'textarea',
          label: 'Body Description',
          required: true,
        },
        {
          name: 'lastUpdated',
          type: 'text',
          label: 'Version Timestamp (Date)',
          required: true,
        },
      ],
    },
            {
              slug: 'headlineBlock',
              interfaceName: 'HeadlineBlock',
              labels: { singular: 'Headline', plural: 'Headlines' },
              fields: [
                {
          name: 'tabLocation',
          type: 'select',
          label: 'Tab Location',
          required: true,
          defaultValue: 'overview',
          options: [
            { label: 'Overview', value: 'overview' },
            { label: 'Design', value: 'design' },
            { label: 'Content', value: 'content' },
            { label: 'React', value: 'react' },
            { label: 'Accessibility', value: 'accessibility' },
          ],
           },
                {
                  name: 'level',
                  type: 'select',
                  required: true,
                  defaultValue: 'h1',
                  options: [
  { label: 'H1 (Main Section)', value: 'h1' },
  { label: 'H2 (Sub Section)', value: 'h2' },
  { label: 'H3 (Minor Section)', value: 'h3' }, // <-- Type this line right here!
                 ],
                },
                {
                  name: 'text',
                  type: 'text',
                  required: true,
                },
              ],
            },
            {
              slug: 'richTextBlock',
              interfaceName: 'RichTextBlock',
              labels: { singular: 'Rich Text Editor', plural: 'Rich Text Editors' },
              fields: [
                {
                  name: 'tabLocation',
                  type: 'select',
                  label: 'Tab Location',
                  required: true,
                  defaultValue: 'overview',
                  options: [
                    { label: 'Overview', value: 'overview' },
                    { label: 'Design', value: 'design' },
                    { label: 'Content', value: 'content' },
                    { label: 'React', value: 'react' },
                    { label: 'Accessibility', value: 'accessibility' },
                  ],
                },
                {
                  name: 'content',
                  type: 'richText',
                  required: true,
                },
              ],
            },
            {
              slug: 'imageBlock',
              interfaceName: 'ImageBlock',
              labels: { singular: 'Full Width Image', plural: 'Full Width Images' },
              fields: [
                {
                  name: 'imageAsset',
                  type: 'relationship',
                  relationTo: 'media',
                  required: true,
                  label: 'Select Image',
                },
              ],
            },
            {
              slug: 'splitCardBlock',
              interfaceName: 'SplitCardBlock',
              labels: { singular: 'Split Image Card', plural: 'Split Image Cards' },
              fields: [
                {
                  name: 'tabLocation',
                  type: 'select',
                  label: 'Tab Location',
                  required: true,
                  defaultValue: 'overview',
                  options: [
                    { label: 'Overview', value: 'overview' },
                    { label: 'Design', value: 'design' },
                    { label: 'Content', value: 'content' },
                    { label: 'React', value: 'react' },
                    { label: 'Accessibility', value: 'accessibility' },
                  ],
                },
                {
                  name: 'cardImage',
                  type: 'relationship',
                  relationTo: 'media',
                  required: true,
                  label: 'Card Graphic Asset',
                },
                {
                  name: 'cardHeadline',
                  type: 'text',
                  required: false,
                  label: 'Card H2 Headline Title',
                },
                {
                  name: 'cardBody',
                  type: 'richText',
                  required: true,
                  label: 'Card Body Copy',
                },
              ],
            },
          ],
        },
      ],
    },
  ],
  secret: process.env.PAYLOAD_SECRET || 'SUPER_SECRET_CORPORATE_KEY_12345',
  
  // 2. Map data to a secure local file path
  db: sqliteAdapter({
    client: {
      url: 'file:./safe-development-scratchpad.db',
    },
  }),
  sharp,
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
})
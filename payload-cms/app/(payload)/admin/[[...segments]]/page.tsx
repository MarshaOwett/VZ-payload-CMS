import config from '../../../../payload.config'
import { RootPage } from '@payloadcms/next/views'
import { importMap } from '../importMap.js'

export default async function Page(props) {
  const resolvedProps = await props
  return (
    <RootPage
      {...resolvedProps}
      config={config}
      importMap={importMap}
    />
  )
}
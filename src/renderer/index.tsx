import ReactDom from 'react-dom/client'
import React from 'react'

import { AppRoutes } from './routes'

import './globals.css'
import { Theme } from '@radix-ui/themes'

ReactDom.createRoot(document.querySelector('app') as HTMLElement).render(
  <React.StrictMode>
    <Theme>
      <AppRoutes />
    </Theme>
  </React.StrictMode>
)

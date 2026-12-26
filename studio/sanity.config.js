import { defineConfig } from 'sanity'
import { structureTool } from 'sanity/structure'
import { schemaTypes } from './schemaTypes'

// "Site settings" is one fixed document, so it can't be created, copied or deleted.
const SINGLETON = 'siteSettings'
const SINGLETON_ACTIONS = new Set(['publish', 'discardChanges', 'restore'])

export default defineConfig({
  name: 'default',
  title: 'Curative Massage & Bodyworks',
  projectId: 'r83xatdb',
  dataset: 'production',
  plugins: [
    structureTool({
      structure: (S) =>
        S.list()
          .title('Website')
          .items([
            S.listItem()
              .id(SINGLETON)
              .title('Site settings')
              .child(S.document().schemaType(SINGLETON).documentId(SINGLETON).title('Site settings')),
            S.documentTypeListItem('treatment').title('Massage techniques'),
          ]),
    }),
  ],
  schema: {
    types: schemaTypes,
    templates: (templates) => templates.filter(({ schemaType }) => schemaType !== SINGLETON),
  },
  document: {
    actions: (actions, { schemaType }) =>
      schemaType === SINGLETON ? actions.filter(({ action }) => action && SINGLETON_ACTIONS.has(action)) : actions,
  },
})

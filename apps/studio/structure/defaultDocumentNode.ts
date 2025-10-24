import type { DefaultDocumentNodeResolver } from 'sanity/structure';
import DocumentPane from 'sanity-plugin-documents-pane';

export const defaultDocumentNode: DefaultDocumentNodeResolver = (S, { schemaType }) => {
    switch (schemaType) {
        case 'artist':
            return S.document().views([
                S.view.form(),
                S.view
                    .component(DocumentPane)
                    .options({
                        query: `*[_type == "event" && references($id)]`,
                        params: { id: '_id'},
                    })
                    .title('Events')
            ])
        default: return S.document().views([S.view.form()])
    }
}

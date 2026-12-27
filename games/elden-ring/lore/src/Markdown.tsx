import Markdown from 'react-markdown'
import gfm from 'remark-gfm'
import type { Root, Element, ElementContent } from 'hast'
import { pattern, people } from './library'

function annotate() {
  return (tree: Root) => {
    function visit(node: Element | Root) {
      if (node.type === 'element' && ['code', 'pre', 'a'].includes(node.tagName)) return
      node.children.forEach((child) => {
        if (child.type === 'element') visit(child)
      })
      if (node.type === 'element' && pattern) {
        const re = pattern
        node.children = node.children.flatMap((c): ElementContent[] =>
          c.type !== 'text'
            ? [c]
            : c.value
                .split(re)
                .filter(Boolean)
                .map((value) =>
                  people.has(value)
                    ? {
                        type: 'element',
                        tagName: 'button',
                        properties: {},
                        children: [{ type: 'text', value }],
                      }
                    : { type: 'text', value },
                ),
        )
      }
    }
    visit(tree)
    tree.children.forEach((c) => {
      if (c.type === 'element') c.properties['data-line'] = c.position?.start.line
    })
  }
}
export function Prose({
  text,
  stars = false,
  person,
  zoom,
}: {
  stars?: boolean
  text: string
  person?: (s: string) => void
  zoom: (s: string) => void
}) {
  const paragraphs = text.split('\n')
  const starLine = stars
    ? paragraphs.findIndex((line) => !line.startsWith('#') && line.includes('观星者'))
    : -1
  return (
    <Markdown
      remarkPlugins={[gfm]}
      rehypePlugins={person ? [annotate] : []}
      components={{
        p: ({ node, ...props }) => {
          const pos = node?.position
          const insert =
            stars &&
            pos &&
            (starLine < 0
              ? pos.start.line === 1
              : pos.start.line <= starLine + 1 && pos.end.line >= starLine + 1)
          return (
            <>
              <p {...props} />
              {insert && (
                <figure className="stars">
                  <button onClick={() => zoom('/plates/stars.webp')}>
                    <img
                      width="1672"
                      height="941"
                      src="/plates/stars.webp"
                      alt="放大雪山上的观星者"
                    />
                  </button>
                  <figcaption>雪山上的观星者 · AI 想象复原</figcaption>
                </figure>
              )}
            </>
          )
        },
        a: ({ node, ...p }) => <a {...p} target="_blank" rel="noopener noreferrer" />,
        button: ({ children }) => (
          <button className="person" onClick={() => person?.(String(children))}>
            {children}
          </button>
        ),
        img: ({ src, alt }) =>
          typeof src === 'string' && !/^(https?:)?\/\//.test(src) ? (
            <button onClick={() => zoom(src)}>
              <img src={src} alt={alt || '放大插图'} />
            </button>
          ) : (
            <span>{alt}</span>
          ),
      }}
    >
      {text}
    </Markdown>
  )
}

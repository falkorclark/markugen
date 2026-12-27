import type { MarkedExtension } from 'marked';
import { createDirectives, presetDirectiveConfigs } from 'marked-directive';
import { tabsDirective } from './tabdirectives';

/**
 * Keep block directives from interrupting inline Markdown.
 */
export default function markedDirectives():MarkedExtension
{
  const directives = createDirectives([...presetDirectiveConfigs, tabsDirective]);
  for (const extension of directives.extensions ?? [])
  {
    if ('level' in extension && extension.level === 'block')
    {
      // Marked already tries the block tokenizer at the current position.
      // Only a directive on a subsequent line may interrupt a paragraph.
      extension.start = src => src.search(/(?<=\n) {0,3}::/);
    }
  }

  directives.extensions?.push({
    // The directive tokenizer expects the marker first. Leave four-space
    // indentation to Markdown's code block tokenizer.
    name: 'directiveIndent',
    level: 'block',
    tokenizer(src)
    {
      const raw = /^ {1,3}(?=::)/.exec(src)?.[0];
      if (raw) return { type: 'space', raw };
    },
  }, {
    // Keep the second colon of a link label like Foo::bar from becoming
    // an inline :bar directive.
    name: 'literalColons',
    level: 'inline',
    tokenizer(src)
    {
      const raw = /^:{2,}/.exec(src)?.[0];
      if (raw) return { type: 'text', raw, text: raw };
    },
  });
  return directives;
}

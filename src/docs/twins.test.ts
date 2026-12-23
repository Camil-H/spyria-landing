import { expect, test } from 'bun:test'
import { markdownTwin } from './twins'

const context = { fromDocsPath: 'machines.md', siteOrigin: 'https://spyria.dev' }

test('a Markdown twin keeps the source and points its links to docs pages at absolute site URLs', () => {
  const source = [
    '# Machines',
    '',
    'See [agents](./agents.md#budgets "Budgets"), [guests](chats-and-sharing.md) and [Docker](https://www.docker.com).',
    '',
    'Write `[not a link](./testing.md)` in code.',
    '',
    '```sh',
    'echo "[also not](./testing.md)"',
    '```',
    '',
    '[ref]: ./dev-mode.md',
    '',
  ].join('\n')
  expect(markdownTwin(source, context)).toBe(
    [
      '# Machines',
      '',
      'See [agents](https://spyria.dev/docs/agents#budgets "Budgets"), [guests](https://spyria.dev/docs/chats-and-sharing) and [Docker](https://www.docker.com).',
      '',
      'Write `[not a link](./testing.md)` in code.',
      '',
      '```sh',
      'echo "[also not](./testing.md)"',
      '```',
      '',
      '[ref]: https://spyria.dev/docs/dev-mode',
      '',
    ].join('\n'),
  )
})

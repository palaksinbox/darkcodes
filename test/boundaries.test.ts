/**
 * Proves the architecture rules in eslint.config.js actually fire: each case
 * lints a one-line file at a real path and expects the boundary error.
 */
import { describe, expect, it } from 'vitest';
import { ESLint } from 'eslint';

const eslint = new ESLint();

async function errors(filePath: string, code: string): Promise<string[]> {
  const [result] = await eslint.lintText(code, { filePath });
  return result.messages.map((m) => m.message);
}

describe('architecture boundaries', () => {
  const refused: [string, string, RegExp][] = [
    ['packages/core/src/x.ts', "import { z } from 'zod';", /core has no dependencies/],
    ['packages/core/src/x.ts', "import { OTClient } from '@darkcodes/ot';", /core depends on no other package/],
    ['packages/core/src/x.ts', "import fs from 'node:fs';", /must not use Node APIs/],
    ['packages/ot/src/x.ts', "import { Editor } from '@darkcodes/editor';", /ot depends on core only/],
    ['packages/editor/src/x.ts', "import { OTClient } from '@darkcodes/ot';", /editor knows nothing about collaboration/],
    ['packages/editor/src/x.ts', "import { useState } from 'react';", /must not depend on the UI shell/],
    ['packages/protocol/src/x.ts', "import { PieceTree } from '@darkcodes/core';", /protocol depends on no other package/],
    ['apps/server/src/x.ts', "import { Editor } from '@darkcodes/editor';", /does not use the editor/],
    ['apps/web/src/x.ts', "import Fastify from 'fastify';", /belong in apps\/server only/],
    ['apps/web/src/x.ts', "import { PieceTree } from '@darkcodes/core/src/piecetree.ts';", /public entry/],
    ['apps/web/src/x.ts', 'el.innerHTML = text;', /never write text as HTML/],
  ];

  it.each(refused)('%s refuses %s', async (file, code, expected) => {
    expect((await errors(file, code)).some((m) => expected.test(m))).toBe(true);
  });

  it('allows the intended direction', async () => {
    expect(await errors('packages/editor/src/x.ts', "import { PieceTree } from '@darkcodes/core';")).toEqual([]);
    expect(await errors('apps/web/src/x.ts', "import { OTClient } from '@darkcodes/ot';")).toEqual([]);
    expect(await errors('apps/server/src/x.ts', "import fs from 'node:fs';")).toEqual([]);
  });
});

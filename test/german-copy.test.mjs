import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';
import test from 'node:test';

import { format } from 'prettier';
import ts from 'typescript';

import {
  checkLanguageCompleteness,
  englishContentFiles,
} from '../scripts/ci/language-check.ts';
import {
  checkPriceSearchCopy,
  priceSearchPages,
} from '../scripts/ci/seo-build-check.ts';
import german from '../src/copy/languages/de.ts';
import { germanMarkets } from '../src/copy/languages/de/prices.ts';
import { publishedLanguages } from '../src/server/languages/config.ts';
import { readPriceSiteInputs } from '../src/server/prices/files.ts';
import { createPriceSite } from '../src/server/prices/site.ts';
import { priceFixtureSite } from './helpers/price-fixture-site.mjs';
import { projectRoot, startPriceAuditServer } from './helpers/price-audit.mjs';

const translations = join(projectRoot, 'docs/translations/de');

function tableRows(markdown) {
  return markdown
    .split('\n')
    .filter((line) => line.startsWith('| `'))
    .map((line) =>
      line
        .split(/(?<!\\)\|/u)
        .slice(1, -1)
        .map((cell) => cell.trim()),
    );
}

function decodeCell(cell) {
  return cell
    .replace(/\\(.)/gu, '$1')
    .replaceAll('&nbsp;', '\u00a0')
    .replaceAll('&#8288;', '\u2060')
    .replaceAll('&#32;', ' ')
    .replaceAll('<br>', '\n');
}

function sourceFile(source) {
  return ts.createSourceFile('copy.ts', source, ts.ScriptTarget.Latest, true);
}

function copyNodes(file) {
  const nodes = new Map();
  const collect = (key, node) => {
    if (ts.isAsExpression(node)) collect(key, node.expression);
    else if (ts.isObjectLiteralExpression(node)) {
      for (const property of node.properties) {
        const name = property.name.text;
        collect(
          `${key}.${name}`,
          ts.isPropertyAssignment(property) ? property.initializer : property,
        );
      }
    } else if (ts.isArrayLiteralExpression(node)) {
      node.elements.forEach((entry, index) =>
        collect(`${key}[${index}]`, entry),
      );
    } else nodes.set(key, node);
  };
  for (const statement of file.statements) {
    if (ts.isVariableStatement(statement)) {
      for (const entry of statement.declarationList.declarations) {
        if (entry.initializer) collect(entry.name.getText(), entry.initializer);
      }
    } else if (ts.isFunctionDeclaration(statement) && statement.name) {
      nodes.set(statement.name.text, statement);
    }
  }
  return nodes;
}

function helperDeclarations(file) {
  const declarations = new Map();
  for (const statement of file.statements) {
    if (ts.isVariableStatement(statement)) {
      for (const entry of statement.declarationList.declarations)
        declarations.set(entry.name.getText(), entry);
    } else if (
      ts.isFunctionDeclaration(statement) ||
      ts.isInterfaceDeclaration(statement) ||
      ts.isTypeAliasDeclaration(statement)
    ) {
      declarations.set(statement.name.text, statement);
    }
  }
  return declarations;
}

test('every installed German copy key matches the reviewed German cell', async () => {
  const normaliseCode = (code) =>
    format(code, { parser: 'typescript', singleQuote: true });
  const printer = ts.createPrinter({ removeComments: true });
  const helperCode = (node, file) => {
    const code = printer.printNode(ts.EmitHint.Unspecified, node, file);
    return ts.isVariableDeclaration(node) ? `const ${code};` : code;
  };
  for (const [module, values] of Object.entries(german)) {
    const [markdown, source] = await Promise.all([
      readFile(join(translations, 'copy', `${module}.md`), 'utf8'),
      readFile(
        join(projectRoot, 'src/copy/languages/de', `${module}.ts`),
        'utf8',
      ),
    ]);
    const file = sourceFile(source);
    const nodes = copyNodes(file);
    for (const [keyCell, , germanCell] of tableRows(markdown)) {
      const key = /^`([^`]+)`/u.exec(keyCell)?.[1];
      assert.ok(key, keyCell);
      if (germanCell.startsWith('`` ')) {
        const expected = germanCell.slice(3, -3).replaceAll('\\|', '|');
        const node = nodes.get(key);
        assert.ok(node, key);
        const code = (text) =>
          ts.isFunctionDeclaration(node)
            ? text
            : ts.isMethodDeclaration(node)
              ? `const copy = { ${text} };`
              : `const copy = ${text};`;
        assert.equal(
          await normaliseCode(code(node.getText())),
          await normaliseCode(code(expected)),
          key,
        );
      } else {
        const actual = key
          .replace(/\[(\d+)\]/gu, '.$1')
          .split('.')
          .reduce((object, part) => object?.[part], values);
        assert.equal(
          actual,
          germanCell === '*(empty)*' ? '' : decodeCell(germanCell),
          key,
        );
      }
    }
    const helpers = markdown.split(
      /^## Helpers the German templates use$/mu,
    )[1];
    if (helpers === undefined) continue;
    const block = /^```ts\n([\s\S]*?)^```$/mu.exec(helpers);
    assert.ok(block, `${module}: documented helper declarations`);
    const reviewed = sourceFile(block[1]);
    const installedHelpers = helperDeclarations(file);
    for (const [name, declaration] of helperDeclarations(reviewed)) {
      const installed = installedHelpers.get(name);
      assert.ok(installed, `${module}: ${name}`);
      let expected = helperCode(declaration, reviewed);
      if (module === 'prices' && name === 'inMarket') {
        // D-155 Q2 preserves the English spelling of ledger fallbacks.
        expected = expected.replace(
          'return germanMarkets[market]?.in ??',
          'const entry = germanMarkets[market]; return entry?.name === market ? entry.in :',
        );
      }
      assert.equal(
        await normaliseCode(helperCode(installed, file)),
        await normaliseCode(expected),
        `${module}: ${name}`,
      );
    }
  }
});

test('installed German documents preserve the complete reviewed copy', async () => {
  for (const path of await englishContentFiles(projectRoot)) {
    const [original, installed] = await Promise.all([
      readFile(
        join(translations, 'content', path.replace(/\.json$/u, '.md')),
        'utf8',
      ),
      readFile(join(projectRoot, 'src/content/languages/de', path), 'utf8'),
    ]);
    const body = /^`{4}(markdown|json)\n([\s\S]*?)^`{4}$/mu.exec(original);
    assert.ok(body, path);
    const parser = path.endsWith('.json') ? 'json' : 'markdown';
    assert.equal(
      installed,
      await format(body[2], { parser, singleQuote: true }),
      path,
    );
  }
});

test('every reviewed email translation agrees with its copy-module entry', async () => {
  const keys = new Map();
  const copyDirectory = join(translations, 'copy');
  for (const file of await readdir(copyDirectory)) {
    const markdown = await readFile(join(copyDirectory, file), 'utf8');
    for (const [key, , value] of tableRows(markdown))
      keys.set(/^`[^`]+`/u.exec(key)?.[0], value);
  }
  const emailDirectory = join(translations, 'email');
  for (const file of await readdir(emailDirectory)) {
    const markdown = await readFile(join(emailDirectory, file), 'utf8');
    const rows = markdown
      .split('\n')
      .filter((line) => /^\| (?:Subject|Preheader|Body) \|/u.test(line));
    assert.ok(rows.length > 0, file);
    for (const row of rows) {
      const [, key, , germanCell] = row
        .split(/(?<!\\)\|/u)
        .slice(1, -1)
        .map((cell) => cell.trim());
      assert.equal(keys.get(key), germanCell, `${file}: ${key}`);
    }
  }
});

test('German market names and forbidden strings come from the reviewed lists', async () => {
  const { markets, ledger } = await readPriceSiteInputs(projectRoot);
  const [marketsDoc, forbiddenDoc, scan] = await Promise.all([
    readFile(join(translations, 'markets.md'), 'utf8'),
    readFile(join(translations, 'forbidden.md'), 'utf8'),
    readFile(join(projectRoot, 'scripts/forbidden-copy.json'), 'utf8'),
  ]);
  const marketRows = new Map(
    [
      ...marketsDoc.matchAll(
        /^\| ([A-Z]{2}) \| ([^|]+) \| ([^|]+) \|\s*\|$/gmu,
      ),
    ].map(([, code, english, name]) => [
      code,
      { english: english.trim(), name: name.trim() },
    ]),
  );
  assert.equal(marketRows.size, markets.markets.length);
  for (const market of markets.markets) {
    const row = marketRows.get(market.code);
    assert.ok(row, market.code);
    assert.equal(market.name, row.english);
    assert.deepEqual(market.names.de, { name: row.name }, market.code);
    assert.equal(german.prices.pricesCopy.marketName(market.name), row.name);
    assert.ok(Object.hasOwn(germanMarkets, market.name), market.name);
  }
  for (const { market_name: name } of ledger.urls)
    assert.ok(Object.hasOwn(germanMarkets, name), name);
  assert.equal(german.prices.pricesCopy.marketName('ZZ'), 'ZZ');
  const entries = JSON.parse(scan).entries;
  for (const [, terms, replacement] of forbiddenDoc.matchAll(
    /^\| [^|]+ \| ([^|]+) \| ([^|]+) \|$/gmu,
  )) {
    if (terms === 'German terms (never use)') continue;
    for (const term of terms.trim().split(' · '))
      assert.equal(
        entries.filter(
          (entry) =>
            entry.term === term && entry.replacement === replacement.trim(),
        ).length,
        1,
        term,
      );
  }
});

test('German SEO passes against the committed price data without publishing the language', async () => {
  assert.ok(!publishedLanguages.includes('de'));
  const site = createPriceSite(
    await readPriceSiteInputs(projectRoot),
    german.prices.pricesCopy,
    'de',
  );
  const pages = priceSearchPages(site);
  assert.ok(pages.some(({ kind }) => kind === 'generated'));
  checkPriceSearchCopy(pages);
});

test('a removed market retains its English ledger name in German prices and reports', async () => {
  const { root } = await priceFixtureSite({}, { languageFixture: 'german' });
  const inputs = await readPriceSiteInputs(root);
  const germanPrices = german.prices.pricesCopy;
  const withSweden = createPriceSite(inputs, germanPrices, 'de');
  const withoutSweden = createPriceSite(
    {
      ...inputs,
      markets: {
        markets: inputs.markets.markets.filter(({ code }) => code !== 'SE'),
      },
      valstaraPrices: {
        prices: inputs.valstaraPrices.prices.filter(
          ({ market }) => market !== 'SE',
        ),
      },
    },
    germanPrices,
    'de',
  );
  const route = withoutSweden.route('/prices/spotify/sweden');
  assert.equal(route?.kind, 'unavailable');
  assert.equal(route.marketName, 'Sweden');
  assert.match(route.heading, /in Sweden$/u);
  assert.match(route.meta.description, /in Sweden/u);
  const reportPath = '/price-index/2026-10';
  const changes = withSweden.monthlyReport(reportPath)?.changes;
  const historical = withoutSweden.monthlyReport(reportPath)?.changes;
  assert.ok(changes?.some(({ marketPart }) => marketPart.text === 'Schweden'));
  assert.ok(historical?.some(({ marketPart }) => marketPart.text === 'Sweden'));
  assert.ok(
    !historical.some(({ marketPart }) => marketPart.text === 'Schweden'),
  );
});

test(
  'German fixture passes completeness and serves German price hub and index names',
  { timeout: 180_000 },
  async (t) => {
    const { root } = await priceFixtureSite({}, { languageFixture: 'german' });
    await checkLanguageCompleteness(root);
    const { port, dispose } = await startPriceAuditServer({
      root,
      flags: { 'site.languages': true, 'prices.pages': true },
    });
    t.after(dispose);
    for (const path of ['/de/prices/netflix', '/de/prices']) {
      const response = await globalThis.fetch(
        `http://127.0.0.1:${port}${path}`,
      );
      assert.equal(response.status, 200, path);
      const html = await response.text();
      assert.match(html, /<html[^>]*lang="de"/u, path);
      assert.ok(html.includes('>Schweden<'), `${path} names Sweden in German`);
      assert.ok(!html.includes('>Sweden<'), `${path} avoids the English label`);
    }
  },
);

// Design Tokens Pipeline: tokens/tokens.json (W3C DTCG) → src/styles/tokens.css + tailwind.tokens.cjs
// Запуск: npm run tokens (автоматично перед dev / build)
import StyleDictionary from 'style-dictionary';

// Ім'я змінної = шлях без рівня: primitive.color.gold.500 → --color-gold-500,
// semantic.color-accent → --color-accent, component.film-card.cta-bg → --film-card-cta-bg
const nameOf = (path) => path.slice(1).join('-');
const tierOf = (token) => token.path[0];
const refName = (ref) => nameOf(ref.replace(/[{}]/g, '').split('.'));
const isRef = (v) => typeof v === 'string' && /^\{[^}]+\}$/.test(v);

StyleDictionary.registerTransform({
  name: 'name/lens-tier',
  type: 'name',
  transform: (token) => nameOf(token.path),
});

// CSS: посилання лишаються var(--…), тож зміна семантичного токена каскадом оновлює компонент.
// Остаточне значення — у коментарі, щоб розробник бачив резолвінг.
StyleDictionary.registerFormat({
  name: 'css/lens-variables',
  format: ({ dictionary }) => {
    const tiers = { primitive: [], semantic: [], component: [] };
    for (const t of dictionary.allTokens) {
      const original = t.original.$value ?? t.original.value;
      const value = isRef(original) ? `var(--${refName(original)})` : t.$value ?? t.value;
      const resolved = t.$value ?? t.value;
      const comment = isRef(original) ? ` /* ${resolved} */` : '';
      tiers[tierOf(t)].push(`  --${t.name}: ${value};${comment}`);
    }
    return [
      '/* Згенеровано з tokens/tokens.json (Style Dictionary). Не редагувати вручну. */',
      ':root {',
      '  /* 1 · Primitive */', ...tiers.primitive,
      '',
      '  /* 2 · Semantic */', ...tiers.semantic,
      '',
      '  /* 3 · Component · FilmCard */', ...tiers.component,
      '}',
      '',
    ].join('\n');
  },
});

// Tailwind: у тему потрапляють лише semantic і component. Primitive недоступні як класи —
// так компонент фізично не може обійти семантичний рівень.
StyleDictionary.registerFormat({
  name: 'tailwind/lens-theme',
  format: ({ dictionary }) => {
    const theme = { colors: {}, spacing: {}, borderRadius: {}, fontSize: {} };
    for (const t of dictionary.allTokens) {
      if (tierOf(t) === 'primitive') continue;
      const css = `var(--${t.name})`;
      const type = t.$type ?? t.type;
      if (type === 'color') theme.colors[t.name.replace(/^color-/, '')] = css;
      else if (/radius/.test(t.name)) theme.borderRadius[t.name.replace(/^radius-/, '').replace(/-radius$/, '')] = css;
      else if (/size/.test(t.name)) theme.fontSize[t.name.replace(/^font-size-/, '').replace(/-size$/, '')] = css;
      else theme.spacing[t.name.replace(/^spacing-/, '')] = css;
    }
    return `/* Згенеровано з tokens/tokens.json (Style Dictionary). Підключається в tailwind.config.js → theme.extend */\nmodule.exports = ${JSON.stringify(theme, null, 2)};\n`;
  },
});

const sd = new StyleDictionary({
  source: ['tokens/tokens.json'],
  usesDtcg: true,
  log: { verbosity: 'default' },
  platforms: {
    css: {
      transforms: ['name/lens-tier'],
      buildPath: 'src/styles/',
      files: [{ destination: 'tokens.css', format: 'css/lens-variables' }],
    },
    tailwind: {
      transforms: ['name/lens-tier'],
      buildPath: './',
      files: [{ destination: 'tailwind.tokens.cjs', format: 'tailwind/lens-theme' }],
    },
  },
});

await sd.buildAllPlatforms();

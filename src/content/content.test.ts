import { describe, expect, it } from 'vitest';
import { EXPERIMENTS, PRODUCTS } from './projects';
import { ABOUT, CONTACT, EXPERTISE, WEBDESIGN } from './site';

type Found = { path: string; fr: unknown; en: unknown };

/** Every { fr, en } pair in a content tree. */
function localized(node: unknown, path = '', out: Found[] = []): Found[] {
  if (Array.isArray(node)) node.forEach((v, i) => localized(v, `${path}[${i}]`, out));
  else if (node && typeof node === 'object') {
    const keys = Object.keys(node);
    if (keys.length === 2 && keys.includes('fr') && keys.includes('en')) {
      const { fr, en } = node as { fr: unknown; en: unknown };
      out.push({ path, fr, en });
    } else for (const [k, v] of Object.entries(node)) localized(v, `${path}.${k}`, out);
  }
  return out;
}

const tree = { EXPERIMENTS, PRODUCTS, ABOUT, WEBDESIGN, EXPERTISE };

describe('content', () => {
  it('is written in both languages everywhere', () => {
    const pairs = localized(tree);
    expect(pairs.length).toBeGreaterThan(100);
    for (const { path, fr, en } of pairs) {
      if (Array.isArray(fr)) {
        expect(Array.isArray(en), path).toBe(true);
        expect((en as unknown[]).length, path).toBe(fr.length);
        for (const s of [...fr, ...(en as unknown[])]) expect(String(s).trim(), path).not.toBe('');
      } else {
        expect(typeof fr, path).toBe('string');
        expect(String(fr).trim(), path).not.toBe('');
        expect(String(en).trim(), path).not.toBe('');
      }
    }
  });

  it('never uses the wording Poterne rules out', () => {
    const text = JSON.stringify(PRODUCTS.find((p) => p.id === 'poterne')).toLowerCase();
    for (const word of ['anonyme', 'anonymous', 'rgpd', 'gdpr', 'rien ne peut fuiter', 'sécurisé', 'secure', 'audité', 'audited']) {
      expect(text).not.toContain(word);
    }
  });

  it('opens the experiments with OCEAN, the one flagship', () => {
    expect(EXPERIMENTS[0].id).toBe('ocean');
    expect(EXPERIMENTS.filter((p) => p.featured).map((p) => p.id)).toEqual(['ocean']);
  });

  it('tells every experiment fully, with a live version and its code', () => {
    for (const p of EXPERIMENTS) {
      expect(p.live, p.id).toMatch(/^https:\/\//);
      expect(p.challenges.fr.length, p.id).toBeGreaterThan(2);
      expect(p.choices.fr.length, p.id).toBeGreaterThan(1);
    }
  });

  it('links every project to its repository', () => {
    for (const p of [...EXPERIMENTS, ...PRODUCTS]) expect(p.repo).toMatch(/^https:\/\/github\.com\/estebanbaigts\//);
  });

  it('backs every technology with a project or a job', () => {
    for (const group of EXPERTISE) for (const item of group.items) expect(item.projects.length, item.name).toBeGreaterThan(0);
  });

  it('only uses the contact details from the CV', () => {
    expect(CONTACT.github).toBe('https://github.com/estebanbaigts');
    expect(CONTACT.linkedin).toBe('https://www.linkedin.com/in/esteban-baigts-elixyre');
    expect(CONTACT.email).toBe('esteban12baigts@gmail.com');
  });

  it('has no long dashes in visible text', () => {
    const text = JSON.stringify({ EXPERIMENTS, PRODUCTS, ABOUT, WEBDESIGN, EXPERTISE });
    expect(text).not.toMatch(/[—–]/);
  });
});

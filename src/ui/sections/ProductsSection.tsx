import { PRODUCTS } from '../../content/projects';
import { useT } from '../../i18n';
import { ChapterMark } from '../parts/ChapterMark';
import { ProjectArticle } from '../parts/ProjectArticle';

/** 04 — Applications and software, told as products. */
export function ProductsSection() {
  const t = useT();
  return (
    <section className="chapter chapter--projects" data-chapter="products" aria-labelledby="products-title">
      <header className="chapter-head">
        <ChapterMark index="04" label={{ fr: 'Produits', en: 'Products' }} />
        <h2 id="products-title" className="chapter-title" data-reveal>
          {t({ fr: 'Produits', en: 'Digital' })}
          <br />
          <em>{t({ fr: 'numériques', en: 'Products' })}</em>
        </h2>
        <p className="chapter-intro" data-reveal>
          {t({
            fr: 'Des logiciels pensés pour servir : le problème, l’idée, l’architecture, ce qui est construit et ce qui ne l’est pas encore.',
            en: 'Software made to be used: the problem, the idea, the architecture, what is built and what is not yet.',
          })}
        </p>
      </header>
      {PRODUCTS.map((p, i) => (
        <ProjectArticle key={p.id} project={p} index={`04.${i + 1}`} side={i % 2 ? 'right' : 'left'} />
      ))}
    </section>
  );
}

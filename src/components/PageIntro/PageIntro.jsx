import './PageIntro.css';

const getTitleChunks = (title) => {
  if (typeof title !== 'string') return title;
  const chunks = title.match(/[^，。！？：；]+[，。！？：；]?/g) || [title];
  return chunks.map((chunk, index) => (
    <span className="page-intro__title-chunk" key={`${chunk}-${index}`}>
      {chunk}
    </span>
  ));
};

const PageIntro = ({
  eyebrow,
  title,
  description,
  children,
  align = 'left',
  className = '',
}) => {
  return (
    <header className={`page-intro page-intro--${align} ${className}`.trim()}>
      <div className="page-intro__copy">
        {eyebrow && <span className="eyebrow page-intro__eyebrow">{eyebrow}</span>}
        <h1 className="page-intro__title">{getTitleChunks(title)}</h1>
        {description && <p className="page-intro__description">{description}</p>}
      </div>
      {children && <div className="page-intro__aside">{children}</div>}
    </header>
  );
};

export default PageIntro;

export default function PageHeading({ title, description }) {
  return <header className="page-heading">
    <h1>{title}</h1>
    {description && <p>{description}</p>}
  </header>;
}

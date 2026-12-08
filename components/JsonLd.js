// Renders schema.org data as <script type="application/ld+json"> (server component).
export default function JsonLd({ data }) {
  // Escape "<" so a value can never close the script tag.
  const json = JSON.stringify(data).replace(/</g, '\\u003c');
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}

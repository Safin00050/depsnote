export function Headline({ children, as = "h1" }: { children: string; as?: "h1" | "h2" }) {
  const words = children.split(" ");
  const Tag = as;
  return (
    <Tag className="headline">
      {words.map((word, index) => (
        <span key={`${word}-${index}`} style={{ animationDelay: `${index * 55}ms` }}>
          {word}
        </span>
      ))}
    </Tag>
  );
}

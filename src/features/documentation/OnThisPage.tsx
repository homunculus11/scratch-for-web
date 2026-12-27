export function OnThisPage({
    sections,
}: {
    sections: { id: string; title: string }[];
}) {
    return (
        <details className="docs-on-page">
            <summary>On this page</summary>
            <nav aria-label="On this page">
                <ul>
                    {sections.map(({ id, title }) => (
                        <li key={id}>
                            <a href={`#${id}`}>{title}</a>
                        </li>
                    ))}
                </ul>
            </nav>
        </details>
    );
}

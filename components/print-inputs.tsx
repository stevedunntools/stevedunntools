/**
 * Print-only list of what the user entered, so a saved PDF carries its
 * assumptions. The inputs themselves are hidden in print (see globals.css),
 * where this is laid out as the report's "Inputs" section.
 */
export default function PrintInputs({ items }: { items: Array<{ label: string; value: string | number | null | undefined }> }) {
  const rows = items.filter((i) => i.value !== "" && i.value !== null && i.value !== undefined);
  if (rows.length === 0) return null;
  return (
    <section className="report-inputs hidden print:block">
      <h2>Inputs</h2>
      <table>
        <tbody>
          {rows.map((i) => (
            <tr key={i.label}>
              <th scope="row">{i.label}</th>
              <td>{String(i.value)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

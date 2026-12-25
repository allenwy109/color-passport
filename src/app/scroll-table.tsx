export function ScrollTable({
  tableTitle,
  headers,
  rows,
}: {
  tableTitle: string;
  headers: string[];
  rows: string[][];
}) {
  return (
    <section>
      <h2 id="table-title">{tableTitle}</h2>
      <p className="tableHint">Swipe horizontally to view full table</p>
      <div
        className="tableScroll"
        tabIndex={0}
        role="region"
        aria-labelledby="table-title"
      >
        <table aria-labelledby="table-title">
          <thead>
            <tr>
              {headers.map((header) => (
                <th key={header} scope="col">
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(([label, ...cells]) => (
              <tr key={label}>
                <th scope="row">{label}</th>
                {cells.map((cell, i) => (
                  <td key={headers[i + 1]}>{cell}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

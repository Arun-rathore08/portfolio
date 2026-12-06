"""Requires PyMuPDF 1.26.7. Synthetic untagged PDF, not a PDF/UA audit."""
import fitz


def run():
    document = fitz.open()
    page = document.new_page(width=600, height=400)
    for x, y, text in [(55, 60, 'Eligibility'), (330, 60, 'Application'),
                       (55, 90, 'Rule A'), (330, 90, 'Step 1'),
                       (55, 120, 'Rule B'), (330, 120, 'Step 2')]:
        page.insert_text((x, y), text)
    data = document.tobytes()
    document.close()
    with fitz.open(stream=data, filetype='pdf') as pdf:
        page = pdf[0]
        raw = page.get_text(sort=False).splitlines()
        words = page.get_text('words')
        # For this known two-column fixture only, group by the midpoint.
        columns = [[w for w in words if (w[0] < 300) == left] for left in (True, False)]
        grouped = []
        for column in columns:
            lines = {}
            for w in column:
                lines.setdefault(round(w[1], 1), []).append(w)
            grouped.extend(' '.join(w[4] for w in sorted(line, key=lambda w: w[0]))
                           for _, line in sorted(lines.items()))
        assert raw == ['Eligibility', 'Application', 'Rule A', 'Step 1', 'Rule B', 'Step 2']
        assert grouped == ['Eligibility', 'Rule A', 'Rule B', 'Application', 'Step 1', 'Step 2']
        assert pdf.xref_get_key(pdf.pdf_catalog(), 'StructTreeRoot')[0] == 'null'
        print('Extraction:', ' | '.join(raw))
        print('Fixture column order:', ' | '.join(grouped))
        print('No structure tree; not a screen-reader test.')


if __name__ == '__main__':
    run()

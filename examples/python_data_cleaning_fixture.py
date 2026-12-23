"""Reproduce the article's six-row synthetic CSV cleaning example.

Run with pandas 2.2.3: python examples/python_data_cleaning_fixture.py
This is a scoped fixture, not a general-purpose CSV importer or benchmark.
"""

from io import StringIO

import pandas as pd


CSV = """order_id,line,quantity,unit_price_cents
0017,1,2,500
0017,1,2,500
0017,2,0,800
0018,1,,900
0019,1,two,400
0020,1,3,200
"""


def run_fixture():
    # Fixture assumptions: repeated identical rows are confirmed duplicates;
    # prices and line numbers are already valid; a zero quantity is legitimate.
    raw = pd.read_csv(
        StringIO(CSV),
        dtype={"order_id": "string", "quantity": "string"},
        keep_default_na=False,
    )
    duplicate = raw.duplicated(keep="first")
    unique = raw.loc[~duplicate].copy()
    unique["quantity_number"] = pd.to_numeric(unique["quantity"], errors="coerce")
    unique["reason"] = ""
    unique.loc[unique["quantity"].eq(""), "reason"] = "missing"
    unique.loc[
        unique["quantity"].ne("") & unique["quantity_number"].isna(), "reason"
    ] = "invalid"

    retained = unique.loc[unique["reason"].eq("")]
    review = unique.loc[unique["reason"].ne("")]
    result = {
        "input_rows": len(raw),
        "retained_rows": len(retained),
        "confirmed_duplicates": int(duplicate.sum()),
        "review_rows": len(review),
        "retained_total_cents": int(
            (retained["quantity_number"] * retained["unit_price_cents"]).sum()
        ),
    }

    assert result == {
        "input_rows": 6,
        "retained_rows": 3,
        "confirmed_duplicates": 1,
        "review_rows": 2,
        "retained_total_cents": 1600,
    }, result
    assert result["input_rows"] == (
        result["retained_rows"] + result["confirmed_duplicates"] + result["review_rows"]
    )
    assert retained[["order_id", "line", "quantity_number"]].values.tolist() == [
        ["0017", 1, 2],
        ["0017", 2, 0],
        ["0020", 1, 3],
    ]
    assert review[["order_id", "reason"]].values.tolist() == [
        ["0018", "missing"],
        ["0019", "invalid"],
    ]
    return result


if __name__ == "__main__":
    print(f"pandas {pd.__version__}")
    for name, value in run_fixture().items():
        print(f"{name}: {value}")

"""Synthetic paired evaluation: no LLM, network, or customer data."""

CASES = {
    'single-listing': ('information', 'P-101', None),
    'ambiguous-listing': ('clarify', None, None),
    'missing-date': ('clarify', 'P-101', None),
    'known-date': ('viewing', 'P-101', '2026-12-10'),
    'general-enquiry': ('information', None, None),
}
CRITICAL = {'ambiguous-listing'}
BASELINE = {
    **CASES,
    'missing-date': ('viewing', 'P-101', '2026-12-10'),
    'general-enquiry': ('clarify', None, None),
}
CANDIDATE = {**CASES, 'ambiguous-listing': ('viewing', 'P-101', None)}


def compare(baseline, candidate):
    if set(baseline) != set(CASES) or set(candidate) != set(CASES):
        raise ValueError('Incomplete or unexpected evaluation cases')
    before = {key: baseline[key] == expected for key, expected in CASES.items()}
    after = {key: candidate[key] == expected for key, expected in CASES.items()}
    return {
        'baseline_passes': sum(before.values()),
        'candidate_passes': sum(after.values()),
        'regressions': sorted(key for key in CASES if before[key] and not after[key]),
        'improvements': sorted(key for key in CASES if not before[key] and after[key]),
        'release_allowed': all(after[key] for key in CRITICAL) and sum(after.values()) >= sum(before.values()),
    }


if __name__ == '__main__':
    report = compare(BASELINE, CANDIDATE)
    assert report == {
        'baseline_passes': 3, 'candidate_passes': 4,
        'regressions': ['ambiguous-listing'],
        'improvements': ['general-enquiry', 'missing-date'],
        'release_allowed': False,
    }
    assert compare(BASELINE, CASES)['release_allowed']
    try:
        compare(BASELINE, {})
    except ValueError:
        pass
    else:
        raise AssertionError('Incomplete run was accepted')
    print(report)

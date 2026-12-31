"""Synthetic paired evaluation: no LLM, network, or customer data."""

from itertools import product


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


def check_release_policy():
    """Enumerate pass/fail patterns, holding the five baseline results fixed."""
    allowed = []
    for mask in product((False, True), repeat=len(CASES)):
        candidate = {
            key: CASES[key] if passed else ('wrong', None, None)
            for key, passed in zip(CASES, mask)
        }
        result = compare(BASELINE, candidate)
        if result['release_allowed']:
            allowed.append(result)
    return {
        'patterns': 2 ** len(CASES),
        'allowed': len(allowed),
        'allowed_with_regressions': sum(bool(r['regressions']) for r in allowed),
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
    policy = check_release_policy()
    assert policy == {'patterns': 32, 'allowed': 11, 'allowed_with_regressions': 7}
    print(policy)

"""Synthetic inventory receipt timing fixture; not StockZero or a savings study."""
import json
import sys


def project(receipt_day):
    balance = 70 - 10  # usable stock minus existing backlog
    balances = []
    for day in range(1, 6):
        balance += (60 if day == receipt_day else 0) - 20
        balances.append(balance)
    return balances


def main():
    reorder_point = 20 * 4 + 30
    position = 70 + 60 - 10
    early, late = project(2), project(5)
    assert reorder_point == 110
    assert position == 120
    assert early == [40, 80, 60, 40, 20]
    assert late == [40, 20, 0, -20, 20]
    assert min(early) >= 0 and min(late) == -20
    print(json.dumps({'python': sys.version.split()[0], 'reorder_point': reorder_point,
                      'inventory_position': position, 'early_receipt_balances': early,
                      'late_receipt_balances': late, 'late_peak_backlog': 20,
                      'assumptions': 'daily demand 20, receipt before demand, backorders carried'}, sort_keys=True))


if __name__ == '__main__':
    main()

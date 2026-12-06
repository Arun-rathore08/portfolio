"""Synthetic application authorization checks; no model or live service calls."""
import unittest


def permitted(actor, tenant, order, approval, now):
    return (
        actor['role'] == 'refund_operator'
        and actor['tenant'] == tenant == order['tenant']
        and approval['tenant'] == tenant
        and approval['order_id'] == order['id']
        and approval['action'] == 'refund'
        and approval['expires_at'] > now
        and approval['decision'] == 'approved'
    )


class PermissionTests(unittest.TestCase):
    def setUp(self):
        self.actor = {'role': 'refund_operator', 'tenant': 'A'}
        self.order = {'id': 'order-1', 'tenant': 'A'}
        self.approval = {'tenant': 'A', 'order_id': 'order-1', 'action': 'refund', 'expires_at': 20, 'decision': 'approved'}

    def allowed(self):
        return permitted(self.actor, 'A', self.order, self.approval, 10)

    def test_valid(self):
        self.assertTrue(self.allowed())

    def test_wrong_role(self):
        self.actor['role'] = 'viewer'
        self.assertFalse(self.allowed())

    def test_other_tenant(self):
        self.order['tenant'] = 'B'
        self.assertFalse(self.allowed())

    def test_wrong_order(self):
        self.approval['order_id'] = 'order-2'
        self.assertFalse(self.allowed())

    def test_expired(self):
        self.approval['expires_at'] = 10
        self.assertFalse(self.allowed())

    def test_denied(self):
        self.approval['decision'] = 'denied'
        self.assertFalse(self.allowed())


if __name__ == '__main__':
    unittest.main(verbosity=2)

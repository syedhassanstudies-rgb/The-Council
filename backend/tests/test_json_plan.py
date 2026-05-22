import unittest

from utils.json_plan import parse_manager_json


class TestJsonPlan(unittest.TestCase):
    def test_plain_json(self):
        raw = '{"task_summary": "x", "agents": []}'
        plan = parse_manager_json(raw)
        self.assertEqual(plan["task_summary"], "x")

    def test_fenced_json(self):
        raw = (
            '```json\n{"task_summary": "y", "agents": '
            '[{"role": "lead_dev", "task": "t", "priority": 1}]}\n```'
        )
        plan = parse_manager_json(raw)
        self.assertEqual(plan["agents"][0]["role"], "lead_dev")

    def test_invalid_raises(self):
        with self.assertRaises(Exception):
            parse_manager_json("not json at all")


if __name__ == "__main__":
    unittest.main()

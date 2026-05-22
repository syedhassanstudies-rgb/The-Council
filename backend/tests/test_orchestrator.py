import unittest

from utils.agent_result import normalize_agent_result


class TestNormalizeAgentResult(unittest.TestCase):
    def test_exception_becomes_error_dict(self):
        agent = {"role": "lead_dev", "task": "x", "priority": 1}
        out = normalize_agent_result(agent, RuntimeError("boom"))
        self.assertEqual(out["role"], "lead_dev")
        self.assertEqual(out["status"], "error")
        self.assertIn("boom", out["output"])

    def test_success_dict_passthrough(self):
        agent = {"role": "lead_dev", "task": "x", "priority": 1}
        raw = {
            "role": "lead_dev",
            "name": "Lead Developer",
            "emoji": "dev",
            "output": "done",
            "status": "done",
        }
        out = normalize_agent_result(agent, raw)
        self.assertEqual(out["name"], "Lead Developer")
        self.assertEqual(out["status"], "done")


if __name__ == "__main__":
    unittest.main()

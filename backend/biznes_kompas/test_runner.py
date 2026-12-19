from django.test.runner import DiscoverRunner


class Runner(DiscoverRunner):
    """Discover tests in the api app even when manage.py is called from the repo root."""

    def build_suite(self, test_labels=None, **kwargs):
        if not test_labels:
            test_labels = ["api"]
        return super().build_suite(test_labels, **kwargs)

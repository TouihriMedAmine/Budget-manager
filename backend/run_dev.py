# CONFIG
CONFIG = {
	"host": "127.0.0.1",
	"port": 8000,
	"apply_migrations": True,
	"create_superuser": False,
	"superuser": {
		"username": "admin",
		"email": "admin@example.com",
		"password": "admin1234",
	},
}

import os
import sys


def main() -> None:
	os.environ.setdefault("DJANGO_SETTINGS_MODULE", "budget_manager.settings")
	# Ensure project root on sys.path
	current_dir = os.path.dirname(os.path.abspath(__file__))
	if current_dir not in sys.path:
		sys.path.insert(0, current_dir)

	import django
	from django.core.management import call_command
	from django.contrib.auth import get_user_model

	django.setup()

	if CONFIG.get("apply_migrations", True):
		call_command("makemigrations", "budget", interactive=False, verbosity=1)
		call_command("migrate", interactive=False, verbosity=1)

	if CONFIG.get("create_superuser"):
		User = get_user_model()
		if not User.objects.filter(username=CONFIG["superuser"]["username"]).exists():
			User.objects.create_superuser(
				CONFIG["superuser"]["username"],
				CONFIG["superuser"]["email"],
				CONFIG["superuser"]["password"],
			)

	addr = f"{CONFIG['host']}:{CONFIG['port']}"
	call_command("runserver", addr)


if __name__ == "__main__":
	main()


# CONFIG
CONFIG = {
	"username": "amine",  # target username to own existing planner data
	"dry_run": False,      # if True, prints what would change without saving
}

import os
import sys
import random
import string

# Ensure backend project (containing budget_manager) is on sys.path
CURRENT_DIR = os.path.dirname(os.path.abspath(__file__))
PROJECT_DIR = os.path.dirname(CURRENT_DIR)  # backend/
if PROJECT_DIR not in sys.path:
	sys.path.insert(0, PROJECT_DIR)

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "budget_manager.settings")

import django  # noqa: E402

django.setup()

from django.contrib.auth.models import User  # noqa: E402
from budget.models import Category, PlannedItem  # noqa: E402
from django.db import transaction  # noqa: E402


def generate_password(length: int = 12) -> str:
	chars = string.ascii_letters + string.digits
	return "".join(random.choice(chars) for _ in range(length))


def ensure_user(username: str) -> User:
	user = User.objects.filter(username=username).first()
	if user:
		return user
	# create with random password, no email
	return User.objects.create_user(username=username, password=generate_password())


def make_unique_category_name(user: User, base_name: str) -> str:
	"""Ensure (user, name) uniqueness by appending numeric suffixes if needed."""
	name = base_name
	counter = 1
	while Category.objects.filter(user=user, name=name).exists():
		name = f"{base_name}-{counter}"
		counter += 1
	return name


def main() -> None:
	username = CONFIG["username"].strip()
	if not username:
		print("CONFIG.username is required")
		sys.exit(1)

	user = ensure_user(username)
	print(f"Assigning orphan planner data to user: {user.username} (id={user.id})")

	dry_run = CONFIG.get("dry_run", False)

	with transaction.atomic():
		# 1) Assign categories with no user
		cats = list(Category.objects.select_for_update().filter(user__isnull=True).order_by("id"))
		for c in cats:
			new_name = make_unique_category_name(user, c.name)
			if new_name != c.name:
				print(f"Category name conflict for '{c.name}', renaming to '{new_name}'")
				c.name = new_name
			c.user = user
			print(f"Assign Category id={c.id} to {user.username}")
			if not dry_run:
				c.save(update_fields=["user", "name"]) if new_name != c.name else c.save(update_fields=["user"])  # noqa: E701

		# 2) Assign planned items with no user
		items = list(PlannedItem.objects.select_related("category").select_for_update().filter(user__isnull=True).order_by("id"))
		for it in items:
			it.user = user
			# If item has category without user, it was handled above; ensure linkage is correct
			if it.category and it.category.user_id != user.id:
				# try find or create a user-owned category with the same name
				cat_name = it.category.name
				existing = Category.objects.filter(user=user, name=cat_name).first()
				if existing:
					it.category = existing
				else:
					# create a new category for the user mirroring the item's category name
					new_cat = Category(user=user, name=make_unique_category_name(user, cat_name), frequency=it.frequency)
					if not dry_run:
						new_cat.save()
					it.category = new_cat
			print(f"Assign PlannedItem id={it.id} to {user.username}; category -> {it.category_id}")
			if not dry_run:
				it.save(update_fields=["user", "category"]) if it.category_id else it.save(update_fields=["user"])  # noqa: E701

		if dry_run:
			print("Dry run complete. No changes were saved.")
		else:
			print("Assignment complete.")


if __name__ == "__main__":
	main()

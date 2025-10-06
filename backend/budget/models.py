from django.db import models
from django.contrib.auth.models import User
from django.utils import timezone
from django.db.models.signals import post_save
from django.dispatch import receiver


def default_expiry():
	return timezone.now() + timezone.timedelta(minutes=15)


class PendingSignup(models.Model):
	email = models.EmailField(unique=True)
	username = models.CharField(max_length=150)
	password_hash = models.CharField(max_length=255)
	code = models.CharField(max_length=6)
	created_at = models.DateTimeField(auto_now_add=True)
	expires_at = models.DateTimeField(default=default_expiry)

	def __str__(self) -> str:
		return f"{self.email} - {self.code}"


class Account(models.Model):
	ACCOUNT_TYPES = [
		('cash', 'Cash'),
		('checking', 'Checking'),
		('credit', 'Credit Card'),
	]

	name = models.CharField(max_length=100)
	type = models.CharField(max_length=20, choices=ACCOUNT_TYPES)
	is_active = models.BooleanField(default=True)
	created_at = models.DateTimeField(auto_now_add=True)

	def __str__(self) -> str:
		return f"{self.name} ({self.type})"


class Category(models.Model):
	FREQUENCY_CHOICES = [
		('weekly', 'Weekly'),
		('monthly', 'Monthly'),
		('trimester', 'Trimester'),
		('semester', 'Semester'),
	]

	user = models.ForeignKey(User, null=True, blank=True, on_delete=models.CASCADE, related_name='categories')
	name = models.CharField(max_length=100)
	parent = models.ForeignKey('self', null=True, blank=True, on_delete=models.SET_NULL, related_name='children')
	frequency = models.CharField(max_length=10, choices=FREQUENCY_CHOICES, default='weekly')
	order = models.PositiveIntegerField(default=0)

	class Meta:
		ordering = ['order', 'name']
		unique_together = ('user', 'name')

	def __str__(self) -> str:
		return self.name


class Transaction(models.Model):
	date = models.DateField()
	amount = models.DecimalField(max_digits=12, decimal_places=2)
	account = models.ForeignKey(Account, on_delete=models.PROTECT, related_name='transactions')
	category = models.ForeignKey(Category, null=True, blank=True, on_delete=models.SET_NULL, related_name='transactions')
	merchant = models.CharField(max_length=200, blank=True)
	notes = models.TextField(blank=True)
	created_at = models.DateTimeField(auto_now_add=True)

	class Meta:
		ordering = ['-date', '-id']

	def __str__(self) -> str:
		return f"{self.date} {self.amount}"


class Budget(models.Model):
	month = models.CharField(max_length=7)  # YYYY-MM
	category = models.ForeignKey(Category, on_delete=models.CASCADE, related_name='budgets')
	limit_amount = models.DecimalField(max_digits=12, decimal_places=2)

	class Meta:
		unique_together = ('month', 'category')

	def __str__(self) -> str:
		return f"{self.month} - {self.category}"


class PlannedItem(models.Model):
	FREQUENCY_CHOICES = [
		('weekly', 'Weekly'),
        ('monthly', 'Monthly'),
        ('trimester', 'Trimester'),
        ('semester', 'Semester'),
	]

	user = models.ForeignKey(User, null=True, blank=True, on_delete=models.CASCADE, related_name='planned_items')
	name = models.CharField(max_length=200)
	quantity = models.DecimalField(max_digits=12, decimal_places=3, default=1)
	unit_price = models.DecimalField(max_digits=12, decimal_places=3, default=0)
	amount = models.DecimalField(max_digits=12, decimal_places=3)
	frequency = models.CharField(max_length=10, choices=FREQUENCY_CHOICES, default='weekly')
	category = models.ForeignKey(Category, null=True, blank=True, on_delete=models.CASCADE, related_name='planned_items')
	order = models.PositiveIntegerField(default=0)
	notes = models.TextField(blank=True)
	created_at = models.DateTimeField(auto_now_add=True)

	class Meta:
		ordering = ['category', 'order', 'name']

	def __str__(self) -> str:
		return f"{self.name} ({self.category})"


class EmailVerification(models.Model):
	user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='email_verifications')
	code = models.CharField(max_length=6)
	used = models.BooleanField(default=False)
	created_at = models.DateTimeField(auto_now_add=True)

	def __str__(self) -> str:
		return f"{self.user.username} - {self.code}"


class Profile(models.Model):
	user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='profile')
	avatar = models.ImageField(upload_to='avatars/', blank=True, null=True)
	# Stores a data URL (base64) of the latest uploaded avatar for portability
	avatar_data_url = models.TextField(blank=True, null=True)

	def __str__(self) -> str:
		return f"Profile({self.user.username})"


@receiver(post_save, sender=User)
def create_user_profile(sender, instance, created, **kwargs):
	if created:
		Profile.objects.create(user=instance)


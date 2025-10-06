from django.contrib import admin
from .models import Account, Category, Transaction, Budget, PlannedItem


@admin.register(Account)
class AccountAdmin(admin.ModelAdmin):
	list_display = ('id', 'name', 'type', 'is_active', 'created_at')
	list_filter = ('type', 'is_active')
	search_fields = ('name',)


@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
	list_display = ('id', 'name', 'parent')
	search_fields = ('name',)


@admin.register(Transaction)
class TransactionAdmin(admin.ModelAdmin):
	list_display = ('id', 'date', 'amount', 'account', 'category', 'merchant')
	list_filter = ('account', 'category', 'date')
	search_fields = ('merchant', 'notes')


@admin.register(Budget)
class BudgetAdmin(admin.ModelAdmin):
	list_display = ('id', 'month', 'category', 'limit_amount')
	list_filter = ('month', 'category')


@admin.register(PlannedItem)
class PlannedItemAdmin(admin.ModelAdmin):
	list_display = ('id', 'name', 'amount', 'frequency', 'category', 'created_at')
	list_filter = ('frequency', 'category')
	search_fields = ('name', 'notes')


from django.urls import path, include, re_path
from rest_framework.routers import DefaultRouter
from .views import AccountViewSet, CategoryViewSet, TransactionViewSet, BudgetViewSet, PlannedItemViewSet, signup, login, request_verification, verify_code, forgot_password, dev_purge_users, me, upload_avatar, change_password, delete_account

router = DefaultRouter()
router.register(r'accounts', AccountViewSet, basename='account')
router.register(r'categories', CategoryViewSet, basename='category')
router.register(r'transactions', TransactionViewSet, basename='transaction')
router.register(r'budgets', BudgetViewSet, basename='budget')
router.register(r'planned-items', PlannedItemViewSet, basename='planned-item')

urlpatterns = [
	path('', include(router.urls)),
	re_path(r'^auth/signup/?$', signup),
	re_path(r'^auth/login/?$', login),
	re_path(r'^auth/request-verification/?$', request_verification),
	re_path(r'^auth/verify-code/?$', verify_code),
	re_path(r'^auth/forgot-password/?$', forgot_password),
	re_path(r'^auth/dev-purge-users/?$', dev_purge_users),
	re_path(r'^auth/me/?$', me),
	re_path(r'^auth/upload-avatar/?$', upload_avatar),
	re_path(r'^auth/change-password/?$', change_password),
	re_path(r'^auth/delete-account/?$', delete_account),
]


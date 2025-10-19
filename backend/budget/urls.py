from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import AccountViewSet, CategoryViewSet, TransactionViewSet, BudgetViewSet, PlannedItemViewSet, signup, login, request_verification, verify_code, forgot_password, dev_purge_users, me, upload_avatar, change_password

router = DefaultRouter()
router.register(r'accounts', AccountViewSet, basename='account')
router.register(r'categories', CategoryViewSet, basename='category')
router.register(r'transactions', TransactionViewSet, basename='transaction')
router.register(r'budgets', BudgetViewSet, basename='budget')
router.register(r'planned-items', PlannedItemViewSet, basename='planned-item')

urlpatterns = [
	path('', include(router.urls)),
	path('auth/signup/', signup),
	path('auth/login/', login),
    # NOTE: Temporarily disabling verification endpoints. Keeping lines for later re-enable.
    # path('auth/request-verification/', request_verification),
    # path('auth/verify-code/', verify_code),
	path('auth/forgot-password/', forgot_password),
	path('auth/dev-purge-users/', dev_purge_users),
	path('auth/me/', me),
	path('auth/upload-avatar/', upload_avatar),
	path('auth/change-password/', change_password),
]


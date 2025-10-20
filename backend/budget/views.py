from rest_framework import viewsets, filters, status
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework.decorators import api_view, permission_classes, parser_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.parsers import MultiPartParser, FormParser
from django.contrib.auth.models import User
from rest_framework.authtoken.models import Token
from django.core.mail import send_mail
from django.utils.crypto import get_random_string
from django.contrib.auth.hashers import make_password
from django.conf import settings
import threading
import requests
def _send_email(subject: str, body: str, to_email: str):
	provider = getattr(settings, 'EMAIL_HTTP_PROVIDER', '')
	api_key = getattr(settings, 'EMAIL_HTTP_API_KEY', '')
	from_email = getattr(settings, 'EMAIL_HTTP_FROM', settings.DEFAULT_FROM_EMAIL)
	if provider and api_key:
		try:
			if provider == 'resend':
				# https://resend.com/docs/api-reference/emails/send-email
				resp = requests.post(
					'https://api.resend.com/emails',
					headers={'Authorization': f'Bearer {api_key}', 'Content-Type': 'application/json'},
					json={'from': from_email, 'to': [to_email], 'subject': subject, 'text': body},
					timeout=10,
				)
				try:
					if not (200 <= resp.status_code < 300):
						print('[email] Resend API error:', resp.status_code, resp.text)
					else:
						print('[email] Resend API sent ok:', to_email)
				except Exception:
					pass
				return
			elif provider == 'sendgrid':
				# https://docs.sendgrid.com/api-reference/mail-send/mail-send
				resp = requests.post(
					'https://api.sendgrid.com/v3/mail/send',
					headers={'Authorization': f'Bearer {api_key}', 'Content-Type': 'application/json'},
					json={
						'personalizations': [{'to': [{'email': to_email}]}],
						'from': {'email': from_email},
						'subject': subject,
						'content': [{'type': 'text/plain', 'value': body}],
					},
					timeout=10,
				)
				try:
					if not (200 <= resp.status_code < 300):
						print('[email] SendGrid API error:', resp.status_code, resp.text)
					else:
						print('[email] SendGrid API sent ok:', to_email)
				except Exception:
					pass
				return
			# Add other providers as needed
		except Exception:
			pass
	# Fallback to SMTP
	send_mail(subject, body, from_email, [to_email], fail_silently=False)
from .models import Account, Category, Transaction, Budget, PlannedItem, EmailVerification, PendingSignup, Profile
from .serializers import AccountSerializer, CategorySerializer, TransactionSerializer, BudgetSerializer, PlannedItemSerializer, ProfileSerializer
from django.db.utils import OperationalError


class AccountViewSet(viewsets.ModelViewSet):
	queryset = Account.objects.all().order_by('name')
	serializer_class = AccountSerializer
	filter_backends = [DjangoFilterBackend, filters.SearchFilter]
	filterset_fields = ['type', 'is_active']
	search_fields = ['name']


class CategoryViewSet(viewsets.ModelViewSet):
	serializer_class = CategorySerializer
	permission_classes = [IsAuthenticated]
	filter_backends = [DjangoFilterBackend, filters.SearchFilter]
	filterset_fields = ['parent', 'frequency']
	search_fields = ['name']

	def get_queryset(self):
		return Category.objects.filter(user=self.request.user).order_by('order', 'name')


class TransactionViewSet(viewsets.ModelViewSet):
	queryset = Transaction.objects.select_related('account', 'category').all()
	serializer_class = TransactionSerializer
	filter_backends = [DjangoFilterBackend, filters.SearchFilter]
	filterset_fields = ['account', 'category', 'date']
	search_fields = ['merchant', 'notes']


class BudgetViewSet(viewsets.ModelViewSet):
	queryset = Budget.objects.select_related('category').all()
	serializer_class = BudgetSerializer
	filter_backends = [DjangoFilterBackend]
	filterset_fields = ['month', 'category']


class PlannedItemViewSet(viewsets.ModelViewSet):
	serializer_class = PlannedItemSerializer
	permission_classes = [IsAuthenticated]
	filter_backends = [DjangoFilterBackend, filters.SearchFilter]
	filterset_fields = ['category', 'frequency']
	search_fields = ['name', 'notes']

	def get_queryset(self):
		return PlannedItem.objects.filter(user=self.request.user)


@api_view(['POST'])
@permission_classes([AllowAny])
def signup(request):
	username = (request.data.get('username') or '').strip()
	password = request.data.get('password')
	email = (request.data.get('email') or '').strip()
	if not username or not password:
		return Response({'detail': 'username and password required'}, status=status.HTTP_400_BAD_REQUEST)
	# If an email is provided, use email verification flow
	if email:
		# enforce unique email among Users and pending signups
		if User.objects.filter(email__iexact=email).exists():
			return Response({'detail': 'email already in use'}, status=status.HTTP_400_BAD_REQUEST)
		code = get_random_string(length=6, allowed_chars='0123456789')
		ps, _ = PendingSignup.objects.update_or_create(
			email=email,
			defaults={
				'username': username,
				'password_hash': make_password(password),
				'code': code,
			}
		)
		# Send email asynchronously to avoid request timeouts on hosting platforms
		threading.Thread(target=_send_email, args=(
			'code verification for budget manager',
			f'Your code is: {code}',
			email,
		), daemon=True).start()
		return Response({'detail': 'verification sent'})

	# If no email, fall back to immediate creation (local/dev use)
	candidate = username or 'user'
	if User.objects.filter(username=candidate).exists():
		idx = 1
		while True:
			candidate_try = f"{candidate}{idx}"
			if not User.objects.filter(username=candidate_try).exists():
				candidate = candidate_try
				break
			idx += 1
	user = User.objects.create_user(username=candidate, password=password, email=None, first_name=username)
	token, _ = Token.objects.get_or_create(user=user)
	return Response({'token': token.key, 'login_username': candidate, 'display_name': username})


@api_view(['POST'])
@permission_classes([AllowAny])
def login(request):
    from django.contrib.auth import authenticate
    identifier = (request.data.get('email') or request.data.get('username') or '').strip()
    password = request.data.get('password')
    user = None
    if identifier and '@' in identifier:
        # Try email lookup then authenticate by username
        try:
            matched = User.objects.filter(email__iexact=identifier).first()
            if matched:
                user = authenticate(username=matched.username, password=password)
        except Exception:
            user = None
    else:
        user = authenticate(username=identifier, password=password)
    if not user:
        return Response({'detail': 'invalid credentials'}, status=status.HTTP_401_UNAUTHORIZED)
    token, _ = Token.objects.get_or_create(user=user)
    return Response({'token': token.key, 'username': user.username})


@api_view(['POST'])
@permission_classes([AllowAny])
def request_verification(request):
	email = (request.data.get('email') or '').strip()
	if not email:
		return Response({'detail': 'email required'}, status=status.HTTP_400_BAD_REQUEST)
	ps = PendingSignup.objects.filter(email=email).first()
	if not ps:
		return Response({'detail': 'no pending signup for this email'}, status=status.HTTP_400_BAD_REQUEST)
	code = get_random_string(length=6, allowed_chars='0123456789')
	ps.code = code
	ps.save(update_fields=['code'])
	# Send email asynchronously to avoid request timeouts on hosting platforms
	threading.Thread(target=_send_email, args=(
		'code verification for budget manager',
		f'Your code is: {code}',
		email,
	), daemon=True).start()
	return Response({'detail': 'code sent'})


@api_view(['POST'])
@permission_classes([AllowAny])
def verify_code(request):
	email = (request.data.get('email') or '').strip()
	code = (request.data.get('code') or '').strip()
	if not email or not code:
		return Response({'detail': 'email and code required'}, status=status.HTTP_400_BAD_REQUEST)
	ps = PendingSignup.objects.filter(email=email, code=code).first()
	if not ps:
		return Response({'detail': 'invalid code'}, status=status.HTTP_400_BAD_REQUEST)
	# create unique login username derived from display username
	candidate = ps.username or 'user'
	if User.objects.filter(username=candidate).exists():
		idx = 1
		while True:
			candidate_try = f"{candidate}{idx}"
			if not User.objects.filter(username=candidate_try).exists():
				candidate = candidate_try
				break
			idx += 1
	# create user with stored password hash
	user = User.objects.create(username=candidate, password=ps.password_hash, email=email, first_name=ps.username)
	ps.delete()
	# issue token
	token, _ = Token.objects.get_or_create(user=user)
	return Response({'detail': 'verified', 'username': candidate, 'token': token.key})


@api_view(['POST'])
@permission_classes([AllowAny])
def forgot_password(request):
	email = request.data.get('email')
	user = User.objects.filter(email=email).order_by('-date_joined').first()
	if not user:
		return Response({'detail': 'email not found'}, status=status.HTTP_400_BAD_REQUEST)
	new_password = get_random_string(length=10)
	user.set_password(new_password)
	user.save()
	# Send the new password email asynchronously to avoid request timeouts
	login_url = settings.FRONTEND_LOGIN_URL
	threading.Thread(target=_send_email, args=(
		'password reset for budget manager',
		f'Your new password is: {new_password}\n\nLog in here: {login_url}',
		email,
	), daemon=True).start()
	return Response({'detail': 'check your email'})


@api_view(['POST'])
@permission_classes([AllowAny])
def dev_purge_users(request):
	from django.conf import settings
	if not settings.DEBUG:
		return Response({'detail': 'forbidden'}, status=status.HTTP_403_FORBIDDEN)
	# Delete related records first, then users
	Token.objects.all().delete()
	EmailVerification.objects.all().delete()
	User.objects.all().delete()
	return Response({'detail': 'all users deleted'})


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def me(request):
	user = request.user
	# Be resilient if profile table/row doesn't exist yet
	avatar_url = None
	avatar_data_url = None
	try:
		profile = Profile.objects.filter(user=user).first()
		avatar_url = profile.avatar.url if profile and profile.avatar else None
		avatar_data_url = profile.avatar_data_url if profile else None
	except OperationalError:
		avatar_url = None
		avatar_data_url = None
	return Response({
		'username': user.username,
		'email': user.email,
		'first_name': user.first_name,
		'avatar': request.build_absolute_uri(avatar_url) if avatar_url else None,
		'avatar_data_url': avatar_data_url,
	})


@api_view(['POST'])
@permission_classes([IsAuthenticated])
@parser_classes([MultiPartParser, FormParser])
def upload_avatar(request):
	uploaded = request.FILES.get('avatar')
	if not uploaded:
		return Response({'detail': 'no file'}, status=status.HTTP_400_BAD_REQUEST)
	try:
		profile, _ = Profile.objects.get_or_create(user=request.user)
		# Save a data URL alongside the stored file for portability
		try:
			import base64
			data = uploaded.read()
			mime = uploaded.content_type or 'image/png'
			profile.avatar_data_url = f"data:{mime};base64,{base64.b64encode(data).decode('ascii')}"
			try:
				uploaded.seek(0)
			except Exception:
				pass
		except Exception:
			pass
		profile.avatar = uploaded
		profile.save()
		return Response(ProfileSerializer(profile).data)
	except OperationalError:
		return Response({'detail': 'profile table missing; run migrations'}, status=status.HTTP_503_SERVICE_UNAVAILABLE)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def change_password(request):
	old_password = (request.data.get('old_password') or '').strip()
	new_password = (request.data.get('new_password') or '').strip()
	confirm_password = (request.data.get('confirm_password') or '').strip()
	if not old_password or not new_password or not confirm_password:
		return Response({'detail': 'all fields are required'}, status=status.HTTP_400_BAD_REQUEST)
	if new_password != confirm_password:
		return Response({'detail': 'passwords do not match'}, status=status.HTTP_400_BAD_REQUEST)
	user = request.user
	if not user.check_password(old_password):
		return Response({'detail': 'old password is incorrect'}, status=status.HTTP_400_BAD_REQUEST)
	user.set_password(new_password)
	user.save()
	return Response({'detail': 'password changed'})


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def delete_account(request):
	password = (request.data.get('password') or '').strip()
	if not password:
		return Response({'detail': 'password required'}, status=status.HTTP_400_BAD_REQUEST)
	user = request.user
	if not user.check_password(password):
		return Response({'detail': 'password incorrect'}, status=status.HTTP_400_BAD_REQUEST)
	# Revoke tokens, then delete user (cascades will clean related data)
	try:
		Token.objects.filter(user=user).delete()
		user.delete()
		return Response({'detail': 'account deleted'})
	except Exception as e:
		return Response({'detail': 'delete failed', 'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


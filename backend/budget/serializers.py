from rest_framework import serializers
from decimal import Decimal, ROUND_HALF_UP
from django.db.models import Max
from .models import Account, Category, Transaction, Budget, PlannedItem, Profile


class AccountSerializer(serializers.ModelSerializer):
	class Meta:
		model = Account
		fields = '__all__'


class CategorySerializer(serializers.ModelSerializer):
	user = serializers.HiddenField(default=serializers.CurrentUserDefault())

	class Meta:
		model = Category
		fields = '__all__'
		read_only_fields = ('id', 'order')


class TransactionSerializer(serializers.ModelSerializer):
	class Meta:
		model = Transaction
		fields = '__all__'


class BudgetSerializer(serializers.ModelSerializer):
	class Meta:
		model = Budget
		fields = '__all__'


class PlannedItemSerializer(serializers.ModelSerializer):
	user = serializers.HiddenField(default=serializers.CurrentUserDefault())
	category = serializers.PrimaryKeyRelatedField(queryset=Category.objects.all(), allow_null=True, required=False)

	class Meta:
		model = PlannedItem
		fields = '__all__'

	def validate(self, attrs):
		q = attrs.get('quantity')
		u = attrs.get('unit_price')
		a = attrs.get('amount')
		quant = Decimal('0.001')
		if q is not None and not isinstance(q, Decimal):
			q = Decimal(str(q))
		if u is not None and not isinstance(u, Decimal):
			u = Decimal(str(u))
		if a is not None and not isinstance(a, Decimal):
			a = Decimal(str(a))
		if a is None and (q is not None) and (u is not None):
			a = q * u
		if q is not None:
			attrs['quantity'] = q.quantize(quant, rounding=ROUND_HALF_UP)
		if u is not None:
			attrs['unit_price'] = u.quantize(quant, rounding=ROUND_HALF_UP)
		if a is not None:
			attrs['amount'] = a.quantize(quant, rounding=ROUND_HALF_UP)
		return attrs

	def create(self, validated_data):
		category = validated_data.get('category')
		# Ensure category belongs to current user if provided
		user = validated_data.get('user')
		if category and category.user_id != user.id:
			raise serializers.ValidationError({'category': 'invalid category'})
		# default ordering at the end for this user+category
		from .models import PlannedItem
		qs = PlannedItem.objects.filter(user=user)
		if category:
			qs = qs.filter(category=category)
		max_order = qs.aggregate(Max('order')).get('order__max') or 0
		validated_data['order'] = max_order + 1
		return super().create(validated_data)


class ProfileSerializer(serializers.ModelSerializer):
	class Meta:
		model = Profile
		fields = ['avatar', 'avatar_data_url']


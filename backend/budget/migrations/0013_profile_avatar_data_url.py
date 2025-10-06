from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('budget', '0012_alter_planneditem_frequency'),
    ]

    operations = [
        migrations.AddField(
            model_name='profile',
            name='avatar_data_url',
            field=models.TextField(blank=True, null=True),
        ),
    ]

from django.conf import settings
from django.db import models
from django.db.models.signals import post_save
from django.dispatch import receiver


class Profile(models.Model):
    """
    Доп. информация о зарегистрированном пользователе.
    Роль в проекте определяется полем User.is_staff (модератор) — обычные
    зарегистрированные пользователи выступают в роли клиентов, как и в
    исходном HTML-прототипе (роли «модератор» / «клиент»).
    """

    user = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='profile')
    company = models.CharField('Компания', max_length=200, blank=True)
    phone = models.CharField('Телефон', max_length=50, blank=True)
    created_at = models.DateTimeField('Зарегистрирован', auto_now_add=True)

    class Meta:
        verbose_name = 'Профиль пользователя'
        verbose_name_plural = 'Профили пользователей'

    def __str__(self):
        return f'Профиль {self.user.username}'

    @property
    def role_display(self):
        return 'Модератор' if self.user.is_staff else 'Клиент'


@receiver(post_save, sender=settings.AUTH_USER_MODEL)
def create_profile(sender, instance, created, **kwargs):
    if created:
        Profile.objects.get_or_create(user=instance)

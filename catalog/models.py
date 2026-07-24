from django.conf import settings
from django.db import models
from django.urls import reverse


class Product(models.Model):
    """Модель робота в каталоге продукции."""

    code = models.CharField('Код модели', max_length=50, unique=True)
    name = models.CharField('Название', max_length=200)
    image = models.URLField('Ссылка на фото', blank=True)
    description = models.TextField('Описание', blank=True)

    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        verbose_name='Добавил',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='products_created',
    )
    created_at = models.DateTimeField('Добавлено', auto_now_add=True)
    updated_at = models.DateTimeField('Обновлено', auto_now=True)

    class Meta:
        verbose_name = 'Модель робота'
        verbose_name_plural = 'Модели роботов'
        ordering = ['id']

    def __str__(self):
        return f'{self.code} · {self.name}'

    def get_absolute_url(self):
        return reverse('catalog:product_detail', args=[self.pk])


class ProductSpec(models.Model):
    """Строка технической характеристики модели (параметр: значение)."""

    product = models.ForeignKey(Product, related_name='specs', on_delete=models.CASCADE)
    label = models.CharField('Параметр', max_length=120)
    value = models.CharField('Значение', max_length=120)
    order = models.PositiveIntegerField('Порядок', default=0)

    class Meta:
        verbose_name = 'Характеристика'
        verbose_name_plural = 'Характеристики'
        ordering = ['order', 'id']

    def __str__(self):
        return f'{self.label}: {self.value}'

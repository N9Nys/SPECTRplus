from django.db import models


class Partner(models.Model):
    """Партнёр предприятия для секции «Наши партнеры» на главной странице."""

    class Position(models.TextChoices):
        LEFT_1 = 'left-1', 'Слева, сверху'
        LEFT_2 = 'left-2', 'Слева, снизу'
        CENTER_BIG = 'center-big', 'Центр (крупный блок)'
        RIGHT_1 = 'right-1', 'Справа, сверху'
        RIGHT_2 = 'right-2', 'Справа, снизу'

    name = models.CharField('Название', max_length=200)
    description = models.TextField('Описание', blank=True)
    position = models.CharField(
        'Позиция в сетке', max_length=20, choices=Position.choices, default=Position.LEFT_1
    )
    order = models.PositiveIntegerField('Порядок', default=0)

    class Meta:
        verbose_name = 'Партнёр'
        verbose_name_plural = 'Партнёры'
        ordering = ['order', 'id']

    def __str__(self):
        return self.name


class ContactRequest(models.Model):
    """Заявка с формы «Контакты» — лид от потенциального клиента."""

    class Status(models.TextChoices):
        NEW = 'new', 'Новая'
        IN_PROGRESS = 'in_progress', 'В работе'
        DONE = 'done', 'Обработана'

    name = models.CharField('Имя', max_length=200)
    company = models.CharField('Компания', max_length=200, blank=True)
    email = models.EmailField('E-mail')
    phone = models.CharField('Телефон', max_length=50, blank=True)
    message = models.TextField('Сообщение', blank=True)
    status = models.CharField('Статус', max_length=20, choices=Status.choices, default=Status.NEW)
    created_at = models.DateTimeField('Создана', auto_now_add=True)

    class Meta:
        verbose_name = 'Заявка с сайта'
        verbose_name_plural = 'Заявки с сайта'
        ordering = ['-created_at']

    def __str__(self):
        return f'{self.name} ({self.get_status_display()})'

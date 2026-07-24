from django.core.management.base import BaseCommand

from core.models import Partner

DEFAULT_PARTNERS = [
    {'name': 'ООО "Роботикс"', 'desc': 'Интеграция сборочных линий', 'position': Partner.Position.LEFT_1, 'order': 1},
    {'name': 'Завод "МеталлПром"', 'desc': 'Сварочные комплексы', 'position': Partner.Position.LEFT_2, 'order': 2},
    {
        'name': 'ГК "ПромТехМаш"',
        'desc': 'Стратегический партнер в области разработки тяжелых сварочных комплексов и автоматизации '
                'крупноузловых производств по всей территории РФ. Более 15 лет успешного сотрудничества.',
        'position': Partner.Position.CENTER_BIG, 'order': 3,
    },
    {'name': 'АО "Логистика"', 'desc': 'Складские системы', 'position': Partner.Position.RIGHT_1, 'order': 4},
    {'name': 'ООО "Инновации"', 'desc': 'Внедрение робототехники', 'position': Partner.Position.RIGHT_2, 'order': 5},
]


class Command(BaseCommand):
    help = 'Заполняет секцию «Партнёры» демонстрационными данными из исходного прототипа (идемпотентно).'

    def handle(self, *args, **options):
        created = 0
        for item in DEFAULT_PARTNERS:
            _, was_created = Partner.objects.get_or_create(
                name=item['name'],
                defaults={'description': item['desc'], 'position': item['position'], 'order': item['order']},
            )
            if was_created:
                created += 1
        self.stdout.write(self.style.SUCCESS(
            f'Готово. Добавлено новых партнёров: {created}. Всего: {Partner.objects.count()}.'
        ))

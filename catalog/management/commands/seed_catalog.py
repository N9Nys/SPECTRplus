from django.core.management.base import BaseCommand

from catalog.models import Product

DEFAULT_PRODUCTS = [
    {
        'code': 'SP-100', 'name': 'Кобра', 'image': '',
        'desc': 'Коллаборативный робот-манипулятор для сборочных операций рядом с человеком.',
        'specs': [('Грузоподъёмность', '10 кг'), ('Число осей', '6'), ('Повторяемость', '±0.02 мм'), ('Класс защиты', 'IP54')],
    },
    {
        'code': 'SP-210', 'name': 'Титан', 'image': '',
        'desc': 'Промышленный сварочный робот для тяжёлых конструкций и крупноузловой сборки.',
        'specs': [('Грузоподъёмность', '170 кг'), ('Число осей', '6'), ('Рабочий радиус', '2.7 м'), ('Класс защиты', 'IP65')],
    },
    {
        'code': 'SP-05', 'name': 'Скаут', 'image': '',
        'desc': 'Мобильная инспекционная платформа для автономного обхода цеха и контроля оборудования.',
        'specs': [('Автономность', '8 ч'), ('Скорость', '1.4 м/с'), ('Датчики', 'LiDAR, тепловизор'), ('Класс защиты', 'IP66')],
    },
    {
        'code': 'SP-330', 'name': 'Атлас', 'image': '',
        'desc': 'Паллетоукладчик высокой производительности для складской и логистической линии.',
        'specs': [('Грузоподъёмность', '330 кг'), ('Циклов в час', 'до 900'), ('Число осей', '4'), ('Класс защиты', 'IP54')],
    },
]


class Command(BaseCommand):
    help = 'Заполняет каталог демонстрационными моделями роботов из исходного прототипа (идемпотентно).'

    def handle(self, *args, **options):
        created = 0
        for item in DEFAULT_PRODUCTS:
            product, was_created = Product.objects.get_or_create(
                code=item['code'],
                defaults={'name': item['name'], 'image': item['image'], 'description': item['desc']},
            )
            if was_created:
                created += 1
                for order, (label, value) in enumerate(item['specs']):
                    product.specs.create(label=label, value=value, order=order)

        self.stdout.write(self.style.SUCCESS(
            f'Готово. Добавлено новых моделей: {created}. Всего в каталоге: {Product.objects.count()}.'
        ))

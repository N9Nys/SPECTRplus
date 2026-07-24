from django import forms

from .models import Product


class ProductForm(forms.ModelForm):
    """
    Форма модели робота. Характеристики вводятся многострочным полем в формате
    «параметр: значение» — так же, как это было в исходном HTML-прототипе —
    и парсятся в отдельные строки ProductSpec при сохранении.
    """

    specs_text = forms.CharField(
        label='Характеристики (по одной в строке, формат «параметр: значение»)',
        required=False,
        widget=forms.Textarea(attrs={
            'rows': 5,
            'placeholder': 'Грузоподъёмность: 20 кг\nЧисло осей: 6\nПовторяемость: ±0.03 мм',
        }),
    )

    class Meta:
        model = Product
        fields = ['code', 'name', 'image', 'description']
        widgets = {
            'code': forms.TextInput(attrs={'placeholder': 'SP-000'}),
            'name': forms.TextInput(attrs={'placeholder': 'Например: Кобра'}),
            'image': forms.TextInput(attrs={'placeholder': 'https://...'}),
            'description': forms.Textarea(attrs={
                'rows': 4,
                'placeholder': 'Краткое описание модели и области применения',
            }),
        }
        labels = {
            'code': 'Код модели',
            'name': 'Название',
            'image': 'Ссылка на фото (необязательно)',
            'description': 'Описание',
        }

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        if self.instance and self.instance.pk:
            lines = [f'{s.label}: {s.value}' for s in self.instance.specs.all()]
            self.fields['specs_text'].initial = '\n'.join(lines)

    def parsed_specs(self):
        """Возвращает список (label, value) из текстового поля specs_text."""
        result = []
        for raw_line in self.cleaned_data.get('specs_text', '').splitlines():
            line = raw_line.strip()
            if not line:
                continue
            if ':' in line:
                label, value = line.split(':', 1)
            else:
                label, value = line, ''
            result.append((label.strip(), value.strip()))
        return result

    def save(self, commit=True):
        product = super().save(commit=commit)
        if commit:
            self._save_specs(product)
        return product

    def save_specs(self, product):
        self._save_specs(product)

    def _save_specs(self, product):
        product.specs.all().delete()
        for order, (label, value) in enumerate(self.parsed_specs()):
            product.specs.create(label=label, value=value, order=order)

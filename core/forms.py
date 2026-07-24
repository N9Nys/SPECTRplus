from django import forms

from .models import ContactRequest


class ContactRequestForm(forms.ModelForm):
    class Meta:
        model = ContactRequest
        fields = ['name', 'company', 'email', 'phone', 'message']
        widgets = {
            'name': forms.TextInput(attrs={'placeholder': 'Ваше имя'}),
            'company': forms.TextInput(attrs={'placeholder': 'Название компании (необязательно)'}),
            'email': forms.EmailInput(attrs={'placeholder': 'you@company.ru'}),
            'phone': forms.TextInput(attrs={'placeholder': '+7 ...'}),
            'message': forms.Textarea(attrs={'placeholder': 'Кратко опишите задачу', 'rows': 4}),
        }

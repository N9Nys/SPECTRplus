from django import forms
from django.contrib.auth import get_user_model
from django.contrib.auth.forms import UserCreationForm

User = get_user_model()


class RegistrationForm(UserCreationForm):
    email = forms.EmailField(label='E-mail', required=True)
    company = forms.CharField(label='Компания', max_length=200, required=False)
    phone = forms.CharField(label='Телефон', max_length=50, required=False)

    class Meta:
        model = User
        fields = ('username', 'email', 'company', 'phone', 'password1', 'password2')

    def clean_email(self):
        email = self.cleaned_data['email']
        if User.objects.filter(email=email).exists():
            raise forms.ValidationError('Пользователь с таким e-mail уже зарегистрирован.')
        return email

    def save(self, commit=True):
        user = super().save(commit=False)
        user.email = self.cleaned_data['email']
        if commit:
            user.save()
            profile = user.profile
            profile.company = self.cleaned_data.get('company', '')
            profile.phone = self.cleaned_data.get('phone', '')
            profile.save()
        return user

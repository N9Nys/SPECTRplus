from django.contrib import messages
from django.http import HttpResponseRedirect
from django.shortcuts import render
from django.urls import reverse

from catalog.models import Product

from .forms import ContactRequestForm
from .models import Partner


def home(request):
    if request.method == 'POST' and 'contact_submit' in request.POST:
        form = ContactRequestForm(request.POST)
        if form.is_valid():
            form.save()
            messages.success(request, 'Заявка отправлена! Мы свяжемся с вами в ближайшее время.')
            return HttpResponseRedirect(reverse('core:home') + '#contacts')
    else:
        form = ContactRequestForm()

    context = {
        'products': Product.objects.all().prefetch_related('specs')[:4],
        'partners': Partner.objects.all(),
        'contact_form': form,
    }
    return render(request, 'core/home.html', context)


def robot_demo(request):
    return render(request, 'core/robot_demo.html')

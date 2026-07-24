from django.contrib import messages
from django.contrib.auth.decorators import login_required, user_passes_test
from django.db.models import Q
from django.shortcuts import get_object_or_404, redirect, render

from .forms import ProductForm
from .models import Product


def is_moderator(user):
    """Модератором считается любой staff-пользователь (management -> Django admin)."""
    return user.is_authenticated and user.is_staff


def catalog_list(request):
    query = request.GET.get('q', '').strip()
    products = Product.objects.all().prefetch_related('specs')
    if query:
        products = products.filter(Q(name__icontains=query) | Q(code__icontains=query))

    context = {
        'products': products,
        'query': query,
        'is_moderator': is_moderator(request.user),
    }
    return render(request, 'catalog/catalog_list.html', context)


def product_detail(request, pk):
    product = get_object_or_404(Product.objects.prefetch_related('specs'), pk=pk)
    return render(request, 'catalog/product_detail.html', {'product': product})


@login_required
@user_passes_test(is_moderator)
def product_create(request):
    if request.method == 'POST':
        form = ProductForm(request.POST)
        if form.is_valid():
            product = form.save(commit=False)
            product.created_by = request.user
            product.save()
            form.save_specs(product)
            messages.success(request, f'Модель «{product.name}» добавлена в каталог.')
            return redirect('catalog:catalog_list')
    else:
        form = ProductForm()
    return render(request, 'catalog/product_form.html', {'form': form, 'is_new': True})


@login_required
@user_passes_test(is_moderator)
def product_edit(request, pk):
    product = get_object_or_404(Product, pk=pk)
    if request.method == 'POST':
        form = ProductForm(request.POST, instance=product)
        if form.is_valid():
            form.save()
            messages.success(request, f'Модель «{product.name}» обновлена.')
            return redirect('catalog:catalog_list')
    else:
        form = ProductForm(instance=product)
    return render(request, 'catalog/product_form.html', {'form': form, 'is_new': False, 'product': product})


@login_required
@user_passes_test(is_moderator)
def product_delete(request, pk):
    product = get_object_or_404(Product, pk=pk)
    if request.method == 'POST':
        name = product.name
        product.delete()
        messages.success(request, f'Модель «{name}» удалена из каталога.')
    return redirect('catalog:catalog_list')
